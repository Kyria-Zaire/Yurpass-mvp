'use client'

import { useState, useEffect } from 'react'
import {
  Sparkles,
  Heart,
  Trophy,
  Tag,
  Target,
  Gift,
  PartyPopper,
  Zap
} from 'lucide-react'

interface WelcomeModalProps {
  role: 'guest' | 'model'
  userName: string
  onClose: () => void
}

export default function WelcomeModal({ role, userName, onClose }: WelcomeModalProps) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    // Animation d'entrée
    const timer = setTimeout(() => setShow(true), 100)
    return () => clearTimeout(timer)
  }, [])

  const handleClose = () => {
    setShow(false)
    setTimeout(onClose, 300)
  }

  const guestContent = {
    title: `Bienvenue ${userName} ! 🎉`,
    subtitle: 'Prêt à découvrir la vie nocturne parisienne ?',
    features: [
      {
        icon: <Heart size={24} />,
        title: 'Swipe & Découvre',
        description: 'Des événements personnalisés selon tes goûts',
        color: 'from-pink-600 to-red-600'
      },
      {
        icon: <Trophy size={24} />,
        title: 'Gagne des XP',
        description: 'Monte de niveau et débloque des badges exclusifs',
        color: 'from-yellow-600 to-orange-600'
      },
      {
        icon: <Tag size={24} />,
        title: 'Codes Promos',
        description: 'Profite de réductions avec les codes ambassadrices',
        color: 'from-green-600 to-emerald-600'
      }
    ],
    bonusText: '🎁 Bonus de bienvenue : +100 XP',
    ctaText: 'Découvrir les événements'
  }

  const modelContent = {
    title: `Bienvenue Ambassadrice ${userName} ! ⭐`,
    subtitle: 'Prête à gagner de l\'argent en promouvant les meilleurs événements ?',
    features: [
      {
        icon: <Tag size={24} />,
        title: 'Codes Promos',
        description: 'Crée des codes personnalisés pour chaque événement',
        color: 'from-purple-600 to-pink-600'
      },
      {
        icon: <Target size={24} />,
        title: 'Missions',
        description: 'Accomplis des objectifs et gagne des bonus',
        color: 'from-orange-600 to-yellow-600'
      },
      {
        icon: <Zap size={24} />,
        title: `Commission ${10}%`,
        description: 'Gagne de l\'argent sur chaque réservation',
        color: 'from-blue-600 to-cyan-600'
      }
    ],
    bonusText: '🚀 Ton taux actuel : 10% (Niveau Rookie)',
    ctaText: 'Créer mon premier code'
  }

  const content = role === 'guest' ? guestContent : modelContent

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 overflow-y-auto ${
        show ? 'bg-black/80 backdrop-blur-sm' : 'bg-black/0'
      }`}
      onClick={handleClose}
    >
      <div
        className={`max-w-2xl w-full max-h-[90vh] my-auto transform transition-all duration-500 ${
          show ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Confetti Animation Effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: '-10%',
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${3 + Math.random() * 2}s`
              }}
            >
              {['🎉', '✨', '🎊', '⭐', '💫'][Math.floor(Math.random() * 5)]}
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-purple-900 via-black to-purple-800 border-2 border-purple-500/50 rounded-3xl shadow-2xl overflow-hidden overflow-y-auto max-h-[90vh]">
          {/* Header avec gradient */}
          <div className={`bg-gradient-to-r ${content.features[0].color} p-6 text-center relative overflow-hidden`}>
            <div className="absolute inset-0 bg-black/20" />
            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm mb-3">
                <PartyPopper size={32} className="text-white" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                {content.title}
              </h2>
              <p className="text-white/90 text-base">
                {content.subtitle}
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Features */}
            <div className="space-y-3 mb-4">
              {content.features.map((feature, idx) => (
                <div
                  key={idx}
                  className="flex items-start space-x-3 bg-black/30 rounded-xl p-3 border border-purple-500/20 hover:border-purple-500/40 transition-all"
                  style={{
                    animation: `slideInFromRight 0.5s ease-out ${idx * 0.1}s both`
                  }}
                >
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br ${feature.color} flex items-center justify-center text-white`}>
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-sm mb-1">{feature.title}</h3>
                    <p className="text-gray-400 text-xs">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bonus Badge */}
            <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 rounded-xl p-3 mb-4 text-center">
              <p className="text-yellow-300 font-medium text-sm">
                {content.bonusText}
              </p>
            </div>

            {/* CTA Button */}
            <button
              onClick={handleClose}
              className={`w-full bg-gradient-to-r ${content.features[0].color} hover:opacity-90 text-white py-3 rounded-xl font-bold text-base transition-all transform hover:scale-105 flex items-center justify-center space-x-2`}
            >
              <span>{content.ctaText}</span>
              <Sparkles size={18} />
            </button>

            {/* Footer hint */}
            <p className="text-gray-500 text-xs text-center mt-3">
              Tu pourras toujours revoir le tutoriel dans les paramètres
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }

        @keyframes slideInFromRight {
          from {
            transform: translateX(50px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .animate-confetti {
          animation: confetti linear infinite;
        }
      `}</style>
    </div>
  )
}
