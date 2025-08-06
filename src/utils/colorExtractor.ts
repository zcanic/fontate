/**
 * 色彩提取工具
 * 基于 ColorThief.js 实现客户端色彩分析
 * 严格遵循 Fontate "色彩为辅" 的设计哲学
 */

import ColorThief from 'colorthief'

export interface ExtractedColor {
  hex: string
  rgb: [number, number, number]
  percentage?: number
  name?: string
}

export interface ColorPalette {
  dominant: ExtractedColor
  palette: ExtractedColor[]
  temperature: 'warm' | 'cool' | 'neutral'
  brightness: 'light' | 'medium' | 'dark'
  suggestions?: string[]
}

class ColorExtractorService {
  private colorThief: ColorThief
  private imageCache = new Map<string, ColorPalette>()

  constructor() {
    this.colorThief = new ColorThief()
  }

  /**
   * 从图片中提取色彩调色板
   * @param imageElement HTMLImageElement
   * @param colorCount 提取颜色数量，默认5种
   * @returns Promise<ColorPalette>
   */
  async extractColorsFromImage(
    imageElement: HTMLImageElement,
    colorCount = 5
  ): Promise<ColorPalette> {
    try {
      // 检查缓存
      const cacheKey = this.generateCacheKey(imageElement.src, colorCount)
      if (this.imageCache.has(cacheKey)) {
        return this.imageCache.get(cacheKey)!
      }

      // 确保图片已加载
      await this.ensureImageLoaded(imageElement)

      // 提取主色调
      const dominantRgb = this.colorThief.getColor(imageElement, 10)
      const dominant: ExtractedColor = {
        rgb: dominantRgb as [number, number, number],
        hex: this.rgbToHex(dominantRgb[0], dominantRgb[1], dominantRgb[2])
      }

      // 提取调色板
      const paletteRgb = this.colorThief.getPalette(imageElement, colorCount, 10)
      const palette: ExtractedColor[] = paletteRgb.map((rgb: number[]) => ({
        rgb: rgb as [number, number, number],
        hex: this.rgbToHex(rgb[0], rgb[1], rgb[2])
      }))

      // 分析色彩特征
      const temperature = this.analyzeTemperature(palette)
      const brightness = this.analyzeBrightness(palette)
      const suggestions = this.generateColorSuggestions(palette, temperature)

      const result: ColorPalette = {
        dominant,
        palette,
        temperature,
        brightness,
        suggestions
      }

      // 缓存结果
      this.imageCache.set(cacheKey, result)

      return result
    } catch (error) {
      console.error('色彩提取失败:', error)
      throw new Error('无法从图片中提取色彩信息')
    }
  }

  /**
   * 从文件对象中提取色彩
   * @param file File object
   * @param colorCount 提取颜色数量
   * @returns Promise<ColorPalette>
   */
  async extractColorsFromFile(file: File, colorCount = 5): Promise<ColorPalette> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(file)

      img.onload = async () => {
        try {
          const result = await this.extractColorsFromImage(img, colorCount)
          URL.revokeObjectURL(url) // 清理内存
          resolve(result)
        } catch (error) {
          URL.revokeObjectURL(url)
          reject(error)
        }
      }

      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error('图片加载失败'))
      }

      img.crossOrigin = 'anonymous'
      img.src = url
    })
  }

  /**
   * 确保图片已完全加载
   */
  private ensureImageLoaded(img: HTMLImageElement): Promise<void> {
    return new Promise((resolve, reject) => {
      if (img.complete && img.naturalHeight !== 0) {
        resolve()
      } else {
        img.onload = () => resolve()
        img.onerror = () => reject(new Error('图片加载失败'))
      }
    })
  }

  /**
   * RGB转HEX
   */
  private rgbToHex(r: number, g: number, b: number): string {
    return '#' + [r, g, b]
      .map(x => {
        const hex = Math.round(x).toString(16)
        return hex.length === 1 ? '0' + hex : hex
      })
      .join('')
      .toUpperCase()
  }

  /**
   * 分析色彩温度
   */
  private analyzeTemperature(palette: ExtractedColor[]): 'warm' | 'cool' | 'neutral' {
    let warmScore = 0
    let coolScore = 0

    palette.forEach(color => {
      const [r, g, b] = color.rgb
      
      // 暖色倾向：红色和黄色偏多
      if (r > b && (r > g || g > b)) {
        warmScore += 1
      }
      // 冷色倾向：蓝色和绿色偏多
      else if (b > r || (g > r && g > b)) {
        coolScore += 1
      }
    })

    if (warmScore > coolScore) return 'warm'
    if (coolScore > warmScore) return 'cool'
    return 'neutral'
  }

  /**
   * 分析色彩亮度
   */
  private analyzeBrightness(palette: ExtractedColor[]): 'light' | 'medium' | 'dark' {
    const avgBrightness = palette.reduce((sum, color) => {
      const [r, g, b] = color.rgb
      const brightness = (r * 0.299 + g * 0.587 + b * 0.114) // 人眼感知亮度公式
      return sum + brightness
    }, 0) / palette.length

    if (avgBrightness > 170) return 'light'
    if (avgBrightness > 85) return 'medium'
    return 'dark'
  }

  /**
   * 生成配色建议
   */
  private generateColorSuggestions(
    _palette: ExtractedColor[], 
    temperature: string
  ): string[] {
    const suggestions = []

    if (temperature === 'warm') {
      suggestions.push('适合品牌、食物、温馨主题')
      suggestions.push('可搭配中性色平衡视觉')
    } else if (temperature === 'cool') {
      suggestions.push('适合科技、医疗、专业主题')
      suggestions.push('可添加暖色点缀增加活力')
    } else {
      suggestions.push('百搭色调，适合多种设计风格')
      suggestions.push('可作为基础色搭配其他颜色')
    }

    return suggestions
  }

  /**
   * 生成缓存键
   */
  private generateCacheKey(src: string, colorCount: number): string {
    return `${src}_${colorCount}`
  }

  /**
   * 清理缓存
   */
  clearCache(): void {
    this.imageCache.clear()
  }
}

// 导出单例实例
export const colorExtractor = new ColorExtractorService()

// 导出工具函数
export const extractColorsFromImage = (img: HTMLImageElement, colorCount = 5) => 
  colorExtractor.extractColorsFromImage(img, colorCount)

export const extractColorsFromFile = (file: File, colorCount = 5) => 
  colorExtractor.extractColorsFromFile(file, colorCount)
