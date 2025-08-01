<template>
  <div class="lobby-container">
    <h1 class="typography-h1">Discover the Ordinary</h1>
    <Button variant="ghost" @click="goToCapture" class="explore-button">
      开始探索 →
    </Button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import Button from '../components/Button.vue';

const router = useRouter();

const goToCapture = () => {
  router.push('/capture');
};
</script>

<style scoped>
.lobby-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  text-align: center;
}

.explore-button {
  margin-top: 32px; /* 4 units */
}
</style>
