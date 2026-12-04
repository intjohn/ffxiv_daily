<script setup lang="ts">
import { ref } from 'vue'

interface CharacterListItem {
  chId: string
  chName: string
  updatedAt: string
}

const { loggedIn, ready } = useUserSession()
const addCharModalOpen = ref(false)
const characters = ref<CharacterListItem[]>([])
const loadError = ref('')

const updatedAtFormatter = new Intl.DateTimeFormat('zh-TW', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function formatUpdatedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return updatedAtFormatter.format(date)
}

async function loadCharacters() {
  if (!ready.value || !loggedIn.value) return

  loadError.value = ''
  try {
    characters.value = (await $fetch<CharacterListItem[]>('/api/characters')).sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
  }
  catch (err: unknown) {
    const fetchError = err as {
      data?: { message?: string, statusMessage?: string }
      message?: string
    }
    loadError.value = fetchError.data?.message
      || fetchError.data?.statusMessage
      || fetchError.message
      || '無法讀取角色'
  }
}

watch([ready, loggedIn], () => {
  void loadCharacters()
})

onMounted(async () => {
  await loadCharacters()
})
</script>

<template>
  <div class="char-list-container">
    <p v-if="loadError" class="load-error">{{ loadError }}</p>
    <CharCard>
      <button @click="addCharModalOpen = true" type="button" class="add-char-button">
        <span class="add-char-button-icon">+</span>
        新增角色
      </button>
    </CharCard>
    <CharCard v-for="character in characters" :key="character.chId">
      <div class="character-content">
        <p class="character-name">{{ character.chName }}</p>
        <time class="character-updated" :datetime="character.updatedAt">
          {{ formatUpdatedAt(character.updatedAt) }}
        </time>
      </div>
    </CharCard>
  </div>
  <Teleport to="body">
    <AddCharModal v-model:open="addCharModalOpen" @added="loadCharacters" />
  </Teleport>
</template>

<style scoped>
.char-list-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
  width: 100%;
  background-color: #fff;
}

.load-error {
  grid-column: 1 / -1;
  margin: 0;
  color: #9b1c1c;
}

.character-content {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 1rem;
}

.character-name {
  margin: 0;
  font-size: 1.2rem;
  font-weight: bold;
  overflow-wrap: anywhere;
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.character-updated {
  align-self: flex-end;
  color: #666;
  font-size: 0.85rem;
}

.add-char-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  cursor: pointer;
  font-size: 1.2rem;
  font-weight: bold;
  color: #666;
  background-color: #fff;
}

.add-char-button:hover {
  border-color: #aaa;
  border-width: 2px;
}

.add-char-button-icon {
  font-size: 1.2rem;
  font-weight: bold;
  margin-right: 0.5rem;
}
</style>
