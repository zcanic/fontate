# Fontate - 诗意字体探索工具

> 寂静的启示 | A poetic journey through typography

## 项目概述

Fontate 是一个融合了艺术美学与AI技术的字体识别应用，致力于为用户提供诗意而优雅的字体探索体验。应用采用 Claude 的典雅温润设计理念，结合苹果独立开发者的精致工艺，创造出独特的视觉语言。

### 核心功能
- 📸 **智能拍照识别** - 通过摄像头拍摄或上传图片识别字体
- 🎨 **色彩分析** - 智能提取图片色彩调板并提供搭配建议  
- 🤖 **AI美学评论** - 生成富有诗意的字体美学解读
- 📚 **识别历史** - 保存和管理字体识别记录
- ⚙️ **个性化设置** - 自定义应用行为和偏好

## 技术栈

### 前端架构
- **Vue 3** + **TypeScript** - 现代响应式框架与类型安全
- **Pinia** - 状态管理，支持持久化存储
- **Vue Router** - 单页应用路由
- **Tailwind CSS** - 原子化CSS框架
- **Vite** - 快速构建工具

### 后端架构  
- **n8n** - 工作流引擎，协调多个AI服务
- **Google Vision API** - OCR文字识别
- **WhatTheFont API** - 专业字体识别服务
- **OpenAI GPT-4** - AI美学评论生成

### 核心依赖
- **ColorThief.js** - 客户端色彩提取
- **MediaDevices API** - 相机访问和控制

## 快速开始

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0
- Docker (可选，用于n8n后端)

### 安装和启动

#### 方法一：一键启动 (推荐)
```bash
# Windows
start-dev.bat

# Linux/Mac  
./start-dev.sh
```

#### 方法二：手动启动
```bash
# 1. 安装依赖
npm install

# 2. 启动前端开发服务器
npm run dev

# 3. (可选) 启动n8n后端
docker-compose up -d
```

### 环境配置

复制环境变量模板：
```bash
cp .env.example .env.local
```

主要配置项：
```env
# n8n后端配置
VITE_N8N_WEBHOOK_URL=http://localhost:5678/webhook/fontate-analyze

# 开发模式
VITE_USE_MOCK_API=true  # true=模拟数据，false=真实API
VITE_DEBUG_MODE=true

# 图片处理限制
VITE_MAX_FILE_SIZE=10485760  # 10MB
VITE_MAX_IMAGE_DIMENSION=1920
```

## 项目结构

```
fontate-clean/
├── src/
│   ├── components/           # 可复用组件
│   │   └── ErrorBoundary.vue # 全局错误边界
│   ├── views/               # 页面组件
│   │   ├── LobbyView.vue    # 首页入口
│   │   ├── CaptureView.vue  # 拍照/上传页面
│   │   ├── ResultsView.vue  # 结果展示页面
│   │   └── SettingsView.vue # 设置页面
│   ├── stores/              # Pinia状态管理
│   │   └── app.ts          # 主应用状态
│   ├── services/            # 服务层
│   │   └── api.ts          # n8n API通信
│   ├── utils/               # 工具函数
│   │   ├── colorExtractor.ts # 色彩提取服务
│   │   └── helpers.ts       # 通用工具
│   └── router/              # 路由配置
│       └── index.ts
├── docs/                    # 项目文档
│   ├── DEVELOPMENT_GUIDE.md # 开发指南
│   ├── N8N_BACKEND_GUIDE.md # 后端集成指南
│   └── FONTATE_MVP_PLAN.md  # 产品规划
├── n8n-workflow-fontate.json # n8n工作流配置
├── start-dev.bat/.sh        # 一键启动脚本
└── docker-compose.yml       # Docker配置
```

## 开发指南

### 核心工作流程

1. **图片上传/拍摄** (CaptureView)
   - 支持相机拍摄和图片上传
   - 自动压缩和优化图片
   - 文件大小和格式验证

2. **图片处理** (api.ts)
   - 检查n8n后端可用性
   - 发送到n8n工作流进行分析
   - 后端不可用时切换到模拟模式

3. **结果展示** (ResultsView)
   - 字体信息卡片展示
   - 色彩调板可视化
   - AI美学评论呈现

4. **状态管理** (stores/app.ts)
   - 分析流程状态跟踪
   - 历史记录持久化
   - 用户设置管理

### 设计系统

