import NextAuth from 'next-auth'
import { authConfig } from './auth.config'

// Not: Next.js 16'da middleware.ts yerine proxy.ts kullanılıyor
// Ancak functionality aynı kalıyor
export default NextAuth(authConfig).auth

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$|.*\\.ico$|.*\\.svg$).*)'],
}

