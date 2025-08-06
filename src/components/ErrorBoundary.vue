/**
 * 全局错误处理组件
 * 提供优雅的错误提示和恢复机制
 */
<template>
  <div class="error-boundary" v-if="hasError">
    <div class="error-content">
      <div class="error-icon">
        <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.314 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      
      <h2 class="error-title">哎呀，出了点问题</h2>
      
      <p class="error-message">{{ errorMessage }}</p>
      
      <div class="error-actions">
        <button @click="retry" class="retry-button">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          重试
        </button>
        
        <button @click="goHome" class="home-button">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          回到首页
        </button>
      </div>
      
      <!-- 开发环境显示详细错误信息 -->
      <details class="error-details" v-if="isDev && errorDetails">
        <summary>技术详情</summary>
        <pre class="error-stack">{{ errorDetails }}</pre>
      </details>
    </div>
  </div>
  
  <!-- 正常内容 -->
  <slot v-else />
</template>

<script setup lang="ts">
import { ref, onErrorCaptured } from 'vue'
import { useRouter } from 'vue-router'

interface Props {
  fallback?: string
  onError?: (error: Error) => void
}

const props = withDefaults(defineProps<Props>(), {
  fallback: '应用遇到了意外错误，请重试或返回首页'
})

const emit = defineEmits<{
  error: [error: Error]
}>()

const router = useRouter()

// 错误状态
const hasError = ref(false)
const errorMessage = ref('')
const errorDetails = ref('')

// 环境检测
const isDev = import.meta.env.DEV

// 捕获组件错误
onErrorCaptured((error: Error) => {
  console.error('组件错误:', error)
  
  hasError.value = true
  errorMessage.value = getUserFriendlyMessage(error)
  errorDetails.value = error.stack || error.toString()
  
  // 触发回调
  props.onError?.(error)
  emit('error', error)
  
  // 返回 false 阻止错误继续向上传播
  return false
})

/**
 * 获取用户友好的错误信息
 */
function getUserFriendlyMessage(error: Error): string {
  const message = error.message.toLowerCase()
  
  if (message.includes('network') || message.includes('fetch')) {
    return '网络连接出现问题，请检查网络后重试'
  }
  
  if (message.includes('permission') || message.includes('denied')) {
    return '权限不足，请允许必要的权限后重试'
  }
  
  if (message.includes('camera') || message.includes('media')) {
    return '相机访问失败，请检查设备权限'
  }
  
  if (message.includes('api') || message.includes('server')) {
    return '服务暂时不可用，请稍后重试'
  }
  
  if (message.includes('parse') || message.includes('json')) {
    return '数据格式错误，请重新操作'
  }
  
  // 返回自定义fallback或默认错误信息
  return props.fallback
}

/**
 * 重试操作
 */
function retry() {
  hasError.value = false
  errorMessage.value = ''
  errorDetails.value = ''
  
  // 触发重新渲染
  window.location.reload()
}

/**
 * 回到首页
 */
function goHome() {
  hasError.value = false
  router.push('/')
}

// 监听全局未捕获错误
window.addEventListener('error', (event) => {
  console.error('全局错误:', event.error)
  
  hasError.value = true
  errorMessage.value = getUserFriendlyMessage(event.error)
  errorDetails.value = event.error?.stack || event.error?.toString() || '未知错误'
})

// 监听 Promise 拒绝
window.addEventListener('unhandledrejection', (event) => {
  console.error('未处理的 Promise 拒绝:', event.reason)
  
  hasError.value = true
  errorMessage.value = getUserFriendlyMessage(event.reason)
  errorDetails.value = event.reason?.stack || event.reason?.toString() || '未知错误'
})
</script>

<style scoped>
.error-boundary {
  min-height: 100vh;
  background: var(--canvas-white);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg);
  font-family: var(--font-ui);
}

.error-content {
  max-width: 500px;
  text-align: center;
  background: var(--card-white);
  padding: var(--space-2xl);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(61, 64, 91, 0.08);
  border: 1px solid rgba(129, 138, 163, 0.1);
}

.error-icon {
  color: #e74c3c;
  margin-bottom: var(--space-lg);
}

.error-title {
  font-size: var(--text-display);
  font-weight: 600;
  color: var(--ink-gray);
  margin-bottom: var(--space-md);
  line-height: var(--leading-tight);
}

.error-message {
  font-size: var(--text-body);
  color: var(--color-muted);
  line-height: var(--leading-normal);
  margin-bottom: var(--space-xl);
}

.error-actions {
  display: flex;
  gap: var(--space-md);
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: var(--space-lg);
}

.retry-button,
.home-button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-sm) var(--space-lg);
  border-radius: 8px;
  font-weight: 500;
  transition: var(--transition-smooth);
  min-width: 120px;
  justify-content: center;
}

.retry-button {
  background: var(--accent-sage);
  border: 1px solid var(--accent-sage);
  color: white;
}

.retry-button:hover {
  background: rgba(129, 138, 163, 0.8);
  transform: translateY(-1px);
}

.home-button {
  background: transparent;
  border: 1px solid var(--color-muted);
  color: var(--color-muted);
}

.home-button:hover {
  background: rgba(129, 138, 163, 0.05);
  border-color: var(--accent-sage);
  color: var(--accent-sage);
}

.error-details {
  text-align: left;
  margin-top: var(--space-lg);
  border-top: 1px solid rgba(129, 138, 163, 0.1);
  padding-top: var(--space-lg);
}

.error-details summary {
  font-size: var(--text-caption);
  color: var(--color-muted);
  cursor: pointer;
  margin-bottom: var(--space-sm);
}

.error-stack {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: var(--space-sm);
  font-size: var(--text-caption);
  color: #6c757d;
  overflow-x: auto;
  white-space: pre-wrap;
  max-height: 200px;
  overflow-y: auto;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .error-content {
    padding: var(--space-lg);
    margin: var(--space-md);
  }
  
  .error-actions {
    flex-direction: column;
    align-items: center;
  }
  
  .retry-button,
  .home-button {
    width: 100%;
    max-width: 200px;
  }
}
</style>
