# 网页内容助手 - Chrome Extension V3

一款基于 Chrome Extension Manifest V3 规范开发的网页内容辅助扩展，支持智能提取正文、关键词高亮、Markdown导出等功能。

## 功能特性

### 核心功能
- **页面信息展示**: 实时显示当前页面标题、URL、预估阅读时间
- **智能正文提取**: 自动识别并提取文章正文，去除广告、导航、侧边栏等干扰内容
- **关键词高亮**: 支持输入关键词一键高亮页面内容，可清除高亮
- **Markdown转换**: 将提取的正文转换为格式化的Markdown
- **文件导出**: 支持复制到剪贴板或下载为 .md 文件

### 技术特点
- 完全符合 Chrome Extension Manifest V3 规范
- 使用 TypeScript 开发，类型安全
- 智能正文提取算法，支持主流文章页、博客、新闻页
- 模块化代码结构，易于维护和扩展

## 项目结构

```
chrome-content-helper/
├── dist/                          # 编译输出目录（加载此目录）
│   ├── manifest.json              # 扩展配置文件
│   ├── popup/                     # 弹出面板
│   │   ├── popup.html
│   │   ├── popup.css
│   │   └── popup.js
│   ├── content/                   # 内容脚本
│   │   ├── content.js
│   │   └── content.css
│   ├── background/                # 后台脚本
│   │   └── background.js
│   ├── utils/                     # 工具模块
│   │   ├── extractor.js
│   │   └── markdown.js
│   └── icons/                     # 图标资源
├── src/                           # TypeScript 源码
│   ├── types.ts                   # 类型定义
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.css
│   │   └── popup.ts
│   ├── content/
│   │   ├── content.ts
│   │   └── content.css
│   ├── background/
│   │   └── background.ts
│   └── utils/
│       ├── extractor.ts
│       └── markdown.ts
├── scripts/
│   └── copy-assets.js             # 资源复制脚本
├── package.json
├── tsconfig.json
└── README.md
```

## 安装与使用

### 前置要求
- Node.js 16+ 
- npm 或 yarn
- Chrome 浏览器 88+

### 安装步骤

1. **安装依赖**
```bash
cd chrome-content-helper
npm install
```

2. **编译 TypeScript**
```bash
npm run build
```

3. **加载扩展**
   - 打开 Chrome 浏览器
   - 访问 `chrome://extensions/`
   - 开启右上角「开发者模式」
   - 点击「加载已解压的扩展程序」
   - 选择 `dist` 目录

### 使用方法

1. **查看页面信息**
   - 点击扩展图标，弹出面板显示当前页面标题、URL、预估阅读时间

2. **提取正文**
   - 点击「提取正文」按钮
   - 系统自动识别并提取文章正文
   - 显示提取结果预览和字数统计

3. **关键词高亮**
   - 在输入框中输入关键词
   - 点击「高亮」按钮或按回车键
   - 页面中所有匹配的关键词将被高亮显示
   - 点击「清除」按钮取消高亮

4. **导出 Markdown**
   - 提取正文后，点击「复制为Markdown」复制到剪贴板
   - 或点击「保存Markdown」下载为 .md 文件

## 开发说明

### 编译命令

```bash
# 编译 TypeScript
npm run build

# 监听模式（开发时使用）
npm run watch

# 清理编译输出
npm run clean
```

### 权限说明

扩展使用以下权限：
- `activeTab`: 访问当前活动标签页
- `scripting`: 注入脚本
- `storage`: 存储用户配置
- `clipboardWrite`: 写入剪贴板
- `downloads`: 下载文件

### 消息通信

扩展使用 Chrome Message API 进行模块间通信：

| 消息类型 | 说明 |
|---------|------|
| `GET_PAGE_INFO` | 获取页面信息 |
| `EXTRACT_CONTENT` | 提取正文内容 |
| `HIGHLIGHT_KEYWORD` | 高亮关键词 |
| `CLEAR_HIGHLIGHT` | 清除高亮 |
| `DOWNLOAD_FILE` | 下载文件 |

## 功能测试用例

### 测试环境
- Chrome 浏览器版本: 88+
- 操作系统: Windows/macOS/Linux

### 测试用例

#### TC-001: 页面信息显示
1. 打开任意网页
2. 点击扩展图标
3. 验证面板显示正确的页面标题、URL
4. 验证预估阅读时间合理

#### TC-002: 正文提取
1. 打开文章类页面（如博客、新闻网站）
2. 点击「提取正文」按钮
3. 验证提取的内容为文章正文
4. 验证广告、导航等干扰内容被过滤

#### TC-003: 关键词高亮
1. 打开任意网页
2. 在输入框输入页面中存在的关键词
3. 点击「高亮」按钮
4. 验证所有匹配的关键词被高亮显示
5. 点击「清除」按钮
6. 验证高亮被移除

#### TC-004: Markdown 复制
1. 提取正文后
2. 点击「复制为Markdown」按钮
3. 在文本编辑器中粘贴
4. 验证内容为格式化的 Markdown

#### TC-005: Markdown 下载
1. 提取正文后
2. 点击「保存Markdown」按钮
3. 验证文件下载成功
4. 打开下载的 .md 文件
5. 验证内容格式正确

#### TC-006: 非文章页面处理
1. 打开非文章页面（如首页、导航页）
2. 点击「提取正文」按钮
3. 验证显示友好的错误提示

#### TC-007: 空关键词处理
1. 保持关键词输入框为空
2. 点击「高亮」按钮
3. 验证显示"请输入关键词"提示

## 注意事项

1. **图标显示**: 当前版本使用 SVG 格式图标，部分 Chrome 版本可能需要转换为 PNG 格式
2. **跨域限制**: 部分网站可能有 CSP 限制，影响内容脚本执行
3. **动态内容**: 对于 AJAX 加载的内容，可能需要重新执行提取操作

## 许可证

MIT License
