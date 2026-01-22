'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile } from '@/lib/supabase'
import {
  TrendingUp,
  Users,
  Calendar,
  Heart,
  Ticket,
  Target,
  DollarSign,
  Activity,
  BarChart3,
  PieChart,
  ArrowUp,
  ArrowDown
} from 'lucide-react'

interface AnalyticsData {
  totalUsers: number
  newUsersThisMonth: number
  totalEvents: number
  publishedEvents: number
  totalLikes: number
  totalPromoCodes: number
  totalCodeUses: number
  totalMissions: number
  completedMissions: number
  totalRewards: number
  avgEventsPerUser: number
  engagementRate: number
}

export default function AdminAnalyticsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalUsers: 0,
    newUsersThisMonth: 0,
    totalEvents: 0,
    publishedEvents: 0,
    totalLikes: 0,
    totalPromoCodes: 0,
    totalCodeUses: 0,
    totalMissions: 0,
    completedMissions: 0,
    totalRewards: 0,
    avgEventsPerUser: 0,
    engagementRate: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function init() {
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

      if (!profileData || profileData.role !== 'admin') {
        router.push('/feed')
        return
      }

      setProfile(profileData)
      await loadAnalytics()
      setLoading(false)
    }

    init()
  }, [router])

  const loadAnalytics = async () => {
    try {
      // Users
      const { count: totalUsersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      const oneMonthAgo = new Date()
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)

      const { count: newUsersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', oneMonthAgo.toISOString())

      // Events
      const { count: totalEventsCount } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true })

      const { count: publishedEventsCount } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'published')

      // Likes
      const { count: likesCount } = await supabase
        .from('event_interests')
        .select('*', { count: 'exact', head: true })

      // Promo codes
      const { count: promoCodesCount } = await supabase
        .from('promo_codes')
        .select('*', { count: 'exact', head: true })

      const { data: promoCodes } = await supabase
        .from('promo_codes')
        .select('current_uses')

      const totalUses = promoCodes?.reduce((sum, code) => sum + (code.current_uses || 0), 0) || 0

      // Missions
      const { count: totalMissionsCount } = await supabase
        .from('model_missions')
        .select('*', { count: 'exact', head: true })

      const { count: completedMissionsCount } = await supabase
        .from('model_missions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'completed')

      const { data: paidMissions } = await supabase
        .from('model_missions')
        .select('reward_amount')
        .eq('status', 'paid')

      const totalRewards = paidMissions?.reduce((sum, m) => sum + (m.reward_amount || 0), 0) || 0

      // Calculate metrics
      const avgEvents = totalUsersCount ? (totalEventsCount || 0) / totalUsersCount : 0
      const engagement = totalUsersCount ? ((likesCount || 0) / totalUsersCount) * 100 : 0

      setAnalytics({
        totalUsers: totalUsersCount || 0,
        newUsersThisMonth: newUsersCount || 0,
        totalEvents: totalEventsCount || 0,
        publishedEvents: publishedEventsCount || 0,
        totalLikes: likesCount || 0,
        totalPromoCodes: promoCodesCount || 0,
        totalCodeUses: totalUses,
        totalMissions: totalMissionsCount || 0,
        completedMissions: completedMissionsCount || 0,
        totalRewards,
        avgEventsPerUser: avgEvents,
        engagementRate: engagement
      })
    } catch (error) {
      console.error('Error loading analytics:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 pb-24">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-gray-700 p-6">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold text-white flex items-center">
            <TrendingUp className="mr-3 text-green-500" size={32} />
            Analytics
          </h1>
          <p className="text-gray-400 text-sm mt-1">Statistiques détaillées de la plateforme</p>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Key Metrics */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard
            icon={Users}
            title="Utilisateurs"
            value={analytics.totalUsers}
            change={`+${analytics.newUsersThisMonth} ce mois`}
            trend="up"
            color="from-blue-600 to-cyan-600"
          />
          <MetricCard
            icon={Calendar}
            title="Événements publiés"
            value={analytics.publishedEvents}
            subtitle={`${analytics.totalEvents} au total`}
            color="from-purple-600 to-pink-600"
          />
          <MetricCard
            icon={Heart}
            title="Likes totaux"
            value={analytics.totalLikes}
            subtitle={`${analytics.engagementRate.toFixed(1)}% d'engagement`}
            color="from-pink-600 to-red-600"
          />
          <MetricCard
            icon={Ticket}
            title="Codes promos"
            value={analytics.totalPromoCodes}
            subtitle={`${analytics.totalCodeUses} utilisations`}
            color="from-yellow-600 to-orange-600"
          />
        </div>

        {/* Secondary Metrics */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 backdrop-blur-sm rounded-2xl p-6 border border-green-500/30">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-green-300 text-sm font-medium mb-1">Missions complétées</p>
                <h2 className="text-4xl font-bold text-white">{analytics.completedMissions}</h2>
              </div>
              <div className="bg-green-500/20 p-3 rounded-xl">
                <Target className="text-green-400" size={24} />
              </div>
            </div>
            <div className="text-green-400 text-sm">
              {analytics.totalMissions} missions au total
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 backdrop-blur-sm rounded-2xl p-6 border border-yellow-500/30">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-yellow-300 text-sm font-medium mb-1">Récompenses payées</p>
                <h2 className="text-4xl font-bold text-white">{analytics.totalRewards.toFixed(2)}€</h2>
              </div>
              <div className="bg-yellow-500/20 p-3 rounded-xl">
                <DollarSign className="text-yellow-400" size={24} />
              </div>
            </div>
            <div className="text-yellow-400 text-sm">
              Aux ambassadrices
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-purple-300 text-sm font-medium mb-1">Taux d'engagement</p>
                <h2 className="text-4xl font-bold text-white">{analytics.engagementRate.toFixed(1)}%</h2>
              </div>
              <div className="bg-purple-500/20 p-3 rounded-xl">
                <Activity className="text-purple-400" size={24} />
              </div>
            </div>
            <div className="text-purple-400 text-sm">
              Likes par utilisateur
            </div>
          </div>
        </div>

        {/* Insights */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <BarChart3 className="mr-2 text-blue-400" size={20} />
              Performance globale
            </h3>
            <div className="space-y-4">
              <InsightRow
                label="Événements par utilisateur"
                value={analytics.avgEventsPerUser.toFixed(2)}
                icon={Calendar}
              />
              <InsightRow
                label="Taux de conversion codes promos"
                value={analytics.totalPromoCodes > 0 ? ((analytics.totalCodeUses / analytics.totalPromoCodes) * 100).toFixed(1) + '%' : '0%'}
                icon={Ticket}
              />
              <InsightRow
                label="Taux de complétion missions"
                value={analytics.totalMissions > 0 ? ((analytics.completedMissions / analytics.totalMissions) * 100).toFixed(1) + '%' : '0%'}
                icon={Target}
              />
            </div>
          </div>

          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <PieChart className="mr-2 text-purple-400" size={20} />
              Répartition
            </h3>
            <div className="space-y-4">
              <ProgressBar
                label="Événements publiés"
                value={analytics.publishedEvents}
                max={analytics.totalEvents}
                color="bg-purple-500"
              />
              <ProgressBar
                label="Missions complétées"
                value={analytics.completedMissions}
                max={analytics.totalMissions}
                color="bg-green-500"
              />
              <ProgressBar
                label="Codes promos utilisés"
                value={analytics.totalCodeUses}
                max={analytics.totalPromoCodes * 10}
                color="bg-yellow-500"
              />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-gradient-to-br from-blue-600/10 to-purple-600/10 backdrop-blur-sm rounded-2xl p-6 border border-blue-500/20">
          <h3 className="text-xl font-bold text-white mb-4">📊 Résumé</h3>
          <div className="grid md:grid-cols-2 gap-4 text-gray-300 text-sm">
            <div>
              <p className="mb-2">
                • <strong className="text-white">{analytics.totalUsers}</strong> utilisateurs inscrits dont{' '}
                <strong className="text-green-400">{analytics.newUsersThisMonth}</strong> ce mois
              </p>
              <p className="mb-2">
                • <strong className="text-white">{analytics.publishedEvents}</strong> événements publiés sur{' '}
                <strong className="text-white">{analytics.totalEvents}</strong> créés
              </p>
              <p>
                • <strong className="text-white">{analytics.totalLikes}</strong> interactions (likes) au total
              </p>
            </div>
            <div>
              <p className="mb-2">
                • <strong className="text-white">{analytics.totalPromoCodes}</strong> codes promos créés,{' '}
                <strong className="text-yellow-400">{analytics.totalCodeUses}</strong> utilisations
              </p>
              <p className="mb-2">
                • <strong className="text-white">{analytics.completedMissions}</strong> missions complétées
              </p>
              <p>
                • <strong className="text-white">{analytics.totalRewards.toFixed(2)}€</strong> payés aux ambassadrices
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Metric Card Component
interface MetricCardProps {
  icon: any
  title: string
  value: number
  change?: string
  subtitle?: string
  trend?: 'up' | 'down'
  color: string
}

function MetricCard({ icon: Icon, title, value, change, subtitle, trend, color }: MetricCardProps) {
  return (
    <div className={`bg-gradient-to-br ${color}/20 backdrop-blur-sm rounded-2xl p-6 border border-gray-700`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
          <h2 className="text-4xl font-bold text-white">{value}</h2>
        </div>
        <div className="bg-black/30 p-3 rounded-xl">
          <Icon className="text-white" size={24} />
        </div>
      </div>
      {change && (
        <div className={`flex items-center text-sm ${trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
          {trend === 'up' ? <ArrowUp size={14} className="mr-1" /> : <ArrowDown size={14} className="mr-1" />}
          <span>{change}</span>
        </div>
      )}
      {subtitle && <div className="text-gray-400 text-xs">{subtitle}</div>}
    </div>
  )
}

// Insight Row Component
interface InsightRowProps {
  label: string
  value: string
  icon: any
}

function InsightRow({ label, value, icon: Icon }: InsightRowProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-2 text-gray-300">
        <Icon size={16} className="text-gray-400" />
        <span className="text-sm">{label}</span>
      </div>
      <div className="text-white font-bold">{value}</div>
    </div>
  )
}

// Progress Bar Component
interface ProgressBarProps {
  label: string
  value: number
  max: number
  color: string
}

function ProgressBar({ label, value, max, color }: ProgressBarProps) {
  const percentage = max > 0 ? (value / max) * 100 : 0

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-300 text-sm">{label}</span>
        <span className="text-white font-medium text-sm">
          {value} / {max}
        </span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2">
        <div
          className={`${color} h-2 rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  )
}
