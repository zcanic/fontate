<template>
  <button :class="['button', `button--${variant}`]">
    <slot></slot>
  </button>
</template>

<script setup>
defineProps({
  variant: {
    type: String,
    default: 'ghost', // 'ghost' or 'text'
  },
});
</script>

<style scoped>
.button {
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  font-weight: 600; /* SemiBold, common for buttons */
  transition: all 0.2s ease-in-out;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

/* Ghost Button */
.button--ghost {
  border: 1px solid var(--accent-sage);
  color: var(--accent-sage);
  background-color: transparent;
  padding: 16px 24px;
  border-radius: 8px; /* A sensible default */
}

.button--ghost:hover {
  background-color: var(--accent-sage);
  color: var(--canvas-white);
}

/* Text Button */
.button--text {
  color: var(--accent-sage);
  background-color: transparent;
  border: none;
  padding: 8px; /* A sensible default for text buttons */
}

.button--text:hover {
  text-decoration: underline;
}
</style>
