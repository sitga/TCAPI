const DEFAULT_CONFIG = {
    highlightColor: '#000000',
    highlightBgColor: '#ffeb3b',
    defaultExportFormat: 'markdown',
    autoDetectArticle: true
};
async function getConfig() {
    try {
        const result = await chrome.storage.sync.get('userConfig');
        return { ...DEFAULT_CONFIG, ...result.userConfig };
    }
    catch {
        return DEFAULT_CONFIG;
    }
}
async function setConfig(config) {
    const currentConfig = await getConfig();
    const newConfig = { ...currentConfig, ...config };
    await chrome.storage.sync.set({ userConfig: newConfig });
}
async function downloadFile(payload) {
    const blob = new Blob([payload.content], { type: payload.mimeType });
    const url = URL.createObjectURL(blob);
    await chrome.downloads.download({
        url: url,
        filename: payload.filename,
        saveAs: true
    });
}
chrome.runtime.onInstalled.addListener(async () => {
    await setConfig(DEFAULT_CONFIG);
    console.log('网页内容助手已安装');
});
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        const config = await getConfig();
        if (config.autoDetectArticle) {
            try {
                const results = await chrome.scripting.executeScript({
                    target: { tabId },
                    func: () => {
                        const articleIndicators = ['article', 'post', 'blog', 'news', 'story', 'entry'];
                        const url = window.location.href.toLowerCase();
                        const pathname = window.location.pathname.toLowerCase();
                        for (const indicator of articleIndicators) {
                            if (url.includes(indicator) || pathname.includes(indicator)) {
                                return true;
                            }
                        }
                        const metaTags = document.querySelectorAll('meta[property="og:type"], meta[name="og:type"]');
                        const metaArray = Array.from(metaTags);
                        for (let i = 0; i < metaArray.length; i++) {
                            const content = metaArray[i].getAttribute('content')?.toLowerCase() || '';
                            if (content === 'article')
                                return true;
                        }
                        const articleElement = document.querySelector('article, [role="article"]');
                        if (articleElement)
                            return true;
                        const bodyText = document.body.innerText || '';
                        const paragraphCount = document.querySelectorAll('p').length;
                        if (bodyText.length > 1000 && paragraphCount >= 3) {
                            return true;
                        }
                        return false;
                    }
                });
                const isArticle = results[0]?.result;
                if (isArticle) {
                    await chrome.action.setIcon({
                        tabId,
                        path: {
                            16: 'icons/icon16-active.png',
                            48: 'icons/icon48-active.png'
                        }
                    }).catch(() => { });
                    await chrome.action.setBadgeText({ tabId, text: 'A' });
                    await chrome.action.setBadgeBackgroundColor({ tabId, color: '#4CAF50' });
                }
            }
            catch (error) {
                console.log('检测文章页面失败:', error);
            }
        }
    }
});
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    switch (message.type) {
        case 'GET_CONFIG':
            getConfig().then(config => {
                sendResponse({ success: true, data: config });
            });
            return true;
        case 'SET_CONFIG':
            setConfig(message.payload).then(() => {
                sendResponse({ success: true });
            }).catch(error => {
                sendResponse({ success: false, error: error.message });
            });
            return true;
        case 'DOWNLOAD_FILE':
            downloadFile(message.payload).then(() => {
                sendResponse({ success: true });
            }).catch(error => {
                sendResponse({ success: false, error: error.message });
            });
            return true;
        default:
            sendResponse({ success: false, error: '未知的消息类型' });
            return false;
    }
});
console.log('网页内容助手 - Service Worker 已启动');
export {};
