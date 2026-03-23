/**
 * Content Script - 页面内容脚本
 * 注入当前页面，执行DOM操作、正文提取、关键词高亮
 */
/**
 * 内容提取器类
 * 实现智能正文提取算法
 */
class ContentExtractor {
    /**
     * 提取页面正文内容
     */
    extract() {
        try {
            const title = this.extractTitle();
            const url = window.location.href;
            // 首先尝试使用语义化标签
            let contentElement = this.findSemanticContent();
            // 如果没有找到，使用算法提取
            if (!contentElement) {
                contentElement = this.extractByAlgorithm();
            }
            if (!contentElement) {
                return {
                    title,
                    url,
                    contentHtml: '',
                    contentText: '',
                    readingTime: 0,
                    images: [],
                    success: false,
                    error: '无法识别页面正文内容',
                };
            }
            const contentHtml = this.cleanContent(contentElement);
            const contentText = this.htmlToText(contentHtml);
            const readingTime = this.calculateReadingTime(contentText);
            const images = this.extractImages(contentElement);
            return {
                title,
                url,
                contentHtml,
                contentText,
                readingTime,
                images,
                success: true,
            };
        }
        catch (error) {
            return {
                title: document.title,
                url: window.location.href,
                contentHtml: '',
                contentText: '',
                readingTime: 0,
                images: [],
                success: false,
                error: error instanceof Error ? error.message : '提取失败',
            };
        }
    }
    /**
     * 提取页面标题
     */
    extractTitle() {
        // 优先使用 Open Graph 标题
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) {
            const content = ogTitle.getAttribute('content');
            if (content)
                return content.trim();
        }
        // 其次使用文章标题标签
        const h1 = document.querySelector('h1');
        if (h1) {
            const text = h1.textContent?.trim();
            if (text)
                return text;
        }
        // 使用页面标题
        return document.title.trim();
    }
    /**
     * 查找语义化内容区域
     */
    findSemanticContent() {
        const selectors = [
            'article',
            '[role="article"]',
            'main',
            '.article',
            '.post-content',
            '.entry-content',
            '.blog-post',
            '.news-article',
            '.story',
            '.content',
            '#content',
            '.post',
            '.entry',
        ];
        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element && this.isValidContent(element)) {
                return element;
            }
        }
        return null;
    }
    /**
     * 使用算法提取内容
     * 基于文本密度和链接密度评分
     */
    extractByAlgorithm() {
        const candidates = [];
        const elements = document.querySelectorAll('div, section, article, main, td');
        elements.forEach((element) => {
            const score = this.calculateElementScore(element);
            if (score.textLength > ContentExtractor.MIN_CONTENT_LENGTH) {
                candidates.push({
                    element,
                    score: score.score,
                    textLength: score.textLength,
                    linkDensity: score.linkDensity,
                });
            }
        });
        // 按评分排序
        candidates.sort((a, b) => b.score - a.score);
        if (candidates.length === 0) {
            return null;
        }
        // 返回得分最高的元素
        return candidates[0].element;
    }
    /**
     * 计算元素评分
     */
    calculateElementScore(element) {
        const text = element.textContent || '';
        const textLength = text.trim().length;
        // 计算链接密度
        const links = element.querySelectorAll('a');
        let linkTextLength = 0;
        links.forEach((link) => {
            linkTextLength += (link.textContent || '').length;
        });
        const linkDensity = textLength > 0 ? linkTextLength / textLength : 0;
        // 基础分数
        let score = textLength;
        // 根据标签类型加分
        const tagName = element.tagName.toLowerCase();
        const tagBonus = {
            article: 50,
            main: 40,
            section: 20,
            div: 10,
        };
        score += tagBonus[tagName] || 0;
        // 根据class名加分
        const className = element.className.toString().toLowerCase();
        const classBonus = [
            'article',
            'content',
            'post',
            'entry',
            'story',
            'text',
            'body',
        ];
        classBonus.forEach((keyword) => {
            if (className.includes(keyword)) {
                score += 30;
            }
        });
        // 根据段落数量加分
        const paragraphs = element.querySelectorAll('p');
        score += paragraphs.length * 20;
        // 链接密度惩罚
        if (linkDensity > 0.3) {
            score *= 0.5;
        }
        return { score, textLength, linkDensity };
    }
    /**
     * 检查内容是否有效
     */
    isValidContent(element) {
        const text = element.textContent || '';
        const paragraphs = element.querySelectorAll('p');
        return (text.trim().length >= ContentExtractor.MIN_CONTENT_LENGTH &&
            paragraphs.length >= ContentExtractor.MIN_PARAGRAPH_COUNT);
    }
    /**
     * 清理内容
     */
    cleanContent(element) {
        // 克隆元素以避免修改原页面
        const clone = element.cloneNode(true);
        // 移除不需要的元素
        const removeSelectors = [
            'script',
            'style',
            'nav',
            'header',
            'footer',
            'aside',
            '.advertisement',
            '.ad',
            '.ads',
            '.social-share',
            '.comments',
            '.related-posts',
            '.sidebar',
            '.widget',
            'iframe',
            'noscript',
        ];
        removeSelectors.forEach((selector) => {
            const elements = clone.querySelectorAll(selector);
            elements.forEach((el) => el.remove());
        });
        return clone.innerHTML;
    }
    /**
     * HTML转纯文本
     */
    htmlToText(html) {
        const temp = document.createElement('div');
        temp.innerHTML = html;
        return temp.textContent || temp.innerText || '';
    }
    /**
     * 计算阅读时间
     */
    calculateReadingTime(text) {
        // 中文阅读速度约300字/分钟，英文约200词/分钟
        const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
        const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
        const chineseTime = chineseChars / 300;
        const englishTime = englishWords / 200;
        return Math.max(1, Math.ceil(chineseTime + englishTime));
    }
    /**
     * 提取图片链接
     */
    extractImages(element) {
        const images = [];
        const imgElements = element.querySelectorAll('img');
        imgElements.forEach((img) => {
            let src = img.getAttribute('src') || img.getAttribute('data-src');
            if (src) {
                // 转换为绝对路径
                if (src.startsWith('//')) {
                    src = window.location.protocol + src;
                }
                else if (src.startsWith('/')) {
                    src = window.location.origin + src;
                }
                else if (!src.startsWith('http')) {
                    src = new URL(src, window.location.href).href;
                }
                // 过滤掉小图标和追踪像素
                const width = parseInt(img.getAttribute('width') || '0', 10);
                const height = parseInt(img.getAttribute('height') || '0', 10);
                if ((width === 0 || width > 100) && (height === 0 || height > 100)) {
                    images.push(src);
                }
            }
        });
        return [...new Set(images)]; // 去重
    }
}
ContentExtractor.MIN_CONTENT_LENGTH = 200;
ContentExtractor.MIN_PARAGRAPH_COUNT = 3;
/**
 * 关键词高亮器
 */
