<script setup lang="ts">
const { loggedIn, ready, user, clear } = useUserSession()
const loggingOut = ref(false)
const openLoginModal = ref(false)
const menuOpen = ref(false)
const nicknameModalOpen = ref(false)

const displayName = computed(() => {
  const current = user.value
  if (!current) return ''
  return current.nickName.trim() || current.email
})

function closeMenu() {
  menuOpen.value = false
}

function openNicknameEditor() {
  closeMenu()
  nicknameModalOpen.value = true
}

async function logout() {
  closeMenu()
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
      <CommonDropdownMenu v-if="ready && loggedIn" v-model:open="menuOpen" direction="down" align="right">
        <template #trigger="{ open, toggle }">
          <button
            type="button"
            class="identity"
            :aria-expanded="open"
            aria-haspopup="menu"
            @click="toggle"
          >
            <span class="name" :title="displayName">{{ displayName }}</span>
            <span class="caret" :class="{ 'caret--open': open }" aria-hidden="true" />
          </button>
        </template>
        <button type="button" class="menu-item" role="menuitem" @click="openNicknameEditor">
          編輯暱稱
        </button>
        <button type="button" class="menu-item" role="menuitem" :disabled="loggingOut" @click="logout">
          {{ loggingOut ? '登出中…' : '登出' }}
        </button>
      </CommonDropdownMenu>
      <a v-else-if="ready" href="#" @click.prevent="openLoginModal = true">登入</a>
      <Teleport to="body">
        <LoginModal :open="openLoginModal" @close="openLoginModal = false" />
        <EditNicknameModal :open="nicknameModalOpen" @close="nicknameModalOpen = false" />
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
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  max-width: 16rem;
  padding: 0.35rem 0.15rem;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.caret {
  flex: none;
  width: 0;
  height: 0;
  border-left: 0.28rem solid transparent;
  border-right: 0.28rem solid transparent;
  border-top: 0.35rem solid currentColor;
  transition: transform 0.2s ease-in-out;
}

.caret--open {
  transform: rotate(180deg);
  transition: transform 0.2s ease-in-out;
}

.menu-item {
  font: inherit;
  line-height: 1.2;
  text-align: left;
  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 0.5rem 0.7rem;
}

.menu-item:hover {
  background: #f3f4f6;
}

.menu-item:disabled {
  cursor: progress;
}
</style>
