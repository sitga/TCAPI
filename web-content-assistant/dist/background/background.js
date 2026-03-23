/**
 * Service Worker - 后台脚本
 * 处理网页加载事件、存储管理、跨模块通信
 */
/** 默认用户配置 */
const DEFAULT_CONFIG = {
    highlightColor: '#ff0000',
    highlightBackground: '#ffff00',
    defaultFormat: 'markdown',
    autoExtract: false,
};
/** 存储键名 */
const STORAGE_KEYS = {
    CONFIG: 'wca_config',
    ARTICLE_PAGES: 'wca_article_pages',
};
/**
 * 初始化扩展
 */
function initialize() {
    console.log('[Web Content Assistant] Service Worker 初始化');
    // 安装时初始化配置
    chrome.runtime.onInstalled.addListener(handleInstall);
    // 监听标签页更新
    chrome.tabs.onUpdated.addListener(handleTabUpdated);
    // 监听来自内容脚本和弹出窗口的消息
    chrome.runtime.onMessage.addListener(handleMessage);
}
/**
 * 处理安装事件
 */
function handleInstall(details) {
    console.log('[Web Content Assistant] 扩展已安装', details.reason);
    // 初始化默认配置
    chrome.storage.sync.get(STORAGE_KEYS.CONFIG, (result) => {
        if (!result[STORAGE_KEYS.CONFIG]) {
            chrome.storage.sync.set({ [STORAGE_KEYS.CONFIG]: DEFAULT_CONFIG }, () => {
                console.log('[Web Content Assistant] 默认配置已保存');
            });
        }
    });
    // 初始化文章页面记录
    chrome.storage.local.get(STORAGE_KEYS.ARTICLE_PAGES, (result) => {
        if (!result[STORAGE_KEYS.ARTICLE_PAGES]) {
            chrome.storage.local.set({ [STORAGE_KEYS.ARTICLE_PAGES]: {} });
        }
    });
}
/**
 * 处理标签页更新
 */
function handleTabUpdated(tabId, changeInfo, tab) {
    // 只在页面完成加载时处理
    if (changeInfo.status !== 'complete' || !tab.url) {
        return;
    }
    // 跳过非HTTP页面
    if (!tab.url.startsWith('http://') && !tab.url.startsWith('https://')) {
        return;
    }
    console.log('[Web Content Assistant] 页面加载完成:', tab.url);
    // 检查是否为文章页面
    checkIsArticlePage(tabId, tab.url);
}
/**
 * 检查页面是否为文章类型
 */
async function checkIsArticlePage(tabId, url) {
    try {
        // 注入脚本检查页面类型
        const results = await chrome.scripting.executeScript({
            target: { tabId },
            func: detectArticlePage,
        });
        if (results && results[0] && results[0].result) {
            const isArticle = results[0].result;
            // 记录文章页面
            if (isArticle) {
                recordArticlePage(url);
                console.log('[Web Content Assistant] 检测到文章页面:', url);
            }
        }
    }
    catch (error) {
        console.error('[Web Content Assistant] 检查页面类型失败:', error);
    }
}
/**
 * 在页面上下文中执行的检测函数
 */
function detectArticlePage() {
    // 检查常见的文章标识
    const articleSelectors = [
        'article',
        '[role="article"]',
        '.article',
        '.post',
        '.entry',
        '.blog-post',
        '.news-article',
        '.story',
        '.content-area',
        'main',
    ];
    for (const selector of articleSelectors) {
        const element = document.querySelector(selector);
        if (element) {
            // 检查内容长度
            const text = element.textContent || '';
            if (text.length > 500) {
                return true;
            }
        }
    }
    // 检查段落数量
    const paragraphs = document.querySelectorAll('p');
    let totalText = '';
    paragraphs.forEach((p) => {
        totalText += p.textContent || '';
    });
    // 如果有足够多的段落且文本量足够，可能是文章
    if (paragraphs.length >= 5 && totalText.length > 800) {
        return true;
    }
    // 检查 Open Graph 类型
    const ogType = document.querySelector('meta[property="og:type"]');
    if (ogType) {
        const content = ogType.getAttribute('content');
        if (content === 'article') {
            return true;
        }
    }
    return false;
}
/**
 * 记录文章页面
 */
