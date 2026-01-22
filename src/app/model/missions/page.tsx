'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile } from '@/lib/supabase'
import { Target, Calendar, MapPin, DollarSign, CheckCircle, Clock, XCircle, Sparkles } from 'lucide-react'
import BottomNav, { useBottomNavSpacing } from '@/components/ui/BottomNav'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

type MissionStatus = 'pending' | 'confirmed' | 'completed' | 'paid' | 'cancelled'
type Tab = 'available' | 'ongoing' | 'history'

interface Mission {
  id: string
  model_id: string
  event_id: string | null
  title: string
  description: string | null
  reward_amount: number
  status: MissionStatus
  mission_date: string
  completed_at: string | null
  paid_at: string | null
  created_at: string
}

export default function ModelMissionsPage() {
  const router = useRouter()
  const { paddingBottom } = useBottomNavSpacing()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [missions, setMissions] = useState<Mission[]>([])
  const [tab, setTab] = useState<Tab>('available')

  useEffect(() => {
    async function initPage() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          router.push('/login')
          return
        }

        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (profileError || !profileData) {
          console.error('Profile error:', profileError)
          return
        }

        if (profileData.role !== 'model') {
          router.push('/feed')
          return
        }

        setProfile(profileData)
        await loadMissions(profileData.id)
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    initPage()
  }, [router])

  const loadMissions = async (profileId: string) => {
    try {
      const { data, error } = await supabase
        .from('model_missions')
        .select('*')
        .eq('model_id', profileId)
        .order('mission_date', { ascending: true })

      if (error) throw error

      setMissions(data || [])
    } catch (error) {
      console.error('Error loading missions:', error)
    }
  }

  const acceptMission = async (missionId: string) => {
    if (!profile) return

    try {
      await supabase
        .from('model_missions')
        .update({ status: 'confirmed' })
        .eq('id', missionId)

      setMissions(missions.map(m =>
        m.id === missionId ? { ...m, status: 'confirmed' as MissionStatus } : m
      ))
    } catch (error) {
      console.error('Error accepting mission:', error)
    }
  }

  const completeMission = async (missionId: string) => {
    if (!profile) return

    try {
      await supabase
        .from('model_missions')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', missionId)

      setMissions(missions.map(m =>
        m.id === missionId ? { ...m, status: 'completed' as MissionStatus, completed_at: new Date().toISOString() } : m
      ))
    } catch (error) {
      console.error('Error completing mission:', error)
    }
  }

  const getStatusInfo = (status: MissionStatus) => {
    const statusMap = {
      pending: { label: 'Disponible', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: Sparkles },
      confirmed: { label: 'Confirmée', color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle },
      completed: { label: 'Complétée', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: CheckCircle },
      paid: { label: 'Payée', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: DollarSign },
      cancelled: { label: 'Annulée', color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle }
    }
    return statusMap[status] || statusMap.pending
  }

  const filterMissions = () => {
    const now = new Date()

    switch (tab) {
      case 'available':
        return missions.filter(m => m.status === 'pending' && new Date(m.mission_date) > now)
      case 'ongoing':
        return missions.filter(m => ['confirmed', 'completed'].includes(m.status) && new Date(m.mission_date) > now)
      case 'history':
        return missions.filter(m => m.status === 'paid' || m.status === 'cancelled' || new Date(m.mission_date) <= now)
      default:
        return missions
    }
  }

  const filteredMissions = filterMissions()

  // Calculate stats
  const totalEarnings = missions
    .filter(m => m.status === 'paid')
    .reduce((sum, m) => sum + m.reward_amount, 0)

  const pendingEarnings = missions
    .filter(m => m.status === 'completed')
    .reduce((sum, m) => sum + m.reward_amount, 0)

  const completedCount = missions.filter(m => m.status === 'completed' || m.status === 'paid').length

  if (loading) {
    return <LoadingSpinner size="xl" color="purple" text="Chargement..." className="min-h-screen bg-black" />
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-purple-900 via-black to-pink-900 ${paddingBottom}`}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-purple-500/20 px-4 py-4">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center space-x-3">
            <Target className="text-purple-500" size={28} />
            <div>
              <h1 className="text-2xl font-bold text-white">Missions</h1>
              <p className="text-sm text-gray-400">
                {missions.length} missions • {completedCount} complétées
              </p>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-3 mt-4 max-w-4xl mx-auto">
          <div className="bg-purple-900/20 backdrop-blur-sm rounded-xl p-3 border border-purple-500/20">
            <div className="text-purple-400 text-xs font-medium mb-1">Disponibles</div>
            <div className="text-white text-2xl font-bold">
              {missions.filter(m => m.status === 'pending').length}
            </div>
          </div>

          <div className="bg-purple-900/20 backdrop-blur-sm rounded-xl p-3 border border-purple-500/20">
            <div className="text-purple-400 text-xs font-medium mb-1">En attente</div>
            <div className="text-yellow-400 text-2xl font-bold">
              {pendingEarnings}€
            </div>
          </div>

          <div className="bg-purple-900/20 backdrop-blur-sm rounded-xl p-3 border border-purple-500/20">
            <div className="text-purple-400 text-xs font-medium mb-1">Gagnés</div>
            <div className="text-green-400 text-2xl font-bold">
              {totalEarnings}€
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 mt-4 bg-gray-800/50 rounded-lg p-1 max-w-md mx-auto">
          <button
            onClick={() => setTab('available')}
            className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${
              tab === 'available'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Disponibles ({missions.filter(m => m.status === 'pending').length})
          </button>
          <button
            onClick={() => setTab('ongoing')}
            className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${
              tab === 'ongoing'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            En cours ({missions.filter(m => ['confirmed', 'completed'].includes(m.status)).length})
          </button>
          <button
            onClick={() => setTab('history')}
            className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${
              tab === 'history'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Historique
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {filteredMissions.length === 0 ? (
          // Empty State
          <div className="text-center py-20">
            <Target className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {tab === 'available' && 'Aucune mission disponible'}
              {tab === 'ongoing' && 'Aucune mission en cours'}
              {tab === 'history' && 'Aucun historique'}
            </h3>
            <p className="text-gray-400 mb-8">
              {tab === 'available' && 'Les nouvelles missions apparaîtront ici. On te notifiera !'}
              {tab === 'ongoing' && 'Accepte des missions pour les voir ici'}
              {tab === 'history' && 'Ton historique de missions apparaîtra ici'}
            </p>
          </div>
        ) : (
          // Missions List
          <div className="space-y-4">
            {filteredMissions.map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                onAccept={() => acceptMission(mission.id)}
                onComplete={() => completeMission(mission.id)}
                onViewDetails={() => mission.event_id && router.push(`/event/${mission.event_id}`)}
                statusInfo={getStatusInfo(mission.status)}
              />
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}

// Mission Card Component
interface MissionCardProps {
  mission: Mission
  onAccept: () => void
  onComplete: () => void
  onViewDetails: () => void
  statusInfo: {
    label: string
    color: string
    icon: any
  }
}

function MissionCard({ mission, onAccept, onComplete, onViewDetails, statusInfo }: MissionCardProps) {
  const StatusIcon = statusInfo.icon
  const missionDate = new Date(mission.mission_date)
  const isUpcoming = missionDate > new Date()
  const daysUntil = Math.ceil((missionDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))

  const formattedDate = missionDate.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  const formattedTime = missionDate.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <div className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 backdrop-blur-sm rounded-2xl p-5 border border-purple-500/20 hover:border-purple-500/40 transition-all">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-xl font-bold text-white">{mission.title}</h3>
            {mission.status === 'pending' && (
              <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                NOUVEAU
              </span>
            )}
          </div>

          <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-sm font-medium ${statusInfo.color}`}>
            <StatusIcon size={16} />
            <span>{statusInfo.label}</span>
          </div>
        </div>

        <div className="text-right">
          <div className="text-3xl font-bold text-yellow-400">{mission.reward_amount}€</div>
          <div className="text-xs text-gray-400">Rémunération</div>
        </div>
      </div>

      {/* Description */}
      {mission.description && (
        <p className="text-gray-300 text-sm mb-4 leading-relaxed">
          {mission.description}
        </p>
      )}

      {/* Date & Location */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-gray-300 text-sm">
          <Calendar size={16} className="mr-2 text-purple-400" />
          <span className="font-medium">{formattedDate}</span>
          <span className="mx-2">•</span>
          <span>{formattedTime}</span>
        </div>

        {isUpcoming && daysUntil <= 7 && (
          <div className="flex items-center text-orange-400 text-sm font-medium">
            <Clock size={16} className="mr-2" />
            {daysUntil === 0 && "C'est aujourd'hui !"}
            {daysUntil === 1 && "C'est demain !"}
            {daysUntil > 1 && `Dans ${daysUntil} jours`}
          </div>
        )}
      </div>

      {/* Payment info for completed */}
      {mission.status === 'completed' && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 mb-4">
          <div className="flex items-center text-yellow-400 text-sm">
            <Clock size={16} className="mr-2" />
            <span>Paiement en cours de traitement...</span>
          </div>
        </div>
      )}

      {mission.status === 'paid' && mission.paid_at && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 mb-4">
          <div className="flex items-center text-green-400 text-sm">
            <CheckCircle size={16} className="mr-2" />
            <span>
              Payée le {new Date(mission.paid_at).toLocaleDateString('fr-FR')}
            </span>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex space-x-2 mt-4">
        {mission.status === 'pending' && (
          <>
            <button
              onClick={onAccept}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-xl font-medium hover:scale-105 transition-transform flex items-center justify-center space-x-2"
            >
              <CheckCircle size={18} />
              <span>Accepter la mission</span>
            </button>
            {mission.event_id && (
              <button
                onClick={onViewDetails}
                className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-colors"
              >
                Détails
              </button>
            )}
          </>
        )}

        {mission.status === 'confirmed' && isUpcoming && (
          <>
            <button
              onClick={onComplete}
              className="flex-1 bg-green-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
            >
              <CheckCircle size={18} />
              <span>Marquer comme complétée</span>
            </button>
            {mission.event_id && (
              <button
                onClick={onViewDetails}
                className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-colors"
              >
                Voir
              </button>
            )}
          </>
        )}

        {(mission.status === 'completed' || mission.status === 'paid') && mission.event_id && (
          <button
            onClick={onViewDetails}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 px-4 rounded-xl font-medium transition-colors"
          >
            Voir l'événement
          </button>
        )}
      </div>
    </div>
  )
}
