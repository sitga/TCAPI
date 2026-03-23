import { calculateReadTime, getContrastColor } from './utils';
const HIGHLIGHT_CLASS = 'chrome-extension-content-highlight';
let currentHighlights = [];
// 扩展的正文选择器 - 覆盖更多网站结构
const ARTICLE_SELECTORS = [
    // 通用选择器
    'article',
    'main',
    '[role="main"]',
    '.content',
    '#content',
    '.main-content',
    '.main',
    '.content-main',
    '.content-main',
    '.body',
    '#main',
    '.main',
    '.post-content',
    '.article-content',
    '.entry-content',
    '.blog-content',
    '.news-content',
    '.post',
    '.article',
    '.blog-post',
    '.news-article',
    'section.content',
    '.article-main',
    '.post-main',
    '.detail-content',
    '.news-detail',
    '.article-detail',
    '.text-content',
    '.page-content',
    '#article-content',
    '#post-content',
    '.article_body',
    '.post_body',
    '.news_body',
    '.view-content',
    '.article-text',
    '.post-text',
    '.content-detail',
    '.article_area',
    '.post_area',
    '.news_area',
    '.content_area',
    '.article_wrapper',
    '.post_wrapper',
    '.news_wrapper',
    '.content_wrapper',
    '#detail_content',
    '.detail_main',
    '.article_container',
    '.post_container',
    '.news_container',
    '.content_container',
    '.container',
    '.wrapper',
    // 新闻网站特定选择器
    '.article-content',
    '.news_text',
    '.article_text',
    '.post_text',
    '.content',
    '.text_box',
    '.content_box',
    '.article_box',
    '.news_box',
    '.post_box',
    '.content',
    '.contenttxt',
    '.ar_main',
    '.news_main',
    '.post_main',
    '.content_news',
    '.contentarea',
    '.content_area',
    '.content',
    '.text_area',
    '.articlearea',
    '.newsarea',
    '.postarea',
    '.area',
    // 政府网站和新闻网站特定选择器
    '.pages_content',
    '.pages_detail',
    '.text',
    '.TRS_Editor',
    '.content_block',
    '.content_text',
    '.content_wrap',
    '.article-show',
    '.news-show',
    '.content-detail',
    '.content-article',
    '.detail-content',
    '#fontzoom',
    '.fontzoom',
    '.txt',
    '.textcon',
    '.text_content',
    '.article_content',
    '.news_content',
    '.post_content',
    '.content_article',
    '.content_news',
    '.content_post',
    // 环球网特定
    '.content_w980',
    '.content_w',
    '.content-left',
    '.contentLeft',
    '.article-content',
    '.contentl',
    '.content_r',
    '.content_right',
    '.contentright',
    '.contentR',
    '.contentR',
    '.contentArea',
    '.contentarea',
    '.l_content',
    '.left_content',
    '.main_news',
    '.content_news',
    '.content_news',
    '.content_0',
    '.content1',
    '.content2',
    '.content_1',
    '.content_2',
    '.content_3',
    // 其他新闻网站
    '.endText',
    '.end-text',
    '.end_content',
    '.endcontent',
    '.endContent',
    '.endtext',
    '.end_text',
    '.endText',
    '.endC',
    '.end_c',
    '.end_c',
    '.content',
    '.end',
    '.end',
    '#end',
    '.endText',
    '.endtext',
    '.end_text',
    '.endtext',
    '.end_content',
    '.endcontent',
    '.endContent',
    '.end_c',
    '.endc',
    '.endC',
    '.endc',
    '.end_c',
    '.endc',
    // 特殊属性选择器
    '[itemprop="articleBody"]',
    '[itemprop="articlebody"]',
    '[class*="article"]',
    '[class*="content"]',
    '[id*="article"]',
    '[id*="content"]',
    '[id*="Article"]',
    '[id*="Content"]',
];
// 广告和干扰元素选择器 - 更全面
const AD_SELECTORS = [
    // 基础脚本和框架
    'script',
    'style',
    'iframe',
    'noscript',
    'head',
    'header',
    'footer',
    'nav',
    'aside',
    // 广告通用类名
    '.ad',
    '.ads',
    '.gg',
    '.ggao',
    '.advert',
    '.ad-body',
    '.gg-body',
    '.advertisement',
    '.ggao',
    '.gg_top',
    '.gg_bottom',
    '.gg_left',
    '.gg_right',
    '.ggao_box',
    '.ggao_div',
    '.ggao_con',
    '.ad-container',
    '.ad-block',
    '.ad-box',
    '.ad-wrap',
    '.ad_content',
    '.ad_content_box',
    '.adsbygoogle',
    '.google-auto-placed',
    '.ap_container',
    '.adv',
    '.adv_box',
    '.adv_con',
    '.adv_list',
    '.gg_',
    '.ggdiv',
    '.ggdiv1',
    '.ggdiv2',
    '.ggdiv3',
    '.ggdiv4',
    '.ggdiv5',
    '.gg1',
    '.gg2',
    '.gg3',
    '.gg4',
    '.gg5',
    '.gg6',
    '#gg',
    '#ggao',
    '#ggdiv',
    '#ggdiv1',
    '#ggdiv2',
    '#ad',
    '#ads',
    // 浮动和固定广告
    '.float',
    '.float_gg',
    '.float_ad',
    '.fixed',
    '.fixed_ad',
    '.fixed_gg',
    '.popup',
    '.pop-up',
    '.pop_ad',
    '.pop_gg',
    '.pop_adv',
    '.float_ggao',
    '.float_ggdiv',
    '.fixed_ggao',
    '.fixed_ggdiv',
    // 侧边栏和组件
    '.sidebar',
    '.side',
    '.widget',
    '.widgets',
    '.module',
    '.mod',
    '.box',
    '.right_box',
    '.left_box',
    '.side_box',
    '.sidebar_box',
    '.sidebar-right',
    '.sidebar-left',
    '.right_sidebar',
    '.left_sidebar',
    '.sidebar_main',
    '.side_bar',
    '.side_right',
    '.side_left',
    '.widget-area',
    '.widget-area-primary',
    '#sidebar',
    '#side',
    '#widget',
    '#right',
    '#left',
    // 社交和分享
    '.social',
    '.share',
    '.share-box',
    '.share-con',
    '.share-wrap',
    '.share_to',
    '.shareto',
    '.share_icon',
    '.shareicon',
    '.social-share',
    '.social_share',
    '.bdshare',
    '.bdsharebuttonbox',
    '.jiathis',
    '.bshare',
    '.share_button',
    '.sharebtn',
    '.shareBtn',
    '.like',
    '.likes',
    '.collect',
    '.collect-box',
    // 评论
    '.comment',
    '.comments',
    '.comment-area',
    '.comment_area',
    '.comment-box',
    '.comment_box',
    '.comment-list',
    '.comment_list',
    '.comment-content',
    '.comment_content',
    '.discuz',
    '#comments',
    '#comment',
    '#discuz',
    // 相关推荐
    '.related',
    '.recommend',
    '.recommended',
    '.related-box',
    '.related-content',
    '.related-posts',
    '.related-news',
    '.related-article',
    '.hot-news',
    '.hot_news',
    '.hot-news-box',
    '.hot-news-list',
    '.click-recommend',
    '.click_recommend',
    '.guess-like',
    '.guess_like',
    '.you-like',
    '.you_like',
    '.tui-jian',
    '.tuijian',
    '.xiang-guan',
    '.xiangguan',
    '.more-read',
    '.more_read',
    '.read-more',
    '.read_more',
    '.xg-news',
    '.xg_news',
    '.xg-news-list',
    '.xgpl',
    '.related_read',
    '.relatedread',
    '.relatedRead',
    '.tj-news',
    '.tj_news',
    '.tjnews',
    '.hotnews',
    '.hot_news',
    '.hotNews',
    '.hot_news_list',
    '.hotlist',
    '.hot_list',
    '#related',
    '#recommend',
    '#tuijian',
    '#hotnews',
    // 导航菜单
    '.nav',
    '.navigation',
    '.menu',
    '.nav-box',
    '.nav_box',
    '.nav-con',
    '.nav_con',
    '.nav-wrap',
    '.nav_wrap',
    '.nav-top',
    '.nav_top',
    '.nav-bottom',
    '.nav_bottom',
    '.nav-left',
    '.nav_left',
    '.nav-right',
    '.nav_right',
    '.navbar',
    '.nav-bar',
    '.nav_bar',
    '.top-nav',
    '.top_nav',
    '.topmenu',
    '.top_menu',
    '.mainmenu',
    '.main_menu',
    '.submenu',
    '.sub_menu',
    '#nav',
    '#menu',
    '#navbar',
    // 作者和来源信息
    '.about-author',
    '.author-info',
    '.author-desc',
    '.source-info',
    '.article-info',
    '.post-info',
    '.news-info',
    '.info-box',
    '.info-con',
    '.author',
    '.author-box',
    '.author_box',
    '.source',
    '.from',
    '.editor',
    '.biaoti',
    '.subtitle',
    '.sub-title',
    '.sub_title',
    '.artInfo',
    '.info',
    '.article-info',
    '.article_info',
    '.news_info',
    '.news-info',
    '.post_info',
    '.post-info',
    '.info_art',
    '.info-art',
    '.info_news',
    '.info-news',
    // 版权和声明
    '.copy-right',
    '.copyright',
    '.statement',
    '.disclaimer',
    '.declare',
    '.copyright-area',
    '.footer',
    '.footer-box',
    '.footer_box',
    '.footer-con',
    '.footer_con',
    '.bottom',
    '.bottom-box',
    '.bottom_box',
    '#copyright',
    '#footer',
    '#bottom',
    // 标签分类
    '.tag',
    '.tags',
    '.label',
    '.labels',
    '.category',
    '.categories',
    '.cat',
    '.breadcrumb',
    '.bread-crumb',
    '.location',
    '.position',
    '.path',
    '.place',
    '.where',
    '.here',
    '.current',
    '.curr_loc',
    '.loc',
    '.pos',
    '#breadcrumb',
    '#path',
    // 工具条
    '.tool',
    '.tools',
    '.tool-box',
    '.tool-con',
    '.toolbar',
    '.tool-bar',
    '.tool_bar',
    '.tools-bar',
    '.tools_bar',
    '.action',
    '.actions',
    '.opt',
    '.opts',
    '.option',
    '.options',
    '.font-size',
    '.fontsize',
    '.text-size',
    '.textsize',
    '.zoom',
    '.fontzoom',
    '.font',
    '.print',
    '.report',
    '.feedback',
    '.error',
    '.correction',
    '.f14',
    '.f16',
    '.f18',
    '.f20',
    '.f24',
    '.font_big',
    '.font_small',
    '.font_size',
    '.fontSize',
    // 视频和音频
    'video',
    'audio',
    '.video-box',
    '.video-con',
    '.video-wrap',
    '.player',
    '.video-player',
    '.audio-player',
    '.video_list',
    '.video-area',
    '.video_area',
    '.video-box',
    '.videobox',
    '.player-box',
    '.player_box',
    // 表单和按钮
    'form',
    'button',
    'input',
    'select',
    'textarea',
    '.btn',
    '.button',
    '.submit',
    '.search',
    '.search-box',
    '.search-con',
    '.search_wrap',
    '.search_form',
    '.search-form',
    '.search-area',
    '.search_area',
    '.login',
    '.register',
    '.login-box',
    '.register-box',
    '.input-box',
    '.search_ipt',
    '.search_btn',
    '#search',
    '#btn',
    '#button',
    // 分页
    '.pagination',
    '.page-nav',
    '.page_nav',
    '.page_num',
    '.page-number',
    '.pager',
    '.pages',
    '.page-box',
    '.page_box',
    '.page_con',
    '.pagebar',
    '.page_bar',
    '.turnpage',
    '.turn_page',
    '.page-btn',
    '.page_btn',
    '.nextpage',
    '.next_page',
    '.prevpage',
    '.prev_page',
    '.uppage',
    '.downpage',
    '.pagesize',
    '.paging',
    '#page',
    '#pages',
    '#pagination',
    // 移动端特有
    '.m-gg',
    '.m-ad',
    '.m_gg',
    '.m_ad',
    '.app-download',
    '.app_down',
    '.download-app',
    '.download_app',
    '.weixin',
    '.wechat',
    '.qrcode',
    '.qr-code',
    '.code-box',
    '.code_con',
    '.mobile',
    '.wap',
    '.h5',
    '.phone',
    '.m_nav',
    '.m_header',
    '.m_footer',
    // 环球网特定广告类
    '.gg',
    '.gg1',
    '.gg2',
    '.gg3',
    '.gg4',
    '.gg5',
    '.gg_t',
    '.gg_b',
    '.gg_l',
    '.gg_r',
    '.gg_a',
    '.ggad',
    '.gg_ad',
    '.gg_adv',
    '.guanggao',
    '.ggao1',
    '.ggao2',
    '.ggao3',
    '.ggao4',
    '.ggao5',
    '.ggao_t',
    '.ggao_b',
    '.ggao_l',
    '.ggao_r',
    '.gg_right_1',
    '.gg_right_2',
    '.gg_right_3',
    '.gg_left_1',
    '.gg_left_2',
    '.gg_left_3',
    '.ggbox',
    '.gg_box',
    '.gg_div',
    '.ggdiv',
    '.gg_pic',
    '.ggimg',
    '.gg_img',
    '.gg_img_box',
    '.gg_video',
    '.gg_video_box',
    '.gg_float',
    '.gg_float_box',
    '.gg_fixed',
    '.gg_fixed_box',
    // 政府网站特定广告和干扰
    '.picNews',
    '.imgNews',
    '.pic_news',
    '.img_news',
    '.focus',
    '.focusbox',
    '.focus_box',
    '.banner',
    '.bannerbox',
    '.banner_box',
    '.flash',
    '.flashbox',
    '.flash_box',
    '.slide',
    '.slider',
    '.slideshow',
    '.slidebox',
    '.slide_box',
    // 特殊属性选择器
    '[class*="ad-"]',
    '[class*="ad_"]',
    '[class*="ads-"]',
    '[class*="ads_"]',
    '[class*="adv-"]',
    '[class*="adv_"]',
    '[class*="gg-"]',
    '[class*="gg_"]',
    '[class*="ggao-"]',
    '[class*="ggao_"]',
    '[class*="advert-"]',
    '[class*="advert_"]',
    '[id*="ad-"]',
    '[id*="ad_"]',
    '[id*="ads-"]',
    '[id*="ads_"]',
    '[id*="adv-"]',
    '[id*="adv_"]',
    '[id*="gg-"]',
    '[id*="gg_"]',
    '[id*="ggao-"]',
    '[id*="ggao_"]',
    '[id*="advert-"]',
    '[id*="advert_"]',
    '[class*="banner"]',
    '[id*="banner"]',
    '[class*="float"]',
    '[id*="float"]',
    '[class*="fixed"]',
    '[id*="fixed"]',
    '[class*="popup"]',
    '[id*="popup"]',
    '[class*="recommend"]',
    '[id*="recommend"]',
    '[class*="related"]',
    '[id*="related"]',
    '[class*="hotnews"]',
    '[id*="hotnews"]',
    '[class*="hot_news"]',
    '[id*="hot_news"]',
    '[class*="share"]',
    '[id*="share"]',
    '[class*="comment"]',
    '[id*="comment"]',
];
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Content script收到消息:', message.type, message);
    try {
        switch (message.type) {
            case 'PING':
                sendResponse({ success: true, message: 'Content script已就绪' });
                break;
            case 'EXTRACT_CONTENT':
                handleExtractContent(sendResponse);
                break;
            case 'HIGHLIGHT_KEYWORD':
                handleHighlightKeyword(message.payload, sendResponse);
                break;
            case 'CLEAR_HIGHLIGHT':
                handleClearHighlight(sendResponse);
                break;
            default:
                console.warn('未知命令:', message.type);
                sendResponse({ success: false, error: '未知命令' });
        }
    }
    catch (error) {
        console.error('处理消息时出错:', error);
        sendResponse({
            success: false,
            error: error instanceof Error ? error.message : '处理失败'
        });
    }
    return true;
});
// 监听页面加载完成
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('Content script: DOM已加载完成');
    });
}
else {
    console.log('Content script: DOM已加载完成');
}
function handleExtractContent(sendResponse) {
    console.log('开始提取正文...');
    try {
        // 方法1: 尝试正常提取
        const content = extractContent();
        // 方法2: 如果内容太少，使用超级简化版提取
        if (content.content.length < 300) {
            console.log('使用超级简化版提取策略');
            const simpleContent = simpleExtract();
            if (simpleContent.content.length > content.content.length) {
                sendResponse({
                    success: true,
                    data: simpleContent
                });
                return;
            }
        }
        console.log('提取结果:', content);
        sendResponse({
            success: true,
            data: content
        });
    }
    catch (error) {
        console.error('提取内容失败:', error);
        // 备用方案：使用超级简化版
        try {
            const simpleContent = simpleExtract();
            sendResponse({
                success: true,
                data: simpleContent
            });
        }
        catch (e2) {
            sendResponse({
                success: false,
                error: error instanceof Error ? error.message : '提取失败'
            });
        }
    }
}
// 超级简化版提取策略 - 直接收集所有p标签的内容
function simpleExtract() {
    console.log('使用超级简化版提取策略');
    const title = document.title || '无标题';
    // 收集所有p标签的内容
    const allParagraphs = [];
    const paragraphs = document.querySelectorAll('p');
    paragraphs.forEach(p => {
        const text = p.textContent?.trim() || '';
        if (text.length > 20) { // 只保留有实质内容的段落
            // 检查是否是广告内容
            const lowerText = text.toLowerCase();
            if (!lowerText.includes('广告') &&
                !lowerText.includes('推广') &&
                !lowerText.includes('赞助商') &&
                text.length < 500) { // 排除过长的段落（可能是导航）
                allParagraphs.push(text);
            }
        }
    });
    // 也收集div中的文本，但排除明显的广告
    if (allParagraphs.length < 3) {
        const divs = document.querySelectorAll('div');
        divs.forEach(div => {
            const htmlEl = div;
            const children = htmlEl.children;
            // 只考虑没有子元素或子元素很少的div（直接包含文本的）
            if (children.length < 3) {
                const text = htmlEl.innerText?.trim() || '';
                if (text.length > 50 && text.length < 500) {
                    const lowerText = text.toLowerCase();
                    if (!lowerText.includes('广告') &&
                        !lowerText.includes('推广') &&
                        !lowerText.includes('赞助商') &&
                        !lowerText.includes('首页') &&
                        !lowerText.includes('登录') &&
                        !lowerText.includes('注册')) {
                        // 确保这段文本不是已经在p标签中
                        const isDuplicate = allParagraphs.some(p => p.includes(text) || text.includes(p));
                        if (!isDuplicate) {
                            allParagraphs.push(text);
                        }
                    }
                }
            }
        });
    }
    // 提取图片
    const images = [];
    document.querySelectorAll('img').forEach((img) => {
        const src = img.getAttribute('src') || img.getAttribute('data-src') || '';
        if (src && !src.startsWith('data:') && src.length > 10) {
            try {
                const absoluteUrl = new URL(src, window.location.origin).href;
                images.push(absoluteUrl);
            }
            catch {
                images.push(src);
            }
        }
    });
    const content = allParagraphs.join('\n\n');
    return {
        title,
        content: content || '未能提取到有效内容，请尝试刷新页面后重试',
        html: '<p>' + allParagraphs.join('</p><p>') + '</p>',
        images: [...new Set(images)].slice(0, 20),
        readTime: calculateReadTime(content)
    };
}
function extractContent() {
    const title = document.title || '无标题';
    const contentData = extractMainContent();
    return {
        title,
        content: contentData.content,
        html: contentData.html,
        images: contentData.images,
        readTime: calculateReadTime(contentData.content)
    };
}
function extractMainContent() {
    console.log('开始提取正文内容...');
    // 方法1: 使用预设选择器查找
    let bestElement = findBySelectors();
    console.log('方法1（选择器查找）结果:', bestElement);
    // 方法2: 基于内容密度查找
    if (!bestElement) {
        bestElement = findByContentDensity();
        console.log('方法2（内容密度）结果:', bestElement);
    }
    // 方法3: 查找包含最多p标签的容器
    if (!bestElement) {
        bestElement = findByParagraphCount();
        console.log('方法3（段落计数）结果:', bestElement);
    }
    // 方法4: 查找包含最长文本的元素
    if (!bestElement) {
        bestElement = findByTextLength();
        console.log('方法4（文本长度）结果:', bestElement);
    }
    // 方法5: 激进策略 - 直接查找包含p标签的元素
    if (!bestElement) {
        bestElement = findByParagraphParents();
        console.log('方法5（段落父元素）结果:', bestElement);
    }
    if (!bestElement) {
        console.log('所有方法均失败，使用备用策略从body提取');
        const bodyContent = extractFromBody();
        if (bodyContent.content.length > 200) {
            return bodyContent;
        }
        return {
            content: '未能识别到文章正文，请尝试在文章页面使用此功能。\n\n当前页面可能不是标准的文章页面，或者网站结构较为特殊。',
            html: '<p>未能识别到文章正文，请尝试在文章页面使用此功能。</p>',
            images: []
        };
    }
    console.log('找到最佳元素:', bestElement);
    const cleanedElement = cleanElement(bestElement.cloneNode(true));
    const images = extractImages(cleanedElement);
    const content = extractText(cleanedElement);
    const html = cleanedElement.innerHTML;
    console.log('清理后内容长度:', content.length);
    // 如果内容太短，可能提取失败，尝试使用body
    if (content.length < 200) {
        console.log('内容过短，尝试从body提取...');
        const bodyContent = extractFromBody();
        if (bodyContent.content.length > content.length) {
            console.log('使用body提取的内容，长度:', bodyContent.content.length);
            return bodyContent;
        }
    }
    return { content, html, images };
}
// 新方法：查找包含p标签的父元素
function findByParagraphParents() {
    const pElements = document.querySelectorAll('p');
    if (pElements.length < 2)
        return null;
    const candidateMap = new Map();
    pElements.forEach(p => {
        const text = p.textContent?.trim() || '';
        if (text.length < 20)
            return; // 跳过短段落
        let parent = p.parentElement;
        let depth = 0;
        while (parent && depth < 5) {
            const htmlEl = parent;
            const existing = candidateMap.get(htmlEl);
            if (existing) {
                existing.score += 1;
                existing.text += text;
            }
            else {
                candidateMap.set(htmlEl, { score: 1, text });
            }
            parent = parent.parentElement;
            depth++;
        }
    });
    let best = null;
    let bestScore = 0;
    candidateMap.forEach((data, element) => {
        // 计算综合分数
        const textLength = data.text.length;
        const pCount = element.querySelectorAll('p').length;
        const linkDensity = getLinkDensity(element);
        const score = data.score * 20 + textLength / 50 - linkDensity * 50 + pCount * 5;
        if (score > bestScore && textLength > 100) {
            bestScore = score;
            best = element;
        }
    });
    return best;
}
function findBySelectors() {
    let bestElement = null;
    let bestScore = 0;
    // 首先检查环球网和政府网站特有的嵌套结构
    const specialSelectors = [
        // 环球网结构
        '.content_w980 .content-left',
        '.content_w980 .l_content',
        '.content_w .content-left',
        '#content .left',
        '#main .content-left',
        '.article-content .text',
        '.article_main .text',
        '.article_content .text',
        // 政府网站结构
        '.pages_content .text',
        '.pages_content .content',
        '.pages_detail .text',
        '.pages_detail .content',
        '.fontzoom .text',
        '.fontzoom .content',
        '#fontzoom .text',
        '#fontzoom .content',
        '.content_block .text',
        '.content_block .content',
        '.content .text',
        '.content .content',
        '.TRS_Editor',
        '.TRS_Editor .text',
        '.TRS_Editor .content',
        // 通用深层结构
        '.article .text',
        '.article .content',
        '.news .text',
        '.news .content',
        '.post .text',
        '.post .content',
        '.detail .text',
        '.detail .content',
        // 尝试直接查找包含大量p标签的容器
        'div:has(> p:nth-child(5))',
        'div:has(> p:nth-child(10))',
    ];
    // 先尝试特殊结构选择器
    for (const selector of specialSelectors) {
        try {
            const elements = document.querySelectorAll(selector);
            for (const element of elements) {
                const score = calculateElementScore(element);
                // 特殊选择器找到的元素给予额外加分
                const finalScore = score + 100;
                if (finalScore > bestScore) {
                    bestScore = finalScore;
                    bestElement = element;
                }
            }
        }
        catch (e) {
            // 不支持:has选择器的浏览器会报错，忽略
        }
    }
    // 然后遍历通用选择器
    for (const selector of ARTICLE_SELECTORS) {
        try {
            const elements = document.querySelectorAll(selector);
            for (const element of elements) {
                const score = calculateElementScore(element);
                if (score > bestScore) {
                    bestScore = score;
                    bestElement = element;
                }
            }
        }
        catch (e) {
            console.log('选择器出错:', selector, e);
        }
    }
    return bestElement;
}
function findByContentDensity() {
    const candidates = Array.from(document.querySelectorAll('div, section, article, td, table'))
        .filter(el => {
        const htmlEl = el;
        const rect = htmlEl.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0)
            return false;
        if (rect.width < 200)
            return false;
        const text = htmlEl.innerText || '';
        const pCount = htmlEl.querySelectorAll('p').length;
        const textLength = text.length;
        // 计算内容密度
        const linkDensity = getLinkDensity(htmlEl);
        const contentScore = textLength * (1 - linkDensity);
        return contentScore > 300 && pCount >= 2;
    });
    if (candidates.length === 0)
        return null;
    candidates.sort((a, b) => {
        const scoreA = calculateElementScore(a);
        const scoreB = calculateElementScore(b);
        return scoreB - scoreA;
    });
    return candidates[0];
}
function findByParagraphCount() {
    const allPElements = document.querySelectorAll('p');
    const parentMap = new Map();
    allPElements.forEach(p => {
        let parent = p.parentElement;
        while (parent) {
            const count = parentMap.get(parent) || 0;
            parentMap.set(parent, count + 1);
            parent = parent.parentElement;
        }
    });
    let bestParent = null;
    let maxCount = 0;
    parentMap.forEach((count, parent) => {
        if (count > maxCount && count >= 3) {
            const linkDensity = getLinkDensity(parent);
            if (linkDensity < 0.3) {
                maxCount = count;
                bestParent = parent;
            }
        }
    });
    return bestParent;
}
function findByTextLength() {
    const candidates = Array.from(document.querySelectorAll('div, section, article'))
        .filter(el => {
        const htmlEl = el;
        const text = htmlEl.innerText || '';
        return text.length > 500;
    });
    if (candidates.length === 0)
        return null;
    candidates.sort((a, b) => {
        const textA = a.innerText || '';
        const textB = b.innerText || '';
        const scoreA = textA.length * (1 - getLinkDensity(a));
        const scoreB = textB.length * (1 - getLinkDensity(b));
        return scoreB - scoreA;
    });
    return candidates[0];
}
function extractFromBody() {
    console.log('使用备用策略：从body提取内容');
    const body = document.body.cloneNode(true);
    // 第一阶段：移除明显的干扰元素
    const removeSelectors = [
        'script', 'style', 'iframe', 'noscript', 'header', 'footer', 'nav', 'aside',
        '.header', '.footer', '.nav', '.menu', '.sidebar', '.ad', '.ads', '.gg', '.ggao',
        '#header', '#footer', '#nav', '#menu', '#sidebar', '#ad', '#ads', '#gg', '#ggao',
        '[class*="ad-"]', '[class*="gg-"]', '[id*="ad-"]', '[id*="gg-"]'
    ];
    removeSelectors.forEach(selector => {
        try {
            const elements = body.querySelectorAll(selector);
            elements.forEach(el => {
                // 只有当元素内段落很少时才删除
                const pCount = el.querySelectorAll('p').length;
                if (pCount < 3) {
                    el.remove();
                }
            });
        }
        catch (e) { }
    });
    // 第二阶段：查找所有包含文本的p标签和div
    const contentElements = [];
    const candidates = body.querySelectorAll('p, div, section, article');
    candidates.forEach(el => {
        const htmlEl = el;
        const text = htmlEl.innerText?.trim() || '';
        const pCount = htmlEl.querySelectorAll('p').length;
        // 收集有实质内容的元素
        if (text.length > 100 || pCount > 0) {
            contentElements.push(htmlEl);
        }
    });
    // 尝试找到最佳内容容器
    let bestContent = '';
    let bestElement = null;
    contentElements.forEach(el => {
        const text = el.innerText?.trim() || '';
        const linkDensity = getLinkDensity(el);
        // 寻找链接密度低且文本内容多的元素
        if (linkDensity < 0.3 && text.length > bestContent.length) {
            bestContent = text;
            bestElement = el;
        }
    });
    // 如果找到了好的元素，使用它；否则使用清理后的body
    const targetElement = bestElement || body;
    // 清理目标元素
    if (bestElement) {
        // 删除目标元素内的广告
        AD_SELECTORS.forEach(selector => {
            try {
                targetElement.querySelectorAll(selector).forEach(el => el.remove());
            }
            catch (e) { }
        });
    }
    const content = extractText(targetElement);
    const html = targetElement.innerHTML;
    const images = extractImages(targetElement);
    console.log('备用策略提取结果长度:', content.length);
    return { content, html, images };
}
function calculateElementScore(element) {
    let score = 0;
    const text = element.innerText || '';
    const textLength = text.length;
    const linkDensity = getLinkDensity(element);
    const paragraphCount = element.querySelectorAll('p').length;
    const headingCount = element.querySelectorAll('h1, h2, h3, h4').length;
    const imageCount = element.querySelectorAll('img').length;
    const children = element.children;
    let pDirectCount = 0;
    // 计算直接子元素中的p标签数量
    for (let i = 0; i < children.length; i++) {
        if (children[i].tagName === 'P') {
            pDirectCount++;
        }
    }
    // 基础分数 - 增强直接子段落的权重
    score += textLength / 30; // 提高文本长度权重
    score += paragraphCount * 15; // 提高段落数量权重
    score += pDirectCount * 25; // 直接子段落给予更高权重
    score += headingCount * 8;
    score += imageCount * 3;
    // 链接密度惩罚 - 更严格
    score -= linkDensity * 100;
    if (linkDensity > 0.3)
        score -= 50;
    if (linkDensity > 0.5)
        score -= 100;
    if (linkDensity > 0.7)
        score -= 200;
    // 奖励长文本
    if (textLength > 200)
        score += 15;
    if (textLength > 500)
        score += 30;
    if (textLength > 1000)
        score += 50;
    if (textLength > 2000)
        score += 80;
    if (textLength > 5000)
        score += 120;
    // 奖励多段落
    if (paragraphCount > 2)
        score += 10;
    if (paragraphCount > 3)
        score += 20;
    if (paragraphCount > 5)
        score += 35;
    if (paragraphCount > 10)
        score += 60;
    if (paragraphCount > 20)
        score += 100;
    // 奖励直接子段落
    if (pDirectCount > 0)
        score += 20;
    if (pDirectCount > 2)
        score += 40;
    if (pDirectCount > 5)
        score += 70;
    // 标签名称奖励
    const tagName = element.tagName.toLowerCase();
    if (tagName === 'article')
        score += 80;
    if (tagName === 'main')
        score += 60;
    if (tagName === 'section')
        score += 15;
    if (tagName === 'div')
        score += 5;
    if (tagName === 'td')
        score -= 10; // 表格元素降低权重
    // 类名和ID奖励
    const className = element.className.toLowerCase();
    const id = element.id.toLowerCase();
    const fullIdentifier = (className + ' ' + id).toLowerCase();
    // 正面关键词奖励
    if (fullIdentifier.includes('article-body'))
        score += 60;
    if (fullIdentifier.includes('article_content'))
        score += 60;
    if (fullIdentifier.includes('articlecontent'))
        score += 50;
    if (fullIdentifier.includes('article'))
        score += 40;
    if (fullIdentifier.includes('news_content'))
        score += 50;
    if (fullIdentifier.includes('newscontent'))
        score += 40;
    if (fullIdentifier.includes('content-body'))
        score += 50;
    if (fullIdentifier.includes('content-main'))
        score += 50;
    if (fullIdentifier.includes('main-content'))
        score += 50;
    if (fullIdentifier.includes('main_content'))
        score += 50;
    if (fullIdentifier.includes('maincontent'))
        score += 40;
    if (fullIdentifier.includes('content'))
        score += 30;
    if (fullIdentifier.includes('post'))
        score += 30;
    if (fullIdentifier.includes('news'))
        score += 25;
    if (fullIdentifier.includes('detail'))
        score += 30;
    if (fullIdentifier.includes('text'))
        score += 20;
    if (fullIdentifier.includes('body'))
        score += 20;
    if (fullIdentifier.includes('main'))
        score += 15;
    if (fullIdentifier.includes('show'))
        score += 15;
    if (fullIdentifier.includes('view'))
        score += 15;
    if (fullIdentifier.includes('pages'))
        score += 15;
    if (fullIdentifier.includes('pages_content'))
        score += 50;
    if (fullIdentifier.includes('pagescontent'))
        score += 40;
    if (fullIdentifier.includes('pages-detail'))
        score += 40;
    if (fullIdentifier.includes('pagesdetail'))
        score += 35;
    if (fullIdentifier.includes('fontzoom'))
        score += 45;
    if (fullIdentifier.includes('trs_editor'))
        score += 50;
    if (fullIdentifier.includes('trseditor'))
        score += 45;
    // 环球网特定加分
    if (fullIdentifier.includes('content_w980'))
        score += 40;
    if (fullIdentifier.includes('content-left'))
        score += 35;
    if (fullIdentifier.includes('contentleft'))
        score += 30;
    if (fullIdentifier.includes('l_content'))
        score += 35;
    if (fullIdentifier.includes('left-content'))
        score += 30;
    if (fullIdentifier.includes('leftcontent'))
        score += 25;
    if (fullIdentifier.includes('content_l'))
        score += 30;
    if (fullIdentifier.includes('contentl'))
        score += 25;
    // 负面关键词惩罚 - 更严格
    const negativeWords = [
        'comment', 'sidebar', 'side', 'widget', 'related', 'recommend', 'hot', 'guess',
        'share', 'nav', 'menu', 'header', 'footer', 'foot', 'head', 'top', 'bottom',
        'advert', 'ggao', 'gg_', 'gg1', 'gg2', 'gg3', 'ggad', 'guanggao', 'ad-',
        'banner', 'pop', 'float', 'fixed', 'tool', 'print', 'search', 'login', 'reg',
        'download', 'app', 'qrcode', 'weixin', 'wechat', 'tag', 'bread', 'path',
        'prev', 'next', 'page', 'pager', 'turnpage', 'link', 'about', 'author', 'source',
        'copy', 'copyright', 'statement', 'disclaimer', 'right', 'left', 'mod_', 'mod-',
        'module', 'box', 'area', 'wrap', 'inner', 'outer', 'clearfix',
        'xgpl', 'xgnews', 'xwpl', 'relatednews', 'relatedNews', 'tjnews', 'tjNews',
        'hotnews', 'hotNews', 'hot_news', 'hot-news', 'morenews', 'moreNews',
        'relevant', 'relate', 'rel_news', 'rel-news', 'correlation',
        'editor', 'source', 'from', 'author', 'writer', 'reporter',
        'video', 'audio', 'player', 'flash', 'slide', 'focus', 'pic', 'img', 'image',
    ];
    negativeWords.forEach(word => {
        if (fullIdentifier.includes(word))
            score -= 30;
    });
    // 包含广告关键词的严厉惩罚
    const adWords = ['ad', 'adv', 'gg', 'ggao', 'advert', 'guanggao', 'banner'];
    adWords.forEach(word => {
        // 精确匹配或边界匹配
        const regex = new RegExp(`(^|[-_])${word}([-_]|$)`, 'i');
        if (regex.test(fullIdentifier))
            score -= 80;
    });
    // 检查元素尺寸
    try {
        const rect = element.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
            // 太窄的元素可能不是正文
            if (rect.width < 200)
                score -= 50;
            // 宽度适中加分
            if (rect.width >= 400 && rect.width <= 1000)
                score += 30;
            if (rect.width >= 600)
                score += 20;
        }
    }
    catch (e) { }
    return Math.max(0, score);
}
function getLinkDensity(element) {
    const text = element.innerText || '';
    const textLength = text.length || 1;
    let linkText = '';
    element.querySelectorAll('a').forEach(a => {
        linkText += a.innerText || '';
    });
    return linkText.length / textLength;
}
function cleanElement(element) {
    // 第一阶段：移除广告和干扰元素
    AD_SELECTORS.forEach(selector => {
        try {
            const elements = element.querySelectorAll(selector);
            elements.forEach(el => {
                // 检查是否包含正文内容，如果包含则不删除
                const htmlEl = el;
                const pCount = htmlEl.querySelectorAll('p').length;
                const textLength = (htmlEl.innerText || '').length;
                // 如果包含大量段落或文本，可能是内容区域，跳过删除
                if (pCount < 3 && textLength < 200) {
                    el.remove();
                }
            });
        }
        catch (e) { }
    });
    // 额外清理：移除链接密度过高的元素
    const allElements = element.querySelectorAll('*');
    allElements.forEach(el => {
        const htmlEl = el;
        const linkDensity = getLinkDensity(htmlEl);
        const pCount = htmlEl.querySelectorAll('p').length;
        // 只有在段落较少时才根据链接密度删除
        if (pCount < 2 && linkDensity > 0.5) {
            htmlEl.remove();
        }
        else if (linkDensity > 0.8) {
            // 链接密度极高的元素，不管什么情况都删除
            htmlEl.remove();
        }
    });
    // 智能识别并移除广告容器
    const containers = element.querySelectorAll('div, section, table, td');
    containers.forEach(el => {
        const htmlEl = el;
        const className = (htmlEl.className || '').toLowerCase();
        const id = (htmlEl.id || '').toLowerCase();
        const identifier = (className + ' ' + id).toLowerCase();
        // 检查是否包含广告关键词
        const adKeywords = ['gg', 'ggao', 'ad', 'adv', 'advert', 'guanggao', 'banner'];
        let isAd = false;
        adKeywords.forEach(word => {
            const regex = new RegExp(`(^|[-_])${word}([-_]|$)`, 'i');
            if (regex.test(identifier)) {
                isAd = true;
            }
        });
        if (isAd) {
            const pCount = htmlEl.querySelectorAll('p').length;
            const textLength = (htmlEl.innerText || '').length;
            // 只有在内容较少时才删除
            if (pCount < 3 && textLength < 300) {
                htmlEl.remove();
            }
        }
    });
    // 移除空元素
    const allChildren = element.querySelectorAll('*');
    allChildren.forEach(el => {
        const htmlEl = el;
        const text = htmlEl.innerText || '';
        const hasMedia = htmlEl.querySelectorAll('img').length > 0;
        if (text.trim().length === 0 && !hasMedia) {
            htmlEl.remove();
        }
    });
    // 清理属性
    element.querySelectorAll('*').forEach(el => {
        const htmlEl = el;
        // 移除style属性中包含隐藏的元素
        if (htmlEl.hasAttribute('style')) {
            const style = htmlEl.getAttribute('style') || '';
            if (style.includes('display: none') || style.includes('visibility: hidden')) {
                htmlEl.remove();
            }
            else {
                htmlEl.removeAttribute('style');
            }
        }
        // 移除可能包含广告的属性
        if (htmlEl.hasAttribute('align') && htmlEl.getAttribute('align') === 'center') {
            const pCount = htmlEl.querySelectorAll('p').length;
            if (pCount === 0) {
                htmlEl.removeAttribute('align');
            }
        }
        // 清理onclick等事件属性
        htmlEl.removeAttribute('onclick');
        htmlEl.removeAttribute('onmouseover');
        htmlEl.removeAttribute('onmouseout');
        htmlEl.removeAttribute('onload');
        htmlEl.removeAttribute('onerror');
    });
    // 最后检查：如果清理后内容过少，尝试恢复一些可能被误删的内容
    const remainingText = element.innerText || '';
    if (remainingText.trim().length < 100) {
        console.log('清理后内容过少，跳过激进清理');
    }
    return element;
}
function extractImages(element) {
    const images = [];
    element.querySelectorAll('img').forEach((img) => {
        // 尝试多种图片属性
        const src = img.getAttribute('src') ||
            img.getAttribute('data-src') ||
            img.getAttribute('data-original') ||
            img.getAttribute('data-url') ||
            img.getAttribute('lazysrc') ||
            img.getAttribute('data-lazy-src') ||
            img.src;
        if (src && !src.startsWith('data:')) {
            try {
                const absoluteUrl = new URL(src, window.location.origin).href;
                images.push(absoluteUrl);
            }
            catch {
                images.push(src);
            }
        }
    });
    return [...new Set(images)].slice(0, 20);
}
function extractText(element) {
    let text = '';
    const processNode = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
            const content = node.textContent?.trim() || '';
            if (content) {
                text += content + ' ';
            }
        }
        else if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node;
            const tagName = el.tagName.toUpperCase();
            // 块级元素添加换行
            if (['BR', 'P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TR', 'TD', 'BLOCKQUOTE', 'PRE'].includes(tagName)) {
                text += '\n\n';
            }
            // 跳过隐藏元素
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') {
                return;
            }
            el.childNodes.forEach(processNode);
        }
    };
    processNode(element);
    // 清理多余的空白和换行
    return text
        .replace(/[ \t]+/g, ' ')
        .replace(/\n\s*\n\s*\n/g, '\n\n')
        .replace(/\n\s+\n/g, '\n\n')
        .trim();
}
function handleHighlightKeyword(options, sendResponse) {
    try {
        clearCurrentHighlights();
        const count = highlightKeyword(options.keyword, options.color);
        sendResponse({
            success: true,
            count
        });
    }
    catch (error) {
        console.error('高亮失败:', error);
        sendResponse({
            success: false,
            error: error instanceof Error ? error.message : '高亮失败'
        });
    }
}
function highlightKeyword(keyword, color) {
    if (!keyword || keyword.trim() === '')
        return 0;
    let count = 0;
    const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedKeyword})`, 'gi');
    // 首先在已提取的内容区域高亮
    const contentAreas = [];
    // 尝试查找正文内容区域
    for (const selector of ARTICLE_SELECTORS) {
        try {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                if (el.textContent?.trim()) {
                    contentAreas.push(el);
                }
            });
        }
        catch (e) { }
    }
    // 如果没有找到特定的内容区域，使用整个body
    if (contentAreas.length === 0) {
        contentAreas.push(document.body);
    }
    // 遍历所有内容区域进行高亮
    contentAreas.forEach(area => {
        const textNodes = [];
        const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT, {
            acceptNode: (node) => {
                const parent = node.parentElement;
                if (!parent)
                    return NodeFilter.FILTER_REJECT;
                // 跳过已高亮的元素
                if (parent.closest(`.${HIGHLIGHT_CLASS}`))
                    return NodeFilter.FILTER_REJECT;
                // 跳过特定标签
                const tagName = parent.tagName.toUpperCase();
                if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'HEAD', 'TITLE', 'META', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'FORM'].includes(tagName)) {
                    return NodeFilter.FILTER_REJECT;
                }
                // 跳过隐藏元素
                const style = window.getComputedStyle(parent);
                if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
                    return NodeFilter.FILTER_REJECT;
                }
                // 跳过空文本节点
                const text = node.textContent?.trim();
                return text ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
            }
        });
        let node;
        while ((node = walker.nextNode())) {
            textNodes.push(node);
        }
        textNodes.forEach((textNode) => {
            const text = textNode.textContent || '';
            const parent = textNode.parentNode;
            if (!parent || !text.match(regex))
                return;
            const fragments = text.split(regex);
            const container = document.createElement('span');
            fragments.forEach((fragment, index) => {
                if (fragment) {
                    // 检查是否匹配关键词（不区分大小写）
                    if (fragment.toLowerCase() === keyword.toLowerCase()) {
                        count++;
                        const highlight = document.createElement('span');
                        highlight.className = HIGHLIGHT_CLASS;
                        highlight.style.backgroundColor = color;
                        highlight.style.color = getContrastColor(color);
                        highlight.style.padding = '0 2px';
                        highlight.style.borderRadius = '2px';
                        highlight.style.fontWeight = 'bold';
                        highlight.style.display = 'inline';
                        highlight.textContent = fragment;
                        container.appendChild(highlight);
                        currentHighlights.push(highlight);
                    }
                    else {
                        container.appendChild(document.createTextNode(fragment));
                    }
                }
            });
            try {
                parent.replaceChild(container, textNode);
            }
            catch (e) {
                console.log('替换节点失败:', e);
            }
        });
    });
    return count;
}
function handleClearHighlight(sendResponse) {
    try {
        const count = currentHighlights.length;
        clearCurrentHighlights();
        sendResponse({ success: true, count });
    }
    catch (error) {
        console.error('取消高亮失败:', error);
        sendResponse({
            success: false,
            error: error instanceof Error ? error.message : '取消高亮失败'
        });
    }
}
function clearCurrentHighlights() {
    // 反向遍历，避免修改DOM导致的索引问题
    for (let i = currentHighlights.length - 1; i >= 0; i--) {
        const highlight = currentHighlights[i];
        const parent = highlight.parentNode;
        if (parent) {
            const text = document.createTextNode(highlight.textContent || '');
            parent.replaceChild(text, highlight);
            parent.normalize();
        }
    }
    currentHighlights = [];
}
console.log('Content script loaded successfully!');
