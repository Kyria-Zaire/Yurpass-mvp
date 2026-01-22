'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Home, Heart, User, BarChart3, Ticket, Target, LayoutDashboard, Calendar, Users as UsersIcon, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type UserRole = 'guest' | 'model' | 'admin'

interface NavItem {
  id: string
  label: string
  icon: any
  path: string
  badge?: number
}

export default function BottomNav() {
  const router = useRouter()
  const pathname = usePathname()
  const [role, setRole] = useState<UserRole | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function getUserRole() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('user_id', user.id)
            .single()

          if (profile) {
            setRole(profile.role as UserRole)
          }
        }
      } catch (error) {
        console.error('Error fetching role:', error)
      } finally {
        setLoading(false)
      }
    }

    getUserRole()
  }, [])

  // Navigation items based on role
  const guestNavItems: NavItem[] = [
    { id: 'feed', label: 'Feed', icon: Home, path: '/feed' },
    { id: 'likes', label: 'Likes', icon: Heart, path: '/likes' },
    { id: 'profile', label: 'Profil', icon: User, path: '/profile' }
  ]

  const modelNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3, path: '/model/dashboard' },
    { id: 'codes', label: 'Codes', icon: Ticket, path: '/model/codes' },
    { id: 'missions', label: 'Missions', icon: Target, path: '/model/missions' },
    { id: 'profile', label: 'Profil', icon: User, path: '/profile' }
  ]

  const adminNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { id: 'events', label: 'Événements', icon: Calendar, path: '/admin/events' },
    { id: 'missions', label: 'Missions', icon: Target, path: '/admin/missions' },
    { id: 'users', label: 'Utilisateurs', icon: UsersIcon, path: '/admin/users' }
  ]

  const navItems = role === 'admin' ? adminNavItems : (role === 'model' ? modelNavItems : guestNavItems)

  const handleNavigation = (path: string) => {
    router.push(path)
  }

  const isActive = (path: string) => pathname === path

  if (loading) {
    return (
      <nav className="fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-sm border-t border-gray-800 z-50">
        <div className="flex items-center justify-around py-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center space-y-1 p-2">
              <div className="w-6 h-6 bg-gray-700 rounded animate-pulse" />
              <div className="w-10 h-2 bg-gray-700 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </nav>
    )
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-md border-t border-purple-500/20 z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2 px-2 max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.path)

          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.path)}
              className={`relative flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 ${
                active
                  ? 'text-purple-400 scale-110'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {/* Badge (ex: notifications) */}
              {item.badge && item.badge > 0 && (
                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {item.badge > 9 ? '9+' : item.badge}
                </div>
              )}

              {/* Icon */}
              <Icon
                size={24}
                className={active ? 'drop-shadow-glow' : ''}
                strokeWidth={active ? 2.5 : 2}
              />

              {/* Label */}
              <span
                className={`text-xs font-medium transition-all ${
                  active ? 'scale-100 opacity-100' : 'scale-95 opacity-75'
                }`}
              >
                {item.label}
              </span>

              {/* Active indicator */}
              {active && (
                <div className="absolute -bottom-1 w-1 h-1 bg-purple-400 rounded-full" />
              )}
            </button>
          )
        })}
      </div>

      {/* Safe area for iPhones with notch */}
      <div className="h-safe-area-inset-bottom bg-black/95" />

      <style jsx>{`
        .safe-area-bottom {
          padding-bottom: env(safe-area-inset-bottom);
        }
        .h-safe-area-inset-bottom {
          height: env(safe-area-inset-bottom);
        }
        .drop-shadow-glow {
          filter: drop-shadow(0 0 8px rgba(168, 85, 247, 0.6));
        }
      `}</style>
    </nav>
  )
}

// Hook pour gérer l'espace de la bottom nav
export function useBottomNavSpacing() {
  return {
    paddingBottom: 'pb-20', // Espace pour la bottom nav (80px)
    safeArea: 'pb-safe' // Espace additionnel pour les iPhones
  }
}
