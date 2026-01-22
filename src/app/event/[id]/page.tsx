'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase, type Event, type Profile } from '@/lib/supabase'
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Euro,
  Users,
  Heart,
  Share2,
  Tag,
  Sparkles,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Star
} from 'lucide-react'
import BottomNav, { useBottomNavSpacing } from '@/components/ui/BottomNav'

export default function EventDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const eventId = params.id as string
  const { paddingBottom } = useBottomNavSpacing()

  const [event, setEvent] = useState<Event | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLiked, setIsLiked] = useState(false)
  const [isGoing, setIsGoing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [promoCode, setPromoCode] = useState('')
  const [showPromoInput, setShowPromoInput] = useState(false)
  const [promoApplied, setPromoApplied] = useState(false)
  const [discountedPrice, setDiscountedPrice] = useState<number | null>(null)
  const [promoError, setPromoError] = useState('')

  useEffect(() => {
    async function loadEventDetails() {
      // Charger le profil utilisateur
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
      }

      // Charger l'événement
      const { data: eventData } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .single()

      if (eventData) {
        setEvent(eventData)
        setDiscountedPrice(eventData.price)
      }

      // Vérifier si l'événement est liké
      if (profileData) {
        const { data: likeData } = await supabase
          .from('event_interests')
          .select('*')
          .eq('user_id', profileData.id)
          .eq('event_id', eventId)
          .single()

        if (likeData) {
          setIsLiked(true)
          setIsGoing(likeData.is_going || false)
        }
      }

      setLoading(false)
    }

    loadEventDetails()
  }, [eventId, router])

  const handleLike = async () => {
    if (!profile || !event) return

    if (isLiked) {
      // Unlike
      await supabase
        .from('event_interests')
        .delete()
        .eq('user_id', profile.id)
        .eq('event_id', event.id)

      setIsLiked(false)
      setIsGoing(false)
    } else {
      // Like
      await supabase
        .from('event_interests')
        .insert({
          user_id: profile.id,
          event_id: event.id,
          is_going: false
        })

      setIsLiked(true)
    }
  }

  const handleToggleGoing = async () => {
    if (!profile || !event) return

    const newGoingState = !isGoing

    if (!isLiked) {
      // Si pas encore liké, créer le like + going
      await supabase
        .from('event_interests')
        .insert({
          user_id: profile.id,
          event_id: event.id,
          is_going: newGoingState
        })

      setIsLiked(true)
      setIsGoing(newGoingState)
    } else {
      // Mettre à jour le statut going
      await supabase
        .from('event_interests')
        .update({ is_going: newGoingState })
        .eq('user_id', profile.id)
        .eq('event_id', event.id)

      setIsGoing(newGoingState)
    }
  }

  const handleApplyPromoCode = async () => {
    if (!promoCode.trim() || !event) return

    setPromoError('')

    try {
      const { data, error } = await supabase.functions.invoke('validate-promo-code', {
        body: {
          code: promoCode,
          event_id: event.id
        }
      })

      if (error) throw error

      if (data.success) {
        setPromoApplied(true)
        setDiscountedPrice(data.final_price)
        setShowPromoInput(false)
      } else {
        setPromoError(data.error || 'Code promo invalide')
      }
    } catch (error) {
      setPromoError('Erreur lors de la validation du code promo')
      console.error(error)
    }
  }

  const handleShare = async () => {
    if (!event) return

    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: event.description,
          url: window.location.href
        })
      } catch (error) {
        console.error('Error sharing:', error)
      }
    } else {
      // Fallback: copier dans le presse-papier
      navigator.clipboard.writeText(window.location.href)
      alert('Lien copié dans le presse-papier !')
    }
  }

  const handleBooking = () => {
    if (!event) return
    // Rediriger vers la page de réservation (à implémenter)
    alert(`Réservation pour ${event.title} - Prix: ${discountedPrice}€`)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-xl mb-4">Événement introuvable</p>
          <button
            onClick={() => router.push('/feed')}
            className="text-purple-400 hover:text-purple-300"
          >
            Retour au feed
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-purple-800" style={{ paddingBottom }}>
      {/* Header avec image */}
      <div className="relative h-96">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: event.cover_image_url ? `url(${event.cover_image_url})` : 'linear-gradient(to bottom right, #7c3aed, #ec4899)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        </div>

        {/* Navigation Header */}
        <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10">
          <button
            onClick={() => router.back()}
            className="bg-black/50 backdrop-blur-sm p-3 rounded-full text-white hover:bg-black/70 transition-colors"
          >
            <ArrowLeft size={24} />
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleShare}
              className="bg-black/50 backdrop-blur-sm p-3 rounded-full text-white hover:bg-black/70 transition-colors"
            >
              <Share2 size={24} />
            </button>
            <button
              onClick={handleLike}
              className={`backdrop-blur-sm p-3 rounded-full transition-all ${
                isLiked
                  ? 'bg-pink-500 text-white'
                  : 'bg-black/50 text-white hover:bg-black/70'
              }`}
            >
              <Heart size={24} fill={isLiked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        {/* Badges */}
        <div className="absolute top-20 left-4 flex flex-wrap gap-2">
          <span className="bg-purple-600/90 backdrop-blur-sm px-3 py-1 rounded-full text-white text-xs font-medium">
            {event.event_type}
          </span>
          {event.is_premium && (
            <span className="bg-yellow-600/90 backdrop-blur-sm px-3 py-1 rounded-full text-white text-xs font-medium flex items-center">
              <Star size={12} className="mr-1" />
              Premium
            </span>
          )}
        </div>

        {/* Titre en bas de l'image */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h1 className="text-4xl font-bold text-white mb-2">{event.title}</h1>
          <p className="text-purple-200 text-lg">{event.venue_name}</p>
        </div>
      </div>

      {/* Contenu */}
      <div className="px-4 py-6 space-y-6">
        {/* Infos principales */}
        <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30 space-y-4">
          <div className="flex items-start space-x-3">
            <Calendar className="text-purple-400 flex-shrink-0 mt-1" size={20} />
            <div>
              <p className="text-white font-medium">{formatDate(event.start_date)}</p>
              <p className="text-gray-400 text-sm">à partir de {formatTime(event.start_date)}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <MapPin className="text-purple-400 flex-shrink-0 mt-1" size={20} />
            <div>
              <p className="text-white font-medium">{event.venue_name}</p>
              <p className="text-gray-400 text-sm">{event.venue_address}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Euro className="text-purple-400 flex-shrink-0 mt-1" size={20} />
            <div className="flex-1">
              {promoApplied ? (
                <div>
                  <p className="text-white font-medium line-through text-gray-500">{event.price}€</p>
                  <p className="text-pink-400 font-bold text-xl">{discountedPrice}€</p>
                  <p className="text-green-400 text-xs mt-1">Code promo appliqué !</p>
                </div>
              ) : (
                <p className="text-white font-medium">{event.price}€</p>
              )}
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Users className="text-purple-400 flex-shrink-0 mt-1" size={20} />
            <div>
              <p className="text-white font-medium">{event.current_participants || 0} / {event.max_participants} participants</p>
              <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                  style={{ width: `${((event.current_participants || 0) / event.max_participants) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center">
            <Sparkles className="mr-2" size={20} />
            À propos de l&apos;événement
          </h2>
          <p className="text-gray-300 leading-relaxed whitespace-pre-line">{event.description}</p>
        </div>

        {/* Intérêts / Tags */}
        {event.interests && event.interests.length > 0 && (
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center">
              <Tag className="mr-2" size={20} />
              Catégories
            </h2>
            <div className="flex flex-wrap gap-2">
              {event.interests.map((interest, idx) => (
                <span
                  key={idx}
                  className="bg-purple-600/30 border border-purple-500/50 px-3 py-2 rounded-full text-purple-200 text-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Code Promo */}
        {!promoApplied && (
          <div className="bg-gradient-to-r from-pink-600/20 to-purple-600/20 backdrop-blur-sm rounded-2xl p-6 border border-pink-500/30">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center">
                <Tag className="mr-2" size={20} />
                Code Promo
              </h2>
              {!showPromoInput && (
                <button
                  onClick={() => setShowPromoInput(true)}
                  className="text-pink-400 hover:text-pink-300 text-sm font-medium flex items-center"
                >
                  J&apos;ai un code
                  <ChevronRight size={16} className="ml-1" />
                </button>
              )}
            </div>

            {showPromoInput && (
              <div className="space-y-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Entrer le code promo"
                    className="flex-1 bg-black/50 border border-purple-500/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pink-500"
                  />
                  <button
                    onClick={handleApplyPromoCode}
                    className="bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-500 hover:to-pink-600 text-white px-6 py-3 rounded-xl font-medium transition-all"
                  >
                    Appliquer
                  </button>
                </div>
                {promoError && (
                  <p className="text-red-400 text-sm">{promoError}</p>
                )}
              </div>
            )}

            <p className="text-gray-400 text-sm mt-3">
              Utilise un code promo d&apos;une ambassadrice pour obtenir une réduction
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3 mb-20">
          <button
            onClick={handleToggleGoing}
            className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
              isGoing
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-purple-600/30 hover:bg-purple-600/50 text-white border border-purple-500/50'
            }`}
          >
            {isGoing ? "✓ J'y vais !" : "Je veux y aller"}
          </button>

          <button
            onClick={handleBooking}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center space-x-2"
          >
            <span>Réserver maintenant</span>
            <ExternalLink size={20} />
          </button>
        </div>

        {/* CTA pour les Models */}
        {profile?.role === 'model' && (
          <div className="bg-gradient-to-r from-pink-600/20 to-purple-600/20 backdrop-blur-sm rounded-2xl p-6 border border-pink-500/30">
            <div className="flex items-start space-x-4">
              <div className="bg-pink-500/20 p-3 rounded-xl">
                <TrendingUp className="text-pink-400" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold mb-2">Gagne de l&apos;argent avec cet événement</h3>
                <p className="text-gray-300 text-sm mb-4">
                  Crée un code promo pour cet événement et gagne {profile.commission_rate || 10}% sur chaque réservation
                </p>
                <button
                  onClick={() => router.push('/model/codes')}
                  className="bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-500 hover:to-pink-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all"
                >
                  Créer un code promo
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <BottomNav currentPath={`/event/${eventId}`} />
    </div>
  )
}
