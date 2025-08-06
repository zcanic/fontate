<template>
  <div class="lobby-container">
    <!-- 品牌标识 -->
    <header class="brand-header animate-fade-in">
      <div class="brand-logo">
        <span class="logo-text">Fontate</span>
        <span class="logo-tagline">寂静的启示</span>
      </div>
    </header>
    
    <!-- 核心价值传达 -->
    <main class="hero-section animate-slide-up">
      <div class="hero-content">
        <h1 class="hero-title">
          发现<strong>字体</strong>之美
        </h1>
        <p class="hero-subtitle">
          每个字体都承载着<strong>设计师的匠心</strong>，
          <br>每一笔画都诉说着<strong>独特的美学故事</strong>
        </p>
        
        <!-- 核心功能描述 -->
        <div class="feature-highlights">
          <div class="feature-item">
            <div class="feature-icon">📸</div>
            <span class="feature-text"><strong>智能拍照</strong>识别</span>
          </div>
          <div class="feature-item">
            <div class="feature-icon">🎨</div>
            <span class="feature-text"><strong>色彩分析</strong>搭配</span>
          </div>
          <div class="feature-item">
            <div class="feature-icon">✨</div>
            <span class="feature-text"><strong>AI美学</strong>评论</span>
          </div>
        </div>
      </div>
    </main>
    
    <!-- 行动召唤 -->
    <section class="action-section animate-scale-in">
      <button 
        @click="startExploring" 
        class="primary-action group"
      >
        <div class="action-content">
          <span class="action-title"><strong>开始探索字体</strong></span>
          <span class="action-subtitle">上传图片，解读字体故事</span>
        </div>
        <svg class="arrow-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </button>
      
      <!-- 快速提示 -->
      <div class="quick-tips">
        <p class="tip-title"><strong>最佳识别效果</strong></p>
        <div class="tips-grid">
          <span class="tip-item">• 文字<strong>清晰可见</strong></span>
          <span class="tip-item">• 光线<strong>充足均匀</strong></span>
          <span class="tip-item">• 角度<strong>端正无倾斜</strong></span>
        </div>
      </div>
    </section>
    
    <!-- 底部导航 -->
    <footer class="utility-nav">
      <button 
        @click="openSettings" 
        class="icon-button settings-btn" 
        aria-label="设置"
        title="个性化设置"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span class="button-label">设置</span>
      </button>
      
      <!-- 历史记录入口 -->
      <button 
        @click="viewHistory" 
        class="icon-button history-btn"
        aria-label="历史记录" 
        title="查看识别历史"
        v-if="hasHistory"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="button-label">历史</span>
      </button>
    </footer>

    <!-- 今日挑战（可选显示） -->
    <aside class="challenge-hint animate-bounce-in" v-if="todayChallenge">
      <div class="challenge-content">
        <div class="challenge-icon">💡</div>
        <div class="challenge-text">
          <strong>今日挑战</strong>
          <p>{{ todayChallenge }}</p>
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'

const router = useRouter()
const appStore = useAppStore()

// 今日挑战信息
const todayChallenge = computed(() => 
  appStore.todayChallenge?.description || null
)

// 是否有历史记录
const hasHistory = computed(() => {
  return appStore.analysisHistory.length > 0
})

const startExploring = () => {
  // 清除之前的错误状态
  appStore.clearError()
  router.push('/capture')
}

const openSettings = () => {
  router.push('/settings')
}

const viewHistory = () => {
  // 这里可以打开历史记录页面或模态框
  // 暂时跳转到设置页面的历史部分
  router.push('/settings')
}
</script>

<style scoped>
.lobby-container {
  min-height: 100vh;
  background: var(--canvas-white);
  display: flex;
  flex-direction: column;
  padding: var(--space-lg);
  position: relative;
  font-family: var(--font-ui);
  overflow-x: hidden;
}

