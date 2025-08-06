#!/bin/bash

# Fontate 快速部署脚本
# 用于启动完整的开发环境

echo "🎨 启动 Fontate 开发环境..."

# 检查依赖
echo "📋 检查依赖..."

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    exit 1
fi

# 检查Docker
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker 未安装，将跳过 n8n 后端启动"
    SKIP_N8N=true
fi

# 检查npm包
if [ ! -d "node_modules" ]; then
    echo "📦 安装前端依赖..."
    npm install
fi

# 启动n8n (如果Docker可用)
if [ "$SKIP_N8N" != true ]; then
    echo "🔧 启动 n8n 后端..."
    
    # 创建docker-compose.yml
    cat > docker-compose.yml << EOF
version: '3.8'
services:
  n8n:
    image: n8nio/n8n:latest
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=false
      - N8N_HOST=localhost
      - N8N_PORT=5678
      - N8N_PROTOCOL=http
      - WEBHOOK_URL=http://localhost:5678/
      - NODE_ENV=development
    volumes:
      - n8n_data:/home/node/.n8n
      - ./n8n-workflow-fontate.json:/tmp/workflow.json
    restart: unless-stopped
    command: >
      sh -c "
        n8n start --tunnel &
        sleep 10 &&
        echo '⏳ 等待n8n启动完成...' &&
        sleep 5 &&
        echo '✅ n8n 已启动在 http://localhost:5678'
      "

volumes:
  n8n_data:
EOF

    # 启动Docker容器
    docker-compose up -d
    
    if [ $? -eq 0 ]; then
        echo "✅ n8n 后端已启动"
        echo "🌐 n8n 管理界面: http://localhost:5678"
        echo "📡 Webhook 端点: http://localhost:5678/webhook/fontate-analyze"
        echo ""
        echo "⚠️  首次启动请手动导入工作流配置文件: n8n-workflow-fontate.json"
    else
        echo "❌ n8n 启动失败，将使用模拟模式"
        SKIP_N8N=true
    fi
fi

# 设置环境变量
if [ "$SKIP_N8N" = true ]; then
    echo "🔄 配置为模拟模式..."
    export VITE_USE_MOCK_API=true
else
    echo "🔄 配置为后端模式..."
    export VITE_USE_MOCK_API=false
fi

# 启动前端开发服务器
echo "🚀 启动前端开发服务器..."
npm run dev &

# 等待服务启动
sleep 3

echo ""
echo "🎉 Fontate 开发环境启动完成！"
echo ""
echo "📍 访问地址:"
echo "   🎨 前端应用: http://localhost:5174"
if [ "$SKIP_N8N" != true ]; then
    echo "   🔧 n8n 后端: http://localhost:5678"
fi
echo ""
echo "💡 使用提示:"
echo "   • 前端支持热重载，修改代码会自动刷新"
echo "   • 首次使用请在n8n中导入工作流配置"
echo "   • 如需停止服务，请运行: ./stop-dev.sh"
echo ""

# 创建停止脚本
cat > stop-dev.sh << 'EOF'
#!/bin/bash
echo "🛑 停止 Fontate 开发环境..."

# 停止前端服务
pkill -f "vite"

# 停止Docker服务
if command -v docker &> /dev/null; then
    docker-compose down
fi

echo "✅ 服务已停止"
EOF

chmod +x stop-dev.sh

echo "📝 停止脚本已创建: ./stop-dev.sh"
