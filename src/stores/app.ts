/**
 * Fontate 应用状态管理
 * 基于 Pinia 实现响应式状态管理
 * 管理字体识别、色彩提取、用户设置等核心状态
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ColorPalette } from '@/utils/colorExtractor'

// 字体识别结果接口
export interface FontResult {
  name: string
  confidence: number
  tags: string[]
  category: string
  style: string
  foundry?: string
  year?: number
}

// 分析结果接口
export interface AnalysisResult {
  id: string
  timestamp: number
  userImage: string
  fontResult: FontResult
  colorPalette: ColorPalette
  aiCommentary: string
  isChallenge?: boolean
  challengeType?: string
}

// 应用设置接口
export interface AppSettings {
  autoSave: boolean
  highAccuracy: boolean
  fontSize: number
  enableChallenge: boolean
  theme: 'light' | 'dark' | 'auto'
}

// 挑战任务接口
export interface ChallengeTask {
  id: string
  date: string
  fontType: string
  colorType: string
  description: string
  completed: boolean
  reward?: string[]
}

/**
 * 主应用状态管理
 */
export const useAppStore = defineStore('app', () => {
  // === 状态定义 ===
  
  // 当前分析状态
  const isAnalyzing = ref(false)
  const analysisProgress = ref(0)
  const analysisStep = ref('')
  
  // 当前分析结果
  const currentResult = ref<AnalysisResult | null>(null)
  
  // 历史记录
  const analysisHistory = ref<AnalysisResult[]>([])
  
  // 应用设置
  const settings = ref<AppSettings>({
    autoSave: true,
    highAccuracy: false,
    fontSize: 24,
    enableChallenge: true,
    theme: 'light'
  })
  
  // 今日挑战
  const todayChallenge = ref<ChallengeTask | null>(null)
  
  // 错误状态
  const error = ref<string | null>(null)

  // === 计算属性 ===
  
  // 已完成挑战数量
  const completedChallenges = computed(() => 
    analysisHistory.value.filter(result => result.isChallenge).length
  )
  
  // 总分析次数
  const totalAnalyses = computed(() => analysisHistory.value.length)
  
  // 平均识别准确度
  const averageAccuracy = computed(() => {
    if (analysisHistory.value.length === 0) return 0
    const sum = analysisHistory.value.reduce((acc, result) => 
      acc + result.fontResult.confidence, 0
    )
    return Math.round(sum / analysisHistory.value.length)
  })

  // === 操作方法 ===
  
  /**
   * 开始分析流程
   */
  const startAnalysis = () => {
    isAnalyzing.value = true
    analysisProgress.value = 0
    analysisStep.value = '准备分析...'
    error.value = null
  }
  
  /**
   * 更新分析进度
   */
  const updateAnalysisProgress = (progress: number, step: string) => {
    analysisProgress.value = progress
    analysisStep.value = step
  }
  
  /**
   * 完成分析并保存结果
   */
  const completeAnalysis = (result: Omit<AnalysisResult, 'id' | 'timestamp'>) => {
    const analysisResult: AnalysisResult = {
      ...result,
      id: generateId(),
      timestamp: Date.now()
    }
    
    currentResult.value = analysisResult
    
    // 自动保存到历史记录
    if (settings.value.autoSave) {
      analysisHistory.value.unshift(analysisResult)
      
      // 限制历史记录数量（最多保存100条）
      if (analysisHistory.value.length > 100) {
        analysisHistory.value = analysisHistory.value.slice(0, 100)
      }
      
      saveToLocalStorage()
    }
    
    isAnalyzing.value = false
    analysisProgress.value = 100
    analysisStep.value = '分析完成'
    
    // 检查是否完成挑战
    checkChallengeCompletion(analysisResult)
  }
  
  /**
   * 分析失败处理
   */
  const failAnalysis = (errorMessage: string) => {
    isAnalyzing.value = false
    error.value = errorMessage
    analysisProgress.value = 0
    analysisStep.value = ''
  }
  
  /**
   * 保存分析结果到收藏
   */
  const saveResult = (result: AnalysisResult) => {
    if (!analysisHistory.value.find(item => item.id === result.id)) {
      analysisHistory.value.unshift(result)
      saveToLocalStorage()
    }
  }
  
  /**
   * 删除历史记录
   */
  const removeResult = (id: string) => {
    const index = analysisHistory.value.findIndex(item => item.id === id)
    if (index !== -1) {
      analysisHistory.value.splice(index, 1)
      saveToLocalStorage()
    }
  }
  
  /**
   * 清空历史记录
   */
  const clearHistory = () => {
    analysisHistory.value = []
    saveToLocalStorage()
  }
  
  /**
   * 更新应用设置
   */
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    Object.assign(settings.value, newSettings)
    saveToLocalStorage()
  }
  
  /**
   * 生成今日挑战
   */
  const generateTodayChallenge = () => {
    const today = new Date().toDateString()
    const challengeTypes = [
      { fontType: '衬线字体', colorType: '暖色系' },
      { fontType: '无衬线字体', colorType: '冷色系' },
      { fontType: '装饰性字体', colorType: '单色调' },
      { fontType: '手写字体', colorType: '对比色' },
      { fontType: '等宽字体', colorType: '中性色' }
    ]
    
    const randomType = challengeTypes[Math.floor(Math.random() * challengeTypes.length)]
    
    todayChallenge.value = {
      id: generateId(),
      date: today,
      fontType: randomType.fontType,
      colorType: randomType.colorType,
      description: `寻找一个使用【${randomType.fontType}】且主色调为【${randomType.colorType}】的设计`,
      completed: false,
      reward: ['专业配色方案', '字体搭配建议', '设计风格解析']
    }
  }
  
  /**
   * 检查挑战完成情况
   */
  const checkChallengeCompletion = (result: AnalysisResult) => {
    if (!todayChallenge.value || todayChallenge.value.completed) return
    
    // 简化版挑战检查逻辑（实际应用中需要更复杂的判断）
    const fontMatches = result.fontResult.category.includes('serif') || 
                       result.fontResult.category.includes('sans')
    const colorMatches = result.colorPalette.temperature !== 'neutral'
    
    if (fontMatches && colorMatches) {
      todayChallenge.value.completed = true
      result.isChallenge = true
      result.challengeType = todayChallenge.value.description
      
      // 这里可以触发奖励弹窗等
      console.log('🎉 挑战完成！', todayChallenge.value.reward)
    }
  }
  
  /**
   * 清除错误状态
   */
  const clearError = () => {
    error.value = null
  }
  
  /**
   * 重置当前结果
   */
  const resetCurrentResult = () => {
    currentResult.value = null
  }

  // === 持久化方法 ===
  
  /**
   * 保存到本地存储
   */
  const saveToLocalStorage = () => {
    try {
      const data = {
        analysisHistory: analysisHistory.value,
        settings: settings.value,
        todayChallenge: todayChallenge.value
      }
      localStorage.setItem('fontate-data', JSON.stringify(data))
    } catch (error) {
      console.error('保存数据失败:', error)
    }
  }
  
  /**
   * 从本地存储加载
   */
  const loadFromLocalStorage = () => {
    try {
      const data = localStorage.getItem('fontate-data')
      if (data) {
        const parsed = JSON.parse(data)
        if (parsed.analysisHistory) analysisHistory.value = parsed.analysisHistory
        if (parsed.settings) Object.assign(settings.value, parsed.settings)
        if (parsed.todayChallenge) todayChallenge.value = parsed.todayChallenge
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }

  // === 工具函数 ===
  
  /**
   * 生成唯一ID
   */
  const generateId = (): string => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  // 初始化
  loadFromLocalStorage()
  
  // 如果没有今日挑战或日期不匹配，生成新挑战
  if (!todayChallenge.value || todayChallenge.value.date !== new Date().toDateString()) {
    generateTodayChallenge()
  }

  return {
    // 状态
    isAnalyzing,
    analysisProgress,
    analysisStep,
    currentResult,
    analysisHistory,
    settings,
    todayChallenge,
    error,
    
    // 计算属性
    completedChallenges,
    totalAnalyses,
    averageAccuracy,
    
    // 方法
    startAnalysis,
    updateAnalysisProgress,
    completeAnalysis,
    failAnalysis,
    saveResult,
    removeResult,
    clearHistory,
    updateSettings,
    generateTodayChallenge,
    clearError,
    resetCurrentResult,
    loadFromLocalStorage,
    saveToLocalStorage
  }
})
