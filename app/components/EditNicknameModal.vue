<script setup lang="ts">
import { NICKNAME_MAX_LENGTH } from '#shared/utils/nickname'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const { user, fetch: refreshSession } = useUserSession()
const draft = ref('')
const saving = ref(false)
const errorMessage = ref('')

watch(() => props.open, (open) => {
  if (!open) return
  draft.value = user.value?.nickName ?? ''
  errorMessage.value = ''
})

watch(draft, () => {
  errorMessage.value = ''
})

function close() {
  if (saving.value) return
  emit('close')
}

async function save() {
  const nickName = draft.value.trim()
  if (!nickName) {
    errorMessage.value = '請輸入使用者名稱'
    return
  }
  if (nickName.length > NICKNAME_MAX_LENGTH) {
    errorMessage.value = `使用者名稱最多 ${NICKNAME_MAX_LENGTH} 個字`
    return
  }

  saving.value = true
  errorMessage.value = ''

  try {
    await $fetch('/api/me/nickname', {
      method: 'PUT',
      body: { nickName },
    })
    await refreshSession()
    saving.value = false
    emit('close')
  }
  catch (err: unknown) {
    const fetchError = err as {
      data?: { message?: string, statusMessage?: string }
      message?: string
    }
    errorMessage.value = fetchError.data?.message
      || fetchError.data?.statusMessage
      || fetchError.message
      || '儲存失敗'
    saving.value = false
  }
}
</script>

<template>
  <CommonModal :open="open" title="編輯暱稱" @close="close" :close-on-click-outside="false">
    <form class="form" @submit.prevent="save">
      <label class="field" for="nickname">使用者名稱</label>
      <input
        id="nickname"
        v-model="draft"
        type="text"
        name="nickname"
        autocomplete="nickname"
        autofocus
        :maxlength="NICKNAME_MAX_LENGTH"
        :disabled="saving"
        class="nickname-input"
        :class="{ 'nickname-input--invalid': errorMessage }"
      >
      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
      <div class="actions">
        <button type="button" :disabled="saving" @click="close">取消</button>
        <button type="submit" :disabled="saving">{{ saving ? '儲存中…' : '儲存' }}</button>
      </div>
    </form>
  </CommonModal>
</template>

<style scoped>
.form {
  width: 22rem;
  max-width: 100%;
  font-family: ui-sans-serif, system-ui, sans-serif;
}

.field {
  display: block;
  margin-bottom: 0.4rem;
  font-size: 0.95rem;
}

input {
  box-sizing: border-box;
  width: 100%;
  font: inherit;
  padding: 0.45rem 0.6rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}

button {
  font: inherit;
  line-height: 1.2;
  border-radius: 0.375rem;
  cursor: pointer;
  padding: 0.4rem 0.8rem;
  border: 1px solid #d1d5db;
  background: #fff;
}

button[type="submit"] {
  border-color: #171717;
  background: #171717;
  color: #fff;
}

button:disabled {
  cursor: progress;
}

.error {
  margin: 0.6rem 0 0;
  color: #9b1c1c;
}

.nickname-input {
  margin-bottom: 2rem;
}
.nickname-input--invalid {
  margin-bottom: 0;
}
</style>
