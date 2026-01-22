'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { Mail, Lock, LogIn } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password
      })

      if (authError) {
        throw authError
      }

      if (data.user) {
        router.push('/feed')
      }
    } catch (err: any) {
      if (err.message.includes('Invalid login credentials')) {
        setError('Email ou mot de passe incorrect')
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-purple-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Bienvenue sur{' '}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              YurPass
            </span>
          </h1>
          <p className="text-xl text-purple-200">Retrouve tes soirées</p>
        </div>

        <div className="max-w-md mx-auto bg-black/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <LogIn className="text-white" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white">Connexion</h2>
            <p className="text-gray-400 mt-2">Accède à ton compte YurPass</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Mail className="inline mr-2" size={16} />
                Adresse email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full bg-gray-800 text-white rounded-xl px-4 py-3 border border-gray-600 focus:border-purple-500 focus:outline-none transition-colors"
                placeholder="ton.email@exemple.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Lock className="inline mr-2" size={16} />
                Mot de passe
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full bg-gray-800 text-white rounded-xl px-4 py-3 border border-gray-600 focus:border-purple-500 focus:outline-none transition-colors"
                placeholder="Ton mot de passe"
                required
              />
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-900/50 border border-red-500 rounded-xl p-4">
                <p className="text-red-400 text-sm flex items-center">
                  <span className="mr-2">⚠️</span>
                  {error}
                </p>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 disabled:from-gray-600 disabled:to-gray-700 text-white py-4 px-8 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Connexion...</span>
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  <span>Se connecter</span>
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-black text-gray-400">ou</span>
              </div>
            </div>

            {/* Register link */}
            <div className="text-center space-y-4">
              <p className="text-gray-400">
                Pas encore de compte ?
              </p>
              <Link 
                href="/register"
                className="block w-full bg-transparent border border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white py-3 px-8 rounded-xl font-medium transition-all duration-300 transform hover:scale-105"
              >
                Créer un compte gratuit
              </Link>
            </div>
          </form>

          {/* Footer info */}
          <div className="mt-8 text-center">
            <p className="text-xs text-gray-500">
              En te connectant, tu acceptes nos conditions d'utilisation
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}