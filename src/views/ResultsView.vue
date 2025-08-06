<template>
  <div class="results-container">
    <!-- 用户图片：提供上下文 -->
    <section class="user-image-section animate-fade-in" v-if="userImage">
      <img :src="userImage" alt="用户上传的图片" class="user-image" />
    </section>
    <section class="user-image-section animate-fade-in" v-else>
      <div class="image-placeholder">
        <svg class="image-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
        <p>用户上传的图片</p>
      </div>
    </section>
    
    <!-- === 字体卡片：绝对主角 === -->
    <section class="font-section primary-content">
      <div class="font-card hero-card animate-slide-up">
        <header class="font-header">
          <h2 class="font-name">{{ fontResult.name }}</h2>
          <div class="font-confidence">
            <span class="confidence-label">识别准确度</span>
            <div class="confidence-bar">
              <div 
                class="confidence-fill" 
                :style="{ width: `${fontResult.confidence}%` }"
              ></div>
            </div>
            <span class="confidence-value">{{ fontResult.confidence }}%</span>
          </div>
          <div class="font-tags">
            <span v-for="tag in fontResult.tags" :key="tag" class="font-tag">
              {{ tag }}
            </span>
          </div>
        </header>
        
        <!-- 字体预览：核心展示 -->
        <div class="font-preview">
          <p class="preview-text">
            The quick brown fox jumps over the lazy dog
          </p>
          <p class="preview-text-zh">
            千里之行，始于足下
          </p>
        </div>
        
        <!-- 字体信息 -->
        <div class="font-metadata">
          <div class="metadata-item">
            <span class="metadata-label">分类</span>
            <span class="metadata-value">{{ fontResult.category }}</span>
          </div>
          <div class="metadata-item">
            <span class="metadata-label">风格</span>
            <span class="metadata-value">{{ fontResult.style }}</span>
          </div>
        </div>
        
        <!-- 字体操作 -->
        <div class="font-actions">
          <button @click="copyFontName" class="action-button">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
            </svg>
            复制字体名
          </button>
          <button class="action-button secondary">
            查找相似字体
          </button>
        </div>
      </div>
    </section>
    
    <!-- === 色彩卡片：辅助配角 === -->
    <section class="color-section secondary-content">
      <div class="color-card supporting-card">
        <header class="color-header">
          <h3 class="color-title">配色提取</h3>
          <p class="color-subtitle">为字体设计提供色彩参考</p>
        </header>
        
        <div class="color-palette">
          <div 
            v-for="(color, index) in colorResult.colors" 
            :key="index"
            @click="copyColor(color)"
            class="color-item"
            :style="{ backgroundColor: color }"
            :title="`复制 ${color}`"
          >
            <span class="color-code">{{ color }}</span>
          </div>
        </div>
      </div>
    </section>
    
    <!-- === AI 评论：诗意解读 === -->
    <section class="commentary-section">
      <div class="commentary-card">
        <header class="commentary-header">
          <h3 class="commentary-title">字体印象</h3>
        </header>
        
        <div class="commentary-content">
          <p class="commentary-text">{{ aiCommentary }}</p>
        </div>
      </div>
    </section>
    
    <!-- 操作栏 -->
    <section class="actions-section">
      <div class="action-buttons">
        <button @click="saveResult" class="action-button">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
          </svg>
          保存发现
        </button>
        <button @click="retryAnalysis" class="action-button">
          重新识别
        </button>
        <button @click="goHome" class="action-button secondary">
          返回首页
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'

const router = useRouter()
const appStore = useAppStore()

// 获取当前分析结果
const currentResult = computed(() => appStore.currentResult)

// 如果没有结果，返回首页
if (!currentResult.value) {
  router.replace('/')
}

// 从store获取数据，如果没有则使用默认数据
const fontResult = computed(() => currentResult.value?.fontResult || {
  name: 'Helvetica Neue',
  confidence: 85,
  tags: ['Sans-serif', 'Modern', 'Clean'],
  category: 'Sans-serif',
  style: 'Regular'
})

