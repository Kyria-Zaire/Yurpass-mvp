'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile } from '@/lib/supabase'
import {
  LayoutDashboard,
  Users,
  Calendar,
  Ticket,
  Target,
  TrendingUp,
  DollarSign,
  Activity,
  Star,
  Award,
  ChevronRight,
  AlertCircle,
  LogOut,
  Settings,
  User,
  Home
} from 'lucide-react'
import BottomNav from '@/components/ui/BottomNav'

interface AdminStats {
  totalGuests: number
  totalModels: number
  totalUsers: number
  totalEvents: number
  publishedEvents: number
  totalInterests: number
  totalPromoCodes: number
  totalCodeUses: number
  completedMissions: number
  totalPaidRewards: number
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState<AdminStats>({
    totalGuests: 0,
    totalModels: 0,
    totalUsers: 0,
    totalEvents: 0,
    publishedEvents: 0,
    totalInterests: 0,
    totalPromoCodes: 0,
    totalCodeUses: 0,
    completedMissions: 0,
    totalPaidRewards: 0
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

      // Vérifier que c'est bien un admin
      if (profileData.role !== 'admin') {
        router.push('/feed')
        return
      }

      setProfile(profileData)

      // Charger les statistiques
      await loadStats()
      setLoading(false)
    }

    loadDashboard()
  }, [router])

  const handleLogout = async () => {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      await supabase.auth.signOut()
      router.push('/login')
    }
  }

  const loadStats = async () => {
    try {
      // Compter les utilisateurs
      const { count: guestCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'guest')

      const { count: modelCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'model')

      const { count: userCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      // Compter les événements
      const { count: eventCount } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true })

      const { count: publishedCount } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'published')

      // Compter les intérêts
      const { count: interestCount } = await supabase
        .from('event_interests')
        .select('*', { count: 'exact', head: true })

      // Compter les codes promos
      const { count: promoCount } = await supabase
        .from('promo_codes')
        .select('*', { count: 'exact', head: true })

      const { data: promoCodes } = await supabase
        .from('promo_codes')
        .select('current_uses')

      const totalUses = promoCodes?.reduce((sum, code) => sum + (code.current_uses || 0), 0) || 0

      // Compter les missions
      const { count: missionCount } = await supabase
        .from('model_missions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'completed')

      const { data: paidMissions } = await supabase
        .from('model_missions')
        .select('reward_amount')
        .eq('status', 'paid')

      const totalRewards = paidMissions?.reduce((sum, m) => sum + (m.reward_amount || 0), 0) || 0

      setStats({
        totalGuests: guestCount || 0,
        totalModels: modelCount || 0,
        totalUsers: userCount || 0,
        totalEvents: eventCount || 0,
        publishedEvents: publishedCount || 0,
        totalInterests: interestCount || 0,
        totalPromoCodes: promoCount || 0,
        totalCodeUses: totalUses,
        completedMissions: missionCount || 0,
        totalPaidRewards: totalRewards
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    }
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 pb-24">
      {/* Header with Admin Profile */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-gray-700 p-6">
        <div className="container mx-auto">
          {/* Admin Profile Section */}
          <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-700">
            <div className="flex items-center space-x-4">
              {/* Avatar */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  `${profile.first_name[0]}${profile.last_name[0]}`
                )}
              </div>

              {/* Admin Info */}
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <h2 className="text-xl font-bold text-white">
                    {profile.first_name} {profile.last_name}
                  </h2>
                  <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold px-2 py-1 rounded-lg flex items-center">
                    <Settings size={12} className="mr-1" />
                    ADMIN
                  </span>
                </div>
                <p className="text-gray-400 text-sm">{profile.email}</p>
                <p className="text-gray-500 text-xs mt-1">Administrateur Yurpass</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={() => router.push('/feed')}
                className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 p-3 rounded-xl font-medium transition-all flex items-center justify-center"
                title="Voir le Feed"
              >
                <Home size={20} />
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 p-3 rounded-xl font-medium transition-all flex items-center justify-center"
                title="Déconnexion"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>

          {/* Dashboard Title */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center">
                <LayoutDashboard className="mr-3 text-blue-500" size={32} />
                Dashboard Admin
              </h1>
              <p className="text-gray-400 text-sm mt-1">Vue d'ensemble de la plateforme</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Stats Overview */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={Users}
            title="Total Utilisateurs"
            value={stats.totalUsers}
            subtitle={`${stats.totalGuests} invités • ${stats.totalModels} ambassadrices`}
            color="from-blue-600 to-cyan-600"
            iconColor="text-blue-400"
          />
          <StatCard
            icon={Calendar}
            title="Événements"
            value={stats.publishedEvents}
            subtitle={`${stats.totalEvents} au total`}
            color="from-purple-600 to-pink-600"
            iconColor="text-purple-400"
          />
          <StatCard
            icon={Activity}
            title="Interactions"
            value={stats.totalInterests}
            subtitle="Likes et participations"
            color="from-green-600 to-emerald-600"
            iconColor="text-green-400"
          />
          <StatCard
            icon={Ticket}
            title="Codes Promos"
            value={stats.totalPromoCodes}
            subtitle={`${stats.totalCodeUses} utilisations`}
            color="from-yellow-600 to-orange-600"
            iconColor="text-yellow-400"
          />
        </div>

        {/* Missions & Rewards */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-orange-600/20 to-red-600/20 backdrop-blur-sm rounded-2xl p-6 border border-orange-500/30">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-orange-300 text-sm font-medium mb-1">Missions complétées</p>
                <h2 className="text-4xl font-bold text-white">{stats.completedMissions}</h2>
              </div>
              <div className="bg-orange-500/20 p-3 rounded-xl">
                <Target className="text-orange-400" size={24} />
              </div>
            </div>
            <div className="text-orange-400 text-sm">
              Par les ambassadrices
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 backdrop-blur-sm rounded-2xl p-6 border border-green-500/30">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-green-300 text-sm font-medium mb-1">Récompenses payées</p>
                <h2 className="text-4xl font-bold text-white">{stats.totalPaidRewards.toFixed(2)}€</h2>
              </div>
              <div className="bg-green-500/20 p-3 rounded-xl">
                <DollarSign className="text-green-400" size={24} />
              </div>
            </div>
            <div className="text-green-400 text-sm">
              Aux ambassadrices
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-6">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <Activity className="mr-2 text-blue-400" size={20} />
            Actions rapides
          </h3>

          <div className="grid md:grid-cols-2 gap-3">
            <QuickActionButton
              icon={Calendar}
              title="Gérer les événements"
              description="Créer, éditer ou supprimer des événements"
              onClick={() => router.push('/admin/events')}
              color="from-purple-600/30 to-pink-600/30"
              borderColor="border-purple-500/30"
            />
            <QuickActionButton
              icon={Users}
              title="Gérer les utilisateurs"
              description="Voir et modérer les utilisateurs"
              onClick={() => router.push('/admin/users')}
              color="from-blue-600/30 to-cyan-600/30"
              borderColor="border-blue-500/30"
            />
            <QuickActionButton
              icon={TrendingUp}
              title="Analytics"
              description="Statistiques et analyses détaillées"
              onClick={() => router.push('/admin/analytics')}
              color="from-green-600/30 to-emerald-600/30"
              borderColor="border-green-500/30"
            />
            <QuickActionButton
              icon={Target}
              title="Gérer les missions"
              description="Missions des ambassadrices"
              onClick={() => router.push('/admin/missions')}
              color="from-orange-600/30 to-yellow-600/30"
              borderColor="border-orange-500/30"
            />
          </div>
        </div>

        {/* Recent Activity Preview */}
        <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <AlertCircle className="mr-2 text-yellow-400" size={20} />
            Notifications récentes
          </h3>
          <div className="space-y-3">
            <NotificationItem
              icon={Star}
              text={`${stats.totalModels} ambassadrices actives sur la plateforme`}
              time="Maintenant"
              color="text-yellow-400"
            />
            <NotificationItem
              icon={Calendar}
              text={`${stats.publishedEvents} événements publiés`}
              time="Aujourd'hui"
              color="text-purple-400"
            />
            <NotificationItem
              icon={Users}
              text={`${stats.totalGuests} invités inscrits`}
              time="Aujourd'hui"
              color="text-blue-400"
            />
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}

// Composant StatCard
interface StatCardProps {
  icon: any
  title: string
  value: number
  subtitle: string
  color: string
  iconColor: string
}

function StatCard({ icon: Icon, title, value, subtitle, color, iconColor }: StatCardProps) {
  return (
    <div className={`bg-gradient-to-br ${color}/20 backdrop-blur-sm rounded-2xl p-6 border border-gray-700`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
          <h2 className="text-4xl font-bold text-white">{value}</h2>
        </div>
        <div className="bg-black/30 p-3 rounded-xl">
          <Icon className={iconColor} size={24} />
        </div>
      </div>
      <div className="text-gray-400 text-xs">{subtitle}</div>
    </div>
  )
}

// Composant QuickActionButton
interface QuickActionButtonProps {
  icon: any
  title: string
  description: string
  onClick: () => void
  color: string
  borderColor: string
}

function QuickActionButton({ icon: Icon, title, description, onClick, color, borderColor }: QuickActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`bg-gradient-to-r ${color} hover:opacity-80 border ${borderColor} rounded-xl p-4 transition-all flex items-center justify-between group text-left`}
    >
      <div className="flex items-center space-x-3">
        <div className="bg-black/30 p-2 rounded-lg">
          <Icon className="text-white" size={20} />
        </div>
        <div>
          <div className="text-white font-medium">{title}</div>
          <div className="text-gray-400 text-sm">{description}</div>
        </div>
      </div>
      <ChevronRight className="text-gray-400 group-hover:text-white transition-colors" size={20} />
    </button>
  )
}

// Composant NotificationItem
interface NotificationItemProps {
  icon: any
  text: string
  time: string
  color: string
}

function NotificationItem({ icon: Icon, text, time, color }: NotificationItemProps) {
  return (
    <div className="flex items-start space-x-3 bg-gray-800/30 rounded-xl p-3 border border-gray-700/50">
      <div className="bg-black/30 p-2 rounded-lg mt-1">
        <Icon className={color} size={16} />
      </div>
      <div className="flex-1">
        <div className="text-white text-sm">{text}</div>
        <div className="text-gray-500 text-xs mt-1">{time}</div>
      </div>
    </div>
  )
}
