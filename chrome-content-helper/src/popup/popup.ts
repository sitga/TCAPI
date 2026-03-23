import { ExtractedContent, Message, MessageResponse, HighlightPayload, DownloadPayload } from '../types';
import { convertToMarkdown, generateFilename } from '../utils/markdown';

let extractedContent: ExtractedContent | null = null;

const pageTitleEl = document.getElementById('pageTitle') as HTMLElement;
const pageUrlEl = document.getElementById('pageUrl') as HTMLElement;
const readingTimeEl = document.getElementById('readingTime') as HTMLElement;
const extractBtn = document.getElementById('extractBtn') as HTMLButtonElement;
const keywordInput = document.getElementById('keywordInput') as HTMLInputElement;
const highlightBtn = document.getElementById('highlightBtn') as HTMLButtonElement;
const clearHighlightBtn = document.getElementById('clearHighlightBtn') as HTMLButtonElement;
const exportSection = document.getElementById('exportSection') as HTMLElement;
const contentPreview = document.getElementById('contentPreview') as HTMLElement;
const charCount = document.getElementById('charCount') as HTMLElement;
const copyMdBtn = document.getElementById('copyMdBtn') as HTMLButtonElement;
const saveMdBtn = document.getElementById('saveMdBtn') as HTMLButtonElement;
const statusBar = document.getElementById('statusBar') as HTMLElement;

function showStatus(message: string, type: 'success' | 'error' | 'info'): void {
  statusBar.textContent = message;
  statusBar.className = `status-bar ${type}`;
  setTimeout(() => {
    statusBar.className = 'status-bar';
  }, 3000);
}

async function sendMessage<T>(type: string, payload?: unknown): Promise<MessageResponse<T>> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    return { success: false, error: '无法获取当前标签页' };
  }
  
  const message: Message = { type: type as Message['type'], payload };
  const response = await chrome.tabs.sendMessage(tab.id, message);
  return response as MessageResponse<T>;
}

async function loadPageInfo(): Promise<void> {
  try {
    const response = await sendMessage<{ title: string; url: string; readingTime: number }>('GET_PAGE_INFO');
    
    if (response.success && response.data) {
      pageTitleEl.textContent = response.data.title || '无标题';
      pageUrlEl.textContent = response.data.url || '无地址';
      pageUrlEl.title = response.data.url || '';
      readingTimeEl.textContent = `约 ${response.data.readingTime} 分钟`;
    } else {
      pageTitleEl.textContent = '获取失败';
      pageUrlEl.textContent = '获取失败';
      readingTimeEl.textContent = '未知';
    }
  } catch (error) {
    pageTitleEl.textContent = '获取失败';
    pageUrlEl.textContent = '获取失败';
    readingTimeEl.textContent = '未知';
  }
}

async function extractContent(): Promise<void> {
  extractBtn.disabled = true;
  extractBtn.textContent = '提取中...';
  
  try {
    const response = await sendMessage<ExtractedContent>('EXTRACT_CONTENT');
    
    if (response.success && response.data) {
      if (response.data.success) {
        extractedContent = response.data;
        showContentPreview(response.data);
        showStatus('正文提取成功', 'success');
      } else {
        showStatus(response.data.error || '提取失败', 'error');
      }
    } else {
      showStatus(response.error || '提取失败', 'error');
    }
  } catch (error) {
    showStatus('提取时发生错误', 'error');
  } finally {
    extractBtn.disabled = false;
    extractBtn.innerHTML = '<span class="btn-icon">📄</span>提取正文';
  }
}

function showContentPreview(content: ExtractedContent): void {
  exportSection.style.display = 'block';
  
  const previewText = content.content.length > 300 
    ? content.content.substring(0, 300) + '...' 
    : content.content;
  contentPreview.textContent = previewText;
  charCount.textContent = `${content.content.length} 字`;
}

async function highlightKeyword(): Promise<void> {
  const keyword = keywordInput.value.trim();
  if (!keyword) {
    showStatus('请输入关键词', 'error');
    return;
  }
  
  highlightBtn.disabled = true;
  
  try {
    const payload: HighlightPayload = {
      keyword,
      config: {
        color: '#000000',
        backgroundColor: '#ffeb3b'
      }
    };
    
    const response = await sendMessage<{ count: number }>('HIGHLIGHT_KEYWORD', payload);
    
    if (response.success) {
      showStatus(`已高亮 ${response.data?.count || 0} 处`, 'success');
    } else {
      showStatus(response.error || '高亮失败', 'error');
    }
  } catch (error) {
    showStatus('高亮时发生错误', 'error');
  } finally {
    highlightBtn.disabled = false;
  }
}

async function clearHighlight(): Promise<void> {
  try {
    const response = await sendMessage('CLEAR_HIGHLIGHT');
    
    if (response.success) {
      showStatus('已清除高亮', 'success');
    } else {
      showStatus(response.error || '清除失败', 'error');
    }
  } catch (error) {
    showStatus('清除时发生错误', 'error');
  }
}

async function copyAsMarkdown(): Promise<void> {
  if (!extractedContent) {
    showStatus('请先提取正文', 'error');
    return;
  }
  
  copyMdBtn.disabled = true;
  
  try {
    const markdown = convertToMarkdown(extractedContent);
    await navigator.clipboard.writeText(markdown);
    showStatus('已复制到剪贴板', 'success');
  } catch (error) {
    showStatus('复制失败', 'error');
  } finally {
    copyMdBtn.disabled = false;
  }
}

async function saveAsMarkdown(): Promise<void> {
  if (!extractedContent) {
    showStatus('请先提取正文', 'error');
    return;
  }
  
  saveMdBtn.disabled = true;
  
  try {
    const markdown = convertToMarkdown(extractedContent);
    const filename = generateFilename(extractedContent.title);
    
    const payload: DownloadPayload = {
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
    } else {
      showStatus(response.error || '保存失败', 'error');
    }
  } catch (error) {
    showStatus('保存时发生错误', 'error');
  } finally {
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
