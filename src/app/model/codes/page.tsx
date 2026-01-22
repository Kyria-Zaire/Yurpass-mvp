'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, type Profile } from '@/lib/supabase'
import { Ticket, Plus, Copy, CheckCircle, MoreVertical, TrendingUp, Users, DollarSign } from 'lucide-react'
import BottomNav, { useBottomNavSpacing } from '@/components/ui/BottomNav'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

interface PromoCode {
  id: string
  code: string
  model_id: string
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  max_uses: number | null
  current_uses: number
  active: boolean
  valid_from: string
  valid_until: string | null
  created_at: string
}

export default function ModelCodesPage() {
  const router = useRouter()
  const { paddingBottom } = useBottomNavSpacing()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [codes, setCodes] = useState<PromoCode[]>([])
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: 10,
    maxUses: 100,
    validUntil: ''
  })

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

        if (profileError || !profileData) {
          console.error('Profile error:', profileError)
          return
        }

        if (profileData.role !== 'model') {
          router.push('/feed')
          return
        }

        setProfile(profileData)
        await loadPromoCodes(profileData.id)
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    initPage()
  }, [router])

  const loadPromoCodes = async (profileId: string) => {
    try {
      const { data, error } = await supabase
        .from('promo_codes')
        .select('*')
        .eq('model_id', profileId)
        .order('created_at', { ascending: false })

      if (error) throw error

      setCodes(data || [])
    } catch (error) {
      console.error('Error loading promo codes:', error)
    }
  }

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const toggleCodeActive = async (codeId: string, currentlyActive: boolean) => {
    if (!profile) return

    try {
      await supabase
        .from('promo_codes')
        .update({ active: !currentlyActive })
        .eq('id', codeId)

      setCodes(codes.map(c =>
        c.id === codeId ? { ...c, active: !currentlyActive } : c
      ))
    } catch (error) {
      console.error('Error toggling code:', error)
    }
  }

  const generateRandomCode = () => {
    const prefix = profile?.first_name?.substring(0, 3).toUpperCase() || 'YUR'
    const random = Math.random().toString(36).substring(2, 8).toUpperCase()
    return `${prefix}${random}`
  }

  const handleCreateCode = async () => {
    if (!profile) return

    setCreating(true)
    try {
      const codeToCreate = formData.code || generateRandomCode()

      const { data, error } = await supabase
        .from('promo_codes')
        .insert({
          code: codeToCreate,
          model_id: profile.id,
          discount_type: formData.discountType,
          discount_value: formData.discountValue,
          max_uses: formData.maxUses || null,
          current_uses: 0,
          active: true,
          valid_from: new Date().toISOString(),
          valid_until: formData.validUntil || null
        })
        .select()
        .single()

      if (error) throw error

      // Ajouter le nouveau code à la liste
      setCodes([data, ...codes])

      // Réinitialiser le formulaire
      setFormData({
        code: '',
        discountType: 'percentage',
        discountValue: 10,
        maxUses: 100,
        validUntil: ''
      })

      setShowCreateModal(false)
    } catch (error: any) {
      console.error('Error creating code:', error)
      alert(error.message || 'Erreur lors de la création du code')
    } finally {
      setCreating(false)
    }
  }

  const calculateStats = (code: PromoCode) => {
    const conversionRate = code.current_uses > 0
      ? ((code.current_uses / (code.max_uses || code.current_uses)) * 100).toFixed(1)
      : '0.0'

    // Mock earnings - would come from promo_code_uses table in real implementation
    const avgDiscount = code.discount_type === 'percentage'
      ? code.discount_value / 100 * 50 // Assuming avg order of 50€
      : code.discount_value

    const estimatedEarnings = avgDiscount * code.current_uses * (profile?.model_commission_rate || 15) / 100

    return {
      conversionRate,
      estimatedEarnings: estimatedEarnings.toFixed(2)
    }
  }

  if (loading) {
    return <LoadingSpinner size="xl" color="purple" text="Chargement..." className="min-h-screen bg-black" />
  }

  const totalUses = codes.reduce((sum, code) => sum + code.current_uses, 0)
  const activeCodesCount = codes.filter(c => c.active).length

  return (
    <div className={`min-h-screen bg-gradient-to-br from-pink-900 via-black to-purple-900 ${paddingBottom}`}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-md border-b border-pink-500/20 px-4 py-4">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center space-x-3">
            <Ticket className="text-pink-500" size={28} />
            <div>
              <h1 className="text-2xl font-bold text-white">Mes Codes Promo</h1>
              <p className="text-sm text-gray-400">
                {codes.length} codes • {activeCodesCount} actifs
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white px-4 py-2 rounded-xl font-medium hover:scale-105 transition-transform"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">Créer</span>
          </button>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-3 mt-4 max-w-4xl mx-auto">
          <div className="bg-pink-900/20 backdrop-blur-sm rounded-xl p-3 border border-pink-500/20">
            <div className="text-pink-400 text-xs font-medium mb-1">Total Codes</div>
            <div className="text-white text-2xl font-bold">{codes.length}</div>
          </div>

          <div className="bg-pink-900/20 backdrop-blur-sm rounded-xl p-3 border border-pink-500/20">
            <div className="text-pink-400 text-xs font-medium mb-1">Utilisations</div>
            <div className="text-white text-2xl font-bold">{totalUses}</div>
          </div>

          <div className="bg-pink-900/20 backdrop-blur-sm rounded-xl p-3 border border-pink-500/20">
            <div className="text-pink-400 text-xs font-medium mb-1">Actifs</div>
            <div className="text-white text-2xl font-bold">{activeCodesCount}</div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {codes.length === 0 ? (
          // Empty State
          <div className="text-center py-20">
            <Ticket className="w-20 h-20 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Aucun code promo</h3>
            <p className="text-gray-400 mb-8">
              Crée ton premier code promo pour commencer à gagner des commissions !
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-pink-600 to-purple-600 text-white px-8 py-3 rounded-xl font-medium hover:scale-105 transition-transform inline-flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Créer mon premier code</span>
            </button>
          </div>
        ) : (
          // Codes List
          <div className="space-y-4">
            {codes.map((code) => {
              const stats = calculateStats(code)
              const isExpired = code.valid_until && new Date(code.valid_until) < new Date()
              const isMaxedOut = code.max_uses && code.current_uses >= code.max_uses

              return (
                <div
                  key={code.id}
                  className={`bg-gradient-to-br from-pink-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl p-5 border transition-all ${
                    code.active && !isExpired && !isMaxedOut
                      ? 'border-pink-500/30'
                      : 'border-gray-700/30 opacity-60'
                  }`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-2xl font-bold text-white font-mono tracking-wide">
                          {code.code}
                        </h3>

                        <button
                          onClick={() => copyCode(code.code)}
                          className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                        >
                          {copiedCode === code.code ? (
                            <CheckCircle size={18} className="text-green-400" />
                          ) : (
                            <Copy size={18} className="text-white" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span className="text-pink-400 text-sm font-medium">
                          {code.discount_type === 'percentage'
                            ? `-${code.discount_value}%`
                            : `-${code.discount_value}€`}
                        </span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-400 text-sm">
                          {code.current_uses}/{code.max_uses || '∞'} utilisations
                        </span>
                      </div>
                    </div>

                    <button className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors">
                      <MoreVertical size={20} />
                    </button>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center">
                      <div className="text-gray-400 text-xs mb-1">Utilisations</div>
                      <div className="text-white text-lg font-bold flex items-center justify-center">
                        <Users size={16} className="mr-1 text-blue-400" />
                        {code.current_uses}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-gray-400 text-xs mb-1">Taux</div>
                      <div className="text-white text-lg font-bold flex items-center justify-center">
                        <TrendingUp size={16} className="mr-1 text-green-400" />
                        {stats.conversionRate}%
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-gray-400 text-xs mb-1">Gains</div>
                      <div className="text-white text-lg font-bold flex items-center justify-center">
                        <DollarSign size={16} className="mr-1 text-yellow-400" />
                        {stats.estimatedEarnings}€
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {code.max_uses && (
                    <div className="mb-4">
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="h-full bg-gradient-to-r from-pink-500 to-purple-500 rounded-full transition-all"
                          style={{ width: `${(code.current_uses / code.max_uses) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-700/50">
                    <div className="text-xs text-gray-400">
                      {isExpired ? (
                        <span className="text-red-400">⚠️ Expiré</span>
                      ) : isMaxedOut ? (
                        <span className="text-orange-400">⚠️ Limite atteinte</span>
                      ) : code.valid_until ? (
                        `Valide jusqu'au ${new Date(code.valid_until).toLocaleDateString('fr-FR')}`
                      ) : (
                        'Valide indéfiniment'
                      )}
                    </div>

                    <button
                      onClick={() => toggleCodeActive(code.id, code.active)}
                      disabled={isExpired || isMaxedOut}
                      className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        code.active
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {code.active ? '✓ Actif' : 'Désactivé'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <BottomNav />

      {/* Create Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 max-w-lg w-full my-8 border border-purple-500/30"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <Ticket className="mr-2 text-pink-500" size={24} />
              Créer un code promo
            </h2>

            <div className="space-y-4">
              {/* Code personnalisé */}
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Code personnalisé (optionnel)
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder={generateRandomCode()}
                  className="w-full bg-black/50 border border-purple-500/30 rounded-xl px-4 py-3 text-white font-mono text-lg focus:border-purple-500 focus:outline-none"
                  maxLength={20}
                />
                <p className="text-gray-500 text-xs mt-1">
                  Laisse vide pour générer automatiquement
                </p>
              </div>

              {/* Type de réduction */}
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Type de réduction
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setFormData({ ...formData, discountType: 'percentage' })}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      formData.discountType === 'percentage'
                        ? 'border-purple-500 bg-purple-500/20 text-white'
                        : 'border-gray-700 bg-black/30 text-gray-400'
                    }`}
                  >
                    <div className="text-2xl mb-1">%</div>
                    <div className="text-sm font-medium">Pourcentage</div>
                  </button>
                  <button
                    onClick={() => setFormData({ ...formData, discountType: 'fixed' })}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      formData.discountType === 'fixed'
                        ? 'border-purple-500 bg-purple-500/20 text-white'
                        : 'border-gray-700 bg-black/30 text-gray-400'
                    }`}
                  >
                    <div className="text-2xl mb-1">€</div>
                    <div className="text-sm font-medium">Montant fixe</div>
                  </button>
                </div>
              </div>

              {/* Valeur de réduction */}
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Valeur de la réduction
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                    className="w-full bg-black/50 border border-purple-500/30 rounded-xl px-4 py-3 text-white text-lg focus:border-purple-500 focus:outline-none pr-12"
                    min="1"
                    max={formData.discountType === 'percentage' ? 100 : 500}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-400 text-lg font-bold">
                    {formData.discountType === 'percentage' ? '%' : '€'}
                  </div>
                </div>
              </div>

              {/* Nombre max d'utilisations */}
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Nombre max d'utilisations
                </label>
                <input
                  type="number"
                  value={formData.maxUses}
                  onChange={(e) => setFormData({ ...formData, maxUses: Number(e.target.value) })}
                  className="w-full bg-black/50 border border-purple-500/30 rounded-xl px-4 py-3 text-white text-lg focus:border-purple-500 focus:outline-none"
                  min="1"
                  placeholder="Illimité"
                />
              </div>

              {/* Date d'expiration */}
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Date d'expiration (optionnel)
                </label>
                <input
                  type="date"
                  value={formData.validUntil}
                  onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                  className="w-full bg-black/50 border border-purple-500/30 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              {/* Preview */}
              <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-xl p-4">
                <div className="text-gray-400 text-xs mb-2">Aperçu du code</div>
                <div className="text-white font-mono text-2xl font-bold">
                  {formData.code || generateRandomCode()}
                </div>
                <div className="text-pink-400 text-sm mt-1">
                  {formData.discountType === 'percentage'
                    ? `-${formData.discountValue}%`
                    : `-${formData.discountValue}€`}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                disabled={creating}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-xl font-medium transition-colors disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={handleCreateCode}
                disabled={creating}
                className="flex-1 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white py-3 rounded-xl font-medium transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {creating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Création...</span>
                  </>
                ) : (
                  <>
                    <Plus size={20} />
                    <span>Créer le code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
