"use strict";
const DEFAULT_SETTINGS = {
    highlightColor: '#FFFF00',
    autoExtract: false,
    markdownFormat: 'standard'
};
let detectedArticles = new Map();
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        initializeDefaultSettings();
        showWelcomeNotification();
    }
    else if (details.reason === 'update') {
        updateSettingsIfNeeded();
    }
});
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.type) {
        case 'ARTICLE_DETECTED':
            handleArticleDetected(message.payload, sender.tab);
            sendResponse({ success: true });
            break;
        case 'GET_SETTINGS':
            handleGetSettings(sendResponse);
            break;
        case 'SAVE_SETTINGS':
            handleSaveSettings(message.payload, sendResponse);
            break;
        case 'GET_DETECTED_ARTICLES':
            handleGetDetectedArticles(sendResponse);
            break;
        default:
            sendResponse({ success: false, error: '未知消息类型' });
    }
    return true;
});
chrome.webNavigation.onCompleted.addListener((details) => {
    if (details.frameId === 0) {
        checkPageForArticle(details.tabId, details.url);
    }
}, {
    url: [{ schemes: ['http', 'https'] }]
});
function initializeDefaultSettings() {
    chrome.storage.sync.set({ settings: DEFAULT_SETTINGS }, () => {
        console.log('默认设置已初始化');
    });
}
function updateSettingsIfNeeded() {
    chrome.storage.sync.get(['settings'], (result) => {
        const currentSettings = result.settings || {};
        const mergedSettings = { ...DEFAULT_SETTINGS, ...currentSettings };
        chrome.storage.sync.set({ settings: mergedSettings });
    });
}
function showWelcomeNotification() {
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.svg',
        title: '网页内容助手已安装',
        message: '感谢安装！点击扩展图标开始使用，支持正文提取、关键词高亮等功能。'
    });
}
function handleArticleDetected(payload, tab) {
    if (!tab || !tab.id)
        return;
    const articleInfo = {
        url: payload.url,
        title: payload.title,
        detectedAt: Date.now()
    };
    detectedArticles.set(payload.url, articleInfo);
    if (detectedArticles.size > 100) {
        const oldestKey = Array.from(detectedArticles.keys())[0];
        detectedArticles.delete(oldestKey);
    }
    chrome.storage.local.get(['settings'], (result) => {
        const settings = result.settings || DEFAULT_SETTINGS;
        if (settings.autoExtract) {
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: () => {
                    chrome.runtime.sendMessage({ type: 'EXTRACT_CONTENT' });
                }
            });
        }
    });
}
function handleGetSettings(sendResponse) {
    chrome.storage.sync.get(['settings'], (result) => {
        sendResponse({
            success: true,
            settings: result.settings || DEFAULT_SETTINGS
        });
    });
}
function handleSaveSettings(newSettings, sendResponse) {
    chrome.storage.sync.get(['settings'], (result) => {
        const currentSettings = result.settings || DEFAULT_SETTINGS;
        const updatedSettings = { ...currentSettings, ...newSettings };
        chrome.storage.sync.set({ settings: updatedSettings }, () => {
            sendResponse({
                success: true,
                settings: updatedSettings
            });
        });
    });
}
function handleGetDetectedArticles(sendResponse) {
    const articles = Array.from(detectedArticles.values());
    sendResponse({
        success: true,
        articles: articles.slice(-20)
    });
}
function checkPageForArticle(tabId, url) {
    const articlePatterns = [
        /\/article\//i,
        /\/post\//i,
        /\/blog\//i,
        /\/news\//i,
        /\/story\//i,
        /\.html?$/i,
        /\/p\/\d+/i,
        /-\d+\.html$/i
    ];
    const isArticleUrl = articlePatterns.some((pattern) => pattern.test(url));
    if (isArticleUrl) {
        console.log('检测到可能的文章页面:', url);
    }
}
chrome.action.onClicked.addListener((tab) => {
    console.log('扩展图标被点击:', tab.url);
});
function cleanupOldArticles() {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    detectedArticles.forEach((article, key) => {
        if (now - article.detectedAt > oneDay) {
            detectedArticles.delete(key);
        }
    });
}
setInterval(cleanupOldArticles, 60 * 60 * 1000);
console.log('Service Worker 已启动');
