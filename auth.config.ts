import type { NextAuthConfig } from 'next-auth'

const ADMIN_SLUG = process.env.ADMIN_PANEL_SLUG || 'bh-studio'

export const authConfig = {
  pages: {
    signIn: '/giris',
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user

      // Güvenli Admin Route: sadece giriş yapılmış mı diye kontrol et.
      // Rol kontrolü bh-studio/layout.tsx server-side'da yapılıyor.
      const isAdminRoute = nextUrl.pathname.startsWith(`/${ADMIN_SLUG}`)

      if (isAdminRoute) {
        // Giriş yapılmamışsa login sayfasına yönlendir
        return isLoggedIn
      }

      return true
    },
  },
} satisfies NextAuthConfig
