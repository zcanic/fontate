<template>
  <div class="capture-container">
    <!-- 相机取景器 -->
    <div class="camera-viewport" v-if="!showImagePreview">
      <video 
        ref="videoRef" 
        autoplay 
        muted 
        playsinline
        class="camera-stream"
        :class="{ 'mirror': facingMode === 'user' }"
      />
      
      <!-- 相机状态指示 -->
      <div class="camera-status" v-if="cameraStatus">
        <div class="status-indicator" :class="cameraStatus">
          <div class="status-dot"></div>
          <span class="status-text">{{ statusText }}</span>
        </div>
      </div>
      
      <!-- 对焦指示器 -->
      <div 
        class="focus-indicator" 
        v-if="showFocusIndicator"
        :style="{ left: focusPoint.x + 'px', top: focusPoint.y + 'px' }"
      ></div>
    </div>

    <!-- 图片预览 -->
    <div class="image-preview" v-else-if="showImagePreview">
      <!-- 图片容器 -->
      <div class="image-container">
        <div class="image-wrapper">
          <img 
            ref="previewImageRef"
            :src="capturedImageUrl" 
            alt="拍摄的图片"
            class="preview-image"
            @load="onImageLoad"
            @error="onImageError"
          />
          
          <!-- 图片信息浮层 -->
          <div class="image-overlay" v-if="imageInfo">
            <div class="image-meta">
              <span class="meta-label">尺寸</span>
              <span class="meta-value">{{ imageInfo.width }} × {{ imageInfo.height }}</span>
            </div>
            <div class="image-meta" v-if="imageInfo.size">
              <span class="meta-label">大小</span>
              <span class="meta-value">{{ formatFileSize(imageInfo.size) }}</span>
            </div>
          </div>
        </div>
        
        <!-- 引导文案 -->
        <div class="guide-text">
          <h3 class="guide-title">
            <strong>图片已准备完成</strong>
          </h3>
          <p class="guide-description">
            请确认图片中的文字<strong>清晰可见</strong>，然后点击
            <span class="highlight-text">开始分析</span>
            来识别字体
          </p>
        </div>
      </div>
      
      <!-- 预览操作 -->
      <div class="preview-actions">
        <button @click="retakePhoto" class="preview-button secondary">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span class="button-text">
            <strong>重新拍摄</strong>
            <small>换个角度试试</small>
          </span>
        </button>
        
        <button @click="analyzeImage" class="preview-button primary" :disabled="isAnalyzing">
          <svg v-if="!isAnalyzing" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <svg v-else class="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span class="button-text">
            <strong>{{ isAnalyzing ? '分析中...' : '开始分析' }}</strong>
            <small>{{ isAnalyzing ? 'AI正在识别字体' : '让AI识别这个字体' }}</small>
          </span>
        </button>
      </div>
    </div>

    <!-- 文件处理中 -->
    <div class="file-processing" v-else-if="isProcessingFile">
      <div class="processing-content">
        <div class="processing-icon">
          <svg class="w-16 h-16 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        
        <div class="processing-text">
          <h3 class="processing-title">
            <strong>优化图片中</strong>
          </h3>
          <p class="processing-description">
            正在<strong>智能压缩</strong>和<strong>优化画质</strong>，
            <br>为您提供最佳的识别体验
          </p>
        </div>
        
        <!-- 进度条 -->
        <div class="progress-container">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: fileProcessingProgress + '%' }"></div>
          </div>
          <div class="progress-info">
            <span class="progress-text">{{ fileProcessingProgress }}%</span>
            <span class="progress-label">处理完成</span>
          </div>
        </div>
        
        <!-- 处理步骤提示 -->
        <div class="processing-steps">
          <div class="step" :class="{ active: fileProcessingProgress >= 30 }">
            <div class="step-dot"></div>
            <span class="step-text">格式验证</span>
          </div>
          <div class="step" :class="{ active: fileProcessingProgress >= 60 }">
            <div class="step-dot"></div>
            <span class="step-text">智能压缩</span>
          </div>
          <div class="step" :class="{ active: fileProcessingProgress >= 90 }">
            <div class="step-dot"></div>
            <span class="step-text">准备完成</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部控制栏 -->
    <div class="camera-controls" v-if="!showImagePreview">
      <!-- 图库选择 -->
      <button @click="selectFromGallery" class="control-button secondary">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>
      
      <!-- 拍照按钮 -->
      <button 
        @click="capturePhoto" 
        class="capture-button"
        :disabled="!cameraReady"
        :class="{ 'capturing': isCapturing }"
      >
        <div class="capture-ring">
          <div class="capture-inner"></div>
        </div>
      </button>
      
      <!-- 切换摄像头 -->
      <button 
        @click="switchCamera" 
        class="control-button secondary"
        v-if="hasMultipleCameras"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      </button>
      
      <!-- 返回按钮 -->
      <button @click="goBack" class="control-button secondary" v-else>
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
    </div>

    <!-- 隐藏的文件输入 -->
    <input 
      ref="fileInputRef"
      type="file" 
      accept="image/*" 
      @change="handleFileSelect"
      style="display: none"
    />

    <!-- 隐藏的canvas用于图片处理 -->
    <canvas ref="canvasRef" style="display: none"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { extractColorsFromFile } from '@/utils/colorExtractor'
