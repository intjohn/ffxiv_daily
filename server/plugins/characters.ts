export default defineNitroPlugin(() => {
  getCharactersCollection().catch((error) => {
    console.error(`無法準備 characters collection：${toMongoErrorMessage(error)}`)
  })
})
