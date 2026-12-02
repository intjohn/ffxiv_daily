import { CHAR_NAME_MAX_LENGTH } from '#shared/utils/chname'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const chName = body && typeof body === 'object' && 'chName' in body && typeof body.chName === 'string'
    ? body.chName
    : ''

  if (!chName) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Character name required',
      message: '請輸入角色名稱',
    })
  }
  
  if (chName.length > CHAR_NAME_MAX_LENGTH) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Character name too long',
      message: `角色名稱最多 ${CHAR_NAME_MAX_LENGTH} 個字`,
    })
  }

  const session = await getUserSession(event)
  const userId = session.user?.userId.trim() || null

  try {
    return await insertCharacter(chName, userId)
  }
  catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error

    throw createError({
      statusCode: 503,
      statusMessage: 'Failed to create character',
      message: toMongoErrorMessage(error),
    })
  }
})