import { analyzeFontWithN8N, createMockAnalysisResult, checkN8NService, type FontAnalysisRequest } from '@/services/api'

const router = useRouter()
const appStore = useAppStore()

// 元素引用
const videoRef = ref<HTMLVideoElement>()
const canvasRef = ref<HTMLCanvasElement>()
const fileInputRef = ref<HTMLInputElement>()
const previewImageRef = ref<HTMLImageElement>()

// 相机状态
const cameraReady = ref(false)
const cameraStatus = ref<'loading' | 'ready' | 'error' | null>(null)
const facingMode = ref<'user' | 'environment'>('environment')
const hasMultipleCameras = ref(false)
const mediaStream = ref<MediaStream | null>(null)

// 交互状态
const isCapturing = ref(false)
const showImagePreview = ref(false)
const capturedImageUrl = ref('')
const showFocusIndicator = ref(false)
const focusPoint = ref({ x: 0, y: 0 })

// 分析状态
const isAnalyzing = ref(false)

// 文件处理状态
const isProcessingFile = ref(false)
const fileProcessingProgress = ref(0)

// 图片信息状态
const imageInfo = ref<{
  width: number
  height: number
  size?: number
} | null>(null)

// 常量配置
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_IMAGE_DIMENSION = 1920 // 最大图片尺寸
const JPEG_QUALITY = 0.8 // JPEG压缩质量

// 计算状态文本
const statusText = computed(() => {
  switch (cameraStatus.value) {
    case 'loading': return '正在启动相机...'
    case 'ready': return '相机就绪'
    case 'error': return '相机启动失败'
    default: return ''
  }
})

onMounted(async () => {
  await initializeCamera()
  setupCameraInteractions()
})

onUnmounted(() => {
  cleanupCamera()
})

/**
 * 初始化相机
 */
async function initializeCamera() {
  try {
    cameraStatus.value = 'loading'
    
    // 检查相机权限和可用性
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('此设备不支持相机功能')
    }

    // 获取可用的相机设备
    const devices = await navigator.mediaDevices.enumerateDevices()
    const videoDevices = devices.filter(device => device.kind === 'videoinput')
    hasMultipleCameras.value = videoDevices.length > 1

    // 启动相机
    await startCamera()
    
    cameraStatus.value = 'ready'
    cameraReady.value = true
    
  } catch (error) {
    console.error('相机初始化失败:', error)
    cameraStatus.value = 'error'
    handleCameraError(error as Error)
  }
}

/**
 * 启动相机流
 */
