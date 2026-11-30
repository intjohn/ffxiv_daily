export default defineNitroPlugin(() => {
  getUsersCollection().catch((error) => {
    console.error(`無法準備 users collection：${toMongoErrorMessage(error)}`)
  })
})