class KeywordHighlighter {
    constructor() {
        this.highlightClass = 'wca-highlight';
    }
    /**
     * 高亮关键词
     */
    highlight(keywords, color = '#ff0000', backgroundColor = '#ffff00') {
        if (!keywords.length)
            return;
        // 先清除之前的高亮
        this.clear();
        // 创建高亮样式
        this.injectStyles(color, backgroundColor);
        // 高亮每个关键词
        keywords.forEach((keyword) => {
            if (keyword.trim()) {
                this.highlightKeyword(keyword.trim());
            }
        });
    }
    /**
     * 清除高亮
     */
    clear() {
        const highlights = document.querySelectorAll(`.${this.highlightClass}`);
        highlights.forEach((highlight) => {
            const parent = highlight.parentNode;
            if (parent) {
                parent.replaceChild(document.createTextNode(highlight.textContent || ''), highlight);
                parent.normalize();
            }
        });
        // 移除样式
        const style = document.getElementById('wca-highlight-style');
        if (style) {
            style.remove();
        }
    }
    /**
     * 注入高亮样式
     */
    injectStyles(color, backgroundColor) {
        const existingStyle = document.getElementById('wca-highlight-style');
        if (existingStyle)
            return;
        const style = document.createElement('style');
        style.id = 'wca-highlight-style';
        style.textContent = `
      .${this.highlightClass} {
        color: ${color} !important;
        background-color: ${backgroundColor} !important;
        padding: 2px 4px !important;
        border-radius: 3px !important;
        font-weight: bold !important;
      }
    `;
        document.head.appendChild(style);
    }
    /**
     * 高亮单个关键词
     */
    highlightKeyword(keyword) {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        const nodesToHighlight = [];
        let node;
        while ((node = walker.nextNode())) {
            if (node.textContent &&
                node.textContent.toLowerCase().includes(keyword.toLowerCase())) {
                // 检查是否在脚本或样式标签内
                const parent = node.parentElement;
                if (parent &&
                    !parent.closest('script') &&
                    !parent.closest('style') &&
                    !parent.classList.contains(this.highlightClass)) {
                    nodesToHighlight.push(node);
                }
            }
        }
        nodesToHighlight.forEach((textNode) => {
            this.highlightTextNode(textNode, keyword);
        });
    }
    /**
     * 高亮文本节点
     */
    highlightTextNode(textNode, keyword) {
        const text = textNode.textContent || '';
        const lowerText = text.toLowerCase();
        const lowerKeyword = keyword.toLowerCase();
        const index = lowerText.indexOf(lowerKeyword);
        if (index === -1)
            return;
        const before = text.substring(0, index);
        const match = text.substring(index, index + keyword.length);
        const after = text.substring(index + keyword.length);
        const fragment = document.createDocumentFragment();
        if (before) {
            fragment.appendChild(document.createTextNode(before));
        }
        const highlight = document.createElement('span');
        highlight.className = this.highlightClass;
        highlight.textContent = match;
        fragment.appendChild(highlight);
        if (after) {
            // 递归处理剩余文本
            const afterNode = document.createTextNode(after);
            fragment.appendChild(afterNode);
        }
        const parent = textNode.parentNode;
        if (parent) {
            parent.replaceChild(fragment, textNode);
            // 如果有后续文本，继续处理
            if (after) {
                const newNodes = parent.childNodes;
                for (let i = 0; i < newNodes.length; i++) {
                    const node = newNodes[i];
                    if (node.nodeType === Node.TEXT_NODE &&
                        node.textContent === after) {
                        this.highlightTextNode(node, keyword);
                        break;
                    }
                }
            }
        }
    }
}
/**
 * 检查是否为文章页面
 */