async function startCamera() {
  const constraints = {
    video: {
      facingMode: facingMode.value,
      width: { ideal: 1920 },
      height: { ideal: 1080 },
      aspectRatio: { ideal: 16/9 }
    },
    audio: false
  }

  mediaStream.value = await navigator.mediaDevices.getUserMedia(constraints)
  
  if (videoRef.value) {
    videoRef.value.srcObject = mediaStream.value
  }
}

/**
 * 设置相机交互
 */
function setupCameraInteractions() {
  if (!videoRef.value) return

  // 点击对焦
  videoRef.value.addEventListener('click', handleFocusClick)
}

/**
 * 处理对焦点击
 */
function handleFocusClick(event: MouseEvent) {
  const rect = (event.target as HTMLElement).getBoundingClientRect()
  focusPoint.value = {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  }
  
  showFocusIndicator.value = true
  
  setTimeout(() => {
    showFocusIndicator.value = false
  }, 1000)
}

/**
 * 拍照
 */
async function capturePhoto() {
  if (!videoRef.value || !canvasRef.value || isCapturing.value) return

  try {
    isCapturing.value = true
    
    const video = videoRef.value
    const canvas = canvasRef.value
    const context = canvas.getContext('2d')!
    
    // 设置canvas尺寸
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    
    // 绘制当前帧
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    
    // 转换为图片URL
    capturedImageUrl.value = canvas.toDataURL('image/jpeg', 0.9)
    
    // 显示预览
    showImagePreview.value = true
    
    // 停止相机流（节省资源）
    cleanupCamera()
    
  } catch (error) {
    console.error('拍照失败:', error)
    appStore.error = '拍照失败，请重试'
  } finally {
    isCapturing.value = false
  }
}

/**
 * 重新拍照
 */
async function retakePhoto() {
  showImagePreview.value = false
  capturedImageUrl.value = ''
  
  // 重新启动相机
  await initializeCamera()
}

/**
 * 从图库选择
 */
function selectFromGallery() {
  fileInputRef.value?.click()
}

/**
 * 处理文件选择
 */
async function handleFileSelect(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  try {
    // 1. 文件类型检查
    if (!file.type.startsWith('image/')) {
      appStore.error = '请选择图片文件'
      return
    }

    // 2. 文件大小检查
    if (file.size > MAX_FILE_SIZE) {
      appStore.error = `图片文件过大，请选择小于${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB的图片`
      return
    }

    isProcessingFile.value = true
    fileProcessingProgress.value = 0

    // 3. 预处理文件（压缩、优化）
    fileProcessingProgress.value = 30
    const processedFile = await preprocessImage(file)
    
    // 4. 创建预览URL
    fileProcessingProgress.value = 80
    capturedImageUrl.value = URL.createObjectURL(processedFile)
    
    // 5. 记录文件信息
    imageInfo.value = {
      width: 0, // 将在图片加载时更新
      height: 0,
      size: processedFile.size
    }
    
    showImagePreview.value = true
    
    // 6. 停止相机流
    cleanupCamera()
    
    fileProcessingProgress.value = 100
    
  } catch (error) {
    console.error('图片处理失败:', error)
    appStore.error = '图片处理失败，请选择其他图片或重试'
  } finally {
    isProcessingFile.value = false
    fileProcessingProgress.value = 0
  }
}

/**
 * 预处理图片 - 压缩和优化
 */
async function preprocessImage(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    
    img.onload = () => {
      try {
        // 计算压缩后的尺寸
        let { width, height } = img
        const maxDimension = MAX_IMAGE_DIMENSION
        
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }
        
        // 设置canvas尺寸
        canvas.width = width
        canvas.height = height
        
        // 绘制压缩后的图片
        ctx.drawImage(img, 0, 0, width, height)
        
        // 转换为Blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now()
              })
              console.log(`图片压缩完成: ${file.size} -> ${compressedFile.size} (${Math.round((1 - compressedFile.size / file.size) * 100)}% 压缩率)`)
              resolve(compressedFile)
            } else {
              reject(new Error('图片压缩失败'))
            }
          },
          'image/jpeg',
          JPEG_QUALITY
        )
      } catch (error) {
        reject(error)
      }
    }
    
    img.onerror = () => reject(new Error('图片加载失败'))
    img.src = URL.createObjectURL(file)
  })
}

