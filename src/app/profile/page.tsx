'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile } from '@/lib/supabase'
import { 
  Calendar, 
  Heart, 
  LogOut, 
  Crown, 
  Edit3, 
  MapPin, 
  Settings, 
  Zap,
  Award,
  Target,
  Users,
  BarChart3,
  Sparkles,
  CheckCircle,
  Trophy,
  Gift
} from 'lucide-react'

export default function ProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState({
    eventsAttended: 0,
    eventsInterested: 0,
    streak: 0,
    totalXP: 0,
    level: 1,
    badges: []
  })
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProfile() {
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

      if (profileData) {
        setProfile(profileData)
        
        // Charger stats
        const { count: likesCount } = await supabase
          .from('event_interests')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', profileData.id)

        setStats({
          eventsAttended: profileData.events_attended || 0,
          eventsInterested: likesCount || 0,
          streak: profileData.streak_days || 0,
          totalXP: profileData.xp_points || 0,
          level: profileData.level || 1,
          badges: profileData.badges || []
        })
      }
      setLoading(false)
    }

    loadProfile()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const upgradeToModel = () => {
    // Rediriger vers la page de changement de rôle (à créer)
    router.push('/register?upgrade=model')
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'guest': return '👤'
      case 'model': return '⭐'
      default: return '👤'
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'guest': return 'Invité'
      case 'model': return 'Modèle/Ambassadrice'
      default: return 'Invité'
    }
  }

  const getLevelProgress = () => {
    const currentLevelXP = (stats.level - 1) * 1000
    const nextLevelXP = stats.level * 1000
    const progress = ((stats.totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100
    return Math.min(progress, 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-purple-800">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-purple-500/30 p-4">
        <div className="container mx-auto flex items-center justify-between">
          <button onClick={() => router.push('/feed')} className="text-purple-400 hover:text-white flex items-center">
            ← Retour au feed
          </button>
          <h1 className="text-xl font-bold text-white">Mon Profil</h1>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setEditing(!editing)}
              className="p-2 text-purple-400 hover:text-white transition-colors"
            >
              <Edit3 size={20} />
            </button>
            <button onClick={handleLogout} className="p-2 text-red-400 hover:text-red-300">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Profil Header avec Avatar et Infos */}
        <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 mb-8">
          <div className="flex items-start space-x-8">
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-2xl">
                {profile.first_name?.[0]}{profile.last_name?.[0]}
              </div>
              {profile.role !== 'guest' && (
                <div className="absolute -bottom-2 -right-2 bg-yellow-500 text-black rounded-full p-2 shadow-lg">
                  <Crown size={16} />
                </div>
              )}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h2 className="text-3xl font-bold text-white">
                  {profile.first_name} {profile.last_name}
                </h2>
                {editing && (
                  <button className="p-1 text-purple-400 hover:text-white">
                    <Edit3 size={16} />
                  </button>
                )}
              </div>
              
              <div className="flex items-center space-x-2 text-purple-300 mb-4">
                <MapPin size={16} />
                <span>{profile.city}</span>
                <span>•</span>
                <span>{profile.email}</span>
              </div>
              
              <div className="flex flex-wrap gap-3 mb-4">
                <span className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-2 rounded-full text-white text-sm font-medium flex items-center">
                  {getRoleIcon(profile.role)} {getRoleLabel(profile.role)}
                </span>
                {profile.subscription_plan && profile.subscription_plan !== 'free' && (
                  <span className="bg-gradient-to-r from-yellow-600 to-yellow-700 px-4 py-2 rounded-full text-white text-sm font-medium flex items-center">
                    <Crown size={14} className="mr-1" />
                    {profile.subscription_plan.toUpperCase()}
                  </span>
                )}
                {profile.role === 'model' && profile.model_level && (
                  <span className="bg-gradient-to-r from-pink-600 to-pink-700 px-4 py-2 rounded-full text-white text-sm font-medium flex items-center">
                    <Sparkles size={14} className="mr-1" />
                    {profile.model_level === 'rookie' && 'Rookie'}
                    {profile.model_level === 'rising_star' && 'Rising Star'}
                    {profile.model_level === 'influencer' && 'Influencer'}
                    {profile.model_level === 'icon' && 'Icon'}
                  </span>
                )}
              </div>

              {/* Niveau et XP */}
              <div className="bg-black/30 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">Niveau {stats.level}</span>
                  <span className="text-purple-300 text-sm">{stats.totalXP} XP</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${getLevelProgress()}%` }}
                  />
                </div>
                <div className="text-gray-400 text-xs mt-1">
                  {(stats.level * 1000) - stats.totalXP} XP jusqu&apos;au niveau {stats.level + 1}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-black/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30 text-center hover:border-purple-400/50 transition-colors">
            <Calendar className="text-purple-400 w-8 h-8 mx-auto mb-3" />
            <div className="text-3xl font-bold text-white mb-1">{stats.eventsAttended}</div>
            <div className="text-gray-400 text-sm">Événements participés</div>
          </div>
          
          <div className="bg-black/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30 text-center hover:border-purple-400/50 transition-colors">
            <Heart className="text-pink-400 w-8 h-8 mx-auto mb-3" />
            <div className="text-3xl font-bold text-white mb-1">{stats.eventsInterested}</div>
            <div className="text-gray-400 text-sm">Événements aimés</div>
          </div>
          
          <div className="bg-black/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30 text-center hover:border-purple-400/50 transition-colors">
            <Zap className="text-yellow-400 w-8 h-8 mx-auto mb-3" />
            <div className="text-3xl font-bold text-white mb-1">{stats.streak}</div>
            <div className="text-gray-400 text-sm">Jours consécutifs</div>
          </div>

          <div className="bg-black/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30 text-center hover:border-purple-400/50 transition-colors">
            <Trophy className="text-orange-400 w-8 h-8 mx-auto mb-3" />
            <div className="text-3xl font-bold text-white mb-1">{stats.badges.length}</div>
            <div className="text-gray-400 text-sm">Badges obtenus</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Colonne gauche */}
          <div className="lg:col-span-2 space-y-6">
            {/* Préférences */}
            <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <Settings className="mr-2" size={20} />
                  Mes préférences
                </h3>
                {editing && (
                  <button className="text-purple-400 hover:text-white text-sm">
                    Modifier
                  </button>
                )}
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="text-gray-400 text-sm block mb-3 font-medium">Types d&apos;événements préférés</label>
                  <div className="flex flex-wrap gap-2">
                    {profile.preferred_event_types?.map((type, idx) => (
                      <span key={idx} className="bg-purple-600/50 border border-purple-500/50 px-3 py-2 rounded-full text-white text-sm hover:bg-purple-600/70 transition-colors">
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-gray-400 text-sm block mb-3 font-medium">Budget préféré</label>
                    <div className="bg-gray-900/50 rounded-xl p-4">
                      <div className="text-white font-medium">
                        {profile.budget_range === 'low' && '💚 Économique (<30€)'}
                        {profile.budget_range === 'medium' && '💛 Modéré (30-70€)'}
                        {profile.budget_range === 'high' && '🧡 Premium (70-150€)'}
                        {profile.budget_range === 'luxury' && '💎 Luxe (150€+)'}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-gray-400 text-sm block mb-3 font-medium">Fréquence sociale</label>
                    <div className="bg-gray-900/50 rounded-xl p-4">
                      <div className="text-white font-medium">
                        {profile.social_frequency === 'rare' && '🌙 Occasionnel'}
                        {profile.social_frequency === 'regular' && '⭐ Régulier'}
                        {profile.social_frequency === 'frequent' && '🔥 Fréquent'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Badges et Récompenses */}
            <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <Award className="mr-2" size={20} />
                Badges et Récompenses
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.badges.length > 0 ? (
                  stats.badges.map((badge, idx) => (
                    <div key={idx} className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-xl p-4 text-center border border-purple-500/30">
                      <div className="text-2xl mb-2">🏆</div>
                      <div className="text-white text-sm font-medium">{badge}</div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-8">
                    <Trophy className="text-gray-600 w-16 h-16 mx-auto mb-4" />
                    <p className="text-gray-400">Aucun badge obtenu pour le moment</p>
                    <p className="text-gray-500 text-sm mt-2">Participe à des événements pour débloquer des badges !</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Colonne droite */}
          <div className="space-y-6">
            {/* Upgrade Options */}
            {profile.role === 'guest' && (
              <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                  <Gift className="mr-2" size={20} />
                  Upgrade ton profil
                </h3>

                <button
                  onClick={upgradeToModel}
                  className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-500 hover:to-pink-600 text-white p-4 rounded-xl transition-all transform hover:scale-105 text-left"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl mb-1">⭐</div>
                      <div className="font-bold">Devenir Ambassadrice</div>
                      <div className="text-sm text-pink-200">Gagne de l&apos;argent en promouvant des événements</div>
                    </div>
                    <span className="text-pink-300">→</span>
                  </div>
                </button>
              </div>
            )}

            {/* Stats Model si le profil est Model */}
            {profile.role === 'model' && (
              <div className="bg-gradient-to-br from-pink-600/20 to-purple-600/20 backdrop-blur-sm rounded-2xl p-6 border border-pink-500/30">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                  <BarChart3 className="mr-2" size={20} />
                  Tes stats Ambassadrice
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Codes actifs</span>
                    <span className="text-white font-bold">{profile.active_codes || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Gains totaux</span>
                    <span className="text-pink-400 font-bold">{profile.total_earnings?.toFixed(2) || '0.00'}€</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Taux de commission</span>
                    <span className="text-purple-400 font-bold">{profile.commission_rate || 10}%</span>
                  </div>
                </div>

                <button
                  onClick={() => router.push('/model/dashboard')}
                  className="w-full mt-4 bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-500 hover:to-pink-600 text-white p-3 rounded-xl transition-all flex items-center justify-center space-x-2"
                >
                  <BarChart3 size={18} />
                  <span>Dashboard Ambassadrice</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}