const colorResult = computed(() => ({
  colors: currentResult.value?.colorPalette.palette.map(c => c.hex) || 
    ['#F9F9F7', '#3D405B', '#818AA3', '#FFFFFF', '#2C3E50']
}))

const userImage = computed(() => currentResult.value?.userImage || '')

const aiCommentary = computed(() => 
  currentResult.value?.aiCommentary || 
  'Helvetica Neue 承载着现代主义的设计精神，它的简洁线条诉说着理性与秩序的美学哲学。每一个字母都如精工雕琢的宝石，在版面上散发着宁静而自信的光芒。这种字体仿佛是都市建筑的延伸，体现了工业时代对效率与美感的完美平衡。'
)

// 方法
const copyFontName = async () => {
  try {
    await navigator.clipboard.writeText(fontResult.value.name)
    // TODO: 添加成功提示
    console.log('已复制字体名称')
  } catch (err) {
    console.error('复制失败:', err)
  }
}

const copyColor = async (color: string) => {
  try {
    await navigator.clipboard.writeText(color)
    // TODO: 添加成功提示
    console.log('已复制颜色:', color)
  } catch (err) {
    console.error('复制失败:', err)
  }
}

const retryAnalysis = () => {
  appStore.resetCurrentResult()
  router.push('/capture')
}

const goHome = () => {
  router.push('/')
}

const saveResult = () => {
  if (currentResult.value) {
    appStore.saveResult(currentResult.value)
    // TODO: 添加保存成功提示
    console.log('结果已保存到收藏')
  }
}
</script>

<style scoped>
.results-container {
  background: var(--canvas-white);
  min-height: 100vh;
  padding: var(--space-lg);
  max-width: 1000px;
  margin: 0 auto;
}

/* 用户图片占位 */
.user-image-section {
  margin-bottom: var(--space-xl);
}

.user-image {
  width: 100%;
  max-height: 300px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(61, 64, 91, 0.1);
}

.image-placeholder {
  background: var(--card-white);
  border: 2px dashed var(--font-border);
  border-radius: 12px;
  padding: var(--space-xl);
  text-align: center;
  color: var(--color-muted);
}

.image-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto var(--space-md);
}

/* === 字体卡片：主角样式 === */
.font-section {
  margin-bottom: var(--space-xl);
}

.font-card {
  background: var(--card-white);
  border-radius: 16px;
  padding: var(--space-xl);
  box-shadow: 0 8px 32px rgba(61, 64, 91, 0.08);
  border: 1px solid var(--font-border);
  position: relative;
}

.font-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--accent-sage), rgba(129, 138, 163, 0.5));
  border-radius: 16px 16px 0 0;
}

.font-name {
  font-family: var(--font-display);
  font-size: var(--text-hero);
  font-weight: 600;
  color: var(--ink-gray);
  line-height: var(--leading-tight);
  margin-bottom: var(--space-sm);
  letter-spacing: -0.02em;
}

.font-confidence {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-md);
}

.confidence-bar {
  flex: 1;
  height: 4px;
  background: rgba(129, 138, 163, 0.2);
  border-radius: 2px;
  overflow: hidden;
}

.confidence-fill {
  height: 100%;
  background: var(--accent-sage);
  transition: width 1s ease-out;
}

.confidence-label,
.confidence-value {
  font-size: var(--text-caption);
  color: var(--color-muted);
  font-weight: 500;
}

.font-preview {
  background: var(--font-preview-bg);
  border-radius: 12px;
  padding: var(--space-lg);
  margin: var(--space-lg) 0;
  border: 1px solid var(--font-border);
}

.preview-text {
  font-size: var(--text-display);
  line-height: var(--leading-normal);
  color: var(--ink-gray);
  margin-bottom: var(--space-md);
}

.preview-text-zh {
  font-size: var(--text-title);
  line-height: var(--leading-normal);
  color: var(--ink-gray);
  opacity: 0.8;
}