function checkIsArticlePage() {
    const features = analyzePageFeatures();
    // 有文章标签
    if (features.hasArticleTag)
        return true;
    // 有主要内容区域且文本密度高
    if (features.hasMainTag && features.textDensity > 0.5)
        return true;
    // 有内容类且段落足够多
    if (features.hasContentClass && features.paragraphCount >= 5)
        return true;
    // 文本密度高且段落多
    if (features.textDensity > 0.6 && features.paragraphCount >= 8)
        return true;
    // 检查 Open Graph 类型
    const ogType = document.querySelector('meta[property="og:type"]');
    if (ogType?.getAttribute('content') === 'article')
        return true;
    return false;
}
/**
 * 分析页面特征
 */
function analyzePageFeatures() {
    const hasArticleTag = !!document.querySelector('article');
    const hasMainTag = !!document.querySelector('main');
    const contentSelectors = [
        '.content',
        '.article',
        '.post-content',
        '.entry-content',
        '#content',
    ];
    let hasContentClass = false;
    for (const selector of contentSelectors) {
        if (document.querySelector(selector)) {
            hasContentClass = true;
            break;
        }
    }
    const articleClassSelectors = ['.article', '.post', '.entry', '.blog-post'];
    let hasArticleClass = false;
    for (const selector of articleClassSelectors) {
        if (document.querySelector(selector)) {
            hasArticleClass = true;
            break;
        }
    }
    // 计算文本密度
    const bodyText = document.body.textContent || '';
    const bodyLength = bodyText.length;
    const scriptText = Array.from(document.querySelectorAll('script'))
        .map((s) => s.textContent || '')
        .join('').length;
    const styleText = Array.from(document.querySelectorAll('style'))
        .map((s) => s.textContent || '')
        .join('').length;
    const textDensity = bodyLength > 0
        ? (bodyLength - scriptText - styleText) / bodyLength
        : 0;
    const paragraphCount = document.querySelectorAll('p').length;
    return {
        hasArticleTag,
        hasMainTag,
        hasContentClass,
        hasArticleClass,
        textDensity,
        paragraphCount,
    };
}
// 初始化内容提取器和高亮器
const extractor = new ContentExtractor();
const highlighter = new KeywordHighlighter();
/**
 * 处理消息
 */
function handleMessage(message, _sender, sendResponse) {
    console.log('[Web Content Assistant] Content Script 收到消息:', message.type);
    switch (message.type) {
        case 'EXTRACT_CONTENT':
            handleExtractContent(sendResponse);
            return true;
        case 'HIGHLIGHT_KEYWORDS':
            handleHighlightKeywords(message, sendResponse);
            return true;
        case 'CLEAR_HIGHLIGHT':
            handleClearHighlight(sendResponse);
            return true;
        case 'GET_PAGE_INFO':
            handleGetPageInfo(sendResponse);
            return true;
        case 'CHECK_IS_ARTICLE':
            handleCheckIsArticle(sendResponse);
            return true;
        default:
            sendResponse({ success: false, error: '未知消息类型' });
            return false;
    }
}
/**
 * 处理提取内容请求
 */
function handleExtractContent(sendResponse) {
    const result = extractor.extract();
    sendResponse({ success: true, data: result });
}
/**
 * 处理高亮关键词请求
 */
function handleHighlightKeywords(message, sendResponse) {
    const keywords = message.keywords || [];
    const color = message.color || '#ff0000';
    const backgroundColor = message.backgroundColor || '#ffff00';
    highlighter.highlight(keywords, color, backgroundColor);
    sendResponse({ success: true });
}
/**
 * 处理清除高亮请求
 */
function handleClearHighlight(sendResponse) {
    highlighter.clear();
    sendResponse({ success: true });
}
/**
 * 处理获取页面信息请求
 */
function handleGetPageInfo(sendResponse) {
    const info = {
        title: document.title,
        url: window.location.href,
        isArticle: checkIsArticlePage(),
    };
    sendResponse({ success: true, data: info });
}
/**
 * 处理检查是否为文章页面请求
 */
function handleCheckIsArticle(sendResponse) {
    const isArticle = checkIsArticlePage();
    sendResponse({ success: true, data: isArticle });
}
// 监听来自后台脚本和弹出窗口的消息
chrome.runtime.onMessage.addListener(handleMessage);
// 通知页面已加载
console.log('[Web Content Assistant] Content Script 已加载');
export {};
//# sourceMappingURL=content.js.map