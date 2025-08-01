<template>
  <div class="card">
    <slot></slot>
  </div>
</template>

<style scoped>
.card {
  background-color: var(--card-white);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0px 4px 12px var(--shadow-color);
}
</style>
