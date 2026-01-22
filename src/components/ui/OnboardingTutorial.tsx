'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Heart,
  Calendar,
  Zap,
  Trophy,
  Tag,
  Users,
  Sparkles,
  Target,
  TrendingUp,
  Gift,
  X
} from 'lucide-react'

interface OnboardingStep {
  title: string
  description: string
  icon: React.ReactNode
  image?: string
  color: string
}

interface OnboardingTutorialProps {
  role: 'guest' | 'model'
  onComplete: () => void
  onSkip: () => void
}

export default function OnboardingTutorial({ role, onComplete, onSkip }: OnboardingTutorialProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)

  const guestSteps: OnboardingStep[] = [
    {
      title: 'Bienvenue sur Yurpass !',
      description: 'Découvre les meilleurs événements de la vie nocturne parisienne, personnalisés selon tes goûts.',
      icon: <Sparkles size={48} />,
      color: 'from-purple-600 to-pink-600'
    },
    {
      title: 'Swipe et découvre',
      description: 'Parcours les événements et swipe à droite pour ceux qui t\'intéressent. Plus tu interagis, plus nos recommandations seront précises !',
      icon: <Heart size={48} />,
      color: 'from-pink-600 to-red-600'
    },
    {
      title: 'Marque tes événements',
      description: 'Indique "J\'y vais" pour ajouter l\'événement à ton agenda et recevoir des rappels.',
      icon: <Calendar size={48} />,
      color: 'from-purple-600 to-blue-600'
    },
    {
      title: 'Gagne des XP et monte de niveau',
      description: 'Participe à des événements, maintiens ton streak et déblo que des badges exclusifs. Plus tu es actif, plus tu gagnes de récompenses !',
      icon: <Trophy size={48} />,
      color: 'from-yellow-600 to-orange-600'
    },
    {
      title: 'Utilise des codes promos',
      description: 'Les ambassadrices Yurpass partagent des codes promo exclusifs. Utilise-les pour des réductions sur tes événements préférés !',
      icon: <Tag size={48} />,
      color: 'from-green-600 to-emerald-600'
    },
    {
      title: 'Prêt à découvrir Paris by night ?',
      description: 'C\'est parti ! Commence à explorer les événements qui t\'attendent ce soir.',
      icon: <Zap size={48} />,
      color: 'from-purple-600 to-pink-600'
    }
  ]

  const modelSteps: OnboardingStep[] = [
    {
      title: 'Bienvenue Ambassadrice !',
      description: 'Tu es maintenant une ambassadrice Yurpass. Gagne de l\'argent en promouvant les meilleurs événements de Paris.',
      icon: <Sparkles size={48} />,
      color: 'from-pink-600 to-purple-600'
    },
    {
      title: 'Crée tes codes promos',
      description: 'Génère des codes promo personnalisés pour les événements. Chaque utilisation te rapporte une commission !',
      icon: <Tag size={48} />,
      color: 'from-purple-600 to-blue-600'
    },
    {
      title: 'Partage sur tes réseaux',
      description: 'Partage tes codes sur Instagram, TikTok, et autres réseaux sociaux. Plus tu as de reach, plus tu gagnes !',
      icon: <Users size={48} />,
      color: 'from-pink-600 to-red-600'
    },
    {
      title: 'Suis tes performances',
      description: 'Consulte tes stats en temps réel : nombre d\'utilisations, taux de conversion, gains totaux.',
      icon: <TrendingUp size={48} />,
      color: 'from-blue-600 to-cyan-600'
    },
    {
      title: 'Accomplis des missions',
      description: 'Des missions spéciales te sont proposées avec des bonus. Valide-les pour augmenter tes gains !',
      icon: <Target size={48} />,
      color: 'from-orange-600 to-yellow-600'
    },
    {
      title: 'Monte de niveau',
      description: 'De Rookie à Icon, progresse dans les niveaux pour augmenter ton taux de commission et débloquer des avantages exclusifs.',
      icon: <Trophy size={48} />,
      color: 'from-yellow-600 to-amber-600'
    },
    {
      title: 'Prête à gagner de l\'argent ?',
      description: 'C\'est parti ! Commence à créer tes premiers codes promos et partage-les avec ta communauté.',
      icon: <Gift size={48} />,
      color: 'from-pink-600 to-purple-600'
    }
  ]

  const steps = role === 'guest' ? guestSteps : modelSteps
  const step = steps[currentStep]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      onComplete()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-lg flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Close button */}
        <button
          onClick={onSkip}
          className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors"
        >
          <X size={32} />
        </button>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">
              Étape {currentStep + 1} sur {steps.length}
            </span>
            <button
              onClick={onSkip}
              className="text-purple-400 hover:text-purple-300 text-sm"
            >
              Passer le tutoriel
            </button>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className={`bg-gradient-to-r ${step.color} h-2 rounded-full transition-all duration-500`}
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="bg-gradient-to-br from-purple-900/50 to-black border border-purple-500/30 rounded-3xl p-8 md:p-12 text-center">
          {/* Icon */}
          <div
            className={`inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br ${step.color} mb-6 text-white`}
          >
            {step.icon}
          </div>

          {/* Title */}
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {step.title}
          </h2>

          {/* Description */}
          <p className="text-gray-300 text-lg leading-relaxed mb-8 max-w-xl mx-auto">
            {step.description}
          </p>

          {/* Navigation */}
          <div className="flex items-center justify-between space-x-4">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                currentStep === 0
                  ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                  : 'bg-gray-800 hover:bg-gray-700 text-white'
              }`}
            >
              Précédent
            </button>

            <div className="flex space-x-2">
              {steps.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentStep
                      ? 'w-8 bg-gradient-to-r ' + step.color
                      : idx < currentStep
                      ? 'w-2 bg-purple-600'
                      : 'w-2 bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              className={`px-6 py-3 rounded-xl font-medium transition-all bg-gradient-to-r ${step.color} hover:opacity-90 text-white`}
            >
              {currentStep === steps.length - 1 ? 'Commencer' : 'Suivant'}
            </button>
          </div>
        </div>

        {/* Additional tips */}
        {role === 'model' && currentStep === 1 && (
          <div className="mt-6 bg-pink-600/10 border border-pink-500/30 rounded-xl p-4 text-center">
            <p className="text-pink-300 text-sm">
              💡 Astuce : Les codes personnalisés (ex: MARIE10) fonctionnent mieux que les codes génériques !
            </p>
          </div>
        )}

        {role === 'guest' && currentStep === 3 && (
          <div className="mt-6 bg-yellow-600/10 border border-yellow-500/30 rounded-xl p-4 text-center">
            <p className="text-yellow-300 text-sm">
              🔥 Maintiens un streak de 7 jours pour débloquer le badge &quot;Party Addict&quot; !
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
