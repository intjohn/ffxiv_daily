export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const userId = session.user?.userId.trim()
  if (!userId) return []

  try {
    return await listCharactersByUserId(userId)
  }
  catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error

    throw createError({
      statusCode: 503,
      statusMessage: 'Failed to load characters',
      message: toMongoErrorMessage(error),
    })
  }
})