/* === 品牌标识 === */
.brand-header {
  text-align: center;
  margin-bottom: var(--space-xl);
  padding-top: var(--space-xl);
}

.brand-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
}

.logo-text {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--ink-gray);
  letter-spacing: -0.02em;
}

.logo-tagline {
  font-size: var(--text-sm);
  color: var(--accent-sage);
  font-weight: 500;
  opacity: 0.8;
  letter-spacing: 0.05em;
}

/* === 主要内容区域 === */
.hero-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  margin-bottom: var(--space-xl);
}

.hero-content {
  max-width: 500px;
  width: 100%;
}

.hero-title {
  font-family: var(--font-display);
  font-size: clamp(var(--text-2xl), 5vw, var(--text-hero));
  font-weight: 300;
  color: var(--ink-gray);
  line-height: 1.2;
  margin-bottom: var(--space-lg);
  letter-spacing: -0.02em;
}

.hero-title strong {
  font-weight: 700;
  color: var(--accent-sage);
  position: relative;
}

.hero-title strong::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent 0%, var(--accent-sage) 20%, var(--accent-sage) 80%, transparent 100%);
  opacity: 0.3;
}

.hero-subtitle {
  font-size: var(--text-base);
  color: var(--color-muted);
  font-weight: 400;
  line-height: 1.6;
  margin-bottom: var(--space-xl);
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.hero-subtitle strong {
  font-weight: 600;
  color: var(--ink-gray);
}

/* === 功能亮点 === */
.feature-highlights {
  display: flex;
  justify-content: center;
  gap: var(--space-lg);
  margin-bottom: var(--space-xl);
  flex-wrap: wrap;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
  min-width: 80px;
}

.feature-icon {
  font-size: var(--text-lg);
  margin-bottom: var(--space-xs);
}

.feature-text {
  font-size: var(--text-caption);
  color: var(--color-muted);
  text-align: center;
  font-weight: 500;
  line-height: 1.3;
}

.feature-text strong {
  font-weight: 700;
  color: var(--ink-gray);
}

/* === 行动召唤区域 === */
.action-section {
  margin-bottom: var(--space-xl);
}

.primary-action {
  width: 100%;
  max-width: 400px;
  margin: 0 auto var(--space-lg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-lg) var(--space-xl);
  background: var(--accent-sage);
  border: none;
  border-radius: 16px;
  color: white;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.primary-action::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%);
  transition: left 0.5s ease;
}

.primary-action:hover::before {
  left: 100%;
}

.primary-action:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 40px rgba(129, 138, 163, 0.4);
  background: rgba(129, 138, 163, 0.9);
}

.primary-action:active {
  transform: translateY(-1px);
}

.action-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.action-title {
  font-size: var(--text-lg);
  font-weight: 600;
  margin-bottom: var(--space-xs);
  line-height: 1.2;
}

.action-subtitle {
  font-size: var(--text-sm);
  opacity: 0.9;
  font-weight: 400;
  line-height: 1.3;
}

.arrow-icon {
  width: 24px;
  height: 24px;
  transition: transform 0.3s ease;
  flex-shrink: 0;
}

.primary-action:hover .arrow-icon {
  transform: translateX(4px);
}

/* === 快速提示 === */
.quick-tips {
  text-align: center;
  background: rgba(129, 138, 163, 0.05);
  border: 1px solid rgba(129, 138, 163, 0.1);
  border-radius: 12px;
  padding: var(--space-md);
  max-width: 400px;
  margin: 0 auto;
}

.tip-title {
  font-size: var(--text-sm);
  color: var(--ink-gray);
  margin-bottom: var(--space-sm);
  font-weight: 600;
}

.tips-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-xs);
}

.tip-item {
  font-size: var(--text-caption);
  color: var(--color-muted);
  text-align: left;
  line-height: 1.4;
}

.tip-item strong {
  font-weight: 600;
  color: var(--ink-gray);
}

