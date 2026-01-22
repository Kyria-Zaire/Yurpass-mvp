'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile } from '@/lib/supabase'
import {
  TrendingUp,
  DollarSign,
  Users,
  Calendar,
  Target,
  Award,
  ArrowUpRight,
  Ticket,
  Zap,
  Star,
  ChevronRight
} from 'lucide-react'

interface DashboardStats {
  totalEarnings: number
  thisMonthEarnings: number
  activeCodes: number
  totalRedemptions: number
  pendingMissions: number
  completedMissions: number
  currentLevel: string
  commissionRate: number
}

export default function ModelDashboardPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState<DashboardStats>({
    totalEarnings: 0,
    thisMonthEarnings: 0,
    activeCodes: 0,
    totalRedemptions: 0,
    pendingMissions: 0,
    completedMissions: 0,
    currentLevel: 'Rookie',
    commissionRate: 10
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboard() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (!profileData) {
        router.push('/login')
        return
      }

      // Vérifier que c'est bien un modèle
      if (profileData.role !== 'model') {
        router.push('/feed')
        return
      }

      setProfile(profileData)

      // Charger les stats (pour le MVP, on utilise les valeurs du profil)
      setStats({
        totalEarnings: profileData.total_earnings || 0,
        thisMonthEarnings: profileData.total_earnings ? (profileData.total_earnings * 0.3) : 0, // 30% du total pour ce mois (simulation)
        activeCodes: profileData.active_codes || 0,
        totalRedemptions: Math.floor((profileData.total_earnings || 0) / 5), // Estimation: 5€ par rédemption
        pendingMissions: 3, // Valeur par défaut pour le MVP
        completedMissions: profileData.completed_missions || 0,
        currentLevel: profileData.model_level === 'rookie' ? 'Rookie' :
                      profileData.model_level === 'rising_star' ? 'Rising Star' :
                      profileData.model_level === 'influencer' ? 'Influencer' :
                      profileData.model_level === 'icon' ? 'Icon' : 'Rookie',
        commissionRate: profileData.commission_rate || 10
      })

      setLoading(false)
    }

    loadDashboard()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-pink-900 pb-24">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-purple-500/30 p-6">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-2xl font-bold text-white">Dashboard</h1>
              <p className="text-purple-300 text-sm">Bonjour {profile.first_name} ⭐</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-400">Niveau actuel</div>
              <div className="text-lg font-bold text-yellow-400">{stats.currentLevel}</div>
            </div>
          </div>

          {/* Commission Rate Badge */}
          <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-xl p-3 mt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="text-yellow-400" size={20} />
                <span className="text-white font-medium">Taux de commission</span>
              </div>
              <div className="text-2xl font-bold text-purple-400">{stats.commissionRate}%</div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Earnings Overview */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 backdrop-blur-sm rounded-2xl p-6 border border-green-500/30">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-green-300 text-sm font-medium mb-1">Gains totaux</p>
                <h2 className="text-4xl font-bold text-white">{stats.totalEarnings.toFixed(2)}€</h2>
              </div>
              <div className="bg-green-500/20 p-3 rounded-xl">
                <DollarSign className="text-green-400" size={24} />
              </div>
            </div>
            <div className="flex items-center text-green-400 text-sm">
              <TrendingUp size={16} className="mr-1" />
              <span>+{stats.thisMonthEarnings.toFixed(2)}€ ce mois</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-purple-300 text-sm font-medium mb-1">Codes actifs</p>
                <h2 className="text-4xl font-bold text-white">{stats.activeCodes}</h2>
              </div>
              <div className="bg-purple-500/20 p-3 rounded-xl">
                <Ticket className="text-purple-400" size={24} />
              </div>
            </div>
            <div className="flex items-center text-purple-400 text-sm">
              <Users size={16} className="mr-1" />
              <span>{stats.totalRedemptions} utilisations</span>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-black/50 backdrop-blur-sm rounded-xl p-4 border border-purple-500/30 text-center">
            <Target className="text-orange-400 w-8 h-8 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{stats.pendingMissions}</div>
            <div className="text-gray-400 text-xs">Missions actives</div>
          </div>

          <div className="bg-black/50 backdrop-blur-sm rounded-xl p-4 border border-purple-500/30 text-center">
            <Award className="text-yellow-400 w-8 h-8 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{stats.completedMissions}</div>
            <div className="text-gray-400 text-xs">Missions complétées</div>
          </div>

          <div className="bg-black/50 backdrop-blur-sm rounded-xl p-4 border border-purple-500/30 text-center">
            <Calendar className="text-blue-400 w-8 h-8 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white mb-1">0</div>
            <div className="text-gray-400 text-xs">Événements promus</div>
          </div>

          <div className="bg-black/50 backdrop-blur-sm rounded-xl p-4 border border-purple-500/30 text-center">
            <Star className="text-pink-400 w-8 h-8 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white mb-1">{profile.xp_points || 0}</div>
            <div className="text-gray-400 text-xs">Points XP</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30 mb-6">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <Zap className="mr-2 text-yellow-400" size={20} />
            Actions rapides
          </h3>

          <div className="space-y-3">
            <button
              onClick={() => router.push('/model/codes')}
              className="w-full bg-gradient-to-r from-purple-600/30 to-pink-600/30 hover:from-purple-600/50 hover:to-pink-600/50 border border-purple-500/30 rounded-xl p-4 transition-all flex items-center justify-between group"
            >
              <div className="flex items-center space-x-3">
                <div className="bg-purple-500/20 p-2 rounded-lg">
                  <Ticket className="text-purple-400" size={20} />
                </div>
                <div className="text-left">
                  <div className="text-white font-medium">Créer un code promo</div>
                  <div className="text-gray-400 text-sm">Génère un nouveau code personnalisé</div>
                </div>
              </div>
              <ChevronRight className="text-gray-400 group-hover:text-white transition-colors" size={20} />
            </button>

            <button
              onClick={() => router.push('/model/missions')}
              className="w-full bg-gradient-to-r from-orange-600/30 to-yellow-600/30 hover:from-orange-600/50 hover:to-yellow-600/50 border border-orange-500/30 rounded-xl p-4 transition-all flex items-center justify-between group"
            >
              <div className="flex items-center space-x-3">
                <div className="bg-orange-500/20 p-2 rounded-lg">
                  <Target className="text-orange-400" size={20} />
                </div>
                <div className="text-left">
                  <div className="text-white font-medium">Voir mes missions</div>
                  <div className="text-gray-400 text-sm">{stats.pendingMissions} missions disponibles</div>
                </div>
              </div>
              <ChevronRight className="text-gray-400 group-hover:text-white transition-colors" size={20} />
            </button>

            <button
              onClick={() => router.push('/profile')}
              className="w-full bg-gradient-to-r from-blue-600/30 to-cyan-600/30 hover:from-blue-600/50 hover:to-cyan-600/50 border border-blue-500/30 rounded-xl p-4 transition-all flex items-center justify-between group"
            >
              <div className="flex items-center space-x-3">
                <div className="bg-blue-500/20 p-2 rounded-lg">
                  <Award className="text-blue-400" size={20} />
                </div>
                <div className="text-left">
                  <div className="text-white font-medium">Mon profil ambassadrice</div>
                  <div className="text-gray-400 text-sm">Voir mes stats et paramètres</div>
                </div>
              </div>
              <ChevronRight className="text-gray-400 group-hover:text-white transition-colors" size={20} />
            </button>
          </div>
        </div>

        {/* Performance Tips */}
        <div className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 backdrop-blur-sm rounded-2xl p-6 border border-yellow-500/30">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <TrendingUp className="mr-2 text-yellow-400" size={20} />
            Conseils pour augmenter tes gains
          </h3>

          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="bg-yellow-500/20 p-2 rounded-lg mt-1">
                <ArrowUpRight className="text-yellow-400" size={16} />
              </div>
              <div>
                <div className="text-white font-medium text-sm">Partage tes codes sur les réseaux</div>
                <div className="text-gray-400 text-xs">Plus de visibilité = plus de réservations</div>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-yellow-500/20 p-2 rounded-lg mt-1">
                <ArrowUpRight className="text-yellow-400" size={16} />
              </div>
              <div>
                <div className="text-white font-medium text-sm">Complète tes missions quotidiennes</div>
                <div className="text-gray-400 text-xs">Gagne des bonus et monte de niveau</div>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-yellow-500/20 p-2 rounded-lg mt-1">
                <ArrowUpRight className="text-yellow-400" size={16} />
              </div>
              <div>
                <div className="text-white font-medium text-sm">Crée du contenu de qualité</div>
                <div className="text-gray-400 text-xs">Ton taux augmente avec tes performances</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