/**
 * 分析图片
 */
async function analyzeImage() {
  if (!capturedImageUrl.value || isAnalyzing.value) return

  try {
    isAnalyzing.value = true
    appStore.startAnalysis()

    // 1. 准备图片文件
    let imageFile: File
    if (capturedImageUrl.value.startsWith('blob:')) {
      // 从文件选择或拍照
      imageFile = await urlToFile(capturedImageUrl.value)
    } else {
      // 从canvas拍照
      const canvas = canvasRef.value!
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.9)
      })
      imageFile = new File([blob], 'captured-image.jpg', { type: 'image/jpeg' })
    }

    // 2. 检查后端服务可用性
    const isN8NAvailable = await checkN8NService()
    
    if (isN8NAvailable) {
      // 使用真实的n8n API
      appStore.updateAnalysisProgress(10, '连接到分析服务...')
      
      const request: FontAnalysisRequest = {
        image: imageFile,
        imageType: 'file',
        options: {
          extractColors: true,
          generateCommentary: true,
          language: 'zh'
        }
      }
      
      const result = await analyzeFontWithN8N(request, (progress, message) => {
        appStore.updateAnalysisProgress(progress, message)
      })
      
      if (result.success && result.data) {
        const analysisResult = {
          userImage: capturedImageUrl.value,
          fontResult: result.data.fontResult,
          colorPalette: result.data.colorPalette,
          aiCommentary: result.data.aiCommentary
        }
        
        appStore.completeAnalysis(analysisResult)
        router.push('/results')
      } else {
        throw new Error(result.error || '分析失败')
      }
      
    } else {
      // 后端不可用，使用模拟数据
      appStore.updateAnalysisProgress(5, '后端服务不可用，使用演示模式...')
      
      const result = await createMockAnalysisResult(imageFile, (progress, message) => {
        appStore.updateAnalysisProgress(progress, message)
      })
      
      if (result.success && result.data) {
        // 同时获取真实的颜色信息
        const realColorPalette = await extractColorsFromFile(imageFile)
        
        const analysisResult = {
          userImage: capturedImageUrl.value,
          fontResult: result.data.fontResult,
          colorPalette: realColorPalette, // 使用真实的颜色提取
          aiCommentary: result.data.aiCommentary
        }
        
        appStore.completeAnalysis(analysisResult)
        router.push('/results')
      } else {
        throw new Error('演示模式分析失败')
      }
    }

  } catch (error) {
    console.error('分析失败:', error)
    appStore.failAnalysis(error instanceof Error ? error.message : '分析失败，请重试')
  } finally {
    isAnalyzing.value = false
  }
}

/**
 * 切换摄像头
 */
async function switchCamera() {
  facingMode.value = facingMode.value === 'user' ? 'environment' : 'user'
  
  // 重新启动相机
  cleanupCamera()
  await startCamera()
}

/**
 * 返回首页
 */
function goBack() {
  cleanupCamera()
  router.push('/')
}

/**
 * 清理相机资源
 */
function cleanupCamera() {
  if (mediaStream.value) {
    mediaStream.value.getTracks().forEach(track => track.stop())
    mediaStream.value = null
  }
  cameraReady.value = false
}

/**
 * 处理相机错误
 */
function handleCameraError(error: Error) {
  let errorMessage = '相机启动失败'
  
  if (error.name === 'NotAllowedError') {
    errorMessage = '请允许访问相机权限'
  } else if (error.name === 'NotFoundError') {
    errorMessage = '未找到可用的相机设备'
  } else if (error.name === 'NotSupportedError') {
    errorMessage = '此设备不支持相机功能'
  }
  
  appStore.error = errorMessage
}

