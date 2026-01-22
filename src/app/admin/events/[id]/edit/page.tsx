'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Calendar, ArrowLeft, Save, X, Loader, Upload } from 'lucide-react'

interface Event {
  id: string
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
}

export default function EditEventPage() {
  const router = useRouter()
  const params = useParams()
  const eventId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [event, setEvent] = useState<Event | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_type: 'nightclub',
    venue_name: '',
    address: '',
    city: '',
    start_date: '',
    start_time: '',
    end_date: '',
    end_time: '',
    price: 0,
    capacity: 100,
    cover_image_url: '',
    status: 'draft' as 'draft' | 'published' | 'cancelled'
  })

  useEffect(() => {
    loadEvent()
  }, [eventId])

  const loadEvent = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .single()

      if (error) throw error

      setEvent(data)

      // Parse dates - convertir en format local pour les inputs
      const startDate = new Date(data.start_date)
      const endDate = data.end_date ? new Date(data.end_date) : null

      // Formatter les dates en YYYY-MM-DD pour l'input date
      const formatDate = (date: Date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      // Formatter les heures en HH:mm pour l'input time
      const formatTime = (date: Date) => {
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        return `${hours}:${minutes}`
      }

      setFormData({
        title: data.title,
        description: data.description || '',
        event_type: data.event_type,
        venue_name: data.venue_name || '',
        address: data.address || '',
        city: data.city || '',
        start_date: formatDate(startDate),
        start_time: formatTime(startDate),
        end_date: endDate ? formatDate(endDate) : '',
        end_time: endDate ? formatTime(endDate) : '',
        price: parseFloat(data.price) || 0,
        capacity: data.max_participants || 100,
        cover_image_url: data.cover_image_url || '',
        status: data.status
      })

      setImagePreview(data.cover_image_url)
      setLoading(false)
    } catch (error) {
      console.error('Error loading event:', error)
      alert('Erreur lors du chargement de l\'événement')
      router.push('/admin/events')
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner une image')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('L\'image ne doit pas dépasser 5MB')
      return
    }

    setUploading(true)

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
      const filePath = `events/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('event-images')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('event-images')
        .getPublicUrl(filePath)

      setFormData({ ...formData, cover_image_url: publicUrl })
      setImagePreview(publicUrl)
      alert('Image uploadée avec succès !')
    } catch (error: any) {
      console.error('Error uploading image:', error)
      alert(`Erreur lors de l'upload : ${error.message}`)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      // Combiner date et heure
      const startDateTime = `${formData.start_date}T${formData.start_time}:00`
      const endDateTime = formData.end_date && formData.end_time
        ? `${formData.end_date}T${formData.end_time}:00`
        : null

      // Mettre à jour l'événement
      const { error } = await supabase
        .from('events')
        .update({
          title: formData.title,
          description: formData.description || null,
          event_type: formData.event_type,
          venue_name: formData.venue_name,
          address: formData.address,
          city: formData.city,
          start_date: startDateTime,
          end_date: endDateTime,
          price: formData.price,
          max_participants: formData.capacity,
          cover_image_url: formData.cover_image_url || null,
          status: formData.status
        })
        .eq('id', eventId)

      if (error) throw error

      alert('Événement mis à jour avec succès !')
      router.push('/admin/events')
    } catch (error: any) {
      console.error('Error updating event:', error)
      alert(`Erreur : ${error.message}`)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-16 h-16 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-white">Chargement de l'événement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 pb-24">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-gray-700 p-6">
        <div className="container mx-auto max-w-4xl">
          <button
            onClick={() => router.back()}
            className="text-gray-400 hover:text-white flex items-center mb-4 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Retour
          </button>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <Calendar className="mr-3 text-purple-500" size={32} />
            Éditer l'événement
          </h1>
          <p className="text-gray-400 text-sm mt-1">{event?.title}</p>
        </div>
      </header>

      {/* Form */}
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informations générales */}
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">Informations générales</h2>

            <div className="space-y-4">
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Titre de l'événement *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Type d'événement *
                  </label>
                  <select
                    required
                    value={formData.event_type}
                    onChange={(e) => setFormData({ ...formData, event_type: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  >
                    <option value="nightclub">Nightclub</option>
                    <option value="rooftop">Rooftop</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="bar">Bar</option>
                    <option value="concert">Concert</option>
                    <option value="festival">Festival</option>
                    <option value="cultural">Culturel</option>
                    <option value="sport">Sport</option>
                    <option value="other">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Statut *
                  </label>
                  <select
                    required
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  >
                    <option value="draft">Brouillon</option>
                    <option value="published">Publié</option>
                    <option value="cancelled">Annulé</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Lieu */}
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">Lieu</h2>

            <div className="space-y-4">
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Nom du lieu *
                </label>
                <input
                  type="text"
                  required
                  value={formData.venue_name}
                  onChange={(e) => setFormData({ ...formData, venue_name: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Adresse *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Ville *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Date et heure */}
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">Date et heure</h2>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Date de début *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Heure de début *
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Date de fin (optionnel)
                  </label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-medium mb-2 block">
                    Heure de fin (optionnel)
                  </label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Détails */}
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">Détails</h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Prix (€) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm font-medium mb-2 block">
                  Capacité
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="text-gray-300 text-sm font-medium mb-2 block">
                Image de couverture
              </label>

              {/* Image Preview */}
              {(imagePreview || formData.cover_image_url) && (
                <div className="mb-4 relative">
                  <img
                    src={imagePreview || formData.cover_image_url}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-xl border border-gray-700"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null)
                      setFormData({ ...formData, cover_image_url: '' })
                    }}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* Upload Button */}
              <div className="flex space-x-3 mb-3">
                <label className="flex-1 cursor-pointer">
                  <div className="bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2">
                    {uploading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Upload en cours...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={20} />
                        <span>Uploader une image</span>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>

              {/* URL Input */}
              <div className="relative">
                <input
                  type="url"
                  value={formData.cover_image_url}
                  onChange={(e) => {
                    setFormData({ ...formData, cover_image_url: e.target.value })
                    setImagePreview(e.target.value)
                  }}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                  placeholder="Ou colle une URL d'image..."
                />
              </div>
              <p className="text-gray-500 text-xs mt-1">
                Upload une image locale (max 5MB) ou colle une URL
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={saving}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-4 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <X size={20} />
              <span>Annuler</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white py-4 rounded-xl font-medium transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <Save size={20} />
                  <span>Enregistrer les modifications</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
