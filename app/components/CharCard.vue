<template>
  <div class="char-card">
    <slot />
  </div>
</template>

<style scoped>
.char-card {
  background-color: #fff;
  border-radius: 3px;
  box-shadow: 0 0 0.5rem 0 rgba(0, 0, 0, 0.1);
  width: 100%;
  height: 12rem;
}
</style>
