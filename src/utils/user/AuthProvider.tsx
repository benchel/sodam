// src/utils/user/AuthProvider.tsx
'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '../supabase/client'

type AuthState = { user: User | null; loading: boolean }

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    let authEventReceived = false
    let active = true

    let previousUserId: string | null | undefined;
    const clearMismatchedProduct = (userId: string | null, allowGuestTransfer = false) => {
      try {
        const raw = sessionStorage.getItem("productOwner");
        const owner: unknown = raw === null ? undefined : JSON.parse(raw);
        if (owner === "") {
          const product = JSON.parse(sessionStorage.getItem("product") ?? "null");
          const valid = product && typeof product.name === "string" && !!product.name.trim() && typeof product.ingredients === "string" && !!product.ingredients.trim();
          if (valid && !userId) return;
          if (valid && userId && allowGuestTransfer && previousUserId === null) {
            sessionStorage.setItem("productOwner", JSON.stringify(userId));
            return;
          }
        }
        if (!userId || owner !== userId) {
          sessionStorage.removeItem("product");
          sessionStorage.removeItem("productOwner");
        }
      } catch {
        try { sessionStorage.removeItem("product"); sessionStorage.removeItem("productOwner"); } catch { /* Storage is unavailable. */ }
      }
    };

    supabase.auth.getUser().then(({ data }) => {
      if (!active || authEventReceived) return
      clearMismatchedProduct(data.user?.id ?? null)
      previousUserId = data.user?.id ?? null
      setUser(data.user)
      setLoading(false)
    })

    // 로그인/로그아웃/토큰 갱신 시 자동 반영
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return
      authEventReceived = true
      const nextUserId = session?.user.id ?? null
      clearMismatchedProduct(nextUserId, event === 'SIGNED_IN')
      previousUserId = nextUserId
      setUser(session?.user ?? null)
      setLoading(false)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>
}

export function useUser() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useUser는 <AuthProvider> 안에서만 사용할 수 있어요.')
  return ctx
}