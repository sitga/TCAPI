export interface PageInfo {
  title: string;
  url: string;
  readingTime: number;
}

export interface ExtractedContent {
  title: string;
  content: string;
  images: ImageInfo[];
  success: boolean;
  error?: string;
}

export interface ImageInfo {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface HighlightConfig {
  color: string;
  backgroundColor: string;
}

export interface UserConfig {
  highlightColor: string;
  highlightBgColor: string;
  defaultExportFormat: 'markdown' | 'html' | 'text';
  autoDetectArticle: boolean;
}

export type MessageType = 
  | 'GET_PAGE_INFO'
  | 'EXTRACT_CONTENT'
  | 'HIGHLIGHT_KEYWORD'
  | 'CLEAR_HIGHLIGHT'
  | 'GET_CONFIG'
  | 'SET_CONFIG'
  | 'COPY_TO_CLIPBOARD'
  | 'DOWNLOAD_FILE'
  | 'CHECK_ARTICLE';

export interface Message<T = unknown> {
  type: MessageType;
  payload?: T;
}

export interface MessageResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface HighlightPayload {
  keyword: string;
  config?: HighlightConfig;
}

export interface DownloadPayload {
  content: string;
  filename: string;
  mimeType: string;
}
