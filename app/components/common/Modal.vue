<script setup>
  const props = defineProps({
    open: Boolean,
    title: {
      type: String,
      default: 'Modal Title',
    },
    closeOnClickOutside: {
      type: Boolean,
      default: true,
    },
  })

  const emit = defineEmits(['close'])
  
  function handleClickOutside() {
    if (!props.closeOnClickOutside) return
    emit('close')
  }
</script>

<template>
  <Transition name="modal">
    <div v-if="open" class="modal-overlay" @click="handleClickOutside">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <span class="modal-title">{{ title }}</span>
          <button type="button" class="modal-close-button" aria-label="關閉" @click="$emit('close')">
            <Icon name="material-symbols:close-outline" aria-label="關閉" />
          </button>
        </div>
        <div class="modal-body">
          <slot />
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  z-index: 40;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}
.modal-container {
  box-sizing: border-box;
  max-width: calc(100vw - 2rem);
  background-color: #fff;
  padding: 20px;
  margin: auto;
  border-radius: 3px;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.modal-title {
  font-size: 1.5rem;
  font-weight: bold;
}
.modal-body {
  padding: 0 10px 10px 10px;
}

/* Modal transitions */
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}
.modal-close-button {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  padding: 0.3rem;
  margin: 0;
  background-color: #fff;
}
.modal-close-button:hover {
  background-color: #f0f0f0;
}
</style>