function recordArticlePage(url) {
    chrome.storage.local.get(STORAGE_KEYS.ARTICLE_PAGES, (result) => {
        const pages = result[STORAGE_KEYS.ARTICLE_PAGES] || {};
        pages[url] = {
            url,
            timestamp: Date.now(),
        };
        // 只保留最近100条记录
        const urls = Object.keys(pages);
        if (urls.length > 100) {
            const oldestUrl = urls.reduce((oldest, current) => pages[oldest].timestamp < pages[current].timestamp ? oldest : current);
            delete pages[oldestUrl];
        }
        chrome.storage.local.set({ [STORAGE_KEYS.ARTICLE_PAGES]: pages });
    });
}
/**
 * 处理消息
 */
function handleMessage(message, _sender, sendResponse) {
    const msg = message;
    console.log('[Web Content Assistant] 收到消息:', msg.type);
    switch (msg.type) {
        case 'GET_CONFIG':
            handleGetConfig(sendResponse);
            return true;
        case 'SAVE_CONFIG':
            handleSaveConfig(msg.data, sendResponse);
            return true;
        case 'GET_CURRENT_TAB':
            handleGetCurrentTab(sendResponse);
            return true;
        case 'DOWNLOAD_FILE':
            handleDownloadFile(msg.data, sendResponse);
            return true;
        default:
            sendResponse({ success: false, error: '未知消息类型' });
            return false;
    }
}
/**
 * 处理获取配置请求
 */
function handleGetConfig(sendResponse) {
    chrome.storage.sync.get(STORAGE_KEYS.CONFIG, (result) => {
        const config = result[STORAGE_KEYS.CONFIG] || DEFAULT_CONFIG;
        sendResponse({ success: true, data: config });
    });
}
/**
 * 处理保存配置请求
 */
function handleSaveConfig(config, sendResponse) {
    chrome.storage.sync.set({ [STORAGE_KEYS.CONFIG]: config }, () => {
        if (chrome.runtime.lastError) {
            sendResponse({
                success: false,
                error: chrome.runtime.lastError.message,
            });
        }
        else {
            sendResponse({ success: true });
        }
    });
}
/**
 * 处理获取当前标签页请求
 */
async function handleGetCurrentTab(sendResponse) {
    try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tabs.length > 0 && tabs[0]) {
            const tab = tabs[0];
            const pageInfo = {
                title: tab.title || '',
                url: tab.url || '',
                isArticle: false,
            };
            // 检查是否为已记录的文章页面
            const result = await chrome.storage.local.get(STORAGE_KEYS.ARTICLE_PAGES);
            const pages = result[STORAGE_KEYS.ARTICLE_PAGES] || {};
            pageInfo.isArticle = !!pages[tab.url || ''];
            sendResponse({ success: true, data: pageInfo });
        }
        else {
            sendResponse({ success: false, error: '无法获取当前标签页' });
        }
    }
    catch (error) {
        sendResponse({
            success: false,
            error: error instanceof Error ? error.message : '未知错误',
        });
    }
}
/**
 * 处理文件下载请求
 */
function handleDownloadFile(data, sendResponse) {
    const blob = new Blob([data.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({
        url: url,
        filename: data.filename,
        saveAs: true,
    }, (downloadId) => {
        URL.revokeObjectURL(url);
        if (chrome.runtime.lastError) {
            sendResponse({
                success: false,
                error: chrome.runtime.lastError.message,
            });
        }
        else {
            sendResponse({ success: true, data: { downloadId } });
        }
    });
}
// 启动初始化
initialize();
export {};
//# sourceMappingURL=background.js.map