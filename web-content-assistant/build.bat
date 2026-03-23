@echo off
chcp 65001 >nul
echo ========================================
echo    网页内容助手 - 构建脚本
echo ========================================
echo.

REM 检查是否安装了 TypeScript
echo [1/4] 检查依赖...
if not exist node_modules (
    echo 正在安装依赖...
    call npm install
    if errorlevel 1 (
        echo 错误: 安装依赖失败
        exit /b 1
    )
) else (
    echo 依赖已安装
)

echo.
echo [2/4] 清理旧的构建文件...
if exist dist (
    rmdir /s /q dist
    echo 已清理 dist 目录
)

echo.
echo [3/4] 编译 TypeScript...
call npx tsc
if errorlevel 1 (
    echo 错误: TypeScript 编译失败
    exit /b 1
)
echo TypeScript 编译成功

echo.
echo [4/4] 复制静态文件...

REM 复制 popup HTML 和 CSS
if not exist dist\popup mkdir dist\popup
copy src\popup\popup.html dist\popup\ >nul
copy src\popup\popup.css dist\popup\ >nul
echo - popup.html, popup.css 已复制

echo.
echo ========================================
echo    构建完成！
echo ========================================
echo.
echo 输出目录: dist\
echo.
echo 下一步操作:
echo 1. 打开 Chrome 浏览器
echo 2. 访问 chrome://extensions/
echo 3. 开启"开发者模式"
echo 4. 点击"加载已解压的扩展程序"
echo 5. 选择项目根目录: %CD%
echo.
pause
