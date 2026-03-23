// Inlined markdown module
function escapeMarkdown(text) {
    const escapeChars = ['\\', '`', '*', '_', '{', '}', '[', ']', '(', ')', '#', '+', '-', '.', '!', '|'];
    let result = text;
    escapeChars.forEach(char => {
        result = result.replace(new RegExp('\\' + char, 'g'), '\\' + char);
    });
    return result;
}
function formatTitle(title) {
    return `# ${title.trim()}\n\n`;
}
function formatImages(images) {
    if (images.length === 0)
        return '';
    let md = '\n\n---\n\n## 图片资源\n\n';
    images.forEach((img, index) => {
        const alt = img.alt || `图片 ${index + 1}`;
        md += `![${alt}](${img.src})\n\n`;
    });
    return md;
}
function formatContent(content) {
    let lines = content.split('\n');
    let result = [];
    let inList = false;
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        if (line === '') {
            if (inList) {
                inList = false;
                result.push('');
            }
            continue;
        }
        if (line.match(/^[一二三四五六七八九十]+[、.．]/)) {
            result.push(`\n## ${line.replace(/^[一二三四五六七八九十]+[、.．]\s*/, '')}`);
            continue;
        }
        if (line.match(/^\d+[、.．\)]\s/)) {
            result.push(`\n### ${line.replace(/^\d+[、.．\)]\s*/, '')}`);
            continue;
        }
        if (line.match(/^[-•·]\s/)) {
            inList = true;
            result.push(`- ${line.replace(/^[-•·]\s/, '')}`);
            continue;
        }
        result.push(line);
    }
    return result.join('\n').replace(/\n{3,}/g, '\n\n');
}
function convertToMarkdown(extracted, includeImages = true) {
    let markdown = '';
    markdown += formatTitle(extracted.title);
    if (extracted.content) {
        markdown += formatContent(extracted.content);
    }
    if (includeImages && extracted.images.length > 0) {
        markdown += formatImages(extracted.images);
    }
    markdown += '\n\n---\n\n';
    markdown += `> 来源: ${extracted.title}\n`;
    markdown += `> 提取时间: ${new Date().toLocaleString('zh-CN')}\n`;
    return markdown;
}
function convertToPlainText(extracted) {
    let text = `${extracted.title}\n${'='.repeat(extracted.title.length)}\n\n`;
    if (extracted.content) {
        text += extracted.content + '\n\n';
    }
    if (extracted.images.length > 0) {
        text += '---\n\n图片资源:\n';
        extracted.images.forEach((img, index) => {
            text += `${index + 1}. ${img.alt || '图片'}: ${img.src}\n`;
        });
    }
    return text;
}
function generateFilename(title) {
    let filename = title
        .replace(/[<>:"/\\|?*]/g, '')
        .replace(/\s+/g, '_')
        .substring(0, 50);
    if (!filename) {
        filename = 'article';
    }
    const timestamp = new Date().toISOString().slice(0, 10);
    return `${filename}_${timestamp}.md`;
}


// Popup script

let extractedContent = null;
const pageTitleEl = document.getElementById('pageTitle');
const pageUrlEl = document.getElementById('pageUrl');
const readingTimeEl = document.getElementById('readingTime');
const extractBtn = document.getElementById('extractBtn');
const keywordInput = document.getElementById('keywordInput');
const highlightBtn = document.getElementById('highlightBtn');
const clearHighlightBtn = document.getElementById('clearHighlightBtn');
const exportSection = document.getElementById('exportSection');
const contentPreview = document.getElementById('contentPreview');
const charCount = document.getElementById('charCount');
const copyMdBtn = document.getElementById('copyMdBtn');
const saveMdBtn = document.getElementById('saveMdBtn');
const statusBar = document.getElementById('statusBar');
function showStatus(message, type) {
    statusBar.textContent = message;
    statusBar.className = `status-bar ${type}`;
    setTimeout(() => {
        statusBar.className = 'status-bar';
    }, 3000);
}
async function sendMessage(type, payload) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
        return { success: false, error: '无法获取当前标签页' };
    }
    const message = { type: type, payload };
    const response = await chrome.tabs.sendMessage(tab.id, message);
    return response;
}
async function loadPageInfo() {
    try {
        const response = await sendMessage('GET_PAGE_INFO');
        if (response.success && response.data) {
            pageTitleEl.textContent = response.data.title || '无标题';
            pageUrlEl.textContent = response.data.url || '无地址';
            pageUrlEl.title = response.data.url || '';
            readingTimeEl.textContent = `约 ${response.data.readingTime} 分钟`;
        }
        else {
            pageTitleEl.textContent = '获取失败';
            pageUrlEl.textContent = '获取失败';
            readingTimeEl.textContent = '未知';
        }
    }
    catch (error) {
        pageTitleEl.textContent = '获取失败';
        pageUrlEl.textContent = '获取失败';
        readingTimeEl.textContent = '未知';
    }
}
async function extractContent() {
    extractBtn.disabled = true;
    extractBtn.textContent = '提取中...';
    try {
        const response = await sendMessage('EXTRACT_CONTENT');
        if (response.success && response.data) {
            if (response.data.success) {
                extractedContent = response.data;
                showContentPreview(response.data);
                showStatus('正文提取成功', 'success');
            }
            else {
                showStatus(response.data.error || '提取失败', 'error');
            }
        }
        else {
            showStatus(response.error || '提取失败', 'error');
        }
    }
    catch (error) {
        showStatus('提取时发生错误', 'error');
    }
    finally {
        extractBtn.disabled = false;
        extractBtn.innerHTML = '<span class="btn-icon">📄</span>提取正文';
    }
}
function showContentPreview(content) {
    exportSection.style.display = 'block';
    const previewText = content.content.length > 300
        ? content.content.substring(0, 300) + '...'
        : content.content;
    contentPreview.textContent = previewText;
    charCount.textContent = `${content.content.length} 字`;
}
async function highlightKeyword() {
    const keyword = keywordInput.value.trim();
    if (!keyword) {
        showStatus('请输入关键词', 'error');
        return;
    }
    highlightBtn.disabled = true;
    try {
        const payload = {
            keyword,
            config: {
                color: '#000000',
                backgroundColor: '#ffeb3b'
            }
        };
        const response = await sendMessage('HIGHLIGHT_KEYWORD', payload);
        if (response.success) {
            showStatus(`已高亮 ${response.data?.count || 0} 处`, 'success');
        }
        else {
            showStatus(response.error || '高亮失败', 'error');
        }
    }
    catch (error) {
        showStatus('高亮时发生错误', 'error');
    }
    finally {
        highlightBtn.disabled = false;
    }
}
async function clearHighlight() {
    try {
        const response = await sendMessage('CLEAR_HIGHLIGHT');
        if (response.success) {
            showStatus('已清除高亮', 'success');
        }
        else {
            showStatus(response.error || '清除失败', 'error');
        }
    }
    catch (error) {
        showStatus('清除时发生错误', 'error');
    }
}
async function copyAsMarkdown() {
    if (!extractedContent) {
        showStatus('请先提取正文', 'error');
        return;
    }
    copyMdBtn.disabled = true;
    try {
        const markdown = convertToMarkdown(extractedContent);
        await navigator.clipboard.writeText(markdown);
        showStatus('已复制到剪贴板', 'success');
    }
    catch (error) {
        showStatus('复制失败', 'error');
    }
    finally {
        copyMdBtn.disabled = false;
    }
}
async function saveAsMarkdown() {
    if (!extractedContent) {
        showStatus('请先提取正文', 'error');
        return;
    }
    saveMdBtn.disabled = true;
    try {
        const markdown = convertToMarkdown(extractedContent);
        const filename = generateFilename(extractedContent.title);
        const payload = {
            content: markdown,
            filename,
            mimeType: 'text/markdown'
        };
        const response = await chrome.runtime.sendMessage({
            type: 'DOWNLOAD_FILE',
            payload
        });
        if (response.success) {
            showStatus('文件已保存', 'success');
        }
        else {
            showStatus(response.error || '保存失败', 'error');
        }
    }
    catch (error) {
        showStatus('保存时发生错误', 'error');
    }
    finally {
        saveMdBtn.disabled = false;
    }
}
extractBtn.addEventListener('click', extractContent);
highlightBtn.addEventListener('click', highlightKeyword);
clearHighlightBtn.addEventListener('click', clearHighlight);
copyMdBtn.addEventListener('click', copyAsMarkdown);
saveMdBtn.addEventListener('click', saveAsMarkdown);
keywordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        highlightKeyword();
    }
});
document.addEventListener('DOMContentLoaded', loadPageInfo);
