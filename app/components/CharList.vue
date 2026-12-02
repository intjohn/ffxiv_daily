<script setup lang="ts">
  import { CHAR_NAME_MAX_LENGTH } from '#shared/utils/chname'

  const { loggedIn } = useUserSession()
  const addCharModalOpen = ref(false)
  const charName = ref('')
  const adding = ref(false)
  const errorMessage = ref('')

  watch(charName, () => {
    errorMessage.value = ''
  })

  function readLocalCharacters() {
    const raw = localStorage.getItem('characters')
    if (!raw) return []

    try {
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []
      return parsed.filter((item): item is string => typeof item === 'string')
    }
    catch {
      return []
    }
  }

  function saveLocalCharacter(name: string) {
    const names = readLocalCharacters()
    names.push(name)
    localStorage.setItem('characters', JSON.stringify(names))
  }

  async function addCharacter() {
    const name = charName.value.trim()
    if (!name) {
      errorMessage.value = '請輸入角色名稱'
      return
    }
    if (name.length > CHAR_NAME_MAX_LENGTH) {
      errorMessage.value = `角色名稱最多 ${CHAR_NAME_MAX_LENGTH} 個字`
      return
    }
    if (adding.value) return

    adding.value = true
    errorMessage.value = ''

    try {
      await $fetch('/api/characters', {
        method: 'POST',
        body: { chName: name },
      })
      if (!loggedIn.value) saveLocalCharacter(name)
      charName.value = ''
      addCharModalOpen.value = false
    }
    catch (err: unknown) {
      const fetchError = err as {
        data?: { message?: string, statusMessage?: string }
        message?: string
      }
      errorMessage.value = fetchError.data?.message
        || fetchError.data?.statusMessage
        || fetchError.message
        || '新增失敗'
    }
    finally {
      adding.value = false
    }
  }
</script>

<template>
  <div class="char-list-container">
    <button @click="addCharModalOpen = true">新增角色</button>
  </div>
  <Teleport to="body">
    <CommonModal
      :open="addCharModalOpen" title="新增角色"
      :close-on-click-outside="false"
      @close="addCharModalOpen = false"
    >
      <div class="add-char-modal-content">
        <form @submit.prevent="addCharacter">
          <label for="char-name" class="field">角色名稱</label>
          <input
            type="text"
            id="char-name"
            v-model="charName"
            :disabled="adding"
            required
            :maxlength="CHAR_NAME_MAX_LENGTH"
            class="char-name-input"
            :class="{ 'char-name-input--invalid': errorMessage }"
          >
          <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
          <div class="actions">
            <button type="button" :disabled="adding" @click="addCharModalOpen = false">取消</button>
            <button type="submit" :disabled="adding">{{ adding ? '新增中…' : '新增' }}</button>
          </div>
        </form>
      </div>
    </CommonModal>
  </Teleport>
</template>

<style scoped>
.char-list-container {
  width: 100%;
  height: 100%;
  background-color: #fff;
}

.error {
  margin: 0.6rem 0 0;
  color: #9b1c1c;
}

.add-char-modal-content {
  width: 400px;
}

.field {
  display: block;
  margin-bottom: 0.4rem;
  font-size: 0.95rem;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}

.char-name-input {
  margin-bottom: 2rem;
}

.char-name-input--invalid {
  margin-bottom: 0;
}
</style>