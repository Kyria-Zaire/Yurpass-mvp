'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase, type Profile, type Event } from '@/lib/supabase'
import EventCard from '@/components/ui/EventCard'
import SwipeContainer from '@/components/ui/SwipeContainer'
import { RotateCcw, Flame, TrendingUp, Heart, X, AlertCircle } from 'lucide-react'
import BottomNav, { useBottomNavSpacing } from '@/components/ui/BottomNav'
import WelcomeModal from '@/components/ui/WelcomeModal'
import OnboardingTutorial from '@/components/ui/OnboardingTutorial'
import PWAInstall from '@/components/ui/PWAInstall'

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */
type EventWithStats = Event & {
  host_name: string
  host_avatar?: string | null
  interest_count: number
  going_count: number
  score?: number
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */
export default function FeedPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const LIMIT = 10

  const [, setUser]       = useState<unknown>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [events, setEvents]   = useState<EventWithStats[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [isPaginating, setIsPaginating] = useState(false)
  const [likeAnim, setLikeAnim] = useState(false)
  const [passAnim, setPassAnim] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const [page, setPage]       = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const loadingRef = useRef(false)

  // Onboarding states
  const [showWelcome, setShowWelcome] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)

  /* ----------------- Fetch events paginés ------------------------- */
  const fetchEvents = useCallback(async (pageNum = 1) => {
    if (!profile || loadingRef.current) return

    loadingRef.current = true
    setIsPaginating(true)
    setError(null)

    try {
      const offset = (pageNum - 1) * LIMIT

      // Charger les événements directement sans RPC function
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('status', 'published')
        .gte('start_date', new Date().toISOString())
        .order('start_date', { ascending: true })
        .range(offset, offset + LIMIT - 1)

      if (error) throw error

      if (!data || data.length === 0) {
        setHasMore(false)
        return
      }

      // Transformer les données pour ajouter les champs manquants
      const eventsWithStats: EventWithStats[] = data.map(event => ({
        ...event,
        host_name: 'Admin',
        host_avatar: null,
        interest_count: 0,
        going_count: 0,
        score: Math.floor(Math.random() * 30) + 70 // Score aléatoire 70-100
      }))

      if (pageNum === 1) {
        setEvents(eventsWithStats)
        setHasMore(data.length === LIMIT)
        setCurrentIndex(0)
      } else {
        setEvents(prev => [...prev, ...eventsWithStats])
        setHasMore(data.length === LIMIT)
      }

      setPage(pageNum)

    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Erreur chargement événements'
      setError(errorMessage)
    } finally {
      loadingRef.current = false
      setIsPaginating(false)
    }
  }, [profile])

  /* ----------------- Fetch user & profil -------------------------- */
  useEffect(() => {
    let cancelled = false
    const init = async () => {
      try {
        const { data: { user }, error: authE } = await supabase.auth.getUser()
        if (authE || !user) { router.push('/login'); return }
        if (cancelled) return
        setUser(user)

        const { data: prof, error: profE } = await supabase
          .from('profiles').select('*').eq('user_id', user.id).single()
        if (profE) throw new Error('Profil introuvable')
        if (cancelled) return
        setProfile(prof)

        // Vérifier si c'est un nouvel utilisateur (depuis l'inscription)
        const isNew = searchParams?.get('new') === 'true'
        if (isNew) {
          setShowWelcome(true)
        }

      } catch (e: unknown) {
        if (cancelled) return
        const errorMessage = e instanceof Error ? e.message : 'Erreur inconnue'
        setError(errorMessage)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => { cancelled = true }
  }, [router, searchParams])

  /* ----------------- Fetch initial events ------------------------ */
  useEffect(() => {
    if (profile) fetchEvents(1)
  }, [profile, fetchEvents])

  /* ----------------- Navigation / swipe -------------------------- */
  const nextEvent = useCallback(async () => {
    if (events.length === 0) return
    const nextIndex = currentIndex + 1

    // Pré-charger la prochaine page si on approche de la fin
    if (hasMore && !loadingRef.current && nextIndex >= events.length - 3) {
      fetchEvents(page + 1)
    }

    // Passer à l'événement suivant
    if (nextIndex >= events.length) {
      if (hasMore && !loadingRef.current) return
      setCurrentIndex(0)
      return
    }

    setCurrentIndex(nextIndex)
  }, [currentIndex, events.length, hasMore, fetchEvents, page])

  const prevEvent = useCallback(() => {
    if (events.length === 0) return
    setCurrentIndex(i => (i === 0 ? events.length - 1 : i - 1))
  }, [events.length])

  const handleSwipeUp = useCallback(() => nextEvent(), [nextEvent])
  const handleSwipeDown = useCallback(() => prevEvent(), [prevEvent])

  /* ----------------- Actions Like / Pass ------------------------- */
  const handleSwipeRight = useCallback(async () => {
    const ev = events[currentIndex]
    if (!ev || !profile) return

    setLikeAnim(true)
    nextEvent()
    setTimeout(() => setLikeAnim(false), 700)

    // Enregistrer le like directement dans la base de données
    try {
      await supabase
        .from('event_interests')
        .upsert({
          user_id: profile.id,
          event_id: ev.id,
          interest_type: 'interested',
          is_going: false
        }, {
          onConflict: 'user_id,event_id'
        })
    } catch (error) {
      console.error('Erreur lors du like:', error)
    }
  }, [events, currentIndex, profile, nextEvent])

  const handleSwipeLeft = useCallback(() => {
    setPassAnim(true)
    nextEvent()
    setTimeout(() => setPassAnim(false), 500)
  }, [nextEvent])

  /* ----------------- Molette = swipe ------------------------------ */
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 30) return
      e.preventDefault()
      e.deltaY > 0 ? handleSwipeUp() : handleSwipeDown()
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [handleSwipeUp, handleSwipeDown])

  /* ----------------- UI states ----------------------------------- */
  const { paddingBottom } = useBottomNavSpacing()

  if (loading) return <FullScreenSpinner />
  if (error) return <ErrorScreen msg={error} retry={() => fetchEvents(page)} />
  if (!events.length) return <EmptyFeed retry={() => fetchEvents(1)} />

  const current = events[currentIndex]

  /* ----------------- Render --------------------------------------*/

  return (
    <div className={`min-h-screen bg-black relative overflow-hidden ${paddingBottom}`}>
      {/* Welcome Modal */}
      {showWelcome && profile && (
        <WelcomeModal
          role={profile.role as 'guest' | 'model'}
          userName={profile.first_name || 'invité'}
          onClose={() => {
            setShowWelcome(false)
            setShowOnboarding(true)
          }}
        />
      )}

      {/* Onboarding Tutorial */}
      {showOnboarding && profile && (
        <OnboardingTutorial
          role={profile.role as 'guest' | 'model'}
          onComplete={() => {
            setShowOnboarding(false)
            // Nettoyer l'URL
            router.replace('/feed')
          }}
          onSkip={() => {
            setShowOnboarding(false)
            router.replace('/feed')
          }}
        />
      )}

      <BottomNav />
      <PWAInstall />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-purple-500/20 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-bold text-white">Yurpass</h1>
            <div className="flex items-center space-x-1 text-xs text-purple-300">
              <Flame size={14} /><span>{currentIndex + 1}/{events.length}</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => fetchEvents(page)}
              className="p-2 text-purple-400 hover:text-white disabled:opacity-50"
              disabled={loadingRef.current}
            >
              <RotateCcw size={18} className={isPaginating ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </header>

      {/* Swipe area */}
      <SwipeContainer
        trackMouse
        delta={30}
        onSwipedUp={handleSwipeUp}
        onSwipedDown={handleSwipeDown}
        onSwipedLeft={handleSwipeLeft}
        onSwipedRight={handleSwipeRight}
        className="h-screen pt-16"
      >
        <div className="h-full px-4 pb-4">
          <EventCard event={current} onLike={handleSwipeRight} onPass={handleSwipeLeft} className="w-full h-full" />
        </div>
      </SwipeContainer>

      {/* Indicators */}
      <div className="fixed right-4 top-1/2 -translate-y-1/2 flex flex-col space-y-2 z-40">
        {events.slice(0, 5).map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`w-1 h-8 rounded-full transition-all ${idx === currentIndex ? 'bg-white w-2' : idx < currentIndex ? 'bg-purple-500' : 'bg-gray-600'}`}
          />
        ))}
      </div>

      {/* Pagination spinner */}
      {isPaginating && currentIndex + 1 >= events.length && hasMore && (
        <div className="fixed bottom-1/2 left-1/2 -translate-x-1/2 translate-y-20 z-40">
          <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Bottom-left info */}
      <div className="fixed bottom-6 left-4 text-white text-xs space-y-1 z-40">
        <div className="bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">
          <TrendingUp size={12} className="inline mr-1" />
          Match: {current.score ?? 0}%
        </div>
      </div>

      {/* Animations */}
      {likeAnim && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="animate-ping"><Heart className="text-red-500 w-16 h-16 fill-current" /></div>
        </div>
      )}
      {passAnim && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="animate-bounce"><X className="text-gray-400 w-12 h-12" /></div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* UI helper components                                               */
/* ------------------------------------------------------------------ */
const FullScreenSpinner = () => (
  <div className="min-h-screen bg-black flex items-center justify-center">
    <div className="text-center">
      <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-white text-lg">Préparation de ton feed…</p>
    </div>
  </div>
)

const ErrorScreen = ({ msg, retry }: { msg: string; retry: () => void }) => (
  <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-red-800 flex items-center justify-center">
    <div className="text-center px-4">
      <AlertCircle className="text-red-400 w-16 h-16 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-white mb-4">Oups !</h2>
      <p className="text-red-200 mb-8">{msg}</p>
      <button onClick={retry} className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium">Réessayer</button>
    </div>
  </div>
)

const EmptyFeed = ({ retry }: { retry: () => void }) => (
  <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-purple-800 flex items-center justify-center">
    <div className="text-center px-4">
      <div className="text-6xl mb-4">🎪</div>
      <h2 className="text-2xl font-bold text-white mb-4">Aucun événement</h2>
      <p className="text-purple-200 mb-8">Crée-en ou reviens plus tard !</p>
      <button onClick={retry} className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-medium">Actualiser</button>
    </div>
  </div>
)
