<template>
  <div>
    <AppTopBar />
    <main>
      <p v-if="authNotice" class="error">{{ authNotice }}</p>
      <CharList />
    </main>
  </div>
</template>

<script setup lang="ts">
interface PingResult {
  ok: true
  host: string
  latencyMs: number
}

const route = useRoute()
const pending = ref(false)
const error = ref('')
const result = ref<PingResult | null>(null)

const authNotice = computed(() => {
  switch (route.query.auth) {
    case 'config':
      return '尚未設定 Google OAuth。請在 .env 填入 NUXT_OAUTH_GOOGLE_CLIENT_ID 與 NUXT_OAUTH_GOOGLE_CLIENT_SECRET，並把重新導向 URI 設為 http://localhost:3000/auth/google，然後重新啟動 dev server。'
    case 'denied':
      return 'Google 帳號沒有可用的 email，無法完成註冊。'
    case 'error':
      return 'Google 登入失敗，請再試一次。'
    default:
      return ''
  }
})

async function runPing() {
  pending.value = true
  error.value = ''
  result.value = null

  try {
    result.value = await $fetch<PingResult>('/api/db/ping')
  }
  catch (err: unknown) {
    const fetchError = err as { data?: { statusMessage?: string, message?: string }, statusMessage?: string, message?: string }
    error.value = fetchError.data?.message
      || fetchError.data?.statusMessage
      || fetchError.message
      || '連線失敗'
  }
  finally {
    pending.value = false
  }
}

onMounted(runPing)
</script>

<style>
html,
body {
  margin: 0;
  background: #fff;
  color: #171717;
}
input {
  box-sizing: border-box;
  width: 100%;
  font: inherit;
  padding: 0.45rem 0.6rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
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
</style>

<style scoped>
main {
  max-width: 40rem;
  margin: 2.5rem auto;
  padding: 0 1.25rem;
  font-family: ui-sans-serif, system-ui, sans-serif;
  line-height: 1.5;
}

button {
  font: inherit;
  padding: 0.45rem 0.9rem;
  cursor: pointer;
}

button:disabled {
  cursor: progress;
}

.ok {
  color: #0b6b3a;
}

.error {
  color: #9b1c1c;
  white-space: pre-wrap;
}
</style>