/**
 * URL转File对象
 */
async function urlToFile(url: string): Promise<File> {
  const response = await fetch(url)
  const blob = await response.blob()
  return new File([blob], 'captured-image.jpg', { type: 'image/jpeg' })
}

/**
 * 图片加载完成处理
 */
function onImageLoad(event: Event) {
  const img = event.target as HTMLImageElement
  imageInfo.value = {
    width: img.naturalWidth,
    height: img.naturalHeight
  }
}

/**
 * 图片加载错误处理
 */
function onImageError(_event: Event) {
  console.error('图片加载失败')
  appStore.error = '图片加载失败，请重试'
  imageInfo.value = null
}

/**
 * 格式化文件大小
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}
</script>

<style scoped>
/* === 基础容器 === */
.capture-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: #000;
  display: flex;
  flex-direction: column;
  color: white;
  font-family: var(--font-ui);
}

/* === 相机取景器 === */
.camera-viewport {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.camera-stream {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.camera-stream.mirror {
  transform: scaleX(-1);
}

/* === 相机状态指示 === */
.camera-status {
  position: absolute;
  top: var(--space-lg);
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  background: rgba(0, 0, 0, 0.6);
  padding: var(--space-xs) var(--space-sm);
  border-radius: 20px;
  backdrop-filter: blur(10px);
}

.status-indicator.loading .status-dot {
  background: #f39c12;
  animation: pulse 1.5s infinite;
}

.status-indicator.ready .status-dot {
  background: #27ae60;
}

.status-indicator.error .status-dot {
  background: #e74c3c;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-text {
  font-size: var(--text-caption);
  font-weight: 500;
}

/* === 对焦指示器 === */
.focus-indicator {
  position: absolute;
  width: 60px;
  height: 60px;
  border: 2px solid var(--accent-sage);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: focusRing 1s ease-out;
  pointer-events: none;
  z-index: 5;
}

@keyframes focusRing {
  0% {
    transform: translate(-50%, -50%) scale(1.5);
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0;
  }
}

/* === 图片预览 === */
.image-preview {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #000;
  color: white;
  overflow: hidden;
}

.image-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0; /* 允许flex子项缩小 */
}

.image-wrapper {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  background: #000;
  overflow: hidden;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

/* === 图片信息浮层 === */
.image-overlay {
  position: absolute;
  top: var(--space-md);
  right: var(--space-md);
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  padding: var(--space-xs) var(--space-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  font-size: var(--text-caption);
  z-index: 10;
}

.image-meta {
  display: flex;
  justify-content: space-between;
  gap: var(--space-sm);
  align-items: center;
}

.meta-label {
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
  min-width: 30px;
}

.meta-value {
  color: white;
  font-weight: 600;
  font-family: 'SF Mono', 'Monaco', 'Menlo', monospace;
}

/* === 引导文案 === */
.guide-text {
  padding: var(--space-lg) var(--space-lg) var(--space-md);
  text-align: center;
  background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.8) 100%);
}

.guide-title {
  font-size: var(--text-lg);
  color: white;
  margin-bottom: var(--space-xs);
  line-height: 1.3;
}

.guide-title strong {
  font-weight: 700;
  color: var(--accent-sage);
}

.guide-description {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.5;
  max-width: 280px;
  margin: 0 auto;
}

.guide-description strong {
  font-weight: 600;
  color: white;
}

.highlight-text {
  color: var(--accent-sage);
  font-weight: 600;
  padding: 2px 6px;
  background: rgba(129, 138, 163, 0.2);
  border-radius: 4px;
}

/* === 预览操作按钮 === */
.preview-actions {
  padding: var(--space-md) var(--space-lg) var(--space-xl);
  display: flex;
  gap: var(--space-md);
  justify-content: center;
  background: rgba(0, 0, 0, 0.9);
  backdrop-filter: blur(20px);
}

.preview-button {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md) var(--space-lg);
  border-radius: 16px;
  font-weight: 500;
  transition: var(--transition-gentle);
  backdrop-filter: blur(10px);
  min-width: 140px;
  justify-content: center;
  flex: 1;
  max-width: 200px;
}