.font-tags {
  display: flex;
  gap: var(--space-xs);
  flex-wrap: wrap;
  margin-bottom: var(--space-md);
}

.font-tag {
  background: rgba(129, 138, 163, 0.1);
  color: var(--accent-sage);
  padding: 4px var(--space-sm);
  border-radius: 6px;
  font-size: var(--text-caption);
  font-weight: 500;
}

.font-metadata {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.metadata-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-sm);
  background: rgba(129, 138, 163, 0.05);
  border-radius: 8px;
}

.metadata-label {
  font-size: var(--text-caption);
  color: var(--color-muted);
  font-weight: 500;
}

.metadata-value {
  font-size: var(--text-body);
  color: var(--ink-gray);
  font-weight: 500;
}

.font-actions {
  display: flex;
  gap: var(--space-md);
  flex-wrap: wrap;
}

/* === 色彩卡片：配角样式 === */
.color-section {
  margin-bottom: var(--space-lg);
}

.color-card {
  background: var(--card-white);
  border-radius: 12px;
  padding: var(--space-lg);
  box-shadow: 0 4px 16px rgba(61, 64, 91, 0.04);
  opacity: 0.9; /* 故意降低视觉重量 */
}

.color-title {
  font-size: var(--text-title);
  font-weight: 500;
  color: var(--ink-gray);
  margin-bottom: var(--space-xs);
}

.color-subtitle {
  font-size: var(--text-caption);
  color: var(--color-muted);
  margin-bottom: var(--space-md);
  font-style: italic;
}

.color-palette {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(60px, 1fr));
  gap: var(--space-sm);
}

.color-item {
  aspect-ratio: 1;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  transition: var(--transition-gentle);
  border: 1px solid rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: end;
  justify-content: center;
  padding: 4px;
}

.color-item:hover {
  transform: scale(1.05);
  z-index: 2;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.color-code {
  font-size: 10px;
  font-weight: 600;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
  opacity: 0;
  transition: var(--transition-gentle);
}

.color-item:hover .color-code {
  opacity: 1;
}

/* === AI 评论卡片 === */
.commentary-card {
  background: var(--card-white);
  border-radius: 12px;
  padding: var(--space-lg);
  box-shadow: 0 4px 16px rgba(61, 64, 91, 0.04);
  border-left: 3px solid var(--accent-sage);
  margin-bottom: var(--space-lg);
}

.commentary-title {
  font-size: var(--text-title);
  font-weight: 500;
  color: var(--ink-gray);
  margin-bottom: var(--space-md);
}

.commentary-text {
  font-family: var(--font-serif);
  font-size: 15px;
  line-height: var(--leading-relaxed);
  color: var(--ink-gray);
  font-style: italic;
}

/* 操作按钮 */
.action-button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-sm) var(--space-lg);
  border: 1px solid var(--accent-sage);
  background: transparent;
  color: var(--accent-sage);
  border-radius: 8px;
  font-family: var(--font-ui);
  font-size: var(--text-body);
  font-weight: 500;
  transition: var(--transition-smooth);
  cursor: pointer;
}

.action-button:hover {
  background: rgba(129, 138, 163, 0.05);
  transform: translateY(-1px);
}

.action-button.secondary {
  border-color: var(--color-muted);
  color: var(--color-muted);
}

.action-button.secondary:hover {
  background: rgba(129, 138, 163, 0.05);
  border-color: var(--accent-sage);
  color: var(--accent-sage);
}

.actions-section {
  text-align: center;
}

.action-buttons {
  display: flex;
  gap: var(--space-md);
  justify-content: center;
  flex-wrap: wrap;
}

/* === 响应式设计 === */
@media (max-width: 768px) {
  .results-container {
    padding: var(--space-md);
  }
  
  .font-card {
    padding: var(--space-lg);
  }
  
  .font-name {
    font-size: 28px;
  }
  
  .preview-text {
    font-size: 18px;
  }
  
  .font-actions,
  .action-buttons {
    flex-direction: column;
  }
  
  .action-button {
    justify-content: center;
  }
}
</style>
