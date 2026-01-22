'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { User, Mail, Lock, MapPin, ArrowRight, Check, Star, Home, Heart, DollarSign, Calendar, Users, Target, Zap } from 'lucide-react'

type ProfileType = 'guest' | 'model'

interface FormData {
  email: string
  password: string
  first_name: string
  last_name: string
  city: string
  role: ProfileType | ''
  // Guest specific
  preferred_event_types: string[]
  budget_range: 'low' | 'medium' | 'high' | 'luxury' | ''
  social_frequency: 'rare' | 'regular' | 'frequent' | ''
  // Model specific
  social_platforms: string[]
  follower_count: 'micro' | 'small' | 'medium' | 'large' | ''
  content_style: 'lifestyle' | 'fashion' | 'party' | 'food' | ''
}

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState<'profile' | 'details' | 'profiling'>('profile')
  
  // Form state
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    city: '',
    role: '',
    // Guest profiling
    preferred_event_types: [],
    budget_range: '',
    social_frequency: '',
    // Model profiling
    social_platforms: [],
    follower_count: '',
    content_style: ''
  })

  const profileTypes = [
    {
      id: 'guest' as ProfileType,
      title: 'Invité',
      subtitle: 'Découvre & participe',
      icon: <User className="w-8 h-8" />,
      description: 'Explore les meilleures soirées parisiennes, participe aux événements et profite de l\'expérience Yurpass.',
      features: [
        'Accès au feed événements',
        'Participation aux soirées',
        'Système de like/dislike',
        'Gestion de tes intérêts'
      ],
      color: 'from-gray-600 to-gray-700',
      borderColor: 'border-gray-500/30',
      bgColor: 'bg-gray-800/50'
    },
    {
      id: 'model' as ProfileType,
      title: 'Modèle/Ambassadrice',
      subtitle: 'Promouvois & gagne',
      icon: <Star className="w-8 h-8" />,
      description: 'Promouvois les événements Yurpass, gagne des commissions et développe ton influence.',
      features: [
        'Codes promo personnalisés',
        'Commissions jusqu\'à 30%',
        'Missions événements rémunérées',
        'Dashboard gains complet'
      ],
      color: 'from-pink-600 to-pink-700',
      borderColor: 'border-pink-500/30',
      bgColor: 'bg-pink-800/20'
    }
  ]

  const handleProfileSelect = (profileType: ProfileType) => {
    setFormData(prev => ({ ...prev, role: profileType }))
  }

  const handleNext = () => {
    if (!formData.role) {
      setError('Veuillez sélectionner un type de profil')
      return
    }
    setStep('details')
    setError(null)
  }

  const handleBack = () => {
    if (step === 'profiling') {
      setStep('details')
    } else if (step === 'details') {
      setStep('profile')
    }
    setError(null)
  }

  const handleNextToProfiling = () => {
    if (!formData.first_name || !formData.last_name || !formData.email || !formData.password || !formData.city) {
      setError('Veuillez remplir tous les champs obligatoires')
      return
    }
    setStep('profiling')
    setError(null)
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)

    try {
      // Validation du profilage selon le rôle
      if (formData.role === 'guest') {
        if (!formData.preferred_event_types.length || !formData.budget_range || !formData.social_frequency) {
          throw new Error('Veuillez répondre à toutes les questions de profilage')
        }
      } else if (formData.role === 'model') {
        if (!formData.social_platforms.length || !formData.follower_count || !formData.content_style) {
          throw new Error('Veuillez répondre à toutes les questions de profilage')
        }
      }

      // Inscription Supabase
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            first_name: formData.first_name,
            last_name: formData.last_name,
          }
        }
      })

      if (authError) throw authError

      if (authData.user) {
        // Préparer les données du profil
        const profileData: Record<string, unknown> = {
          first_name: formData.first_name,
          last_name: formData.last_name,
          city: formData.city,
          role: formData.role,
          status: 'active',
          subscription_plan: formData.role === 'guest' ? 'free' : 'basic'
        }

        // Ajouter les données de profilage selon le rôle
        if (formData.role === 'guest') {
          profileData.preferred_event_types = formData.preferred_event_types
          profileData.budget_range = formData.budget_range
          profileData.social_frequency = formData.social_frequency
        } else if (formData.role === 'model') {
          profileData.social_media_links = {
            platforms: formData.social_platforms,
            followers_count: formData.follower_count === 'micro' ? 1000 :
                           formData.follower_count === 'small' ? 10000 :
                           formData.follower_count === 'medium' ? 100000 : 500000,
            engagement_rate: 3.5 // Valeur par défaut
          }
          profileData.model_level = 'rookie'
          profileData.model_earnings = 0
          profileData.model_commission_rate = 15
        }

        // Créer le profil avec le rôle sélectionné (UPSERT)
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            user_id: authData.user.id,
            email: formData.email,
            ...profileData
          }, {
            onConflict: 'user_id'
          })

        if (profileError) {
          console.error('Erreur profil:', profileError)
          throw new Error(`Erreur lors de la création du profil: ${profileError.message}`)
        }

        // Redirection selon le profil avec paramètre new=true pour déclencher l'onboarding
        if (formData.role === 'model') {
          router.push('/feed?new=true')
        } else {
          router.push('/feed?new=true')
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'profile') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
        <div className="container mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4">Rejoins Yurpass</h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Choisis ton profil pour une expérience personnalisée
            </p>
          </div>

          {/* Profile Selection */}
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {profileTypes.map((profile) => (
                <div
                  key={profile.id}
                  onClick={() => handleProfileSelect(profile.id)}
                  className={`relative cursor-pointer rounded-2xl p-8 border-2 transition-all duration-300 hover:scale-105 ${
                    formData.role === profile.id
                      ? `${profile.borderColor} ${profile.bgColor} ring-2 ring-white/20`
                      : 'border-gray-700 bg-gray-800/30 hover:border-gray-600'
                  }`}
                >
                  {/* Selection indicator */}
                  {formData.role === profile.id && (
                    <div className="absolute top-4 right-4 w-8 h-8 bg-white rounded-full flex items-center justify-center">
                      <Check className="w-5 h-5 text-gray-900" />
                    </div>
                  )}

                  {/* Icon */}
                  <div className={`w-16 h-16 bg-gradient-to-r ${profile.color} rounded-2xl flex items-center justify-center text-white mb-6 mx-auto`}>
                    {profile.icon}
                  </div>

                  {/* Content */}
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-white mb-2">{profile.title}</h3>
                    <p className="text-gray-400 text-lg mb-4">{profile.subtitle}</p>
                    <p className="text-gray-300 mb-6 leading-relaxed">{profile.description}</p>

                    {/* Features */}
                    <div className="space-y-3">
                      {profile.features.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-3 text-gray-300">
                          <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Error message */}
            {error && (
              <div className="max-w-2xl mx-auto mb-8">
                <div className="bg-red-900/30 border border-red-500/50 rounded-xl p-4">
                  <p className="text-red-300 text-center">{error}</p>
                </div>
              </div>
            )}

            {/* Next button */}
            <div className="text-center">
              <button
                onClick={handleNext}
                disabled={!formData.role}
                className="inline-flex items-center space-x-3 bg-white text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 hover:bg-gray-100 disabled:bg-gray-600 disabled:cursor-not-allowed"
              >
                <span>Continuer</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (step === 'details') {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <button
            onClick={handleBack}
            className="text-gray-400 hover:text-white transition-colors mb-4"
          >
            ← Retour au choix de profil
          </button>
          <h1 className="text-4xl font-bold text-white mb-2">Finalise ton inscription</h1>
          <p className="text-gray-300">
            Profil sélectionné : <span className="text-white font-semibold">
              {profileTypes.find(p => p.id === formData.role)?.title}
            </span>
          </p>
        </div>

        <div className="max-w-2xl mx-auto bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50">
          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            {/* Informations de base */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white flex items-center">
                <User className="mr-2" size={20} />
                Informations personnelles
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Prénom *
                  </label>
                  <input
                    type="text"
                    value={formData.first_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                    className="w-full bg-gray-900 text-white rounded-xl px-4 py-3 border border-gray-600 focus:border-white focus:outline-none transition-colors"
                    placeholder="Ton prénom"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nom *
                  </label>
                  <input
                    type="text"
                    value={formData.last_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                    className="w-full bg-gray-900 text-white rounded-xl px-4 py-3 border border-gray-600 focus:border-white focus:outline-none transition-colors"
                    placeholder="Ton nom"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Mail className="inline mr-1" size={16} />
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full bg-gray-900 text-white rounded-xl px-4 py-3 border border-gray-600 focus:border-white focus:outline-none transition-colors"
                  placeholder="ton.email@exemple.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <MapPin className="inline mr-1" size={16} />
                  Ville *
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                  className="w-full bg-gray-900 text-white rounded-xl px-4 py-3 border border-gray-600 focus:border-white focus:outline-none transition-colors"
                  placeholder="Paris, Lyon, Marseille..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Lock className="inline mr-1" size={16} />
                  Mot de passe *
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full bg-gray-900 text-white rounded-xl px-4 py-3 border border-gray-600 focus:border-white focus:outline-none transition-colors"
                  placeholder="8+ caractères"
                  minLength={8}
                  required
                />
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-900/30 border border-red-500/50 rounded-xl p-4">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            {/* Next button */}
            <button
              type="button"
              onClick={handleNextToProfiling}
              className="w-full bg-white text-gray-900 py-4 px-8 rounded-xl font-semibold text-lg transition-all duration-300 hover:bg-gray-100 flex items-center justify-center space-x-3"
            >
              <span>Continuer vers le profilage</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            {/* Login link */}
            <div className="text-center">
              <p className="text-gray-400">
                Déjà inscrit ?{' '}
                <Link href="/login" className="text-white hover:text-gray-300 transition-colors font-medium">
                  Se connecter
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
    )
  }

  // Section de profilage
  return (
    <div className={`min-h-screen ${formData.role === 'guest' ? 'bg-gradient-to-br from-gray-900 via-black to-gray-800' : 'bg-gradient-to-br from-pink-900 via-black to-purple-800'}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header personnalisé selon le profil */}
        <div className="text-center mb-8">
          <button
            onClick={handleBack}
            className="text-gray-400 hover:text-white transition-colors mb-4"
          >
            ← Retour aux informations
          </button>

          {formData.role === 'guest' && (
            <>
              <h1 className="text-4xl font-bold text-white mb-2">Ton Profil Invité</h1>
              <p className="text-gray-300">Personnalise ton expérience Yurpass</p>
            </>
          )}

          {formData.role === 'model' && (
            <>
              <h1 className="text-4xl font-bold text-white mb-2">Ton Profil Ambassadrice</h1>
              <p className="text-pink-300">Définis ton influence et tes objectifs</p>
            </>
          )}
        </div>

        <div className={`max-w-5xl mx-auto backdrop-blur-sm rounded-2xl p-8 border ${
          formData.role === 'guest' ? 'bg-gray-800/50 border-gray-700/50' :
          'bg-pink-800/20 border-pink-500/30'
        }`}>
          {formData.role === 'guest' && <GuestProfiling formData={formData} setFormData={setFormData} />}
          {formData.role === 'model' && <ModelProfiling formData={formData} setFormData={setFormData} />}

          {/* Error message */}
          {error && (
            <div className="bg-red-900/30 border border-red-500/50 rounded-xl p-4 mt-6">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Submit button personnalisé */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-4 px-8 rounded-xl font-semibold text-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center space-x-3 mt-8 ${
              formData.role === 'guest' ? 'bg-white text-gray-900 hover:bg-gray-100 disabled:bg-gray-600' :
              'bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-500 hover:to-pink-600 text-white disabled:bg-gray-600'
            }`}
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                <span>Création du compte...</span>
              </>
            ) : (
              <>
                <span>Finaliser mon inscription</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

// Composant de profilage pour les Invités
function GuestProfiling({ formData, setFormData }: { formData: FormData, setFormData: React.Dispatch<React.SetStateAction<FormData>> }) {
  const eventTypes = [
    { id: 'nightclub', label: 'Boîtes de nuit', desc: 'Clubs et soirées', icon: <Users className="w-6 h-6" />, color: 'from-purple-600 to-purple-700' },
    { id: 'bar', label: 'Bars & Pubs', desc: 'Ambiance décontractée', icon: <Home className="w-6 h-6" />, color: 'from-blue-600 to-blue-700' },
    { id: 'restaurant', label: 'Restaurants', desc: 'Gastronomie fine', icon: <Star className="w-6 h-6" />, color: 'from-amber-600 to-amber-700' },
    { id: 'cultural', label: 'Culturel', desc: 'Théâtre, expositions', icon: <Calendar className="w-6 h-6" />, color: 'from-green-600 to-green-700' },
    { id: 'private', label: 'Soirées privées', desc: 'Événements exclusifs', icon: <Heart className="w-6 h-6" />, color: 'from-indigo-600 to-indigo-700' },
    { id: 'rooftop', label: 'Rooftops', desc: 'Vues panoramiques', icon: <Target className="w-6 h-6" />, color: 'from-pink-600 to-pink-700' }
  ]

  const budgetRanges = [
    { id: 'low', label: 'Économique', desc: 'Moins de 30€', icon: <DollarSign className="w-6 h-6" />, color: 'from-green-600 to-green-700' },
    { id: 'medium', label: 'Modéré', desc: '30€ - 70€', icon: <DollarSign className="w-6 h-6" />, color: 'from-yellow-600 to-yellow-700' },
    { id: 'high', label: 'Premium', desc: '70€ - 150€', icon: <DollarSign className="w-6 h-6" />, color: 'from-orange-600 to-orange-700' },
    { id: 'luxury', label: 'Luxe', desc: 'Plus de 150€', icon: <Star className="w-6 h-6" />, color: 'from-purple-600 to-purple-700' }
  ]

  const frequencies = [
    { id: 'rare', label: 'Occasionnel', desc: '1-2 fois par mois', icon: <Calendar className="w-6 h-6" />, color: 'from-gray-600 to-gray-700' },
    { id: 'regular', label: 'Régulier', desc: '2-3 fois par mois', icon: <Calendar className="w-6 h-6" />, color: 'from-blue-600 to-blue-700' },
    { id: 'frequent', label: 'Fréquent', desc: '1+ fois par semaine', icon: <Calendar className="w-6 h-6" />, color: 'from-red-600 to-red-700' }
  ]

  const handleEventTypeToggle = (eventType: string) => {
    setFormData((prev) => ({
      ...prev,
      preferred_event_types: prev.preferred_event_types.includes(eventType)
        ? prev.preferred_event_types.filter((type: string) => type !== eventType)
        : [...prev.preferred_event_types, eventType]
    }))
  }

  return (
    <div className="space-y-10">
      {/* Introduction */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <User className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Personnalise ton expérience</h2>
        <p className="text-gray-400">Aide-nous à te proposer les meilleures soirées parisiennes</p>
            </div>

            {/* Types d'événements préférés */}
      <div className="bg-black/30 rounded-2xl p-6 border border-gray-700/50">
        <h3 className="text-xl font-semibold text-white flex items-center mb-6">
          <Heart className="mr-3 text-pink-400" size={24} />
          Quels types d&apos;événements t&apos;intéressent ?
              </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {eventTypes.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => handleEventTypeToggle(type.id)}
              className={`group p-4 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 text-left ${
                      formData.preferred_event_types.includes(type.id)
                  ? `bg-gradient-to-r ${type.color} border-transparent text-white shadow-lg`
                  : 'bg-gray-900/50 border-gray-600 text-gray-300 hover:border-gray-500 hover:bg-gray-800/50'
                    }`}
                  >
              <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                {type.icon}
              </div>
              <div className="font-semibold text-sm mb-1">{type.label}</div>
              <div className="text-xs opacity-75">{type.desc}</div>
                  </button>
                ))}
              </div>
            </div>

      {/* Budget */}
      <div className="bg-black/30 rounded-2xl p-6 border border-gray-700/50">
        <h3 className="text-xl font-semibold text-white flex items-center mb-6">
          <DollarSign className="mr-3 text-green-400" size={24} />
          Quel est ton budget moyen par sortie ?
              </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {budgetRanges.map((budget) => (
                  <button
                    key={budget.id}
                    type="button"
              onClick={() => setFormData((prev) => ({ ...prev, budget_range: budget.id as FormData['budget_range'] }))}
              className={`group p-6 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 text-left ${
                      formData.budget_range === budget.id
                  ? `bg-gradient-to-r ${budget.color} border-transparent text-white shadow-lg`
                  : 'bg-gray-900/50 border-gray-600 text-gray-300 hover:border-gray-500 hover:bg-gray-800/50'
                    }`}
                  >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  {budget.icon}
                </div>
                      <div>
                  <div className="font-semibold text-lg">{budget.label}</div>
                        <div className="text-sm opacity-75">{budget.desc}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

      {/* Fréquence */}
      <div className="bg-black/30 rounded-2xl p-6 border border-gray-700/50">
        <h3 className="text-xl font-semibold text-white flex items-center mb-6">
          <Calendar className="mr-3 text-blue-400" size={24} />
          À quelle fréquence sors-tu ?
        </h3>
            <div className="space-y-4">
                {frequencies.map((freq) => (
                  <button
                    key={freq.id}
                    type="button"
              onClick={() => setFormData((prev) => ({ ...prev, social_frequency: freq.id as FormData['social_frequency'] }))}
              className={`group w-full p-6 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 text-left ${
                      formData.social_frequency === freq.id
                  ? `bg-gradient-to-r ${freq.color} border-transparent text-white shadow-lg`
                  : 'bg-gray-900/50 border-gray-600 text-gray-300 hover:border-gray-500 hover:bg-gray-800/50'
                    }`}
                  >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  {freq.icon}
                </div>
                      <div>
                  <div className="font-semibold text-lg">{freq.label}</div>
                        <div className="text-sm opacity-75">{freq.desc}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
    </div>
  )
}

// Composant de profilage pour les Modèles
function ModelProfiling({ formData, setFormData }: { formData: FormData, setFormData: React.Dispatch<React.SetStateAction<FormData>> }) {
  const socialPlatforms = [
    { id: 'instagram', label: 'Instagram', icon: <Star className="w-6 h-6" />, color: 'from-pink-600 to-purple-600', commission: '12%' },
    { id: 'tiktok', label: 'TikTok', icon: <Target className="w-6 h-6" />, color: 'from-red-600 to-pink-600', commission: '15%' },
    { id: 'youtube', label: 'YouTube', icon: <Users className="w-6 h-6" />, color: 'from-red-600 to-red-700', commission: '10%' },
    { id: 'twitter', label: 'Twitter', icon: <Heart className="w-6 h-6" />, color: 'from-blue-600 to-blue-700', commission: '8%' }
  ]

  const followerCounts = [
    { id: 'micro', label: 'Micro (1K-10K)', desc: 'Influence locale', icon: <Users className="w-6 h-6" />, color: 'from-green-600 to-green-700', earnings: '50-200€' },
    { id: 'small', label: 'Petit (10K-100K)', desc: 'Influence régionale', icon: <Star className="w-6 h-6" />, color: 'from-yellow-600 to-yellow-700', earnings: '200-1000€' },
    { id: 'medium', label: 'Moyen (100K-1M)', desc: 'Influence nationale', icon: <Target className="w-6 h-6" />, color: 'from-purple-600 to-purple-700', earnings: '1000-5000€' },
    { id: 'large', label: 'Grand (1M+)', desc: 'Influence internationale', icon: <Star className="w-6 h-6" />, color: 'from-pink-600 to-pink-700', earnings: '5000€+' }
  ]

  const contentStyles = [
    { id: 'lifestyle', label: 'Lifestyle', desc: 'Vie quotidienne, mode', icon: <Heart className="w-6 h-6" />, color: 'from-purple-600 to-purple-700', demand: 'Élevée' },
    { id: 'fashion', label: 'Fashion', desc: 'Mode, beauté, style', icon: <Star className="w-6 h-6" />, color: 'from-pink-600 to-pink-700', demand: 'Très élevée' },
    { id: 'party', label: 'Party', desc: 'Soirées, événements', icon: <Users className="w-6 h-6" />, color: 'from-red-600 to-red-700', demand: 'Élevée' },
    { id: 'food', label: 'Food', desc: 'Restaurants, gastronomie', icon: <Home className="w-6 h-6" />, color: 'from-amber-600 to-amber-700', demand: 'Moyenne' }
  ]

  const handlePlatformToggle = (platform: string) => {
    setFormData((prev) => ({
      ...prev,
      social_platforms: prev.social_platforms.includes(platform)
        ? prev.social_platforms.filter((p: string) => p !== platform)
        : [...prev.social_platforms, platform]
    }))
  }

  return (
    <div className="space-y-10">
      {/* Introduction */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-r from-pink-600 to-pink-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <Star className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Définis ton influence</h2>
        <p className="text-pink-300">Configure ton profil d&apos;ambassadrice pour maximiser tes revenus</p>
      </div>

      {/* Plateformes sociales */}
      <div className="bg-pink-900/20 rounded-2xl p-6 border border-pink-500/30">
        <h3 className="text-xl font-semibold text-white flex items-center mb-6">
          <Star className="mr-3 text-pink-400" size={24} />
          Sur quelles plateformes es-tu actif ?
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {socialPlatforms.map((platform) => (
            <button
              key={platform.id}
              type="button"
              onClick={() => handlePlatformToggle(platform.id)}
              className={`group relative p-6 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 text-center ${
                formData.social_platforms.includes(platform.id)
                  ? `bg-gradient-to-r ${platform.color} border-transparent text-white shadow-lg`
                  : 'bg-pink-900/30 border-pink-600/50 text-gray-300 hover:border-pink-500 hover:bg-pink-800/30'
              }`}
            >
              <div className="absolute top-2 right-2 bg-yellow-500 text-black px-2 py-1 rounded-full text-xs font-bold">
                {platform.commission}
              </div>
              <div className="w-12 h-12 bg-pink-700 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                {platform.icon}
              </div>
              <div className="text-sm font-semibold">{platform.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Nombre de followers */}
      <div className="bg-pink-900/20 rounded-2xl p-6 border border-pink-500/30">
        <h3 className="text-xl font-semibold text-white flex items-center mb-6">
          <Users className="mr-3 text-pink-400" size={24} />
          Combien de followers as-tu ?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {followerCounts.map((count) => (
            <button
              key={count.id}
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, follower_count: count.id as FormData['follower_count'] }))}
              className={`group p-6 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 text-left ${
                formData.follower_count === count.id
                  ? `bg-gradient-to-r ${count.color} border-transparent text-white shadow-lg`
                  : 'bg-pink-900/30 border-pink-600/50 text-gray-300 hover:border-pink-500 hover:bg-pink-800/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-pink-700 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    {count.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-lg">{count.label}</div>
                    <div className="text-sm opacity-75">{count.desc}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium opacity-75">Revenus</div>
                  <div className="text-lg font-bold">{count.earnings}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Style de contenu */}
      <div className="bg-pink-900/20 rounded-2xl p-6 border border-pink-500/30">
        <h3 className="text-xl font-semibold text-white flex items-center mb-6">
          <Zap className="mr-3 text-pink-400" size={24} />
          Quel est ton style de contenu ?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contentStyles.map((style) => (
            <button
              key={style.id}
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, content_style: style.id as FormData['content_style'] }))}
              className={`group relative p-6 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 text-left ${
                formData.content_style === style.id
                  ? `bg-gradient-to-r ${style.color} border-transparent text-white shadow-lg`
                  : 'bg-pink-900/30 border-pink-600/50 text-gray-300 hover:border-pink-500 hover:bg-pink-800/30'
              }`}
            >
              <div className="absolute top-2 right-2 bg-green-500 text-black px-2 py-1 rounded-full text-xs font-bold">
                {style.demand}
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-pink-700 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  {style.icon}
                </div>
                <div>
                  <div className="font-semibold text-lg">{style.label}</div>
                  <div className="text-sm opacity-75">{style.desc}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}