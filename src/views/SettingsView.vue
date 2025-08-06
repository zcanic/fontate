<template>
  <div class="min-h-screen bg-canvas-white">
    <!-- 顶部导航 -->
    <header class="px-4 py-3 border-b border-gray-200">
      <div class="flex items-center justify-between max-w-md mx-auto">
        <button 
          @click="$router.back()"
          class="flex items-center space-x-2 text-ink-gray hover:text-accent-sage transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          <span class="font-medium">返回</span>
        </button>
        <h1 class="text-lg font-semibold text-ink-gray">设置</h1>
        <div class="w-12"></div>
      </div>
    </header>

    <!-- 设置内容 -->
    <main class="px-4 py-6 max-w-md mx-auto">
      <div class="space-y-6">
        <!-- 应用设置 -->
        <section>
          <h2 class="text-base font-semibold text-ink-gray mb-4">应用设置</h2>
          <div class="space-y-3">
            <div class="flex items-center justify-between py-3 px-4 bg-card-white rounded-lg shadow-sm">
              <span class="text-sm text-ink-gray">自动保存识别历史</span>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  :checked="settings.autoSave"
                  @change="updateSetting('autoSave', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                >
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent-sage/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-sage"></div>
              </label>
            </div>
            
            <div class="flex items-center justify-between py-3 px-4 bg-card-white rounded-lg shadow-sm">
              <span class="text-sm text-ink-gray">高精度识别模式</span>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  :checked="settings.highAccuracy"
                  @change="updateSetting('highAccuracy', ($event.target as HTMLInputElement).checked)"
                  class="sr-only peer"
                >
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent-sage/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-sage"></div>
              </label>
            </div>
          </div>
        </section>

        <!-- 显示设置 -->
        <section>
          <h2 class="text-base font-semibold text-ink-gray mb-4">显示设置</h2>
          <div class="space-y-3">
            <div class="py-3 px-4 bg-card-white rounded-lg shadow-sm">
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm text-ink-gray">字体预览大小</span>
                <span class="text-sm text-accent-sage">{{ settings.fontSize }}px</span>
              </div>
              <input 
                type="range" 
                min="16" 
                max="48" 
                :value="settings.fontSize"
                @input="updateSetting('fontSize', parseInt(($event.target as HTMLInputElement).value))"
                class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              >
            </div>
          </div>
        </section>

        <!-- 关于信息 -->
        <section>
          <h2 class="text-base font-semibold text-ink-gray mb-4">关于</h2>
          <div class="space-y-3">
            <div class="py-3 px-4 bg-card-white rounded-lg shadow-sm">
              <div class="text-sm">
                <div class="font-medium text-ink-gray mb-1">Fontate</div>
                <div class="text-gray-500 mb-2">版本 0.1.0</div>
                <div class="text-xs text-gray-400 leading-relaxed">
                  诗意的字体探索器，帮助你发现和理解日常世界中的设计之美。
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

// 直接使用store中的settings
const settings = appStore.settings

// 监听设置变化并自动保存
const updateSetting = (key: string, value: any) => {
  appStore.updateSettings({ [key]: value })
}
</script>

<style scoped>
.slider::-webkit-slider-thumb {
  appearance: none;
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: var(--accent-sage);
  cursor: pointer;
}

.slider::-moz-range-thumb {
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: var(--accent-sage);
  cursor: pointer;
  border: none;
}
</style>
