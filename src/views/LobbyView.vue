<template>
  <div class="lobby">
    <!-- 设置入口：安静地存在于角落 -->
    <nav class="settings-nav">
      <button @click="$router.push('/settings')" class="btn-text" aria-label="设置">
        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" 
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" 
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
        </svg>
      </button>
    </nav>

    <!-- 主内容：纯粹的信息传达 -->
    <main class="main-content">
      <div class="hero-section">
        <h1 class="hero-title">
          Discover the Ordinary
        </h1>
        <p class="hero-subtitle">
          一个解码日常之美的审美翻译器
        </p>
        
        <!-- 核心行动召唤 -->
        <div class="action-group">
          <button @click="startExploration" class="btn-ghost primary-action">
            开始探索
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
          </button>
        </div>
        
        <!-- 历史记录入口（如果有记录） -->
        <div v-if="hasHistory" class="secondary-actions">
          <button @click="viewHistory" class="btn-text">
            查看过往发现
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- 今日挑战：轻柔的提示 -->
      <div v-if="todayChallenge && !todayChallenge.completed" class="challenge-hint">
        <div class="challenge-content">
          <span class="challenge-label">今日挑战</span>
          <p class="challenge-description">
            {{ todayChallenge.description }}
          </p>
        </div>
      </div>
    </main>

    <!-- 底部信息：谦逊的存在 -->
    <footer class="app-footer">
      <p class="footer-text">
        让美成为日常
      </p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'

const router = useRouter()
const appStore = useAppStore()

// 检查是否有历史记录
const hasHistory = computed(() => appStore.analysisHistory.length > 0)

// 获取今日挑战
const todayChallenge = computed(() => appStore.todayChallenge)

/**
 * 开始探索 - 进入拍摄界面
 */
const startExploration = () => {
  router.push('/capture')
}

/**
 * 查看历史记录
 */
const viewHistory = () => {
  // TODO: 创建历史记录页面
  console.log('查看历史记录功能开发中...')
}
</script>

<style scoped>
/* === Lobby 页面：体现"寂静的启示"设计哲学 === */
.lobby {
  min-height: 100vh;
  background: var(--canvas-white);
  display: flex;
  flex-direction: column;
  position: relative;
  padding: var(--space-6) var(--space-4);
}

/* === 设置导航：静默的存在 === */
.settings-nav {
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
  z-index: var(--z-elevated);
}

/* === 主内容区域：优雅的中心化 === */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  max-width: 480px;
  margin: 0 auto;
  width: 100%;
}

/* === 英雄区域：核心信息传达 === */
.hero-section {
  margin-bottom: var(--space-8);
}

.hero-title {
  font-family: var(--font-display);
  font-size: var(--text-hero);
  font-weight: 300;
  line-height: var(--leading-tight);
  color: var(--ink-gray);
  margin-bottom: var(--space-3);
  letter-spacing: -0.02em;
}

.hero-subtitle {
  font-size: var(--text-base);
  color: var(--text-muted);
  line-height: var(--leading-relaxed);
  margin-bottom: var(--space-6);
  max-width: 360px;
}

/* === 行动区域：核心CTA === */
.action-group {
  margin-bottom: var(--space-4);
}

.primary-action {
  padding: var(--space-4) var(--space-6);
  font-size: var(--text-base);
  font-weight: 500;
}

.secondary-actions {
  opacity: 0.8;
  transition: opacity var(--transition-fast);
}

.secondary-actions:hover {
  opacity: 1;
}

/* === 挑战提示：温柔的引导 === */
.challenge-hint {
  background: var(--card-white);
  border: 1px solid var(--border-whisper);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-top: var(--space-6);
  max-width: 320px;
  box-shadow: 0 2px 8px var(--shadow-zen);
}

.challenge-content {
  text-align: left;
}

.challenge-label {
  display: block;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--accent-sage);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: var(--space-1);
}

.challenge-description {
  font-size: var(--text-sm);
  color: var(--ink-gray);
  line-height: var(--leading-normal);
  margin: 0;
}

/* === 底部信息：谦逊的签名 === */
.app-footer {
  text-align: center;
  margin-top: auto;
  padding-top: var(--space-6);
}

.footer-text {
  font-size: var(--text-xs);
  color: var(--text-quiet);
  font-style: italic;
  letter-spacing: 0.02em;
}

/* === 响应式设计 === */
@media (max-width: 640px) {
  .lobby {
    padding: var(--space-4) var(--space-3);
  }
  
  .hero-title {
    font-size: 28px;
  }
  
  .hero-subtitle {
    font-size: var(--text-sm);
    max-width: 280px;
  }
  
  .challenge-hint {
    margin-left: var(--space-3);
    margin-right: var(--space-3);
  }
}

@media (max-width: 480px) {
  .hero-title {
    font-size: 24px;
  }
  
  .primary-action {
    padding: var(--space-3) var(--space-5);
    font-size: var(--text-sm);
  }
}

/* === 动画效果：轻柔的进入 === */
.hero-section {
  animation: fadeIn 600ms ease-out;
}

.challenge-hint {
  animation: slideUp 500ms ease-out 200ms both;
}

.app-footer {
  animation: fadeIn 400ms ease-out 400ms both;
}

/* === 微交互：意义明确的反馈 === */
.primary-action {
  transition: all var(--transition-base);
}

.primary-action:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px var(--shadow-zen);
}

.primary-action:active {
  transform: translateY(0);
}

/* === 安全区域适配 === */
@media screen and (max-width: 430px) {
  .lobby {
    padding-bottom: calc(var(--space-6) + env(safe-area-inset-bottom));
  }
}
</style>
