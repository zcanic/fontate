<template>
  <div class="capture-container" @click="triggerFileInput">
    <input
      ref="fileInput"
      type="file"
      @change="handleFileChange"
      accept="image/*"
      hidden
    />
    <div class="prompt">
      <span class="prompt-text">Click anywhere to select a file</span>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import ColorThief from 'colorthief';

const fileInput = ref(null);
const router = useRouter();
const colorThief = new ColorThief();

const triggerFileInput = () => {
  fileInput.value.click();
};

const handleFileChange = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const imageUrl = URL.createObjectURL(file);
  const image = new Image();
  image.src = imageUrl;

  image.onload = () => {
    // 1. Extract colors
    const palette = colorThief.getPalette(image, 5);
    const colorsHex = palette.map(rgb =>
      `#${rgb.map(c => c.toString(16).padStart(2, '0')).join('')}`
    );
    const colorsString = colorsHex.join(',');

    // 2. Simulate POST request
    const formData = new FormData();
    formData.append('image', file);
    formData.append('colors', colorsString);

    console.log('Simulating POST to /webhook-url with:', {
      image: file.name,
      colors: colorsString,
    });
    // In a real app, you would use fetch:
    // fetch('/webhook-url', { method: 'POST', body: formData });

    // 3. Navigate to results page
    router.push({ path: '/results', query: { imageUrl } });
  };

  image.onerror = () => {
    console.error("Failed to load image for color extraction.");
    // Optionally, show an error to the user
  };
};
</script>

<style scoped>
.capture-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--canvas-white);
}

.prompt {
  border: 2px dashed var(--accent-sage);
  padding: 40px 60px;
  border-radius: 12px;
}

.prompt-text {
  color: var(--accent-sage);
  font-size: 20px;
  font-weight: 500;
}
</style>
