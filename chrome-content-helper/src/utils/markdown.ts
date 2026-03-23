import { ExtractedContent, ImageInfo } from '../types';

function escapeMarkdown(text: string): string {
  const escapeChars = ['\\', '`', '*', '_', '{', '}', '[', ']', '(', ')', '#', '+', '-', '.', '!', '|'];
  let result = text;
  escapeChars.forEach(char => {
    result = result.replace(new RegExp('\\' + char, 'g'), '\\' + char);
  });
  return result;
}

function formatTitle(title: string): string {
  return `# ${title.trim()}\n\n`;
}

function formatImages(images: ImageInfo[]): string {
  if (images.length === 0) return '';
  
  let md = '\n\n---\n\n## 图片资源\n\n';
  images.forEach((img, index) => {
    const alt = img.alt || `图片 ${index + 1}`;
    md += `![${alt}](${img.src})\n\n`;
  });
  return md;
}

function formatContent(content: string): string {
  let lines = content.split('\n');
  let result: string[] = [];
  let inList = false;
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    
    if (line === '') {
      if (inList) {
        inList = false;
        result.push('');
      }
      continue;
    }
    
    if (line.match(/^[一二三四五六七八九十]+[、.．]/)) {
      result.push(`\n## ${line.replace(/^[一二三四五六七八九十]+[、.．]\s*/, '')}`);
      continue;
    }
    
    if (line.match(/^\d+[、.．\)]\s/)) {
      result.push(`\n### ${line.replace(/^\d+[、.．\)]\s*/, '')}`);
      continue;
    }
    
    if (line.match(/^[-•·]\s/)) {
      inList = true;
      result.push(`- ${line.replace(/^[-•·]\s/, '')}`);
      continue;
    }
    
    result.push(line);
  }
  
  return result.join('\n').replace(/\n{3,}/g, '\n\n');
}

export function convertToMarkdown(extracted: ExtractedContent, includeImages: boolean = true): string {
  let markdown = '';
  
  markdown += formatTitle(extracted.title);
  
  if (extracted.content) {
    markdown += formatContent(extracted.content);
  }
  
  if (includeImages && extracted.images.length > 0) {
    markdown += formatImages(extracted.images);
  }
  
  markdown += '\n\n---\n\n';
  markdown += `> 来源: ${extracted.title}\n`;
  markdown += `> 提取时间: ${new Date().toLocaleString('zh-CN')}\n`;
  
  return markdown;
}

export function convertToPlainText(extracted: ExtractedContent): string {
  let text = `${extracted.title}\n${'='.repeat(extracted.title.length)}\n\n`;
  
  if (extracted.content) {
    text += extracted.content + '\n\n';
  }
  
  if (extracted.images.length > 0) {
    text += '---\n\n图片资源:\n';
    extracted.images.forEach((img, index) => {
      text += `${index + 1}. ${img.alt || '图片'}: ${img.src}\n`;
    });
  }
  
  return text;
}

export function generateFilename(title: string): string {
  let filename = title
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '_')
    .substring(0, 50);
  
  if (!filename) {
    filename = 'article';
  }
  
  const timestamp = new Date().toISOString().slice(0, 10);
  return `${filename}_${timestamp}.md`;
}
