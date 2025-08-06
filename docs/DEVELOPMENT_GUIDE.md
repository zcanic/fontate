# Fontate 开发环境搭建指南
**创建日期**: 2025年8月5日  
**目标**: 快速搭建 Fontate 前端开发环境并启动预览

---

## 🚀 快速开始：5分钟启动开发环境

### 1. 环境准备
确保您的系统已安装以下工具：

```bash
# 检查 Node.js 版本 (需要 >= 16.0.0)
node --version

# 检查 npm 版本
npm --version

# 如果没有安装 Node.js，请访问 https://nodejs.org/ 下载安装
```

### 2. 项目初始化

在您的项目目录中运行以下命令：

```bash
# 进入项目目录
cd c:\Users\13501\Desktop\projecttry\fontate

# 创建 Vue 3 + TypeScript 项目
npm create vue@latest frontend

# 选择以下配置：
# ✅ TypeScript
# ✅ Router
# ✅ Pinia
# ✅ ESLint
# ✅ Prettier
# ❌ JSX
# ❌ Vitest
# ❌ Cypress
# ❌ Playwright

# 进入前端目录
cd frontend

# 安装依赖
npm install

# 安装 Fontate 专用依赖
npm install colorthief tailwindcss @headlessui/vue @heroicons/vue
npm install -D @tailwindcss/typography @types/colorthief
```

### 3. 配置 Tailwind CSS

```bash
# 初始化 Tailwind CSS
npx tailwindcss init -p
```

---

## ⚙️ 项目配置

