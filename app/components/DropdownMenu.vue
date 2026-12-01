<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })

const props = withDefaults(defineProps<{
  direction?: 'up' | 'down'
  align?: 'left' | 'right' | 'center'
}>(), {
  direction: 'down',
  align: 'right',
})

const root = ref<HTMLElement | null>(null)

function toggle() {
  open.value = !open.value
}

function close() {
  open.value = false
}

function onPointerDown(event: PointerEvent) {
  const current = root.value
  if (current && event.target instanceof Node && current.contains(event.target)) return
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

watch(open, (isOpen) => {
  if (!import.meta.client) return
  if (isOpen) {
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeydown)
  }
  else {
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="root" class="dropdown">
    <slot name="trigger" :open="open" :toggle="toggle" :close="close" />
    <div
      v-if="open"
      class="menu"
      :class="[`direction-${props.direction}`, `align-${props.align}`]"
      role="menu"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
.dropdown {
  position: relative;
  min-width: 0;
}

.menu {
  position: absolute;
  z-index: 20;
  display: flex;
  flex-direction: column;
  min-width: 8.5rem;
  padding: 0.25rem;
  border: 1px solid #e6e6e6;
  border-radius: 0.375rem;
  background: #fff;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  font: inherit;
}

.direction-down {
  top: calc(100% + 0.35rem);
}

.direction-up {
  bottom: calc(100% + 0.35rem);
}

.align-left {
  left: 0;
}

.align-right {
  right: 0;
}

.align-center {
  left: 50%;
  transform: translateX(-50%);
}
</style>
