/**
 * 网页内容助手 - 类型定义
 */
/** 提取的页面内容 */
export interface ExtractedContent {
    /** 页面标题 */
    title: string;
    /** 页面完整URL */
    url: string;
    /** 提取的正文HTML */
    contentHtml: string;
    /** 提取的正文纯文本 */
    contentText: string;
    /** 预估阅读时间（分钟） */
    readingTime: number;
    /** 页面中的图片链接 */
    images: string[];
    /** 是否成功提取 */
    success: boolean;
    /** 错误信息 */
    error?: string;
}
/** 用户配置 */
export interface UserConfig {
    /** 高亮颜色 */
    highlightColor: string;
    /** 高亮背景色 */
    highlightBackground: string;
    /** 默认导出格式 */
    defaultFormat: 'markdown' | 'html' | 'text';
    /** 自动提取 */
    autoExtract: boolean;
}
/** 消息类型 */
export declare enum MessageType {
    EXTRACT_CONTENT = "EXTRACT_CONTENT",
    HIGHLIGHT_KEYWORDS = "HIGHLIGHT_KEYWORDS",
    CLEAR_HIGHLIGHT = "CLEAR_HIGHLIGHT",
    GET_PAGE_INFO = "GET_PAGE_INFO",
    CHECK_IS_ARTICLE = "CHECK_IS_ARTICLE"
}
/** 基础消息接口 */
export interface BaseMessage {
    type: MessageType;
}
/** 提取内容消息 */
export interface ExtractContentMessage extends BaseMessage {
    type: MessageType.EXTRACT_CONTENT;
}
/** 高亮关键词消息 */
export interface HighlightKeywordsMessage extends BaseMessage {
    type: MessageType.HIGHLIGHT_KEYWORDS;
    keywords: string[];
    color?: string;
    backgroundColor?: string;
}
/** 清除高亮消息 */
export interface ClearHighlightMessage extends BaseMessage {
    type: MessageType.CLEAR_HIGHLIGHT;
}
/** 获取页面信息消息 */
export interface GetPageInfoMessage extends BaseMessage {
    type: MessageType.GET_PAGE_INFO;
}
/** 检查是否为文章页面消息 */
export interface CheckIsArticleMessage extends BaseMessage {
    type: MessageType.CHECK_IS_ARTICLE;
}
/** 所有消息类型的联合类型 */
export type Message = ExtractContentMessage | HighlightKeywordsMessage | ClearHighlightMessage | GetPageInfoMessage | CheckIsArticleMessage;
/** 消息响应 */
export interface MessageResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
}
/** 页面信息 */
export interface PageInfo {
    title: string;
    url: string;
    isArticle: boolean;
}
/** 高亮配置 */
export interface HighlightConfig {
    keywords: string[];
    color: string;
    backgroundColor: string;
}
/** DOM元素评分结果 */
export interface ElementScore {
    element: Element;
    score: number;
    textLength: number;
    linkDensity: number;
}
/** 文章特征 */
export interface ArticleFeatures {
    hasArticleTag: boolean;
    hasMainTag: boolean;
    hasContentClass: boolean;
    hasArticleClass: boolean;
    textDensity: number;
    paragraphCount: number;
}
//# sourceMappingURL=index.d.ts.map