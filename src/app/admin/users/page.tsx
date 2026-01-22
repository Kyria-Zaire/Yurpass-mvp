'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile } from '@/lib/supabase'
import {
  Users,
  Search,
  Filter,
  UserCheck,
  UserX,
  Star,
  Crown,
  Shield,
  Mail,
  MapPin,
  Calendar,
  TrendingUp,
  Award
} from 'lucide-react'

export default function AdminUsersPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterRole, setFilterRole] = useState<'all' | 'guest' | 'model' | 'admin'>('all')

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
      await loadUsers()
      setLoading(false)
    }

    init()
  }, [router])

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error loading users:', error)
    }
  }

  const changeUserRole = async (userId: string, newRole: 'guest' | 'model' | 'admin') => {
    if (!confirm(`Êtes-vous sûr de vouloir changer ce rôle en ${newRole} ?`)) return

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)

      if (error) throw error

      setUsers(users.map(u =>
        u.id === userId ? { ...u, role: newRole } : u
      ))
      alert('Rôle modifié avec succès !')
    } catch (error) {
      console.error('Error changing role:', error)
      alert('Erreur lors de la modification')
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterRole === 'all' || user.role === filterRole
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: users.length,
    guests: users.filter(u => u.role === 'guest').length,
    models: users.filter(u => u.role === 'model').length,
    admins: users.filter(u => u.role === 'admin').length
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
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-white flex items-center">
              <Users className="mr-3 text-blue-500" size={32} />
              Gestion des utilisateurs
            </h1>
            <p className="text-gray-400 text-sm mt-1">{users.length} utilisateurs inscrits</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
              <div className="text-gray-400 text-xs mb-1">Total</div>
              <div className="text-white text-2xl font-bold">{stats.total}</div>
            </div>
            <div className="bg-blue-900/20 rounded-lg p-3 border border-blue-700">
              <div className="text-blue-400 text-xs mb-1">Invités</div>
              <div className="text-white text-2xl font-bold">{stats.guests}</div>
            </div>
            <div className="bg-purple-900/20 rounded-lg p-3 border border-purple-700">
              <div className="text-purple-400 text-xs mb-1">Ambassadrices</div>
              <div className="text-white text-2xl font-bold">{stats.models}</div>
            </div>
            <div className="bg-yellow-900/20 rounded-lg p-3 border border-yellow-700">
              <div className="text-yellow-400 text-xs mb-1">Admins</div>
              <div className="text-white text-2xl font-bold">{stats.admins}</div>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="flex space-x-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Rechercher par nom ou email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value as any)}
              className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
            >
              <option value="all">Tous les rôles</option>
              <option value="guest">Invités</option>
              <option value="model">Ambassadrices</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>
      </header>

      {/* Users List */}
      <div className="container mx-auto px-4 py-6">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Aucun utilisateur trouvé</h3>
            <p className="text-gray-400">Essayez une autre recherche</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredUsers.map((user) => (
              <UserCard
                key={user.id}
                user={user}
                onChangeRole={(newRole) => changeUserRole(user.id, newRole)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// User Card Component
interface UserCardProps {
  user: Profile
  onChangeRole: (role: 'guest' | 'model' | 'admin') => void
}

function UserCard({ user, onChangeRole }: UserCardProps) {
  const [showActions, setShowActions] = useState(false)

  const roleConfig = {
    guest: { label: 'Invité', icon: UserCheck, color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', emoji: '👤' },
    model: { label: 'Ambassadrice', icon: Star, color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', emoji: '⭐' },
    admin: { label: 'Admin', icon: Shield, color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', emoji: '👑' }
  }

  const config = roleConfig[user.role as keyof typeof roleConfig] || roleConfig.guest
  const RoleIcon = config.icon

  return (
    <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-4 border border-gray-700 hover:border-purple-500/50 transition-all">
      <div className="flex items-start justify-between">
        {/* User Info */}
        <div className="flex items-start space-x-4 flex-1">
          <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
            {user.first_name?.[0]}{user.last_name?.[0]}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <h3 className="text-lg font-bold text-white truncate">
                {user.first_name} {user.last_name}
              </h3>
              <div className={`px-2 py-1 rounded-lg border text-xs font-medium flex items-center space-x-1 ${config.color}`}>
                <RoleIcon size={12} />
                <span>{config.label}</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center text-gray-400 text-sm">
                <Mail size={14} className="mr-2" />
                <span className="truncate">{user.email}</span>
              </div>
              {user.city && (
                <div className="flex items-center text-gray-400 text-sm">
                  <MapPin size={14} className="mr-2" />
                  <span>{user.city}</span>
                </div>
              )}
              <div className="flex items-center text-gray-400 text-sm">
                <Calendar size={14} className="mr-2" />
                <span>Inscrit le {new Date(user.created_at).toLocaleDateString('fr-FR')}</span>
              </div>
            </div>

            {/* Stats for models */}
            {user.role === 'model' && (
              <div className="flex items-center space-x-4 mt-3">
                <div className="flex items-center text-gray-400 text-xs">
                  <TrendingUp size={12} className="mr-1 text-green-400" />
                  <span>{user.total_earnings?.toFixed(2) || '0.00'}€ gagnés</span>
                </div>
                <div className="flex items-center text-gray-400 text-xs">
                  <Award size={12} className="mr-1 text-purple-400" />
                  <span>Niveau {user.level || 1}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="relative ml-4">
          <button
            onClick={() => setShowActions(!showActions)}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Changer rôle
          </button>

          {showActions && (
            <div className="absolute right-0 mt-2 bg-gray-800 border border-gray-700 rounded-xl shadow-xl z-10 overflow-hidden min-w-[160px]">
              <button
                onClick={() => {
                  onChangeRole('guest')
                  setShowActions(false)
                }}
                disabled={user.role === 'guest'}
                className="w-full text-left px-4 py-3 text-white hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <UserCheck size={16} />
                <span>Invité</span>
              </button>
              <button
                onClick={() => {
                  onChangeRole('model')
                  setShowActions(false)
                }}
                disabled={user.role === 'model'}
                className="w-full text-left px-4 py-3 text-white hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Star size={16} />
                <span>Ambassadrice</span>
              </button>
              <button
                onClick={() => {
                  onChangeRole('admin')
                  setShowActions(false)
                }}
                disabled={user.role === 'admin'}
                className="w-full text-left px-4 py-3 text-white hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Shield size={16} />
                <span>Admin</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
