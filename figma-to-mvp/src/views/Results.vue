<template>
  <div class="results-container">
    <!-- Loading State -->
    <div v-if="status === 'loading'" class="state-container">
      <img :src="imageUrl" class="preview-image blurred" alt="Preview" v-if="imageUrl" />
      <!-- Simple SVG Loader -->
      <svg class="loader" width="50px" height="50px" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid">
        <circle cx="50" cy="50" r="32" stroke-width="8" :stroke="loaderColor" stroke-dasharray="50.26548245743669 50.26548245743669" fill="none" stroke-linecap="round">
          <animateTransform attributeName="transform" type="rotate" repeatCount="indefinite" dur="1s" keyTimes="0;1" values="0 50 50;360 50 50"></animateTransform>
        </circle>
      </svg>
    </div>

    <!-- Loaded State -->
    <div v-if="status === 'loaded' && apiData" class="state-container loaded-state">
      <img :src="imageUrl" class="preview-image" alt="User upload" v-if="imageUrl" />
      <div class="cards-wrapper">
        <!-- Font Card -->
        <transition name="slide-fade">
          <Card v-if="showFontCard" class="result-card">
            <h2 class="typography-h2">{{ apiData.font.name }}</h2>
          </Card>
        </transition>
        <!-- Color Card -->
        <transition name="slide-fade">
          <Card v-if="showColorCard" class="result-card">
            <div class="palette">
              <div v-for="color in apiData.palette.main" :key="color" class="color-swatch" :style="{ backgroundColor: color }"></div>
            </div>
          </Card>
        </transition>
        <!-- Commentary Card -->
        <transition name="slide-fade">
          <Card v-if="showCommentaryCard" class="result-card">
            <p class="typography-caption">{{ displayedCommentary }}</p>
          </Card>
        </transition>
      </div>
    </div>

    <!-- Error State -->
    <div v-if="status === 'error'" class="state-container">
      <Card class="result-card">
        <p class="typography-body">未能识别出有效信息，请尝试更清晰的图片喵</p>
        <Button variant="text" @click="retry" class="retry-button">重试</Button>
      </Card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Card from '../components/Card.vue';
import Button from '../components/Button.vue';

const route = useRoute();
const router = useRouter();

const imageUrl = ref(route.query.imageUrl || '');
const status = ref('loading'); // 'loading', 'loaded', 'error'
const apiData = ref(null);
const loaderColor = ref('var(--accent-sage)');

// Animation visibility flags
const showFontCard = ref(false);
const showColorCard = ref(false);
const showCommentaryCard = ref(false);

// Typewriter effect state
const displayedCommentary = ref('');
let commentaryInterval = null;

const MOCK_DATA = {
  font: { name: "Inter" },
  palette: { main: ["#3D405B", "#818AA3", "#F9F9F7", "#F4A261", "#E76F51"] },
  commentary: "A subtle interplay of muted tones suggests a quiet, contemplative mood. The dominant slate gray evokes a sense of stability and calm, while the gentle sage introduces a touch of organic softness. This palette speaks of understated elegance and a peaceful, minimalist aesthetic."
};

const simulateApiCall = () => {
  setTimeout(() => {
    // Randomly succeed or fail
    if (Math.random() > 0.1) { // 90% success rate
      apiData.value = MOCK_DATA;
      status.value = 'loaded';
      triggerStaggeredAnimations();
    } else {
      status.value = 'error';
    }
  }, 2500); // Simulate network delay
};

const triggerStaggeredAnimations = async () => {
  await nextTick(); // Ensure DOM is updated
  setTimeout(() => { showFontCard.value = true; }, 0);
  setTimeout(() => { showColorCard.value = true; }, 100);
  setTimeout(() => {
    showCommentaryCard.value = true;
    startTypewriter();
  }, 200);
};

const startTypewriter = () => {
  const words = apiData.value.commentary.split(' ');
  let currentWordIndex = 0;
  displayedCommentary.value = '';

  commentaryInterval = setInterval(() => {
    if (currentWordIndex < words.length) {
      displayedCommentary.value += (currentWordIndex > 0 ? ' ' : '') + words[currentWordIndex];
      currentWordIndex++;
    } else {
      clearInterval(commentaryInterval);
    }
  }, 80); // Adjust typing speed here
};

const retry = () => {
  router.push('/capture');
};

onMounted(() => {
  if (!imageUrl.value) {
    status.value = 'error'; // No image URL, go straight to error
    return;
  }
  simulateApiCall();
});
</script>

<style scoped>
.results-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 40px;
  min-height: 100vh;
}

.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  max-width: 500px;
}

.preview-image {
  width: 100%;
  max-height: 400px;
  object-fit: cover;
  border-radius: 12px;
  transition: filter 0.3s ease-in-out;
}

.preview-image.blurred {
  filter: blur(8px);
}

.loader {
  margin-top: 24px;
}

.cards-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.result-card {
  width: 100%;
}

.palette {
  display: flex;
  justify-content: space-around;
  gap: 16px;
}

.color-swatch {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 2px solid var(--canvas-white);
  box-shadow: 0 0 8px rgba(0,0,0,0.1);
}

.retry-button {
  margin-top: 16px;
}

/* Animation */
.slide-fade-enter-active {
  transition: all 300ms ease-in-out;
}
.slide-fade-leave-active {
  transition: all 200ms ease-in;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(20px);
  opacity: 0;
}
</style>