.button-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  line-height: 1.2;
}

.button-text strong {
  font-size: var(--text-base);
  font-weight: 700;
}

.button-text small {
  font-size: var(--text-caption);
  opacity: 0.8;
  margin-top: 2px;
  font-weight: 400;
}

.preview-button.primary {
  background: var(--accent-sage);
  border: 2px solid var(--accent-sage);
  color: white;
}

.preview-button.primary:hover:not(:disabled) {
  background: rgba(129, 138, 163, 0.9);
  border-color: rgba(129, 138, 163, 0.9);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(129, 138, 163, 0.3);
}

.preview-button.primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.preview-button.secondary {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.preview-button.secondary:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(255, 255, 255, 0.1);
}

/* === 文件处理中 === */
.file-processing {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #000 0%, #1a1a1a 100%);
  color: white;
  padding: var(--space-lg);
}

.processing-content {
  text-align: center;
  max-width: 350px;
  width: 100%;
}

.processing-icon {
  margin-bottom: var(--space-xl);
  color: var(--accent-sage);
  display: flex;
  justify-content: center;
}

.processing-text {
  margin-bottom: var(--space-xl);
}

.processing-title {
  font-size: var(--text-xl);
  margin-bottom: var(--space-sm);
  color: white;
  line-height: 1.3;
}

.processing-title strong {
  font-weight: 700;
  color: var(--accent-sage);
}

.processing-description {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  max-width: 280px;
  margin: 0 auto;
}

.processing-description strong {
  font-weight: 600;
  color: white;
}

/* === 进度条容器 === */
.progress-container {
  margin-bottom: var(--space-xl);
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: var(--space-sm);
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-sage) 0%, rgba(129, 138, 163, 0.8) 100%);
  border-radius: 3px;
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.progress-fill::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.3) 50%, transparent 100%);
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-text {
  font-size: var(--text-sm);
  color: white;
  font-weight: 700;
  font-family: 'SF Mono', 'Monaco', 'Menlo', monospace;
}

.progress-label {
  font-size: var(--text-caption);
  color: rgba(255, 255, 255, 0.6);
  font-weight: 500;
}

/* === 处理步骤 === */
.processing-steps {
  display: flex;
  justify-content: center;
  gap: var(--space-lg);
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
  opacity: 0.4;
  transition: opacity 0.3s ease;
}

.step.active {
  opacity: 1;
}

.step-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  transition: all 0.3s ease;
}

.step.active .step-dot {
  background: var(--accent-sage);
  transform: scale(1.2);
  box-shadow: 0 0 12px rgba(129, 138, 163, 0.6);
}

.step-text {
  font-size: var(--text-caption);
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  white-space: nowrap;
}

.step.active .step-text {
  color: white;
  font-weight: 600;
}

/* === 底部控制栏 === */
.camera-controls {
  position: absolute;
  bottom: var(--space-xl);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: var(--space-xl);
  z-index: 10;
  padding: 0 var(--space-lg);
}

.control-button {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-gentle);
  backdrop-filter: blur(10px);
}

.control-button:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.05);
}

.control-button:active {
  transform: scale(0.95);
}

/* === 拍照按钮 === */
.capture-button {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: transparent;
  border: 4px solid rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-gentle);
  position: relative;
}

.capture-button:hover:not(:disabled) {
  border-color: white;
  transform: scale(1.05);
}

.capture-button:active:not(:disabled) {
  transform: scale(0.95);
}

.capture-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.capture-button.capturing {
  animation: captureFlash 0.3s ease-out;
}

