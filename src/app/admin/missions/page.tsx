'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Target, Plus, Search, Filter, Calendar, Euro, CheckCircle, Clock, XCircle, DollarSign } from 'lucide-react'

interface Mission {
  id: string
  title: string
  description: string | null
  reward_amount: number
  status: 'pending' | 'confirmed' | 'completed' | 'paid' | 'cancelled'
  mission_date: string
  completed_at: string | null
  paid_at: string | null
  created_at: string
  model: {
    id: string
    first_name: string
    last_name: string
    avatar_url: string | null
  }
  event: {
    id: string
    title: string
  } | null
}

export default function AdminMissionsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [missions, setMissions] = useState<Mission[]>([])
  const [filteredMissions, setFilteredMissions] = useState<Mission[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    paid: 0,
    totalRewards: 0,
    totalPaid: 0
  })

  useEffect(() => {
    loadMissions()
  }, [])

  useEffect(() => {
    filterMissions()
  }, [missions, searchQuery, statusFilter])

  const loadMissions = async () => {
    try {
      const { data, error } = await supabase
        .from('model_missions')
        .select(`
          *,
          model:model_id (
            id,
            first_name,
            last_name,
            avatar_url
          ),
          event:event_id (
            id,
            title
          )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error

      setMissions(data || [])

      // Calculate stats
      const totalRewards = data?.reduce((sum, m) => sum + parseFloat(m.reward_amount), 0) || 0
      const totalPaid = data?.filter(m => m.status === 'paid').reduce((sum, m) => sum + parseFloat(m.reward_amount), 0) || 0

      setStats({
        total: data?.length || 0,
        pending: data?.filter(m => m.status === 'pending').length || 0,
        confirmed: data?.filter(m => m.status === 'confirmed').length || 0,
        completed: data?.filter(m => m.status === 'completed').length || 0,
        paid: data?.filter(m => m.status === 'paid').length || 0,
        totalRewards,
        totalPaid
      })

      setLoading(false)
    } catch (error) {
      console.error('Error loading missions:', error)
      setLoading(false)
    }
  }

  const filterMissions = () => {
    let filtered = [...missions]

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(m =>
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        `${m.model.first_name} ${m.model.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.event?.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(m => m.status === statusFilter)
    }

    setFilteredMissions(filtered)
  }

  const updateMissionStatus = async (missionId: string, newStatus: 'pending' | 'confirmed' | 'completed' | 'paid' | 'cancelled') => {
    try {
      const updateData: any = { status: newStatus }

      // Add timestamps based on status
      if (newStatus === 'completed') {
        updateData.completed_at = new Date().toISOString()
      } else if (newStatus === 'paid') {
        updateData.paid_at = new Date().toISOString()
        if (!updateData.completed_at) {
          updateData.completed_at = new Date().toISOString()
        }
      }

      const { error } = await supabase
        .from('model_missions')
        .update(updateData)
        .eq('id', missionId)

      if (error) throw error

      // Update model earnings if status is 'paid'
      if (newStatus === 'paid') {
        const mission = missions.find(m => m.id === missionId)
        if (mission) {
          const { error: earningsError } = await supabase.rpc('increment_model_earnings', {
            model_id: mission.model.id,
            amount: parseFloat(mission.reward_amount.toString())
          })

          if (earningsError) console.error('Error updating earnings:', earningsError)
        }
      }

      alert('Statut mis à jour avec succès !')
      loadMissions()
    } catch (error: any) {
      console.error('Error updating status:', error)
      alert(`Erreur : ${error.message}`)
    }
  }

  const deleteMission = async (missionId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette mission ?')) return

    try {
      const { error } = await supabase
        .from('model_missions')
        .delete()
        .eq('id', missionId)

      if (error) throw error

      alert('Mission supprimée avec succès !')
      loadMissions()
    } catch (error: any) {
      console.error('Error deleting mission:', error)
      alert(`Erreur : ${error.message}`)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'confirmed': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'completed': return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'paid': return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
      case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500/30'
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente'
      case 'confirmed': return 'Confirmée'
      case 'completed': return 'Terminée'
      case 'paid': return 'Payée'
      case 'cancelled': return 'Annulée'
      default: return status
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white">Chargement des missions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 pb-24">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-gray-700 p-6">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center">
                <Target className="mr-3 text-purple-500" size={32} />
                Gestion des missions
              </h1>
              <p className="text-gray-400 mt-1">{stats.total} missions au total</p>
            </div>
            <button
              onClick={() => router.push('/admin/missions/create')}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-6 py-3 rounded-xl font-medium transition-all flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Nouvelle mission</span>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
              <div className="text-gray-400 text-sm mb-1">Total</div>
              <div className="text-2xl font-bold text-white">{stats.total}</div>
            </div>
            <div className="bg-yellow-500/10 rounded-xl p-4 border border-yellow-500/30">
              <div className="text-yellow-400 text-sm mb-1">En attente</div>
              <div className="text-2xl font-bold text-yellow-400">{stats.pending}</div>
            </div>
            <div className="bg-blue-500/10 rounded-xl p-4 border border-blue-500/30">
              <div className="text-blue-400 text-sm mb-1">Confirmées</div>
              <div className="text-2xl font-bold text-blue-400">{stats.confirmed}</div>
            </div>
            <div className="bg-green-500/10 rounded-xl p-4 border border-green-500/30">
              <div className="text-green-400 text-sm mb-1">Terminées</div>
              <div className="text-2xl font-bold text-green-400">{stats.completed}</div>
            </div>
            <div className="bg-purple-500/10 rounded-xl p-4 border border-purple-500/30">
              <div className="text-purple-400 text-sm mb-1">Payées</div>
              <div className="text-2xl font-bold text-purple-400">{stats.paid}</div>
            </div>
            <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl p-4 border border-purple-500/30">
              <div className="text-purple-400 text-sm mb-1">Total récompenses</div>
              <div className="text-2xl font-bold text-white">{stats.totalRewards.toFixed(2)}€</div>
            </div>
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-xl p-4 border border-green-500/30">
              <div className="text-green-400 text-sm mb-1">Total payé</div>
              <div className="text-2xl font-bold text-white">{stats.totalPaid.toFixed(2)}€</div>
            </div>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher par titre, ambassadrice ou événement..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="confirmed">Confirmées</option>
            <option value="completed">Terminées</option>
            <option value="paid">Payées</option>
            <option value="cancelled">Annulées</option>
          </select>
        </div>

        {/* Missions List */}
        {filteredMissions.length === 0 ? (
          <div className="text-center py-12">
            <Target className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Aucune mission trouvée</p>
            <p className="text-gray-500 text-sm">Créez votre première mission pour commencer</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMissions.map((mission) => (
              <div
                key={mission.id}
                className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 hover:border-purple-500/50 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  {/* Left side - Mission info */}
                  <div className="flex-1">
                    <div className="flex items-start gap-4 mb-4">
                      {/* Model Avatar */}
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {mission.model.avatar_url ? (
                          <img src={mission.model.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          `${mission.model.first_name[0]}${mission.model.last_name[0]}`
                        )}
                      </div>

                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-1">{mission.title}</h3>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400">
                          <span className="flex items-center">
                            <Target size={14} className="mr-1" />
                            {mission.model.first_name} {mission.model.last_name}
                          </span>
                          {mission.event && (
                            <span className="flex items-center">
                              <Calendar size={14} className="mr-1" />
                              {mission.event.title}
                            </span>
                          )}
                          <span className="flex items-center">
                            <Clock size={14} className="mr-1" />
                            {formatDate(mission.mission_date)}
                          </span>
                          <span className="flex items-center font-semibold text-green-400">
                            <Euro size={14} className="mr-1" />
                            {parseFloat(mission.reward_amount.toString()).toFixed(2)}€
                          </span>
                        </div>
                      </div>
                    </div>

                    {mission.description && (
                      <p className="text-gray-400 text-sm mb-4">{mission.description}</p>
                    )}

                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${getStatusColor(mission.status)}`}>
                        {getStatusLabel(mission.status)}
                      </span>
                      {mission.completed_at && (
                        <span className="text-xs text-gray-500">
                          Complétée le {formatDate(mission.completed_at)}
                        </span>
                      )}
                      {mission.paid_at && (
                        <span className="text-xs text-green-500">
                          Payée le {formatDate(mission.paid_at)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right side - Actions */}
                  <div className="flex flex-col gap-2">
                    {mission.status === 'pending' && (
                      <button
                        onClick={() => updateMissionStatus(mission.id, 'confirmed')}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
                      >
                        <CheckCircle size={16} />
                        <span>Confirmer</span>
                      </button>
                    )}

                    {mission.status === 'confirmed' && (
                      <button
                        onClick={() => updateMissionStatus(mission.id, 'completed')}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
                      >
                        <CheckCircle size={16} />
                        <span>Terminer</span>
                      </button>
                    )}

                    {mission.status === 'completed' && (
                      <button
                        onClick={() => updateMissionStatus(mission.id, 'paid')}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
                      >
                        <DollarSign size={16} />
                        <span>Marquer payée</span>
                      </button>
                    )}

                    {mission.status !== 'paid' && mission.status !== 'cancelled' && (
                      <button
                        onClick={() => updateMissionStatus(mission.id, 'cancelled')}
                        className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
                      >
                        <XCircle size={16} />
                        <span>Annuler</span>
                      </button>
                    )}

                    <button
                      onClick={() => deleteMission(mission.id)}
                      className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
