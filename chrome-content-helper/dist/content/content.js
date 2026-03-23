// Inlined extractor module
const BLOCK_TAGS = ['P', 'DIV', 'ARTICLE', 'SECTION', 'MAIN', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TD', 'TH'];
const EXCLUDE_TAGS = ['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'APPLET', 'FORM', 'INPUT', 'BUTTON', 'SELECT', 'TEXTAREA', 'NAV', 'HEADER', 'FOOTER', 'ASIDE', 'MENU', 'MENUITEM', 'SVG'];
const EXCLUDE_CLASSES = [
    'nav', 'navigation', 'menu', 'sidebar', 'footer', 'header',
    'advertisement', 'ad-', 'ads-', 'ad_', 'adv-', 'advert',
    'comment', 'comments', 'social', 'share', 'related', 'recommend',
    'popup', 'modal', 'banner', 'promo', 'sponsor', 'sponsored',
    'taboola', 'outbrain', 'rev-content', 'related-post',
    'widget', 'sidebar-widget', 'footer-widget',
    'cookie', 'gdpr', 'privacy', 'newsletter', 'subscribe',
    'trending', 'popular', 'most-read', 'also-read',
    'author-info', 'author-bio', 'about-author',
    'tag', 'tags', 'category', 'categories',
    'breadcrumb', 'pagination', 'pager',
    'social-share', 'social-links', 'share-buttons',
    'facebook', 'twitter', 'weibo', 'wechat', 'linkedin',
    'floating', 'sticky', 'fixed-bar', 'top-bar',
    'notification', 'alert', 'toast',
    'interstitial', 'overlay', 'backdrop',
    'leaderboard', 'skyscraper', 'rectangle-ad',
    'native-ad', 'in-feed-ad', 'article-ad', 'inline-ad'
];
const EXCLUDE_IDS = [
    'nav', 'navigation', 'menu', 'sidebar', 'footer', 'header',
    'advertisement', 'comments', 'comment', 'social', 'share',
    'ad-', 'ads-', 'ad_', 'adv', 'sponsor', 'promo',
    'taboola', 'outbrain', 'related', 'recommend',
    'cookie', 'gdpr', 'privacy', 'newsletter',
    'notification', 'alert', 'popup', 'modal'
];
const EXCLUDE_SELECTORS = [
    '[class*="ad-"]', '[class*="ads-"]', '[class*="adv-"]', '[class*="advert"]',
    '[id*="ad-"]', '[id*="ads-"]', '[id*="adv-"]',
    '[data-ad]', '[data-ads]', '[data-ad-slot]', '[data-ad-unit]',
    '[data-sponsored]', '[data-promo]', '[data-native-ad]',
    '.ad-container', '.ad-wrapper', '.ad-banner', '.ad-block',
    '.adsbygoogle', '.adslot', '.ad-slot',
    '[role="complementary"]', '[role="navigation"]', '[role="banner"]',
    'aside:not(article aside)',
    '.sidebar:not(article .sidebar)',
    '.widget:not(article .widget)',
    '.related-posts', '.related-articles', '.related-content',
    '.social-share', '.share-buttons', '.social-links',
    '.author-box', '.author-info', '.about-author',
    '.newsletter-signup', '.subscribe-form',
    '.comments-area', '.comment-section', '#comments',
    '.cookie-consent', '.cookie-banner', '.gdpr-banner',
    '.taboola', '.outbrain', '.rev-content',
    '.recommended', '.trending', '.popular-posts',
    '.floating-share', '.sticky-share', '.share-bar',
    '.post-navigation', '.post-nav', '.article-nav',
    '.tags', '.tag-list', '.category-list',
    '.breadcrumb', '.breadcrumbs'
];
function isExcludedElement(element) {
    const tagName = element.tagName.toUpperCase();
    if (EXCLUDE_TAGS.includes(tagName))
        return true;
    const className = element.className.toLowerCase();
    for (const excludeClass of EXCLUDE_CLASSES) {
        if (className.includes(excludeClass))
            return true;
    }
    const id = element.id.toLowerCase();
    for (const excludeId of EXCLUDE_IDS) {
        if (id.includes(excludeId))
            return true;
    }
    for (const selector of EXCLUDE_SELECTORS) {
        try {
            if (element.matches(selector))
                return true;
        }
        catch {
            // 忽略无效选择器
        }
    }
    return false;
}
function getTextDensity(element) {
    const text = element.textContent || '';
    const textLength = text.trim().length;
    const htmlLength = element.innerHTML.length;
    return htmlLength > 0 ? textLength / htmlLength : 0;
}
function getLinkDensity(element) {
    const links = element.querySelectorAll('a');
    const linkTextLength = Array.from(links).reduce((sum, link) => sum + (link.textContent?.length || 0), 0);
    const totalTextLength = (element.textContent?.length || 0);
    return totalTextLength > 0 ? linkTextLength / totalTextLength : 0;
}
function countParagraphs(element) {
    return element.querySelectorAll('p').length;
}
function countTextLength(element) {
    return (element.textContent || '').trim().length;
}
function scoreElement(element) {
    if (isExcludedElement(element))
        return 0;
    let score = 0;
    const tagName = element.tagName.toUpperCase();
    if (tagName === 'ARTICLE')
        score += 50;
    if (tagName === 'MAIN')
        score += 40;
    if (tagName === 'SECTION')
        score += 20;
    if (tagName === 'DIV')
        score += 10;
    const className = element.className.toLowerCase();
    if (className.includes('article') || className.includes('post') || className.includes('content') || className.includes('entry')) {
        score += 30;
    }
    if (className.includes('main'))
        score += 25;
    if (className.includes('text') || className.includes('body'))
        score += 20;
    const id = element.id.toLowerCase();
    if (id.includes('article') || id.includes('post') || id.includes('content') || id.includes('entry')) {
        score += 30;
    }
    if (id.includes('main') || id.includes('body'))
        score += 25;
    const textLength = countTextLength(element);
    score += Math.min(textLength / 10, 100);
    const paragraphCount = countParagraphs(element);
    score += paragraphCount * 10;
    const textDensity = getTextDensity(element);
    score += textDensity * 20;
    const linkDensity = getLinkDensity(element);
    score -= linkDensity * 50;
    return Math.max(0, score);
}
function findBestContentContainer() {
    const article = document.querySelector('article');
    if (article && countTextLength(article) > 200) {
        return article;
    }
    const main = document.querySelector('main');
    if (main && countTextLength(main) > 200) {
        return main;
    }
    const contentSelectors = [
        '[itemprop="articleBody"]',
        '[itemprop="article"]',
        '.article-content',
        '.post-content',
        '.entry-content',
        '.article-body',
        '.post-body',
        '.content-body',
        '.article-text',
        '.post-text',
        '#article-content',
        '#post-content',
        '#entry-content',
        '.main-content',
        '#main-content'
    ];
    for (const selector of contentSelectors) {
        const el = document.querySelector(selector);
        if (el && countTextLength(el) > 200) {
            return el;
        }
    }
    const candidates = document.querySelectorAll('div, section, article, main');
    let bestElement = null;
    let bestScore = 0;
    candidates.forEach(element => {
        const score = scoreElement(element);
        if (score > bestScore) {
            bestScore = score;
            bestElement = element;
        }
    });
    return bestElement;
}
function extractImages(container) {
    const images = [];
    const imgElements = container.querySelectorAll('img');
    imgElements.forEach(img => {
        const src = img.src || img.getAttribute('data-src') || img.getAttribute('data-original') || '';
        if (src && !src.startsWith('data:') && !src.includes('avatar') && !src.includes('icon') && !src.includes('logo')) {
            const width = img.naturalWidth || img.width || 0;
            const height = img.naturalHeight || img.height || 0;
            if (width >= 100 || height >= 100) {
                images.push({
                    src: src,
                    alt: img.alt || '',
                    width: width,
                    height: height
                });
            }
        }
    });
    return images;
}
function cleanContent(container) {
    const clone = container.cloneNode(true);
    const allExcludeSelectors = [
        'script', 'style', 'noscript', 'iframe', 'object', 'embed', 'applet',
        'nav', 'header', 'footer', 'aside', 'form', 'input', 'button', 'select', 'textarea',
        'svg', 'canvas', 'video', 'audio', 'map', 'source',
        '[class*="ad-"]', '[class*="ads-"]', '[class*="adv-"]', '[class*="advert"]',
        '[id*="ad-"]', '[id*="ads-"]', '[id*="adv-"]',
        '[data-ad]', '[data-ads]', '[data-ad-slot]', '[data-ad-unit]',
        '.advertisement', '.ad', '.ads', '.adv', '.advert',
        '.sidebar', '.widget', '.related', '.recommend', '.trending',
        '.social', '.share', '.share-buttons', '.social-share',
        '.comment', '.comments', '#comments',
        '.author-box', '.author-info', '.about-author',
        '.newsletter', '.subscribe', '.signup',
        '.cookie', '.gdpr', '.privacy',
        '.taboola', '.outbrain', '.rev-content',
        '.popup', '.modal', '.overlay',
        '.breadcrumb', '.pagination', '.tags', '.tag-list',
        '[role="navigation"]', '[role="banner"]', '[role="complementary"]'
    ];
    allExcludeSelectors.forEach(selector => {
        try {
            clone.querySelectorAll(selector).forEach(el => el.remove());
        }
        catch {
            // 忽略无效选择器
        }
    });
    clone.querySelectorAll('a').forEach(link => {
        const href = link.getAttribute('href');
        const text = link.textContent || '';
        if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
            const span = document.createElement('span');
            span.textContent = text;
            span.setAttribute('data-href', href);
            link.replaceWith(span);
        }
    });
    let html = clone.innerHTML;
    html = html.replace(/<br\s*\/?>/gi, '\n');
    html = html.replace(/<\/p>/gi, '</p>\n\n');
    html = html.replace(/<\/div>/gi, '</div>\n');
    html = html.replace(/<\/h[1-6]>/gi, '\n\n');
    html = html.replace(/<li/gi, '\n<li');
    html = html.replace(/<[^>]+>/g, '');
    html = html.replace(/&nbsp;/g, ' ');
    html = html.replace(/&amp;/g, '&');
    html = html.replace(/&lt;/g, '<');
    html = html.replace(/&gt;/g, '>');
    html = html.replace(/&quot;/g, '"');
    html = html.replace(/&#39;/g, "'");
    html = html.replace(/&ldquo;/g, '"');
    html = html.replace(/&rdquo;/g, '"');
    html = html.replace(/&lsquo;/g, "'");
    html = html.replace(/&rsquo;/g, "'");
    html = html.replace(/&mdash;/g, '—');
    html = html.replace(/&ndash;/g, '–');
    html = html.replace(/&hellip;/g, '...');
    html = html.replace(/\n{3,}/g, '\n\n');
    html = html.replace(/[ \t]+/g, ' ');
    html = html.trim();
    return html;
}
function extractContent() {
    try {
        const title = document.title || '无标题';
        const container = findBestContentContainer();
        if (!container) {
            return {
                title,
                content: '',
                images: [],
                success: false,
                error: '无法识别页面正文内容'
            };
        }
        const content = cleanContent(container);
        const images = extractImages(container);
        if (content.length < 100) {
            return {
                title,
                content: '',
                images: [],
                success: false,
                error: '提取的正文内容过短，可能不是文章页面'
            };
        }
        return {
            title,
            content,
            images,
            success: true
        };
    }
    catch (error) {
        return {
            title: document.title || '无标题',
            content: '',
            images: [],
            success: false,
            error: `提取正文时发生错误: ${error instanceof Error ? error.message : '未知错误'}`
        };
    }
}
function calculateReadingTime(text) {
    const wordsPerMinute = 200;
    const chineseCharsPerMinute = 400;
    const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
    const chineseMinutes = chineseChars / chineseCharsPerMinute;
    const englishMinutes = englishWords / wordsPerMinute;
    return Math.max(1, Math.ceil(chineseMinutes + englishMinutes));
}
function getPageInfo() {
    const bodyText = document.body.innerText || '';
    const readingTime = calculateReadingTime(bodyText);
    return {
        title: document.title || '无标题',
        url: window.location.href,
        readingTime
    };
}
function isArticlePage() {
    const articleIndicators = [
        'article', 'post', 'blog', 'news', 'story', 'entry', 'content'
    ];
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


// Content script

const HIGHLIGHT_CLASS = 'chrome-content-helper-highlight';
let highlightedElements = [];
function handleGetPageInfo() {
    const pageInfo = getPageInfo();
    return { success: true, data: pageInfo };
}
function handleExtractContent() {
    const content = extractContent();
    return { success: true, data: content };
}
function handleHighlightKeyword(payload) {
    if (!payload?.keyword) {
        return { success: false, error: '关键词不能为空' };
    }
    clearHighlights();
    const keyword = payload.keyword.trim();
    if (!keyword) {
        return { success: false, error: '关键词不能为空' };
    }
    const config = payload.config || {
        color: '#000',
        backgroundColor: '#ffeb3b'
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: (node) => {
            const parent = node.parentElement;
            if (!parent)
                return NodeFilter.FILTER_REJECT;
            const tagName = parent.tagName.toLowerCase();
            if (['script', 'style', 'noscript', 'iframe', 'textarea', 'input'].includes(tagName)) {
                return NodeFilter.FILTER_REJECT;
            }
            if (parent.classList.contains(HIGHLIGHT_CLASS)) {
                return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
        }
    });
    const textNodes = [];
    while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.textContent && node.textContent.toLowerCase().includes(keyword.toLowerCase())) {
            textNodes.push(node);
        }
    }
    textNodes.forEach(textNode => {
        const text = textNode.textContent || '';
        const lowerText = text.toLowerCase();
        const lowerKeyword = keyword.toLowerCase();
        const parts = [];
        let lastIndex = 0;
        let index = lowerText.indexOf(lowerKeyword);
        while (index !== -1) {
            if (index > lastIndex) {
                parts.push({ text: text.substring(lastIndex, index), isMatch: false });
            }
            parts.push({ text: text.substring(index, index + keyword.length), isMatch: true });
            lastIndex = index + keyword.length;
            index = lowerText.indexOf(lowerKeyword, lastIndex);
        }
        if (lastIndex < text.length) {
            parts.push({ text: text.substring(lastIndex), isMatch: false });
        }
        if (parts.length > 0) {
            const fragment = document.createDocumentFragment();
            parts.forEach(part => {
                if (part.isMatch) {
                    const span = document.createElement('span');
                    span.className = HIGHLIGHT_CLASS;
                    span.textContent = part.text;
                    span.style.color = config.color;
                    span.style.backgroundColor = config.backgroundColor;
                    span.style.padding = '0 2px';
                    span.style.borderRadius = '2px';
                    fragment.appendChild(span);
                    highlightedElements.push(span);
                }
                else {
                    fragment.appendChild(document.createTextNode(part.text));
                }
            });
            textNode.parentNode?.replaceChild(fragment, textNode);
        }
    });
    return {
        success: true,
        data: { count: highlightedElements.length }
    };
}
function clearHighlights() {
    highlightedElements.forEach(el => {
        const parent = el.parentNode;
        if (parent) {
            const textNode = document.createTextNode(el.textContent || '');
            parent.replaceChild(textNode, el);
            parent.normalize();
        }
    });
    highlightedElements = [];
}
function handleClearHighlight() {
    clearHighlights();
    return { success: true };
}
function handleCheckArticle() {
    const isArticle = isArticlePage();
    return { success: true, data: { isArticle } };
}
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    switch (message.type) {
        case 'GET_PAGE_INFO':
            sendResponse(handleGetPageInfo());
            break;
        case 'EXTRACT_CONTENT':
            sendResponse(handleExtractContent());
            break;
        case 'HIGHLIGHT_KEYWORD':
            sendResponse(handleHighlightKeyword(message.payload));
            break;
        case 'CLEAR_HIGHLIGHT':
            sendResponse(handleClearHighlight());
            break;
        case 'CHECK_ARTICLE':
            sendResponse(handleCheckArticle());
            break;
        default:
            sendResponse({ success: false, error: '未知的消息类型' });
    }
    return true;
});
console.log('网页内容助手 - Content Script 已加载');
