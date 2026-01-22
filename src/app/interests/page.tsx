'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile, type Event } from '@/lib/supabase'
import { ArrowLeft, Heart, Calendar, MapPin, Users, Euro, Filter, X, CheckCircle, Clock } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

interface EventWithInterest extends Event {
  host_name: string
  host_avatar?: string | null
  interest_count: number
  going_count: number
  user_interest: 'interested' | 'going' | 'maybe'
  interest_date: string
}

type InterestFilter = 'all' | 'interested' | 'going' | 'maybe'

export default function InterestsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [interests, setInterests] = useState<EventWithInterest[]>([])
  const [filter, setFilter] = useState<InterestFilter>('all')
  const [updating, setUpdating] = useState<string | null>(null)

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

        if (profileError) {
          setError('Profil non trouvé')
          return
        }

        setProfile(profileData)
        await loadInterests(profileData.id)

      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Erreur inconnue'
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    initPage()
  }, [router])

  const loadInterests = async (profileId: string) => {
    try {
      const { data, error } = await supabase
        .from('event_interests')
        .select(`
          interest_type,
          created_at,
          events!inner (
            id,
            title,
            description,
            event_type,
            venue_name,
            address,
            city,
            start_date,
            end_date,
            max_participants,
            current_participants,
            price,
            cover_image_url,
            status,
            created_at,
            updated_at,
            profiles!events_host_id_fkey (
              first_name,
              last_name,
              avatar_url
            )
          )
        `)
        .eq('user_id', profileId)
        .order('created_at', { ascending: false })

      if (error) throw error

      // Transformer les données
      const transformedInterests: EventWithInterest[] = data?.map(item => ({
        ...item.events,
        host_name: `${item.events.profiles.first_name} ${item.events.profiles.last_name}`,
        host_avatar: item.events.profiles.avatar_url,
        user_interest: item.interest_type,
        interest_date: item.created_at,
        interest_count: 0, // TODO: calculer depuis la base
        going_count: 0 // TODO: calculer depuis la base
      })) || []

      setInterests(transformedInterests)
    } catch (err: unknown) {
      console.error('Erreur chargement intérêts:', err)
      setError('Erreur lors du chargement des événements')
    }
  }

  const updateInterest = async (eventId: string, newStatus: 'interested' | 'going' | 'maybe') => {
    if (!profile) return

    setUpdating(eventId)
    try {
      const { error } = await supabase
        .from('event_interests')
        .upsert({
          user_id: profile.id,
          event_id: eventId,
          interest_type: newStatus
        }, {
          onConflict: 'user_id,event_id'
        })

      if (error) throw error

      // Mettre à jour l'état local
      setInterests(prev => prev.map(event =>
        event.id === eventId
          ? { ...event, user_interest: newStatus }
          : event
      ))

    } catch (err: unknown) {
      console.error('Erreur mise à jour intérêt:', err)
    } finally {
      setUpdating(null)
    }
  }

  const removeInterest = async (eventId: string) => {
    if (!profile) return

    setUpdating(eventId)
    try {
      const { error } = await supabase
        .from('event_interests')
        .delete()
        .eq('user_id', profile.id)
        .eq('event_id', eventId)

      if (error) throw error

      // Retirer de la liste
      setInterests(prev => prev.filter(event => event.id !== eventId))

    } catch (err: unknown) {
      console.error('Erreur suppression intérêt:', err)
    } finally {
      setUpdating(null)
    }
  }

  const filteredInterests = interests.filter(event => {
    if (filter === 'all') return true
    return event.user_interest === filter
  })

  const getFilterCount = (filterType: InterestFilter) => {
    if (filterType === 'all') return interests.length
    return interests.filter(event => event.user_interest === filterType).length
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'going':
        return <CheckCircle className="text-green-400" size={16} />
      case 'maybe':
        return <Clock className="text-yellow-400" size={16} />
      default:
        return <Heart className="text-pink-400" size={16} />
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'going':
        return 'Je vais'
      case 'maybe':
        return 'Peut-être'
      default:
        return 'Intéressé'
    }
  }

  if (loading) {
    return <LoadingSpinner size="xl" color="purple" text="Chargement de tes intérêts..." className="min-h-screen bg-black" />
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-red-800 flex items-center justify-center">
        <div className="text-center px-4">
          <h2 className="text-2xl font-bold text-white mb-4">Erreur</h2>
          <p className="text-red-200 mb-8">{error}</p>
          <button 
            onClick={() => router.push('/feed')}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium"
          >
            Retour au feed
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-purple-800">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-purple-500/30 p-4">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.back()}
              className="p-2 text-purple-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl font-bold text-white">Mes Intérêts</h1>
          </div>
          <div className="text-purple-300 text-sm">
            {interests.length} événement{interests.length > 1 ? 's' : ''}
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Filtres */}
        <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-4 border border-purple-500/30 mb-6">
          <div className="flex items-center space-x-2 overflow-x-auto">
            <Filter size={20} className="text-purple-400 flex-shrink-0" />
            {[
              { id: 'all', label: 'Tous' },
              { id: 'interested', label: 'Intéressé' },
              { id: 'going', label: 'Je vais' },
              { id: 'maybe', label: 'Peut-être' }
            ].map((filterOption) => (
              <button
                key={filterOption.id}
                onClick={() => setFilter(filterOption.id as InterestFilter)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                  filter === filterOption.id
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {filterOption.label} ({getFilterCount(filterOption.id as InterestFilter)})
              </button>
            ))}
          </div>
        </div>

        {/* Liste des événements */}
        {filteredInterests.length === 0 ? (
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-12 border border-purple-500/30 text-center">
            <div className="text-6xl mb-4">💔</div>
            <h2 className="text-2xl font-bold text-white mb-4">
              {filter === 'all' ? 'Aucun événement liké' : `Aucun événement "${getStatusLabel(filter)}"`}
            </h2>
            <p className="text-purple-200 mb-8">
              {filter === 'all' 
                ? 'Commence à liker des événements pour les retrouver ici !'
                : 'Explore le feed pour découvrir de nouveaux événements.'
              }
            </p>
            <button
              onClick={() => router.push('/feed')}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white px-8 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105"
            >
              Découvrir des événements
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredInterests.map((event) => (
              <div key={event.id} className="bg-black/50 backdrop-blur-sm rounded-2xl border border-purple-500/30 overflow-hidden">
                <div className="flex">
                  {/* Image */}
                  <div className="w-32 h-32 md:w-48 md:h-48 flex-shrink-0">
                    <img
                      src={event.cover_image_url || '/api/placeholder/200/200'}
                      alt={event.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=600&fit=crop'
                      }}
                    />
                  </div>

                  {/* Contenu */}
                  <div className="flex-1 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2">{event.title}</h3>
                        {event.venue_name && (
                          <p className="text-purple-200 font-medium">{event.venue_name}</p>
                        )}
                      </div>
                      
                      {/* Statut */}
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(event.user_interest)}
                        <span className="text-sm text-gray-300">
                          {getStatusLabel(event.user_interest)}
                        </span>
                      </div>
                    </div>

                    {/* Informations */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center space-x-2 text-sm text-gray-300">
                        <Calendar size={16} />
                        <span>
                          {new Date(event.start_date).toLocaleDateString('fr-FR', {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2 text-sm text-gray-300">
                        <MapPin size={16} />
                        <span>{event.address}</span>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-300">
                        <div className="flex items-center space-x-1">
                          <Users size={16} />
                          <span>{event.current_participants}/{event.max_participants}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Euro size={16} />
                          <span>{event.price === 0 ? 'Gratuit' : `${event.price}€`}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-3">
                      {event.user_interest === 'interested' && (
                        <button
                          onClick={() => updateInterest(event.id, 'going')}
                          disabled={updating === event.id}
                          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          {updating === event.id ? (
                            <LoadingSpinner size="sm" color="white" />
                          ) : (
                            <CheckCircle size={16} />
                          )}
                          <span>Je vais</span>
                        </button>
                      )}

                      {event.user_interest === 'going' && (
                        <button
                          onClick={() => updateInterest(event.id, 'maybe')}
                          disabled={updating === event.id}
                          className="flex items-center space-x-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          {updating === event.id ? (
                            <LoadingSpinner size="sm" color="white" />
                          ) : (
                            <Clock size={16} />
                          )}
                          <span>Peut-être</span>
                        </button>
                      )}

                      {event.user_interest === 'maybe' && (
                        <button
                          onClick={() => updateInterest(event.id, 'going')}
                          disabled={updating === event.id}
                          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          {updating === event.id ? (
                            <LoadingSpinner size="sm" color="white" />
                          ) : (
                            <CheckCircle size={16} />
                          )}
                          <span>Je vais</span>
                        </button>
                      )}

                      <button
                        onClick={() => removeInterest(event.id)}
                        disabled={updating === event.id}
                        className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        {updating === event.id ? (
                          <LoadingSpinner size="sm" color="white" />
                        ) : (
                          <X size={16} />
                        )}
                        <span>Retirer</span>
                      </button>
                    </div>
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
