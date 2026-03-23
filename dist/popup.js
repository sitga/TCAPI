import { calculateReadTime } from './utils';
let extractedContent = null;
document.addEventListener('DOMContentLoaded', () => {
    console.log('Popup加载完成');
    initializePopup();
    setupEventListeners();
    loadUserSettings();
    checkContentScriptStatus();
});
async function checkContentScriptStatus() {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab.id && !tab.url?.startsWith('chrome://')) {
            // 发送一个测试消息
            try {
                await chrome.tabs.sendMessage(tab.id, { type: 'PING' });
                console.log('Content script已加载');
            }
            catch (e) {
                console.log('Content script未加载，将在需要时注入');
            }
        }
    }
    catch (e) {
        console.log('检查Content script状态失败:', e);
    }
}
function initializePopup() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs[0];
        if (tab) {
            const pageInfo = {
                title: tab.title || '未知标题',
                url: tab.url || '',
                readTime: 0
            };
            updatePageInfo(pageInfo);
        }
    });
}
function setupEventListeners() {
    const extractBtn = document.getElementById('extractBtn');
    const copyMarkdownBtn = document.getElementById('copyMarkdownBtn');
    const saveMarkdownBtn = document.getElementById('saveMarkdownBtn');
    const highlightBtn = document.getElementById('highlightBtn');
    const clearHighlightBtn = document.getElementById('clearHighlightBtn');
    const highlightColor = document.getElementById('highlightColor');
    extractBtn.addEventListener('click', handleExtract);
    copyMarkdownBtn.addEventListener('click', handleCopyMarkdown);
    saveMarkdownBtn.addEventListener('click', handleSaveMarkdown);
    highlightBtn.addEventListener('click', handleHighlight);
    clearHighlightBtn.addEventListener('click', handleClearHighlight);
    highlightColor.addEventListener('change', saveHighlightColor);
}
function loadUserSettings() {
    chrome.storage.sync.get(['highlightColor'], (result) => {
        if (result.highlightColor) {
            const highlightColor = document.getElementById('highlightColor');
            highlightColor.value = result.highlightColor;
        }
    });
}
function updatePageInfo(info) {
    const titleEl = document.getElementById('pageTitle');
    const urlEl = document.getElementById('pageUrl');
    const readTimeEl = document.getElementById('readTime');
    titleEl.textContent = info.title;
    urlEl.textContent = info.url;
    readTimeEl.textContent = `约 ${info.readTime} 分钟`;
}
async function sendMessageToTab(tabId, message) {
    // 尝试多次发送消息
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            console.log(`发送消息尝试 ${attempt}/${maxAttempts}:`, message.type);
            const response = await chrome.tabs.sendMessage(tabId, message);
            console.log('收到响应:', response);
            return response;
        }
        catch (error) {
            console.log(`尝试 ${attempt} 失败:`, error);
            if (attempt === maxAttempts) {
                console.error('所有尝试均失败');
                throw error;
            }
            // 尝试注入content script
            if (attempt === 1 || attempt === 2) {
                console.log('尝试注入content script...');
                try {
                    await chrome.scripting.executeScript({
                        target: { tabId: tabId },
                        files: ['dist/content.js']
                    });
                    console.log('注入成功，等待初始化...');
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
                catch (injectError) {
                    console.error('注入失败:', injectError);
                    // 继续下一次尝试
                }
            }
            // 等待后重试
            await new Promise(resolve => setTimeout(resolve, 200 * attempt));
        }
    }
    return null;
}
async function handleExtract() {
    const extractBtn = document.getElementById('extractBtn');
    extractBtn.textContent = '提取中...';
    extractBtn.disabled = true;
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab.id) {
            throw new Error('无法获取当前标签页');
        }
        // 检查是否是Chrome内部页面
        if (tab.url?.startsWith('chrome://') || tab.url?.startsWith('edge://') || tab.url?.startsWith('about:')) {
            throw new Error('无法在此类型的页面上使用此功能');
        }
        console.log('发送提取消息到标签页:', tab.id, 'URL:', tab.url);
        const response = await sendMessageToTab(tab.id, { type: 'EXTRACT_CONTENT' });
        console.log('收到响应:', response);
        if (response && response.success) {
            extractedContent = response.data;
            if (extractedContent) {
                updateContentPreview(extractedContent);
                updateActionButtons(true);
                const readTime = calculateReadTime(extractedContent.content);
                const readTimeEl = document.getElementById('readTime');
                readTimeEl.textContent = `约 ${readTime} 分钟`;
                const charCount = extractedContent.content.length;
                showToast(`提取成功！共 ${charCount} 字`);
            }
        }
        else {
            const errorMsg = response?.error || '提取失败，请重试';
            console.error('提取失败:', errorMsg);
            showError(`${errorMsg}（可尝试刷新页面后重试）`);
        }
    }
    catch (error) {
        console.error('提取正文失败:', error);
        let errorMsg = '提取失败';
        if (error instanceof Error) {
            errorMsg = error.message;
        }
        showError(`${errorMsg}。请确保页面已完全加载，或刷新页面后重试`);
    }
    finally {
        extractBtn.textContent = '提取正文';
        extractBtn.disabled = false;
    }
}
function updateContentPreview(content) {
    const previewEl = document.getElementById('contentPreview');
    const previewText = content.content.length > 500
        ? content.content.substring(0, 500) + '...'
        : content.content;
    previewEl.innerHTML = `<p>${previewText.replace(/\n/g, '<br>')}</p>`;
}
function updateActionButtons(enabled) {
    const copyBtn = document.getElementById('copyMarkdownBtn');
    const saveBtn = document.getElementById('saveMarkdownBtn');
    copyBtn.disabled = !enabled;
    saveBtn.disabled = !enabled;
}
function convertToMarkdown(content) {
    let markdown = `# ${content.title}\n\n`;
    markdown += `> 原文链接: ${content.title}\n\n`;
    const paragraphs = content.content.split('\n\n');
    paragraphs.forEach((para) => {
        if (para.trim()) {
            markdown += `${para.trim()}\n\n`;
        }
    });
    if (content.images.length > 0) {
        markdown += '## 图片\n\n';
        content.images.forEach((img, index) => {
            markdown += `![图片 ${index + 1}](${img})\n\n`;
        });
    }
    return markdown;
}
async function handleCopyMarkdown() {
    if (!extractedContent)
        return;
    try {
        const markdown = convertToMarkdown(extractedContent);
        await navigator.clipboard.writeText(markdown);
        showToast('已复制到剪贴板');
    }
    catch (error) {
        console.error('复制失败:', error);
        showError('复制失败，请重试');
    }
}
async function handleSaveMarkdown() {
    if (!extractedContent)
        return;
    try {
        const markdown = convertToMarkdown(extractedContent);
        const fileName = `${extractedContent.title.replace(/[<>:"/\\|?*]/g, '_')}.md`;
        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        await chrome.downloads.download({
            url: url,
            filename: fileName,
            saveAs: true
        });
        URL.revokeObjectURL(url);
        showToast('文件已开始下载');
    }
    catch (error) {
        console.error('保存失败:', error);
        showError('保存失败，请重试');
    }
}
async function handleHighlight() {
    const keywordInput = document.getElementById('keywordInput');
    const highlightColor = document.getElementById('highlightColor');
    const keyword = keywordInput.value.trim();
    if (!keyword) {
        showError('请输入关键词');
        return;
    }
    if (keyword.length < 1) {
        showError('关键词至少需要1个字符');
        return;
    }
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab.id) {
            throw new Error('无法获取当前标签页');
        }
        // 检查是否是Chrome内部页面
        if (tab.url?.startsWith('chrome://') || tab.url?.startsWith('edge://') || tab.url?.startsWith('about:')) {
            throw new Error('无法在此类型的页面上使用此功能');
        }
        const highlightBtn = document.getElementById('highlightBtn');
        highlightBtn.textContent = '高亮中...';
        highlightBtn.disabled = true;
        const response = await sendMessageToTab(tab.id, {
            type: 'HIGHLIGHT_KEYWORD',
            payload: {
                keyword,
                color: highlightColor.value
            }
        });
        if (response && response.success) {
            if (response.count > 0) {
                showToast(`已高亮 ${response.count} 处匹配`);
            }
            else {
                showToast('未找到匹配内容');
            }
        }
        else {
            const errorMsg = response?.error || '高亮失败';
            showError(`${errorMsg}（可尝试刷新页面后重试）`);
        }
    }
    catch (error) {
        console.error('高亮失败:', error);
        let errorMsg = '高亮失败';
        if (error instanceof Error) {
            errorMsg = error.message;
        }
        showError(`${errorMsg}。请确保页面已完全加载，或刷新页面后重试`);
    }
    finally {
        const highlightBtn = document.getElementById('highlightBtn');
        highlightBtn.textContent = '高亮';
        highlightBtn.disabled = false;
    }
}
async function handleClearHighlight() {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab.id) {
            throw new Error('无法获取当前标签页');
        }
        const response = await sendMessageToTab(tab.id, {
            type: 'CLEAR_HIGHLIGHT'
        });
        if (response && response.success) {
            showToast(`已取消 ${response.count || 0} 处高亮`);
            const keywordInput = document.getElementById('keywordInput');
            keywordInput.value = '';
        }
        else {
            showError(response?.error || '取消高亮失败');
        }
    }
    catch (error) {
        console.error('取消高亮失败:', error);
        showError('取消高亮失败，请重试');
    }
}
function saveHighlightColor() {
    const highlightColor = document.getElementById('highlightColor');
    chrome.storage.sync.set({ highlightColor: highlightColor.value });
}
function showError(message) {
    showToast(message, true);
}
function showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'toast-error' : 'toast-success'}`;
    toast.textContent = message;
    toast.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    padding: 10px 20px;
    border-radius: 6px;
    color: #fff;
    font-size: 13px;
    z-index: 10000;
    animation: fadeInOut 2.5s ease-in-out;
    background: ${isError ? '#EA4335' : '#34A853'};
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    white-space: nowrap;
  `;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 2500);
}
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeInOut {
    0% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
    15% { opacity: 1; transform: translateX(-50%) translateY(0); }
    85% { opacity: 1; transform: translateX(-50%) translateY(0); }
    100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
  }
`;
document.head.appendChild(style);
