import { sendRedirect } from 'nuxt/server'

interface GoogleUserInfo {
  sub?: string
  email?: string
  email_verified?: boolean
  name?: string
}

function readGoogleUser(user: unknown): GoogleUserInfo {
  if (!user || typeof user !== 'object') return {}
  return user as GoogleUserInfo
}

export default defineOAuthGoogleEventHandler({
  config: {
    scope: ['openid', 'email', 'profile'],
    authorizationParams: {
      prompt: 'select_account',
    },
  },
  async onSuccess(event, { user }) {
    const profile = readGoogleUser(user)
    const userId = profile.sub?.trim() ?? ''
    const email = profile.email?.trim().toLowerCase() ?? ''

    if (!userId || !email || profile.email_verified === false) {
      return sendRedirect(event, '/?auth=denied')
    }

    try {
      const saved = await upsertGoogleUser({
        userId,
        email,
        nickName: profile.name?.trim() ?? '',
      })

      await setUserSession(event, {
        user: {
          userId: saved.userId,
          nickName: saved.nickName,
          email: saved.email,
        },
      })
    }
    catch (error) {
      console.error(`Google 登入後寫入使用者失敗：${toMongoErrorMessage(error)}`)
      return sendRedirect(event, '/?auth=error')
    }

    return sendRedirect(event, '/')
  },
  onError(event, error) {
    const message = error instanceof Error ? error.message : 'Google 登入失敗'
    console.error(`Google 登入失敗：${message}`)

    if (message.includes('NUXT_OAUTH_GOOGLE')) {
      return sendRedirect(event, '/?auth=config')
    }

    return sendRedirect(event, '/?auth=error')
  },
})
