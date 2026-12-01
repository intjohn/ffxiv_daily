import { readNickName, NICKNAME_MAX_LENGTH } from '#shared/utils/nickname'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const body = await readBody(event)
  const nickName = readNickName(
    body && typeof body === 'object' && 'nickName' in body
      ? body.nickName
      : undefined,
  )

  if (!nickName) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Nickname required',
      message: '請輸入使用者名稱',
    })
  }

  if (nickName.length > NICKNAME_MAX_LENGTH) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Nickname too long',
      message: `使用者名稱最多 ${NICKNAME_MAX_LENGTH} 個字`,
    })
  }

  try {
    const saved = await updateUserNickName(session.user.userId, nickName)

    await setUserSession(event, {
      user: {
        userId: saved.userId,
        nickName: saved.nickName,
        email: saved.email,
      },
    })

    return {
      userId: saved.userId,
      nickName: saved.nickName,
      email: saved.email,
    }
  }
  catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error

    throw createError({
      statusCode: 503,
      statusMessage: 'Failed to update nickname',
      message: toMongoErrorMessage(error),
    })
  }
})
