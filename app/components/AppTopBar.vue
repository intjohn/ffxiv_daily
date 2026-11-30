<script setup lang="ts">
const { loggedIn, ready, user, clear } = useUserSession()
const loggingOut = ref(false)
const openLoginModal = ref(false)

const displayName = computed(() => {
  const current = user.value
  if (!current) return ''
  return current.nickName.trim() || current.email
})

async function logout() {
  loggingOut.value = true
  try {
    await clear()
  }
  finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <header class="topbar">
    <a class="brand" href="/">FFXIV Daily</a>

    <div class="actions">
      <template v-if="ready && loggedIn">
        <button type="button" class="logout" :disabled="loggingOut" @click="logout">
          {{ loggingOut ? '登出中…' : '登出' }}
        </button>
        <span class="identity" :title="displayName">{{ displayName }}</span>
      </template>
      <a v-else-if="ready" href="#" @click.prevent="openLoginModal = true">登入</a>
      <Teleport to="body">
        <LoginModal :open="openLoginModal" @close="openLoginModal = false" />
      </Teleport>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 3.25rem;
  padding: 0.5rem 1.25rem;
  border-bottom: 1px solid #e6e6e6;
  background: #fff;
  font-family: ui-sans-serif, system-ui, sans-serif;
}

.brand {
  color: inherit;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  min-width: 0;
  margin-left: auto;
}

.identity {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.logout {
  flex: none;
  font: inherit;
  line-height: 1.2;
  border-radius: 0.375rem;
  cursor: pointer;
  padding: 0.35rem 0.7rem;
  border: 1px solid #d1d5db;
  background: #fff;
}

.logout:disabled {
  cursor: progress;
}
</style>
