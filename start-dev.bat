@echo off
chcp 65001 >nul

echo 🎨 启动 Fontate 开发环境...

REM 检查Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js 未安装，请先安装 Node.js
    pause
    exit /b 1
)

REM 检查Docker
where docker >nul 2>nul
if %errorlevel% neq 0 (
    echo ⚠️  Docker 未安装，将跳过 n8n 后端启动
    set SKIP_N8N=true
)

REM 检查npm包
if not exist "node_modules" (
    echo 📦 安装前端依赖...
    npm install
)

REM 启动n8n (如果Docker可用)
if not "%SKIP_N8N%"=="true" (
    echo 🔧 启动 n8n 后端...
    
    REM 创建docker-compose.yml
    (
    echo version: '3.8'
    echo services:
    echo   n8n:
    echo     image: n8nio/n8n:latest
    echo     ports:
    echo       - "5678:5678"
    echo     environment:
    echo       - N8N_BASIC_AUTH_ACTIVE=false
    echo       - N8N_HOST=localhost
    echo       - N8N_PORT=5678
    echo       - N8N_PROTOCOL=http
    echo       - WEBHOOK_URL=http://localhost:5678/
    echo       - NODE_ENV=development
    echo     volumes:
    echo       - n8n_data:/home/node/.n8n
    echo     restart: unless-stopped
    echo.
    echo volumes:
    echo   n8n_data:
    ) > docker-compose.yml
    
    REM 启动Docker容器
    docker-compose up -d
    
    if %errorlevel% equ 0 (
        echo ✅ n8n 后端已启动
        echo 🌐 n8n 管理界面: http://localhost:5678
        echo 📡 Webhook 端点: http://localhost:5678/webhook/fontate-analyze
        echo.
        echo ⚠️  首次启动请手动导入工作流配置文件: n8n-workflow-fontate.json
    ) else (
        echo ❌ n8n 启动失败，将使用模拟模式
        set SKIP_N8N=true
    )
)

REM 设置环境变量
if "%SKIP_N8N%"=="true" (
    echo 🔄 配置为模拟模式...
    set VITE_USE_MOCK_API=true
) else (
    echo 🔄 配置为后端模式...
    set VITE_USE_MOCK_API=false
)

REM 启动前端开发服务器
echo 🚀 启动前端开发服务器...
start cmd /k "npm run dev"

REM 等待服务启动
timeout /t 3 /nobreak >nul

echo.
echo 🎉 Fontate 开发环境启动完成！
echo.
echo 📍 访问地址:
echo    🎨 前端应用: http://localhost:5174
if not "%SKIP_N8N%"=="true" (
    echo    🔧 n8n 后端: http://localhost:5678
)
echo.
echo 💡 使用提示:
echo    • 前端支持热重载，修改代码会自动刷新
echo    • 首次使用请在n8n中导入工作流配置
echo    • 如需停止服务，请运行: stop-dev.bat
echo.

REM 创建停止脚本
(
echo @echo off
echo chcp 65001 ^>nul
echo echo 🛑 停止 Fontate 开发环境...
echo.
echo REM 停止前端服务
echo taskkill /f /im node.exe 2^>nul
echo.
echo REM 停止Docker服务
echo where docker ^>nul 2^>nul
echo if %%errorlevel%% equ 0 ^(
echo     docker-compose down
echo ^)
echo.
echo echo ✅ 服务已停止
echo pause
) > stop-dev.bat

echo 📝 停止脚本已创建: stop-dev.bat
echo.
echo 按任意键打开应用...
pause >nul

REM 打开浏览器
start http://localhost:5174