### 1. Tailwind CSS 配置
创建或更新 `tailwind.config.js`：

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'canvas-white': '#F9F9F7',
        'ink-gray': '#3D405B',
        'accent-sage': '#818AA3',
        'card-white': '#FFFFFF',
        'color-muted': 'rgba(129, 138, 163, 0.6)',
        'font-preview-bg': '#FAFAFA',
      },
      fontFamily: {
        'ui': ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        'serif': ['Source Serif Pro', 'Noto Serif SC', 'serif'],
        'display': ['Inter', 'sans-serif'],
      },
      spacing: {
        'xs': '8px',
        'sm': '16px',
        'md': '24px',
        'lg': '32px',
        'xl': '48px',
        '2xl': '64px',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
```

### 2. 更新 `src/style.css`
```css
@import 'tailwindcss/base';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';

/* Fontate 设计系统 */
:root {
  /* 色彩系统 */
  --canvas-white: #F9F9F7;
  --ink-gray: #3D405B;
  --accent-sage: #818AA3;
  --card-white: #FFFFFF;
  --shadow-subtle: rgba(61, 64, 91, 0.05);
  
  /* 字体系统 */
  --font-ui: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-serif: 'Source Serif Pro', 'Noto Serif SC', serif;
  --font-display: 'Inter', sans-serif;
  
  /* 间距系统 */
  --space-unit: 8px;
  --space-xs: 8px;
  --space-sm: 16px;
  --space-md: 24px;
  --space-lg: 32px;
  --space-xl: 48px;
  
  /* 动效系统 */
  --transition-smooth: all 300ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-gentle: all 200ms ease-out;
  --transition-spring: all 400ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 全局样式 */
body {
  font-family: var(--font-ui);
  background-color: var(--canvas-white);
  color: var(--ink-gray);
  margin: 0;
  padding: 0;
}

/* 动画定义 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { 
    opacity: 0; 
    transform: translateY(20px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
}
```

---

## 📁 项目结构创建

创建 Fontate 专用的目录结构：

```bash
# 在 frontend/src 目录下创建以下结构
mkdir -p src/components/font
mkdir -p src/components/color
mkdir -p src/components/camera
mkdir -p src/components/ai
mkdir -p src/components/ui
mkdir -p src/components/layout
mkdir -p src/views
mkdir -p src/stores
mkdir -p src/utils
mkdir -p src/types
mkdir -p src/assets/icons
```

---

## 🎨 核心组件快速创建

### 1. 创建 Lobby 主页
创建 `src/views/LobbyView.vue`：

```vue
<template>
  <div class="lobby-container">
    <!-- 核心价值传达 -->
    <header class="hero-section">
      <h1 class="hero-title">发现字体之美</h1>
      <p class="hero-subtitle">每个字体都有自己的故事</p>
    </header>
    
    <!-- 功能入口 -->
    <main class="action-section">
      <button 
        @click="startExploring" 
        class="primary-action group"
      >
        开始探索字体 
        <svg class="arrow-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </button>
      <p class="helper-text">拍照或上传图片，解读其中的字体故事</p>
    </main>
    
    <!-- 设置入口 -->
    <nav class="utility-nav">
      <button class="icon-button" aria-label="设置">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const startExploring = () => {
  router.push('/capture')
}
</script>

<style scoped>
.lobby-container {
  min-height: 100vh;
  background: var(--canvas-white);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: var(--space-lg);
  position: relative;
}

.hero-section {
  text-align: center;
  margin-bottom: var(--space-2xl);
}

.hero-title {
  font-family: var(--font-ui);
  font-size: 2.25rem;
  font-weight: 600;
  color: var(--ink-gray);
  line-height: 1.2;
  margin-bottom: var(--space-sm);
}

.hero-subtitle {
  font-size: 1.125rem;
  color: rgba(61, 64, 91, 0.7);
  margin: 0;
}

.action-section {
  text-align: center;
  margin-bottom: var(--space-xl);
}

.primary-action {
  border: 1px solid var(--accent-sage);
  background: transparent;
  color: var(--accent-sage);
  padding: var(--space-sm) var(--space-lg);
  border-radius: 8px;
  font-family: var(--font-ui);
  font-size: 1rem;
  font-weight: 500;
  transition: var(--transition-smooth);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: var(--space-md);
}

.primary-action:hover {
  background: rgba(129, 138, 163, 0.05);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(129, 138, 163, 0.2);
}

.arrow-icon {
  width: 20px;
  height: 20px;
  transition: var(--transition-gentle);
}

.primary-action:hover .arrow-icon {
  transform: translateX(2px);
}

.helper-text {
  font-size: 0.875rem;
  color: rgba(61, 64, 91, 0.6);
  margin: 0;
}

.utility-nav {
  position: absolute;
  top: var(--space-lg);
  right: var(--space-lg);
}

.icon-button {
  background: transparent;
  border: none;
  color: var(--accent-sage);
  padding: var(--space-xs);
  border-radius: 6px;
  cursor: pointer;
  transition: var(--transition-gentle);
}

.icon-button:hover {
  background: rgba(129, 138, 163, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hero-title {
    font-size: 1.875rem;
  }
  
  .lobby-container {
    padding: var(--space-md);
  }
}
</style>
```

### 2. 创建拍照页面占位
创建 `src/views/CaptureView.vue`：

```vue
<template>
  <div class="capture-container">
    <div class="placeholder-content">
      <h2 class="placeholder-title">相机功能开发中</h2>
      <p class="placeholder-text">这里将是拍照识别界面</p>
      <button @click="goBack" class="back-button">
        返回首页
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const goBack = () => {
  router.push('/')
}
</script>

<style scoped>
.capture-container {
  min-height: 100vh;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.placeholder-content {
  text-align: center;
}

.placeholder-title {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.placeholder-text {
  margin-bottom: 2rem;
  opacity: 0.8;
}

.back-button {
  background: var(--accent-sage);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: var(--transition-gentle);
}

.back-button:hover {
  background: rgba(129, 138, 163, 0.8);
}
</style>
```

### 3. 更新路由配置
更新 `src/router/index.ts`：

```typescript
import { createRouter, createWebHistory } from 'vue-router'
import LobbyView from '@/views/LobbyView.vue'
import CaptureView from '@/views/CaptureView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'lobby',
      component: LobbyView
    },
    {
      path: '/capture',
      name: 'capture',
      component: CaptureView
    }
  ]
})

export default router
```

### 4. 更新 App.vue
```vue
<template>
  <div id="app">
    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<style scoped>
#app {
  font-family: var(--font-ui);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
</style>
```

---

## 🚀 启动开发服务器

### 1. 启动本地开发服务器
```bash
# 在 frontend 目录下运行
npm run dev
```

您将看到类似的输出：
```
  VITE v4.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

### 2. 在浏览器中预览
打开浏览器访问 `http://localhost:5173/`

您将看到：
- 🎨 优雅的 Lobby 主页
- 📱 响应式设计
- 🎭 "发现字体之美"的品牌调性
- 🔄 平滑的页面过渡效果

---

## 🛠️ 开发工具推荐

### 1. VS Code 扩展
```bash
# 推荐安装的 VS Code 扩展：
# - Vue Language Features (Volar)
# - TypeScript Vue Plugin (Volar)
# - Tailwind CSS IntelliSense
# - Auto Rename Tag
# - Bracket Pair Colorizer
# - GitLens
```

### 2. 开发命令
```bash
# 开发服务器
npm run dev

# 类型检查
npm run type-check

# 代码格式化
npm run format

# 代码检查
npm run lint

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

---

## 🎯 下一步开发计划

### 立即可以开始的任务：

1. **完善 Lobby 页面样式**
   - 添加更多动效
   - 优化移动端体验
   - 添加设置页面

2. **创建基础 UI 组件**
   - Button 组件
   - Card 组件
   - Loading 组件
   - Icon 组件

3. **开始 FontCard 组件开发**
   - 字体名称展示
   - 字体预览区域
   - 字体信息展示

### 渐进开发路线：
```
Week 1: 基础 UI 组件 + 页面框架
Week 2: 相机功能 + API 集成
Week 3: 字体展示 + 动效优化
Week 4: 完善功能 + 测试优化
```

---

## 🔧 常见问题解决

### 1. 端口被占用
```bash
# 如果 5173 端口被占用，使用其他端口
npm run dev -- --port 3000
```

### 2. TypeScript 错误
```bash
# 如果遇到 TypeScript 错误，确保类型定义正确
npm install -D @types/node
```

### 3. 热重载不工作
```bash
# 重启开发服务器
npm run dev
```

---

## 📱 实时预览效果

启动开发服务器后，您将看到：

1. **优雅的首页设计**
   - 温润的背景色调
   - 居中的品牌信息
   - 精美的交互按钮

2. **响应式布局**
   - 桌面端完整体验
   - 移动端自适应
   - 平滑的过渡动画

3. **交互反馈**
   - 按钮悬浮效果
   - 页面路由跳转
   - 设计系统应用

现在您就可以立即开始开发 Fontate 项目了！🎉

---

*有任何问题或需要添加特定功能，请随时告诉我。我们的目标是创建一个真正以字体为主角的、充满诗意的美学探索工具。*
