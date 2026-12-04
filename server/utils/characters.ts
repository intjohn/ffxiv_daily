import { randomInt } from 'node:crypto'
import { MongoServerError, type Collection } from 'mongodb'

export interface CharacterDocument {
  chId: string
  chName: string
  userId: string | null
  colOrder: number[] | null
  hiddenCols: number[] | null
  cols: {
    colId: number,
    name: string,
    type: 'JobDailyDungeon' | 'DailyTask' | 'DailyForAJob',
  }[] | null
  updatedAt?: Date
}

const CH_ID_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyz'
const CH_ID_LENGTH = 8
const CH_ID_ATTEMPTS = 5

const globalForCharacters = globalThis as typeof globalThis & {
  charactersIndexReady?: Promise<void>
}

function createChId() {
  let chId = ''
  for (let i = 0; i < CH_ID_LENGTH; i++) {
    chId += CH_ID_ALPHABET[randomInt(CH_ID_ALPHABET.length)]
  }
  return chId
}

function isDuplicateChId(error: unknown) {
  return error instanceof MongoServerError && error.code === 11000
}

export async function getCharactersCollection(): Promise<Collection<CharacterDocument>> {
  const db = await getMongoDb()
  const characters = db.collection<CharacterDocument>('characters')

  if (!globalForCharacters.charactersIndexReady) {
    globalForCharacters.charactersIndexReady = Promise.all([
      characters.createIndex(
        { chId: 1 },
        { unique: true, name: 'chId_unique' },
      ),
      characters.createIndex(
        { userId: 1 },
        { name: 'userId' },
      ),
    ]).then(() => undefined).catch((error) => {
      globalForCharacters.charactersIndexReady = undefined
      throw error
    })
  }

  await globalForCharacters.charactersIndexReady
  return characters
}

export async function insertCharacter(chName: string, userId: string | null) {
  const name = chName.trim()
  if (!name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Character name required',
      message: '請輸入角色名稱',
    })
  }

  const characters = await getCharactersCollection()
  const now = new Date()

  for (let attempt = 0; attempt < CH_ID_ATTEMPTS; attempt++) {
    const character: CharacterDocument = {
      chId: createChId(),
      chName: name,
      userId,
      colOrder: null,
      hiddenCols: null,
      cols: null,
      updatedAt: now,
    }

    try {
      await characters.insertOne(character)
      return {
        chId: character.chId,
        chName: character.chName,
        userId: character.userId,
        colOrder: character.colOrder,
        hiddenCols: character.hiddenCols,
        cols: character.cols,
        updatedAt: character.updatedAt,
      }
    }
    catch (error) {
      if (isDuplicateChId(error) && attempt < CH_ID_ATTEMPTS - 1) continue
      throw error
    }
  }

  throw createError({
    statusCode: 500,
    statusMessage: 'Failed to create character',
    message: '無法新增角色',
  })
}

export async function listCharactersByUserId(userId: string) {
  const id = userId.trim()
  if (!id) return []

  const characters = await getCharactersCollection()
  const docs = await characters.find({ userId: id }).toArray()

  return docs
    .map((doc) => ({
      chId: doc.chId,
      chName: doc.chName,
      updatedAt: (doc.updatedAt ?? doc._id.getTimestamp()).toISOString(),
    }))
    .sort((a, b) => {
      if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1
      return a.chName.localeCompare(b.chName, 'zh-Hant')
    })
}
