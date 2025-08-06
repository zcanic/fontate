/**
 * API服务 - 与n8n后端的通信接口
 * 用于字体识别、色彩分析和AI评论生成
 */

export interface FontAnalysisRequest {
  image: string | File // base64 或 File对象
  imageType: 'base64' | 'file'
  options?: {
    extractColors?: boolean
    generateCommentary?: boolean
    language?: 'zh' | 'en'
  }
}

export interface FontResult {
  name: string
  confidence: number
  tags: string[]
  category: string
  style: string
  foundryUrl?: string
  alternatives?: Array<{
    name: string
    confidence: number
    similarity: number
  }>
}

export interface ColorPalette {
  dominant: { hex: string; rgb: [number, number, number] }
  palette: Array<{ hex: string; rgb: [number, number, number] }>
  temperature: 'warm' | 'cool' | 'neutral'
  brightness: 'light' | 'medium' | 'dark'
  suggestions: string[]
}

export interface FontAnalysisResult {
  success: boolean
  data?: {
    fontResult: FontResult
    colorPalette: ColorPalette
    aiCommentary: string
    processingTime: number
  }
  error?: string
}

/**
 * API配置
 */
const API_CONFIG = {
  // n8n webhook URL (需要根据实际部署配置)
  N8N_WEBHOOK_URL: import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/fontate-analyze',
  
  // 超时配置
  TIMEOUT: 30000, // 30秒
  
  // 重试配置
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000 // 1秒
}

/**
 * 将File转换为base64
 */
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // 移除data:image/jpeg;base64,前缀
      const base64 = result.split(',')[1]
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * 延迟函数
 */
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * 发送字体分析请求到n8n
 */
export async function analyzeFontWithN8N(
  request: FontAnalysisRequest,
  onProgress?: (progress: number, message: string) => void
): Promise<FontAnalysisResult> {
  let retries = 0
  
  while (retries <= API_CONFIG.MAX_RETRIES) {
    try {
      onProgress?.(10, '准备请求数据...')
      
      // 准备请求数据
      let imageData: string
      if (request.imageType === 'file' && request.image instanceof File) {
        imageData = await fileToBase64(request.image)
      } else {
        imageData = request.image as string
      }
      
      onProgress?.(20, '发送到分析服务...')
      
      // 构建请求体
      const requestBody = {
        image: imageData,
        options: {
          extractColors: true,
          generateCommentary: true,
          language: 'zh',
          ...request.options
        },
        timestamp: Date.now(),
        clientId: generateClientId()
      }
      
      // 发送请求
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT)
      
      onProgress?.(30, '等待字体识别结果...')
      
      const response = await fetch(API_CONFIG.N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      onProgress?.(80, '处理分析结果...')
      
      const result = await response.json()
      
      onProgress?.(100, '分析完成')
      
      return {
        success: true,
        data: result
      }
      
    } catch (error) {
      console.error(`字体分析请求失败 (尝试 ${retries + 1}/${API_CONFIG.MAX_RETRIES + 1}):`, error)
      
      retries++
      
      if (retries <= API_CONFIG.MAX_RETRIES) {
        onProgress?.(0, `请求失败，${API_CONFIG.RETRY_DELAY / 1000}秒后重试...`)
        await delay(API_CONFIG.RETRY_DELAY * retries) // 指数退避
        continue
      }
      
      // 所有重试都失败了
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      }
    }
  }
  
  return {
    success: false,
    error: '达到最大重试次数'
  }
}

/**
 * 生成客户端ID用于请求追踪
 */
function generateClientId(): string {
  return `fontate-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

/**
 * 创建模拟数据（开发阶段使用）
 */
export async function createMockAnalysisResult(
  _imageFile: File,
  onProgress?: (progress: number, message: string) => void
): Promise<FontAnalysisResult> {
  // 模拟API调用过程
  const steps = [
    { progress: 20, message: '提取图片特征...' },
    { progress: 40, message: '识别字体信息...' },
    { progress: 60, message: '分析色彩搭配...' },
    { progress: 80, message: '生成美学评论...' },
    { progress: 100, message: '分析完成' }
  ]
  
  for (const step of steps) {
    onProgress?.(step.progress, step.message)
    await delay(500 + Math.random() * 500) // 模拟网络延迟
  }
  
  // 返回模拟结果
  return {
    success: true,
    data: {
      fontResult: {
        name: 'Helvetica Neue',
        confidence: 87,
        tags: ['Sans-serif', 'Modern', 'Clean', 'Geometric'],
        category: 'Sans-serif',
        style: 'Regular',
        foundryUrl: 'https://fonts.adobe.com/fonts/helvetica-neue',
        alternatives: [
          { name: 'Arial', confidence: 82, similarity: 0.85 },
          { name: 'Univers', confidence: 79, similarity: 0.78 },
          { name: 'Roboto', confidence: 75, similarity: 0.72 }
        ]
      },
      colorPalette: {
        dominant: { hex: '#F9F9F7', rgb: [249, 249, 247] },
        palette: [
          { hex: '#F9F9F7', rgb: [249, 249, 247] },
          { hex: '#3D405B', rgb: [61, 64, 91] },
          { hex: '#818AA3', rgb: [129, 138, 163] },
          { hex: '#FFFFFF', rgb: [255, 255, 255] },
          { hex: '#2C3E50', rgb: [44, 62, 80] }
        ],
        temperature: 'neutral',
        brightness: 'light',
        suggestions: [
          '适合简洁现代的设计风格',
          '可搭配温暖的辅助色彩',
          '适用于科技和商务场景'
        ]
      },
      aiCommentary: 'Helvetica Neue 如同设计界的经典诗篇，以其简洁而优雅的笔触诉说着现代主义的美学理念。每一条线条都经过精心雕琢，既不张扬也不拘束，在静谧中展现着强大的表达力。它的中性色调如晨曦般温和，为设计带来一种宁静致远的气质，适合那些追求品质与内涵的创作者。',
      processingTime: 2847
    }
  }
}

/**
 * 检查n8n服务是否可用
 */
export async function checkN8NService(): Promise<boolean> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)
    
    const response = await fetch(API_CONFIG.N8N_WEBHOOK_URL.replace('/webhook/fontate-analyze', '/healthz'), {
      method: 'GET',
      signal: controller.signal
    })
    
    clearTimeout(timeoutId)
    return response.ok
  } catch {
    return false
  }
}
