/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// ColorThief 类型声明
declare module 'colorthief' {
  export default class ColorThief {
    getColor(img: HTMLImageElement | HTMLCanvasElement, quality?: number): [number, number, number]
    getPalette(img: HTMLImageElement | HTMLCanvasElement, colorCount?: number, quality?: number): Array<[number, number, number]>
  }
}

// 全局类型定义
declare global {
  interface Window {
    // 可能的全局扩展
  }
}

export {}
