import pb from '@/lib/pocketbase/client'

export interface UserProfile {
  id: string
  email: string
  name?: string
  avatar?: string
  created: string
}

export const authService = {
  getCurrentUser(): UserProfile | null {
    if (!pb.authStore.isValid || !pb.authStore.record) return null
    return {
      id: pb.authStore.record.id,
      email: pb.authStore.record.email,
      name: pb.authStore.record.name,
      avatar: pb.authStore.record.avatar,
      created: pb.authStore.record.created,
    }
  },

  isAuthenticated(): boolean {
    return pb.authStore.isValid
  },

  async login(email: string, pass: string): Promise<UserProfile> {
    const authData = await pb.collection('users').authWithPassword(email, pass)
    return {
      id: authData.record.id,
      email: authData.record.email,
      name: authData.record.name,
      avatar: authData.record.avatar,
      created: authData.record.created,
    }
  },

  async register(email: string, pass: string, name: string): Promise<UserProfile> {
    const record = await pb.collection('users').create({
      email,
      password: pass,
      passwordConfirm: pass,
      name,
    })
    // Auto-login
    const authData = await pb.collection('users').authWithPassword(email, pass)
    // Tenta enviar verificação de e-mail se configurado
    try {
      await pb.collection('users').requestVerification(email)
    } catch {
      /* intentionally ignored */
    }

    return {
      id: authData.record.id,
      email: authData.record.email,
      name: authData.record.name || record.name,
      avatar: authData.record.avatar,
      created: authData.record.created,
    }
  },

  async requestPasswordReset(email: string): Promise<boolean> {
    try {
      await pb.collection('users').requestPasswordReset(email)
      return true
    } catch (err) {
      console.error('Password reset error:', err)
      throw err
    }
  },

  logout(): void {
    pb.authStore.clear()
  },

  onChange(callback: (user: UserProfile | null) => void) {
    return pb.authStore.onChange(() => {
      callback(authService.getCurrentUser())
    })
  },
}
