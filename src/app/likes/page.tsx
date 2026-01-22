'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile, type Event } from '@/lib/supabase'
import { Heart, Calendar, MapPin, Euro, Users, Filter, X, Sparkles } from 'lucide-react'
import BottomNav, { useBottomNavSpacing } from '@/components/ui/BottomNav'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

type Tab = 'upcoming' | 'past'

interface LikedEvent extends Event {
  interest_type: string
  liked_at: string
  is_going: boolean
}

export default function LikesPage() {
  const router = useRouter()
  const { paddingBottom } = useBottomNavSpacing()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [events, setEvents] = useState<LikedEvent[]>([])
  const [tab, setTab] = useState<Tab>('upcoming')
  const [showFilters, setShowFilters] = useState(false)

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
          console.error('Profile error:', profileError)
          return
        }

        setProfile(profileData)
        await loadLikedEvents(profileData.id)
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    initPage()
  }, [router])

  const loadLikedEvents = async (profileId: string) => {
    try {
      // Get user's event interests first
      const { data: interests, error: interestsError } = await supabase
        .from('event_interests')
        .select('event_id, interest_type, created_at')
        .eq('user_id', profileId)
        .in('interest_type', ['interested', 'going'])
        .order('created_at', { ascending: false })

      if (interestsError) throw interestsError
      if (!interests || interests.length === 0) {
        setEvents([])
        return
      }

      // Get all event IDs
      const eventIds = interests.map(i => i.event_id)

      // Fetch all events in one query
      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select('*')
        .in('id', eventIds)

      if (eventsError) throw eventsError

      // Combine the data
      const likedEvents: LikedEvent[] = interests.map((interest) => {
        const event = eventsData?.find(e => e.id === interest.event_id)
        return {
          ...event,
          interest_type: interest.interest_type,
          liked_at: interest.created_at,
          is_going: interest.interest_type === 'going'
        } as LikedEvent
      }).filter(e => e.id) // Remove any events that weren't found

      setEvents(likedEvents)
    } catch (error) {
      console.error('Error loading liked events:', error)
    }
  }

  const removeLike = async (eventId: string) => {
    if (!profile) return

    try {
      await supabase
        .from('event_interests')
        .delete()
        .eq('user_id', profile.id)
        .eq('event_id', eventId)

      setEvents(events.filter(e => e.id !== eventId))
    } catch (error) {
      console.error('Error removing like:', error)
    }
  }

  const toggleGoing = async (eventId: string, currentlyGoing: boolean) => {
    if (!profile) return

    try {
      await supabase
        .from('event_interests')
        .update({
          interest_type: currentlyGoing ? 'interested' : 'going'
        })
        .eq('user_id', profile.id)
        .eq('event_id', eventId)

      // Update local state
      setEvents(events.map(e =>
        e.id === eventId ? { ...e, is_going: !currentlyGoing, interest_type: currentlyGoing ? 'interested' : 'going' } : e
      ))
    } catch (error) {
      console.error('Error toggling going:', error)
    }
  }

  // Filter events by tab
  const filteredEvents = events.filter(event => {
    const eventDate = new Date(event.start_date)
    const now = new Date()

    if (tab === 'upcoming') {
      return eventDate > now
    } else {
      return eventDate <= now
    }
  })

  // Group upcoming events by date
  const groupEventsByDate = (events: LikedEvent[]) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const nextWeek = new Date(today)
    nextWeek.setDate(nextWeek.getDate() + 7)

    const groups: { [key: string]: LikedEvent[] } = {
      "Aujourd'hui": [],
      "Demain": [],
      "Cette semaine": [],
      "Plus tard": []
    }

    events.forEach(event => {
      const eventDate = new Date(event.start_date)
      eventDate.setHours(0, 0, 0, 0)

      if (eventDate.getTime() === today.getTime()) {
        groups["Aujourd'hui"].push(event)
      } else if (eventDate.getTime() === tomorrow.getTime()) {
        groups["Demain"].push(event)
      } else if (eventDate < nextWeek) {
        groups["Cette semaine"].push(event)
      } else {
        groups["Plus tard"].push(event)
      }
    })

    // Remove empty groups
    Object.keys(groups).forEach(key => {
      if (groups[key].length === 0) delete groups[key]
    })

    return groups
  }

  if (loading) {
    return <LoadingSpinner size="xl" color="purple" text="Chargement..." className="min-h-screen bg-black" />
  }

  const groupedEvents = tab === 'upcoming' ? groupEventsByDate(filteredEvents) : null

  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-black to-purple-900 ${paddingBottom}`}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-purple-500/20 px-4 py-4">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center space-x-3">
            <Heart className="text-pink-500" size={28} fill="currentColor" />
            <div>
              <h1 className="text-2xl font-bold text-white">Mes Likes</h1>
              <p className="text-sm text-gray-400">{events.length} événements sauvegardés</p>
            </div>
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <Filter size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 mt-4 bg-gray-800/50 rounded-lg p-1 max-w-xs mx-auto">
          <button
            onClick={() => setTab('upcoming')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              tab === 'upcoming'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            À venir ({filteredEvents.length})
          </button>
          <button
            onClick={() => setTab('past')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              tab === 'past'
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Passés
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {filteredEvents.length === 0 ? (
          // Empty State
          <div className="text-center py-20">
            <Heart className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {tab === 'upcoming' ? 'Aucun événement à venir' : 'Aucun événement passé'}
            </h3>
            <p className="text-gray-400 mb-8">
              {tab === 'upcoming'
                ? 'Swipe right sur les événements qui te plaisent !'
                : 'Les événements passés apparaîtront ici'}
            </p>
            {tab === 'upcoming' && (
              <button
                onClick={() => router.push('/feed')}
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-xl font-medium hover:scale-105 transition-transform"
              >
                Découvrir des événements
              </button>
            )}
          </div>
        ) : tab === 'upcoming' && groupedEvents ? (
          // Upcoming events grouped by date
          <div className="space-y-8">
            {Object.entries(groupedEvents).map(([dateLabel, dateEvents]) => (
              <div key={dateLabel}>
                <h2 className="text-lg font-bold text-white mb-4 flex items-center">
                  <Calendar size={18} className="mr-2 text-purple-400" />
                  {dateLabel}
                  <span className="ml-2 text-sm font-normal text-gray-400">
                    ({dateEvents.length})
                  </span>
                </h2>

                <div className="space-y-4">
                  {dateEvents.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onRemove={() => removeLike(event.id)}
                      onToggleGoing={() => toggleGoing(event.id, event.is_going)}
                      onViewDetails={() => router.push(`/event/${event.id}`)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Past events (simple list)
          <div className="space-y-4">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onRemove={() => removeLike(event.id)}
                onToggleGoing={() => toggleGoing(event.id, event.is_going)}
                onViewDetails={() => router.push(`/event/${event.id}`)}
                isPast
              />
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}

// Event Card Component
interface EventCardProps {
  event: LikedEvent
  onRemove: () => void
  onToggleGoing: () => void
  onViewDetails: () => void
  isPast?: boolean
}

function EventCard({ event, onRemove, onToggleGoing, onViewDetails, isPast }: EventCardProps) {
  const eventDate = new Date(event.start_date)
  const formattedDate = eventDate.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  })
  const formattedTime = eventDate.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-purple-500/20 hover:border-purple-500/40 transition-all group">
      <div className="flex">
        {/* Image */}
        <div className="relative w-32 h-32 flex-shrink-0">
          <img
            src={event.cover_image_url || '/api/placeholder/128/128'}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          {event.is_going && (
            <div className="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
              <Sparkles size={12} className="mr-1" />
              J'y vais
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-white font-bold text-lg leading-tight pr-2">
              {event.title}
            </h3>
            <button
              onClick={onRemove}
              className="text-gray-400 hover:text-red-400 transition-colors p-1"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-2 text-sm text-gray-300">
            <div className="flex items-center">
              <Calendar size={14} className="mr-2 text-purple-400" />
              {formattedDate} à {formattedTime}
            </div>

            {event.venue_name && (
              <div className="flex items-center">
                <MapPin size={14} className="mr-2 text-purple-400" />
                {event.venue_name}
              </div>
            )}

            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Euro size={14} className="mr-1 text-purple-400" />
                {event.price === 0 ? 'Gratuit' : `${event.price}€`}
              </div>

              <div className="flex items-center">
                <Users size={14} className="mr-1 text-purple-400" />
                {event.current_participants}/{event.max_participants}
              </div>
            </div>
          </div>

          {/* Actions */}
          {!isPast && (
            <div className="flex space-x-2 mt-3">
              <button
                onClick={onToggleGoing}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                  event.is_going
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-purple-600 text-white hover:bg-purple-700'
                }`}
              >
                {event.is_going ? "J'y vais ✓" : "Je veux y aller"}
              </button>

              <button
                onClick={onViewDetails}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Détails
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
