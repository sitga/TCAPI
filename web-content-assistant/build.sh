#!/bin/bash

# 网页内容助手 - 构建脚本

echo "========================================"
echo "   网页内容助手 - 构建脚本"
echo "========================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查是否安装了 TypeScript
echo -e "${YELLOW}[1/4] 检查依赖...${NC}"
if [ ! -d "node_modules" ]; then
    echo "正在安装依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}错误: 安装依赖失败${NC}"
        exit 1
    fi
else
    echo "依赖已安装"
fi

echo ""
echo -e "${YELLOW}[2/4] 清理旧的构建文件...${NC}"
if [ -d "dist" ]; then
    rm -rf dist
    echo "已清理 dist 目录"
fi

echo ""
echo -e "${YELLOW}[3/4] 编译 TypeScript...${NC}"
npx tsc
if [ $? -ne 0 ]; then
    echo -e "${RED}错误: TypeScript 编译失败${NC}"
    exit 1
fi
echo -e "${GREEN}TypeScript 编译成功${NC}"

echo ""
echo -e "${YELLOW}[4/4] 复制静态文件...${NC}"

# 创建目录并复制 popup 文件
mkdir -p dist/popup
cp src/popup/popup.html dist/popup/
cp src/popup/popup.css dist/popup/
echo "- popup.html, popup.css 已复制"

echo ""
echo "========================================"
echo -e "${GREEN}   构建完成！${NC}"
echo "========================================"
echo ""
echo "输出目录: dist/"
echo ""
echo "下一步操作:"
echo "1. 打开 Chrome 浏览器"
echo "2. 访问 chrome://extensions/"
echo "3. 开启\"开发者模式\""
echo "4. 点击\"加载已解压的扩展程序\""
echo "5. 选择项目根目录"
echo ""
