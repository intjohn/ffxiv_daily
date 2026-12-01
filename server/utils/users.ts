import type { Collection } from 'mongodb'

export interface UserDocument {
  userId: string
  nickName: string
  email: string
  createdAt: Date
  updatedAt: Date
}

export interface GoogleUserProfile {
  userId: string
  email: string
  nickName: string
}

const globalForUsers = globalThis as typeof globalThis & {
  usersIndexReady?: Promise<void>
}

export async function getUsersCollection(): Promise<Collection<UserDocument>> {
  const db = await getMongoDb()
  const users = db.collection<UserDocument>('users')

  if (!globalForUsers.usersIndexReady) {
    globalForUsers.usersIndexReady = users.createIndex(
      { userId: 1 },
      { unique: true, name: 'userId_unique' },
    ).then(() => undefined).catch((error) => {
      globalForUsers.usersIndexReady = undefined
      throw error
    })
  }

  await globalForUsers.usersIndexReady
  return users
}

export async function upsertGoogleUser(profile: GoogleUserProfile) {
  const users = await getUsersCollection()
  const now = new Date()
  const userId = profile.userId.trim()
  const email = profile.email.trim().toLowerCase()
  const nickName = profile.nickName.trim()

  if (!userId || !email) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid Google profile',
      message: 'Google 帳號缺少 userId 或 email',
    })
  }

  const saved = await users.findOneAndUpdate(
    { userId },
    {
      $set: {
        email,
        updatedAt: now,
      },
      $setOnInsert: {
        userId,
        // Later logins keep a nickname edited in the app.
        nickName,
        createdAt: now,
      },
    },
    { upsert: true, returnDocument: 'after' },
  )

  if (!saved) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to save user',
      message: '無法寫入使用者資料',
    })
  }

  return {
    userId: saved.userId,
    nickName: saved.nickName,
    email: saved.email,
  }
}

export async function updateUserNickName(userId: string, nickName: string) {
  const users = await getUsersCollection()
  const saved = await users.findOneAndUpdate(
    { userId },
    {
      $set: {
        nickName,
        updatedAt: new Date(),
      },
    },
    { returnDocument: 'after' },
  )

  if (!saved) {
    throw createError({
      statusCode: 404,
      statusMessage: 'User not found',
      message: '找不到使用者',
    })
  }

  return {
    userId: saved.userId,
    nickName: saved.nickName,
    email: saved.email,
  }
}