/* === 底部导航 === */
.utility-nav {
  display: flex;
  justify-content: center;
  gap: var(--space-lg);
  margin-bottom: var(--space-lg);
}

.icon-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-md);
  background: transparent;
  border: none;
  border-radius: 12px;
  color: var(--color-muted);
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 60px;
}

.icon-button:hover {
  background: rgba(129, 138, 163, 0.1);
  color: var(--accent-sage);
  transform: translateY(-2px);
}

.button-label {
  font-size: var(--text-caption);
  font-weight: 500;
}

/* === 今日挑战 === */
.challenge-hint {
  position: fixed;
  bottom: var(--space-lg);
  right: var(--space-lg);
  background: white;
  border: 1px solid rgba(129, 138, 163, 0.2);
  border-radius: 12px;
  padding: var(--space-md);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  max-width: 280px;
  z-index: 10;
}

.challenge-content {
  display: flex;
  gap: var(--space-sm);
  align-items: flex-start;
}

.challenge-icon {
  font-size: var(--text-lg);
  flex-shrink: 0;
}

.challenge-text strong {
  font-size: var(--text-sm);
  color: var(--ink-gray);
  font-weight: 600;
  display: block;
  margin-bottom: var(--space-xs);
}

.challenge-text p {
  font-size: var(--text-caption);
  color: var(--color-muted);
  margin: 0;
  line-height: 1.4;
}

/* === 动画效果 === */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes scale-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes bounce-in {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.6s ease-out;
}

.animate-slide-up {
  animation: slide-up 0.8s ease-out 0.2s both;
}

.animate-scale-in {
  animation: scale-in 0.6s ease-out 0.4s both;
}

.animate-bounce-in {
  animation: bounce-in 0.6s ease-out 0.6s both;
}

/* === 响应式设计 === */
@media (max-width: 768px) {
  .lobby-container {
    padding: var(--space-md);
  }
  
  .brand-header {
    margin-bottom: var(--space-lg);
    padding-top: var(--space-lg);
  }
  
  .hero-title {
    font-size: var(--text-xl);
    margin-bottom: var(--space-md);
  }
  
  .hero-subtitle {
    font-size: var(--text-sm);
    margin-bottom: var(--space-lg);
  }
  
  .feature-highlights {
    gap: var(--space-md);
    margin-bottom: var(--space-lg);
  }
  
  .feature-item {
    min-width: 70px;
  }
  
  .primary-action {
    padding: var(--space-md) var(--space-lg);
    max-width: none;
  }
  
  .action-title {
    font-size: var(--text-base);
  }
  
  .action-subtitle {
    font-size: var(--text-caption);
  }
  
  .challenge-hint {
    bottom: var(--space-md);
    right: var(--space-md);
    left: var(--space-md);
    max-width: none;
  }
}

@media (max-width: 480px) {
  .hero-title {
    font-size: var(--text-lg);
  }
  
  .feature-highlights {
    flex-direction: column;
    gap: var(--space-sm);
  }
  
  .feature-item {
    flex-direction: row;
    justify-content: center;
    min-width: auto;
  }
  
  .tips-grid {
    font-size: 11px;
  }
  
  .utility-nav {
    gap: var(--space-md);
  }
}

/* === 安全区域适配 === */
@media screen and (max-width: 430px) {
  .lobby-container {
    padding-bottom: calc(var(--space-lg) + env(safe-area-inset-bottom));
  }
  
  .challenge-hint {
    bottom: calc(var(--space-md) + env(safe-area-inset-bottom));
  }
}

/* === 深色模式支持 === */
@media (prefers-color-scheme: dark) {
  .quick-tips {
    background: rgba(129, 138, 163, 0.1);
    border-color: rgba(129, 138, 163, 0.2);
  }
  
  .challenge-hint {
    background: rgba(20, 20, 20, 0.95);
    border-color: rgba(129, 138, 163, 0.3);
    backdrop-filter: blur(20px);
  }
}
</style>
