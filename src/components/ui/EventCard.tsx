import React from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Clock, Users, Euro, Heart, X, Star } from 'lucide-react'
import { Event } from '@/lib/supabase'

interface EventCardProps {
  event: Event & {
    host_name?: string
    interest_count?: number
    going_count?: number
  }
  onLike?: () => void
  onPass?: () => void
  className?: string
}

export function EventCard({ event, onLike, onPass, className = '' }: EventCardProps) {
  const router = useRouter()

  // Formater la date
  const eventDate = new Date(event.start_date)
  const isToday = eventDate.toDateString() === new Date().toDateString()
  const isTomorrow = eventDate.toDateString() === new Date(Date.now() + 24 * 60 * 60 * 1000).toDateString()

  const handleCardClick = () => {
    router.push(`/event/${event.id}`)
  }
  
  const formatDate = () => {
    if (isToday) return 'Aujourd\'hui'
    if (isTomorrow) return 'Demain'
    
    return eventDate.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    })
  }
  
  const formatTime = () => {
    return eventDate.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Déterminer la couleur du badge selon le type
  const getEventTypeBadge = () => {
    const badges: Record<string, { label: string; color: string; icon: string }> = {
      nightclub: { label: 'Nightclub', color: 'bg-pink-600', icon: '🎵' },
      bar: { label: 'Bar', color: 'bg-orange-600', icon: '🍺' },
      restaurant: { label: 'Restaurant', color: 'bg-green-600', icon: '🍽️' },
      cultural: { label: 'Culture', color: 'bg-blue-600', icon: '🎭' },
      rooftop: { label: 'Rooftop', color: 'bg-purple-600', icon: '🌃' },
      private: { label: 'Privé', color: 'bg-red-600', icon: '🏠' }
    }
    
    return badges[event.event_type] || { label: 'Événement', color: 'bg-gray-600', icon: '🎪' }
  }

  const badge = getEventTypeBadge()
  
  // Calculer le pourcentage de participants
  const participationRate = Math.round((event.current_participants / event.max_participants) * 100)
  
  return (
    <div
      onClick={handleCardClick}
      className={`relative w-full h-full bg-black rounded-2xl overflow-hidden shadow-2xl cursor-pointer ${className}`}
    >
      {/* Image de fond */}
      <div className="absolute inset-0">
        <img
          src={event.cover_image_url || '/api/placeholder/400/600'}
          alt={event.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Fallback si l'image ne charge pas
            e.currentTarget.src = `https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=600&fit=crop`
          }}
        />
        {/* Gradient overlay pour la lisibilité */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      </div>

      {/* Badges en haut */}
      <div className="absolute top-4 left-4 flex space-x-2 z-10">
        <div className={`${badge.color} px-3 py-1 rounded-full text-white text-xs font-medium flex items-center space-x-1`}>
          <span>{badge.icon}</span>
          <span>{badge.label}</span>
        </div>
        
        {event.price === 0 && (
          <div className="bg-green-500 px-3 py-1 rounded-full text-white text-xs font-medium">
            GRATUIT
          </div>
        )}
        
        {participationRate > 80 && (
          <div className="bg-red-500 px-3 py-1 rounded-full text-white text-xs font-medium animate-pulse">
            🔥 PRESQUE PLEIN
          </div>
        )}
      </div>

      {/* Contenu principal */}
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white z-10">
        {/* Titre et venue */}
        <div className="mb-4">
          <h2 className="text-2xl font-bold mb-2 leading-tight">{event.title}</h2>
          {event.venue_name && (
            <p className="text-purple-200 font-medium">{event.venue_name}</p>
          )}
        </div>

        {/* Informations principales */}
        <div className="space-y-3 mb-6">
          {/* Date et heure */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Clock size={16} className="text-purple-400" />
              <span className="text-sm font-medium">{formatDate()} • {formatTime()}</span>
            </div>
            {(isToday || isTomorrow) && (
              <div className="bg-orange-500 px-2 py-1 rounded text-xs font-bold">
                {isToday ? 'CE SOIR!' : 'DEMAIN'}
              </div>
            )}
          </div>

          {/* Lieu */}
          <div className="flex items-start space-x-2">
            <MapPin size={16} className="text-purple-400 mt-0.5 flex-shrink-0" />
            <span className="text-sm text-gray-200">{event.address}</span>
          </div>

          {/* Participants et prix */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users size={16} className="text-purple-400" />
              <span className="text-sm">
                {event.current_participants}/{event.max_participants} participants
              </span>
              <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden ml-2">
                <div 
                  className="h-full bg-gradient-to-r from-green-400 to-purple-500 transition-all duration-1000"
                  style={{ width: `${participationRate}%` }}
                />
              </div>
            </div>
            
            <div className="text-right">
              {event.price === 0 ? (
                <span className="text-green-400 font-bold">Gratuit</span>
              ) : (
                <div className="flex items-center space-x-1">
                  <Euro size={16} className="text-yellow-400" />
                  <span className="text-xl font-bold text-yellow-400">{event.price}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {event.description && (
          <div className="mb-6">
            <p className="text-gray-300 text-sm leading-relaxed line-clamp-3">
              {event.description}
            </p>
          </div>
        )}

        {/* Stats sociales */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 text-xs text-gray-400">
            {event.interest_count && event.interest_count > 0 && (
              <span>❤️ {event.interest_count} intéressés</span>
            )}
            {event.going_count && event.going_count > 0 && (
              <span>✅ {event.going_count} confirmés</span>
            )}
            {event.host_name && (
              <span>👤 Par {event.host_name}</span>
            )}
          </div>
          
          {/* Indicateur de popularité */}
          {participationRate > 70 && (
            <div className="flex items-center space-x-1">
              <Star size={12} className="text-yellow-400" />
              <span className="text-xs text-yellow-400 font-medium">Populaire</span>
            </div>
          )}
        </div>
      </div>

      {/* Boutons d'action */}
      {(onLike || onPass) && (
        <div className="absolute bottom-6 right-6 flex space-x-3 z-20">
          {onPass && (
            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onPass()
              }}
              className="w-12 h-12 bg-gray-700/80 backdrop-blur-sm rounded-full flex items-center justify-center border border-gray-500 hover:bg-gray-600/80 transition-all duration-200 active:scale-95"
            >
              <X className="text-white" size={20} />
            </button>
          )}
          
          {onLike && (
            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onLike()
              }}
              className="w-14 h-14 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-400 hover:to-red-400 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 shadow-lg hover:shadow-xl"
            >
              <Heart className="text-white fill-white" size={24} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default EventCard