'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function HomePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function checkAuthAndRedirect() {
      try {
        const { data: { user }, error } = await supabase.auth.getUser()
        
        if (error) {
          console.error('Auth check error:', error)
          router.push('/login')
          return
        }
        
        if (user) {
          // Utilisateur connecté → redirect vers feed
          router.push('/feed')
        } else {
          // Utilisateur non connecté → redirect vers login
          router.push('/login')
        }
      } catch (err) {
        console.error('Unexpected error:', err)
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }

    checkAuthAndRedirect()
  }, [router])

  // Page de chargement pendant vérification auth + redirection
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-purple-800 flex items-center justify-center">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            YurPass
          </h1>
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
        
        <p className="text-purple-200 text-lg mb-2">
          {loading ? 'Vérification de ton compte...' : 'Redirection...'}
        </p>
        
        <p className="text-purple-400 text-sm">
          MVP V1 - Structure Clean
        </p>
      </div>
    </div>
  )
}
