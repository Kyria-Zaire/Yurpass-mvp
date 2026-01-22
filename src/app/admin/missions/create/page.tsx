'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Target, ArrowLeft, Save, X } from 'lucide-react'

interface Model {
  id: string
  first_name: string
  last_name: string
  email: string
  avatar_url: string | null
}

interface Event {
  id: string
  title: string
  start_date: string
  venue_name: string
}

export default function CreateMissionPage() {
  const router = useRouter()
  const [creating, setCreating] = useState(false)
  const [models, setModels] = useState<Model[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [loadingData, setLoadingData] = useState(true)

  const [formData, setFormData] = useState({
    model_id: '',
    event_id: '',
    title: '',
    description: '',
    reward_amount: 0,
    mission_date: '',
    mission_time: '20:00',
    status: 'pending' as 'pending' | 'confirmed'
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Load models
      const { data: modelsData, error: modelsError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email, avatar_url')
        .eq('role', 'model')
        .order('first_name')

      if (modelsError) throw modelsError

      // Load upcoming events
      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select('id, title, start_date, venue_name')
        .eq('status', 'published')
        .gte('start_date', new Date().toISOString())
        .order('start_date')

      if (eventsError) throw eventsError

      setModels(modelsData || [])
      setEvents(eventsData || [])
      setLoadingData(false)
    } catch (error) {
      console.error('Error loading data:', error)
      setLoadingData(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)

    try {
      if (!formData.model_id) {
        alert('Veuillez sélectionner une ambassadrice')
        return
      }

      // Combine date and time
      const missionDateTime = `${formData.mission_date}T${formData.mission_time}:00`

      // Create mission
      const { data, error } = await supabase
        .from('model_missions')
        .insert({
          model_id: formData.model_id,
          event_id: formData.event_id || null,
          title: formData.title,
          description: formData.description || null,
          reward_amount: formData.reward_amount,
          mission_date: missionDateTime,
          status: formData.status
        })
        .select()
        .single()

      if (error) throw error

      alert('Mission créée avec succès !')
      router.push('/admin/missions')
    } catch (error: any) {
      console.error('Error creating mission:', error)
      alert(`Erreur : ${error.message}`)
    } finally {
      setCreating(false)
    }
  }

  // Auto-fill title when event is selected
  const handleEventChange = (eventId: string) => {
    setFormData({ ...formData, event_id: eventId })

    if (eventId) {
      const event = events.find(e => e.id === eventId)
      if (event && !formData.title) {
        setFormData(prev => ({
          ...prev,
          event_id: eventId,
          title: `Mission pour ${event.title}`,
          mission_date: event.start_date.split('T')[0]
        }))
      }
    }
  }

  if (loadingData) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 pb-24">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-gray-700 p-6">
        <div className="container mx-auto max-w-4xl">
          <button
            onClick={() => router.back()}
            className="text-gray-400 hover:text-white flex items-center mb-4 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Retour
          </button>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <Target className="mr-3 text-purple-500" size={32} />
            Créer une mission
          </h1>
        </div>
      </header>

      {/* Form */}
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Ambassadrice */}
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">Ambassadrice</h2>

            <div>
              <label className="text-gray-300 text-sm font-medium mb-2 block">
                Sélectionner une ambassadrice *
              </label>
              <select
                required
                value={formData.model_id}
                onChange={(e) => setFormData({ ...formData, model_id: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              >
                <option value="">-- Choisir une ambassadrice --</option>
                {models.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.first_name} {model.last_name} ({model.email})
                  </option>
                ))}
              </select>
              {models.length === 0 && (
                <p className="text-yellow-500 text-xs mt-1">
                  Aucune ambassadrice disponible. Créez d'abord un compte ambassadrice.
                </p>
              )}
            </div>
          </div>

          {/* Événement (optionnel) */}
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">Événement (optionnel)</h2>

            <div>
              <label className="text-gray-300 text-sm font-medium mb-2 block">
                Lier à un événement
              </label>
              <select
                value={formData.event_id}
                onChange={(e) => handleEventChange(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              >
                <option value="">-- Aucun événement --</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title} - {new Date(event.start_date).toLocaleDateString('fr-FR')} ({event.venue_name})
                  </option>
                ))}
              </select>
              <p className="text-gray-500 text-xs mt-1">
                Sélectionnez un événement pour associer cette mission à un événement spécifique
              </p>
            </div>
          </div>

          {/* Détails de la mission */}
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">Détails de la mission</h2>

            <div className="space-y-4">
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Titre de la mission *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  placeholder="Ex: Promotion événement au Rex Club"
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none resize-none"
                  placeholder="Décrivez la mission en détail..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Date de la mission *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.mission_date}
                    onChange={(e) => setFormData({ ...formData, mission_date: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Heure de la mission
                  </label>
                  <input
                    type="time"
                    value={formData.mission_time}
                    onChange={(e) => setFormData({ ...formData, mission_time: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Récompense (€) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.reward_amount}
                    onChange={(e) => setFormData({ ...formData, reward_amount: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Statut initial *
                  </label>
                  <select
                    required
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  >
                    <option value="pending">En attente</option>
                    <option value="confirmed">Confirmée</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={creating}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-4 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <X size={20} />
              <span>Annuler</span>
            </button>
            <button
              type="submit"
              disabled={creating}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white py-4 rounded-xl font-medium transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {creating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Création...</span>
                </>
              ) : (
                <>
                  <Save size={20} />
                  <span>Créer la mission</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
