import { Message, MessageResponse, ExtractedContent, HighlightPayload, PageInfo } from '../types';
import { extractContent, getPageInfo, isArticlePage } from '../utils/extractor';

const HIGHLIGHT_CLASS = 'chrome-content-helper-highlight';
let highlightedElements: HTMLElement[] = [];

function handleGetPageInfo(): MessageResponse<PageInfo> {
  const pageInfo = getPageInfo();
  return { success: true, data: pageInfo };
}

function handleExtractContent(): MessageResponse<ExtractedContent> {
  const content = extractContent();
  return { success: true, data: content };
}

function handleHighlightKeyword(payload: HighlightPayload): MessageResponse {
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
  
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tagName = parent.tagName.toLowerCase();
        if (['script', 'style', 'noscript', 'iframe', 'textarea', 'input'].includes(tagName)) {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.classList.contains(HIGHLIGHT_CLASS)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );
  
  const textNodes: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.textContent && node.textContent.toLowerCase().includes(keyword.toLowerCase())) {
      textNodes.push(node);
    }
  }
  
  textNodes.forEach(textNode => {
    const text = textNode.textContent || '';
    const lowerText = text.toLowerCase();
    const lowerKeyword = keyword.toLowerCase();
    
    const parts: { text: string; isMatch: boolean }[] = [];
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
        } else {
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

function clearHighlights(): void {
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

function handleClearHighlight(): MessageResponse {
  clearHighlights();
  return { success: true };
}

function handleCheckArticle(): MessageResponse<{ isArticle: boolean }> {
  const isArticle = isArticlePage();
  return { success: true, data: { isArticle } };
}

chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
  switch (message.type) {
    case 'GET_PAGE_INFO':
      sendResponse(handleGetPageInfo());
      break;
    case 'EXTRACT_CONTENT':
      sendResponse(handleExtractContent());
      break;
    case 'HIGHLIGHT_KEYWORD':
      sendResponse(handleHighlightKeyword(message.payload as HighlightPayload));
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
