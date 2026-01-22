'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile } from '@/lib/supabase'
import {
  Calendar,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Search,
  Filter,
  MapPin,
  Clock,
  DollarSign,
  Users,
  CheckCircle,
  XCircle
} from 'lucide-react'

interface Event {
  id: string
  host_id: string
  title: string
  description: string | null
  event_type: string
  venue_name: string
  address: string
  start_date: string
  end_date: string | null
  price: number
  capacity: number | null
  cover_image_url: string | null
  status: 'draft' | 'published' | 'cancelled'
  created_at: string
}

export default function AdminEventsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft' | 'cancelled'>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)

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
      await loadEvents()
      setLoading(false)
    }

    init()
  }, [router])

  const loadEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('start_date', { ascending: false })

      if (error) throw error
      setEvents(data || [])
    } catch (error) {
      console.error('Error loading events:', error)
    }
  }

  const deleteEvent = async (eventId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) return

    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventId)

      if (error) throw error

      setEvents(events.filter(e => e.id !== eventId))
      alert('Événement supprimé avec succès !')
    } catch (error) {
      console.error('Error deleting event:', error)
      alert('Erreur lors de la suppression')
    }
  }

  const toggleStatus = async (eventId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published'

    try {
      const { error } = await supabase
        .from('events')
        .update({ status: newStatus })
        .eq('id', eventId)

      if (error) throw error

      setEvents(events.map(e =>
        e.id === eventId ? { ...e, status: newStatus as any } : e
      ))
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Erreur lors de la mise à jour')
    }
  }

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.venue_name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterStatus === 'all' || event.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: events.length,
    published: events.filter(e => e.status === 'published').length,
    draft: events.filter(e => e.status === 'draft').length,
    cancelled: events.filter(e => e.status === 'cancelled').length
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
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center">
                <Calendar className="mr-3 text-purple-500" size={32} />
                Gestion des événements
              </h1>
              <p className="text-gray-400 text-sm mt-1">{events.length} événements au total</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-6 py-3 rounded-xl font-medium transition-all flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Créer un événement</span>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
              <div className="text-gray-400 text-xs mb-1">Total</div>
              <div className="text-white text-2xl font-bold">{stats.total}</div>
            </div>
            <div className="bg-green-900/20 rounded-lg p-3 border border-green-700">
              <div className="text-green-400 text-xs mb-1">Publiés</div>
              <div className="text-white text-2xl font-bold">{stats.published}</div>
            </div>
            <div className="bg-yellow-900/20 rounded-lg p-3 border border-yellow-700">
              <div className="text-yellow-400 text-xs mb-1">Brouillons</div>
              <div className="text-white text-2xl font-bold">{stats.draft}</div>
            </div>
            <div className="bg-red-900/20 rounded-lg p-3 border border-red-700">
              <div className="text-red-400 text-xs mb-1">Annulés</div>
              <div className="text-white text-2xl font-bold">{stats.cancelled}</div>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="flex space-x-3 mt-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Rechercher un événement..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
            >
              <option value="all">Tous</option>
              <option value="published">Publiés</option>
              <option value="draft">Brouillons</option>
              <option value="cancelled">Annulés</option>
            </select>
          </div>
        </div>
      </header>

      {/* Events List */}
      <div className="container mx-auto px-4 py-6">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-20">
            <Calendar className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Aucun événement trouvé</h3>
            <p className="text-gray-400">
              {searchQuery ? 'Essayez une autre recherche' : 'Créez votre premier événement !'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onEdit={() => router.push(`/admin/events/${event.id}/edit`)}
                onDelete={() => deleteEvent(event.id)}
                onToggleStatus={() => toggleStatus(event.id, event.status)}
                onView={() => router.push(`/event/${event.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Modal Placeholder */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl p-6 max-w-md w-full border border-gray-700">
            <h2 className="text-2xl font-bold text-white mb-4">Créer un événement</h2>
            <p className="text-gray-400 mb-6">
              Utilise la page de création détaillée pour créer un événement complet.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-xl font-medium transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  setShowCreateModal(false)
                  router.push('/admin/events/create')
                }}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white py-3 rounded-xl font-medium transition-all"
              >
                Continuer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Event Card Component
interface EventCardProps {
  event: Event
  onEdit: () => void
  onDelete: () => void
  onToggleStatus: () => void
  onView: () => void
}

function EventCard({ event, onEdit, onDelete, onToggleStatus, onView }: EventCardProps) {
  const eventDate = new Date(event.start_date)
  const isUpcoming = eventDate > new Date()

  const statusConfig = {
    published: { label: 'Publié', color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle },
    draft: { label: 'Brouillon', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: Edit },
    cancelled: { label: 'Annulé', color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle }
  }

  const config = statusConfig[event.status]
  const StatusIcon = config.icon

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl overflow-hidden border border-gray-700 hover:border-purple-500/50 transition-all">
      {/* Image */}
      <div
        className="h-48 bg-gradient-to-br from-purple-600 to-pink-600 relative"
        style={{
          backgroundImage: event.cover_image_url ? `url(${event.cover_image_url})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute top-3 right-3">
          <div className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center space-x-1 ${config.color} backdrop-blur-sm`}>
            <StatusIcon size={14} />
            <span>{config.label}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">{event.title}</h3>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-400 text-sm">
            <MapPin size={14} className="mr-2 text-purple-400" />
            <span className="line-clamp-1">{event.venue_name}</span>
          </div>
          <div className="flex items-center text-gray-400 text-sm">
            <Clock size={14} className="mr-2 text-purple-400" />
            <span>{eventDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
          <div className="flex items-center text-gray-400 text-sm">
            <DollarSign size={14} className="mr-2 text-purple-400" />
            <span>{event.price}€</span>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onEdit}
            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
          >
            <Edit size={14} />
            <span>Éditer</span>
          </button>
          <button
            onClick={onView}
            className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
          >
            <Eye size={14} />
            <span>Voir</span>
          </button>
          <button
            onClick={onToggleStatus}
            className={`${event.status === 'published' ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'} text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1`}
          >
            {event.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{event.status === 'published' ? 'Dépublier' : 'Publier'}</span>
          </button>
          <button
            onClick={onDelete}
            className="bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
          >
            <Trash2 size={14} />
            <span>Supprimer</span>
          </button>
        </div>
      </div>
    </div>
  )
}
