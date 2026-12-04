import { type Collection } from 'mongodb'

export interface DailyLogDocument {
  date: string
  chId: string
  userId: string
  jobs: {
    job: string
    dungeon: string
  }[]
  others: {
    colId: number
    done: boolean
  }[]
  updatedAt: Date
}

const globalForDailyLogs = globalThis as typeof globalThis & {
  dailyLogsIndexReady?: Promise<void>
}

export async function getDailyLogsCollection(): Promise<Collection<DailyLogDocument>> {
  const db = await getMongoDb()
  const dailyLogs = db.collection<DailyLogDocument>('dailyLogs')

  if (!globalForDailyLogs.dailyLogsIndexReady) {
    globalForDailyLogs.dailyLogsIndexReady = dailyLogs.createIndex([
      { date: 1 },
      { chId: 1 },
      { userId: 1 },
    ]).then(() => undefined).catch(err => {
      globalForDailyLogs.dailyLogsIndexReady = undefined
      throw err
    })
  }

  await globalForDailyLogs.dailyLogsIndexReady
  return dailyLogs
}

export async function upsertDailyLog(
  chId: string,
  userId: string,
  jobs: {
    job: string,
    dungeon: string
  }[],
  others: {
    colId: number,
    done: boolean
  }[],
): Promise<DailyLogDocument> {
  const dailyLogs = await getDailyLogsCollection()
  const now = new Date()
  const date = now.toISOString().slice(0, 10)

  if (!userId || ! chId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid user or character',
      message: '使用者或角色不存在',
    })
  }

  const saved = await dailyLogs.findOneAndUpdate(
    { date, chId, userId },
    {
      $set: {
        jobs,
        others,
        updatedAt: now,
      },
      $setOnInsert: {
        date,
        chId,
        userId,
        updatedAt: now,
      },
    },
    { upsert: true, returnDocument: 'after' },
  )

  if (!saved) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to save daily log',
      message: '無法寫入每日記錄',
    })
  }

  return saved
}