.capture-ring {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-gentle);
}

.capture-inner {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: white;
}

.capture-button.capturing .capture-ring {
  transform: scale(0.8);
}

@keyframes captureFlash {
  0% { background: transparent; }
  50% { background: rgba(255, 255, 255, 0.8); }
  100% { background: transparent; }
}

/* === 动画 === */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* === 响应式设计 === */
@media (max-width: 768px) {
  .camera-controls {
    bottom: var(--space-lg);
    gap: var(--space-lg);
  }
  
  .capture-button {
    width: 70px;
    height: 70px;
  }
  
  .capture-ring {
    width: 50px;
    height: 50px;
  }
  
  .capture-inner {
    width: 40px;
    height: 40px;
  }
  
  .control-button {
    width: 45px;
    height: 45px;
  }
  
  /* 图片预览移动端优化 */
  .image-overlay {
    top: var(--space-sm);
    right: var(--space-sm);
    font-size: 11px;
  }
  
  .guide-text {
    padding: var(--space-md);
  }
  
  .guide-title {
    font-size: var(--text-base);
  }
  
  .guide-description {
    font-size: var(--text-caption);
    max-width: 240px;
  }
  
  .preview-actions {
    padding: var(--space-sm) var(--space-md) var(--space-lg);
    flex-direction: column;
    gap: var(--space-sm);
  }
  
  .preview-button {
    width: 100%;
    max-width: none;
    min-width: 0;
  }
  
  .button-text strong {
    font-size: var(--text-sm);
  }
  
  .button-text small {
    font-size: 11px;
  }
  
  /* 文件处理移动端优化 */
  .processing-content {
    max-width: 260px;
    padding: var(--space-md);
  }
  
  .processing-title {
    font-size: var(--text-base);
  }
  
  .processing-description {
    font-size: var(--text-caption);
  }
}

/* === 小屏设备优化 === */
@media (max-width: 480px) {
  .image-wrapper {
    min-height: 150px;
  }
  
  .preview-image {
    border-radius: 6px;
  }
  
  .guide-title {
    font-size: var(--text-sm);
  }
  
  .guide-description {
    font-size: 12px;
    max-width: 200px;
  }
  
  .preview-button {
    padding: var(--space-sm) var(--space-md);
    border-radius: 12px;
  }
  
  .button-text strong {
    font-size: var(--text-caption);
  }
  
  .button-text small {
    font-size: 10px;
  }
}

/* === 横屏适配 === */
@media (orientation: landscape) and (max-height: 600px) {
  .image-container {
    flex-direction: row;
  }
  
  .image-wrapper {
    flex: 2;
    min-height: 100px;
  }
  
  .guide-text {
    flex: 1;
    padding: var(--space-lg);
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-width: 250px;
  }
  
  .preview-actions {
    padding: var(--space-sm) var(--space-lg);
    flex-direction: row;
    justify-content: center;
  }
  
  .preview-button {
    max-width: 160px;
  }
}

/* === 安全区域适配 === */
@media screen and (max-width: 430px) {
  .camera-controls {
    bottom: calc(var(--space-lg) + env(safe-area-inset-bottom));
  }
  
  .preview-actions {
    padding-bottom: calc(var(--space-lg) + env(safe-area-inset-bottom));
  }
}

/* === 高DPI屏幕优化 === */
@media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
  .preview-image {
    image-rendering: -webkit-optimize-contrast;
    image-rendering: crisp-edges;
  }
  
  .meta-value {
    font-size: 11px;
  }
}

/* === 深色模式优化 === */
@media (prefers-color-scheme: dark) {
  .image-overlay {
    background: rgba(0, 0, 0, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
}

/* === 减少动画偏好 === */
@media (prefers-reduced-motion: reduce) {
  .preview-button {
    transition: none;
  }
  
  .preview-image {
    transition: none;
  }
  
  .processing-icon svg {
    animation: none;
  }
}
</style>
