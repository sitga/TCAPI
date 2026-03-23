/**
 * Popup 脚本
 * 处理弹出面板的交互逻辑
 */
/**
 * Popup 控制器类
 */
class PopupController {
    constructor() {
        this.extractedContent = null;
        this.userConfig = {
            highlightColor: '#ff0000',
            highlightBackground: '#ffff00',
            defaultFormat: 'markdown',
            autoExtract: false,
        };
        // DOM 元素
        this.elements = {
            pageTitle: document.getElementById('pageTitle'),
            pageUrl: document.getElementById('pageUrl'),
            readingTime: document.getElementById('readingTime'),
            isArticle: document.getElementById('isArticle'),
            extractBtn: document.getElementById('extractBtn'),
            keywordInput: document.getElementById('keywordInput'),
            highlightBtn: document.getElementById('highlightBtn'),
            clearHighlightBtn: document.getElementById('clearHighlightBtn'),
            exportSection: document.getElementById('exportSection'),
            copyMarkdownBtn: document.getElementById('copyMarkdownBtn'),
            saveMarkdownBtn: document.getElementById('saveMarkdownBtn'),
            previewSection: document.getElementById('previewSection'),
            previewContent: document.getElementById('previewContent'),
            previewStats: document.getElementById('previewStats'),
            statusToast: document.getElementById('statusToast'),
        };
    }
    /**
     * 初始化
     */
    async init() {
        console.log('[Web Content Assistant] Popup 初始化');
        // 加载用户配置
        await this.loadConfig();
        // 加载页面信息
        await this.loadPageInfo();
        // 绑定事件
        this.bindEvents();
        // 如果配置了自动提取，则自动执行
        if (this.userConfig.autoExtract) {
            await this.extractContent();
        }
    }
    /**
     * 加载用户配置
     */
    async loadConfig() {
        try {
            const response = await this.sendMessage({
                type: 'GET_CONFIG',
            });
            if (response.success && response.data) {
                this.userConfig = { ...this.userConfig, ...response.data };
            }
        }
        catch (error) {
            console.error('加载配置失败:', error);
        }
    }
    /**
     * 加载页面信息
     */
    async loadPageInfo() {
        try {
            // 获取当前标签页信息
            const response = await this.sendMessage({
                type: 'GET_CURRENT_TAB',
            });
            if (response.success && response.data) {
                const pageInfo = response.data;
                this.updatePageInfo(pageInfo);
            }
            // 向内容脚本获取更详细的信息
            const tab = await this.getCurrentTab();
            if (tab && tab.id) {
                const contentResponse = await chrome.tabs.sendMessage(tab.id, {
                    type: 'GET_PAGE_INFO',
                });
                if (contentResponse.success && contentResponse.data) {
                    const info = contentResponse.data;
                    this.updatePageInfo(info);
                }
            }
        }
        catch (error) {
            console.error('加载页面信息失败:', error);
            this.elements.pageTitle.textContent = '无法获取页面信息';
            this.elements.pageUrl.textContent = '请刷新页面后重试';
        }
    }
    /**
     * 更新页面信息显示
     */
    updatePageInfo(info) {
        this.elements.pageTitle.textContent = info.title || '无标题';
        this.elements.pageUrl.textContent = info.url || '';
        this.elements.isArticle.textContent = info.isArticle ? '是' : '否';
        this.elements.isArticle.style.color = info.isArticle ? '#10b981' : '#6b7280';
    }
    /**
     * 绑定事件
     */
    bindEvents() {
        // 提取正文按钮
        this.elements.extractBtn.addEventListener('click', () => this.extractContent());
        // 高亮按钮
        this.elements.highlightBtn.addEventListener('click', () => this.highlightKeywords());
        // 清除高亮按钮
        this.elements.clearHighlightBtn.addEventListener('click', () => this.clearHighlight());
        // 复制 Markdown 按钮
        this.elements.copyMarkdownBtn.addEventListener('click', () => this.copyAsMarkdown());
        // 保存 Markdown 按钮
        this.elements.saveMarkdownBtn.addEventListener('click', () => this.saveAsMarkdown());
        // 关键词输入框回车事件
        this.elements.keywordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.highlightKeywords();
            }
        });
    }
    /**
     * 提取内容
     */
    async extractContent() {
        this.setLoading(true);
        try {
            const tab = await this.getCurrentTab();
            if (!tab || !tab.id) {
                throw new Error('无法获取当前标签页');
            }
            const response = await chrome.tabs.sendMessage(tab.id, {
                type: 'EXTRACT_CONTENT',
            });
            if (response.success && response.data) {
                this.extractedContent = response.data;
                this.showExtractedContent();
                this.showToast('正文提取成功', 'success');
            }
            else {
                throw new Error(response.error || '提取失败');
            }
        }
        catch (error) {
            console.error('提取内容失败:', error);
            this.showToast(error instanceof Error ? error.message : '提取失败', 'error');
        }
        finally {
            this.setLoading(false);
        }
    }
    /**
     * 显示提取的内容
     */
    showExtractedContent() {
        if (!this.extractedContent)
            return;
        // 更新阅读时间
        this.elements.readingTime.textContent = `${this.extractedContent.readingTime} 分钟`;
        // 显示导出区域
        this.elements.exportSection.style.display = 'block';
        // 显示预览区域
        this.elements.previewSection.style.display = 'block';
        // 显示内容预览（前500字符）
        const previewText = this.extractedContent.contentText.substring(0, 500);
        this.elements.previewContent.innerHTML = this.escapeHtml(previewText).replace(/\n/g, '<br>');
        // 显示统计信息
        const wordCount = this.extractedContent.contentText.length;
        const imageCount = this.extractedContent.images.length;
        this.elements.previewStats.textContent = `${wordCount} 字 · ${imageCount} 张图片`;
    }
    /**
     * 高亮关键词
     */
    async highlightKeywords() {
        const input = this.elements.keywordInput.value.trim();
        if (!input) {
            this.showToast('请输入关键词', 'error');
            return;
        }
        const keywords = input.split(/\s+/).filter((k) => k.length > 0);
        if (keywords.length === 0) {
            this.showToast('请输入有效的关键词', 'error');
            return;
        }
        try {
            const tab = await this.getCurrentTab();
            if (!tab || !tab.id) {
                throw new Error('无法获取当前标签页');
            }
            await chrome.tabs.sendMessage(tab.id, {
                type: 'HIGHLIGHT_KEYWORDS',
                keywords,
                color: this.userConfig.highlightColor,
                backgroundColor: this.userConfig.highlightBackground,
            });
            this.showToast(`已高亮 ${keywords.length} 个关键词`, 'success');
        }
        catch (error) {
            console.error('高亮关键词失败:', error);
            this.showToast('高亮失败，请刷新页面后重试', 'error');
        }
    }
    /**
     * 清除高亮
     */
    async clearHighlight() {
        try {
            const tab = await this.getCurrentTab();
            if (!tab || !tab.id) {
                throw new Error('无法获取当前标签页');
            }
            await chrome.tabs.sendMessage(tab.id, {
                type: 'CLEAR_HIGHLIGHT',
            });
            this.elements.keywordInput.value = '';
            this.showToast('高亮已清除', 'success');
        }
        catch (error) {
            console.error('清除高亮失败:', error);
            this.showToast('清除失败，请刷新页面后重试', 'error');
        }
    }
    /**
     * 复制为 Markdown
     */
    async copyAsMarkdown() {
        if (!this.extractedContent) {
            this.showToast('请先提取正文', 'error');
            return;
        }
        try {
            const markdown = this.convertToMarkdown(this.extractedContent);
            await navigator.clipboard.writeText(markdown);
            this.showToast('已复制到剪贴板', 'success');
        }
        catch (error) {
            console.error('复制失败:', error);
            this.showToast('复制失败', 'error');
        }
    }
    /**
     * 保存为 Markdown 文件
     */
    async saveAsMarkdown() {
        if (!this.extractedContent) {
            this.showToast('请先提取正文', 'error');
            return;
        }
        try {
            const markdown = this.convertToMarkdown(this.extractedContent);
            const filename = this.generateFilename(this.extractedContent.title) + '.md';
            const response = await this.sendMessage({
                type: 'DOWNLOAD_FILE',
                data: {
                    content: markdown,
                    filename,
                },
            });
            if (response.success) {
                this.showToast('文件保存成功', 'success');
            }
            else {
                throw new Error(response.error || '保存失败');
            }
        }
        catch (error) {
            console.error('保存失败:', error);
            this.showToast(error instanceof Error ? error.message : '保存失败', 'error');
        }
    }
    /**
     * 转换为 Markdown
     */
    convertToMarkdown(content) {
        const date = new Date().toLocaleString('zh-CN');
        const lines = [];
        // 元数据
        lines.push('---');
        lines.push(`title: ${content.title}`);
        lines.push(`url: ${content.url}`);
        lines.push(`date: ${date}`);
        lines.push(`reading_time: ${content.readingTime} 分钟`);
        lines.push('---');
        lines.push('');
        // 标题
        lines.push(`# ${content.title}`);
        lines.push('');
        // 来源信息
        lines.push(`> 原文链接: [${content.title}](${content.url})`);
        lines.push(`> 预估阅读时间: ${content.readingTime} 分钟`);
        lines.push('');
        // 正文内容
        const cleanHtml = content.contentHtml
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
        const markdownContent = this.htmlToMarkdown(cleanHtml);
        lines.push(markdownContent);
        // 图片
        if (content.images.length > 0) {
            lines.push('');
            lines.push('## 图片');
            lines.push('');
            content.images.forEach((img) => {
                lines.push(`![图片](${img})`);
            });
        }
        return lines.join('\n');
    }
    /**
     * HTML 转 Markdown
     */
    htmlToMarkdown(html) {
        let markdown = html;
        // 移除注释
        markdown = markdown.replace(/<!--[\s\S]*?-->/g, '');
        // 转换标题
        markdown = markdown.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n');
        markdown = markdown.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n');
        markdown = markdown.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n');
        markdown = markdown.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '\n#### $1\n');
        markdown = markdown.replace(/<h5[^>]*>([\s\S]*?)<\/h5>/gi, '\n##### $1\n');
        markdown = markdown.replace(/<h6[^>]*>([\s\S]*?)<\/h6>/gi, '\n###### $1\n');
        // 转换段落
        markdown = markdown.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '\n$1\n');
        // 转换换行
        markdown = markdown.replace(/<br\s*\/?>/gi, '\n');
        // 转换粗体
        markdown = markdown.replace(/<(strong|b)[^>]*>([\s\S]*?)<\/(strong|b)>/gi, '**$2**');
        // 转换斜体
        markdown = markdown.replace(/<(em|i)[^>]*>([\s\S]*?)<\/(em|i)>/gi, '*$2*');
        // 转换删除线
        markdown = markdown.replace(/<del[^>]*>([\s\S]*?)<\/del>/gi, '~~$1~~');
        // 转换链接
        markdown = markdown.replace(/<a[^>]+href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)');
        // 转换图片
        markdown = markdown.replace(/<img[^>]+src="([^"]*)"[^>]*alt="([^"]*)"[^>]*\/?>/gi, '![$2]($1)');
        markdown = markdown.replace(/<img[^>]+alt="([^"]*)"[^>]*src="([^"]*)"[^>]*\/?>/gi, '![$1]($2)');
        markdown = markdown.replace(/<img[^>]+src="([^"]*)"[^>]*\/?>/gi, '![]($1)');
        // 转换无序列表
        markdown = markdown.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (_match, content) => {
            return content.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1');
        });
        // 转换有序列表
        markdown = markdown.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_match, content) => {
            let index = 1;
            return content.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, () => {
                return `\n${index++}. $1`;
            });
        });
        // 转换代码块
        markdown = markdown.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, '\n```\n$1\n```\n');
        markdown = markdown.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
        // 转换引用
        markdown = markdown.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, '\n> $1\n');
        // 转换水平线
        markdown = markdown.replace(/<hr\s*\/?>/gi, '\n---\n');
        // 移除其他标签
        markdown = markdown.replace(/<[^>]+>/g, '');
        // 解码 HTML 实体
        markdown = markdown
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&nbsp;/g, ' ');
        // 清理多余空白
        markdown = markdown
            .replace(/\n{3,}/g, '\n\n')
            .trim();
        return markdown;
    }
    /**
     * 生成文件名
     */
    generateFilename(title) {
        // 移除特殊字符，限制长度
        const cleanTitle = title
            .replace(/[<>:"/\\|?*]/g, '')
            .replace(/\s+/g, '_')
            .substring(0, 50);
        const date = new Date().toISOString().split('T')[0];
        return `${cleanTitle}_${date}`;
    }
    /**
     * 获取当前标签页
     */
    async getCurrentTab() {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        return tabs[0] || null;
    }
    /**
     * 发送消息到后台脚本
     */
    sendMessage(message) {
        return new Promise((resolve) => {
            chrome.runtime.sendMessage(message, (response) => {
                if (chrome.runtime.lastError) {
                    resolve({ success: false, error: chrome.runtime.lastError.message ?? '未知错误' });
                }
                else {
                    resolve(response || { success: false, error: '无响应' });
                }
            });
        });
    }
    /**
     * 设置加载状态
     */
    setLoading(loading) {
        this.elements.extractBtn.disabled = loading;
        if (loading) {
            this.elements.extractBtn.innerHTML = '<span class="loading"></span> 提取中...';
        }
        else {
            this.elements.extractBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M14 2V8H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        提取正文
      `;
        }
    }
    /**
     * 显示提示消息
     */
    showToast(message, type = 'info') {
        const toast = this.elements.statusToast;
        toast.textContent = message;
        toast.className = `status-toast ${type}`;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
    /**
     * 转义 HTML 特殊字符
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
// 初始化
document.addEventListener('DOMContentLoaded', () => {
    const controller = new PopupController();
    controller.init();
});
export {};
//# sourceMappingURL=popup.js.map