#### 色彩调板
```css
--primary-cream: #F9F9F7      /* 主背景色 */
--primary-dark: #3D405B       /* 主文字色 */
--accent-sage: #818AA3        /* 强调色 */
--neutral-white: #FFFFFF      /* 纯白 */
--neutral-dark: #2C3E50       /* 深色辅助 */
```

#### 网格系统
- 基础单位：8px网格系统
- 间距：xs(4px), sm(8px), md(16px), lg(24px), xl(32px)
- 断点：移动端优先，响应式设计

#### 字体层级
```css
--text-xs: 0.75rem     /* 12px - 标注文字 */
--text-sm: 0.875rem    /* 14px - 辅助文字 */
--text-base: 1rem      /* 16px - 正文 */
--text-lg: 1.125rem    /* 18px - 副标题 */
--text-xl: 1.25rem     /* 20px - 标题 */
--text-2xl: 1.5rem     /* 24px - 大标题 */
```

### 组件开发规范

#### 命名约定
- 组件：PascalCase (如 `CaptureView.vue`)
- 文件名：kebab-case (如 `color-extractor.ts`)
- CSS类：kebab-case (如 `.preview-button`)

#### 代码风格
- TypeScript 严格模式
- ESLint + Prettier 格式化
- Vue 3 Composition API
- 响应式设计优先

### API集成

#### n8n工作流部署
1. 启动n8n：`docker-compose up -d`
2. 访问管理界面：http://localhost:5678
3. 导入工作流：`n8n-workflow-fontate.json`
4. 配置API密钥：
   - Google Vision API Key
   - OpenAI API Key
   - WhatTheFont API Key (可选)

#### API端点
```http
POST /webhook/fontate-analyze
Content-Type: application/json

{
  "image": "base64_encoded_image",
  "options": {
    "extractColors": true,
    "generateCommentary": true,
    "language": "zh"
  }
}
```

### 性能优化

#### 图片处理优化
- 自动压缩：JPEG质量80%，最大尺寸1920px
- 大文件检测：超过10MB显示友好错误
- 渐进式加载：显示处理进度

#### 状态管理优化
- Pinia持久化：自动保存到localStorage
- 响应式缓存：避免重复请求
- 错误边界：全局错误处理

## 部署指南

### 生产环境构建
```bash
# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

### Docker部署
```bash
# 构建镜像
docker build -t fontate:latest .

# 运行容器
docker run -p 3000:3000 fontate:latest
```

### n8n生产部署
参考 `docs/N8N_BACKEND_GUIDE.md` 获取详细的后端部署指南。

## 故障排除

### 常见问题

**Q: 相机无法启动**
A: 检查浏览器权限设置，确保允许访问摄像头

**Q: 图片上传失败**  
A: 检查文件大小(<10MB)和格式(jpg/png)，尝试图片压缩

**Q: 分析结果不准确**
A: 确保图片清晰，文字部分占比较大，光线充足

**Q: n8n连接失败**
A: 检查Docker是否运行，端口5678是否被占用

### 调试模式
```bash
# 启用调试日志
VITE_DEBUG_MODE=true npm run dev

# 强制使用模拟API
VITE_USE_MOCK_API=true npm run dev
```

## 贡献指南

### 开发流程
1. Fork项目并创建功能分支
2. 遵循代码规范进行开发
3. 编写测试用例
4. 提交PR并描述变更内容

### 提交规范
```
feat: 新功能
fix: 错误修复  
docs: 文档更新
style: 代码格式化
refactor: 重构
test: 测试相关
chore: 构建工具相关
```

## 路线图

### 已完成 ✅
- [x] 基础UI架构和设计系统
- [x] 相机拍照和图片上传功能
- [x] 色彩提取和分析
- [x] Pinia状态管理集成
- [x] n8n后端工作流设计

### 进行中 🚧  
- [ ] n8n生产环境部署
- [ ] 真实字体识别API集成
- [ ] 性能优化和错误处理

### 计划中 📋
- [ ] 字体收藏和分类功能
- [ ] 社区分享和评论系统
- [ ] 移动应用开发
- [ ] 高级色彩分析算法

## 许可证

MIT License - 详见 LICENSE 文件

## 联系方式

- 项目主页：[GitHub Repository]
- 问题反馈：[GitHub Issues]
- 邮箱联系：[Your Email]

---

*用技术编织诗意，让字体诉说美的语言 ✨*
