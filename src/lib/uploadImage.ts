import { supabase } from './supabase'

export interface UploadResult {
  success: boolean
  url?: string
  error?: string
}

/**
 * Upload une image vers Supabase Storage
 */
export async function uploadImage(
  file: File, 
  bucket: string = 'event-images',
  folder: string = 'events'
): Promise<UploadResult> {
  try {
    // Validation du fichier
    if (!file.type.startsWith('image/')) {
      return { success: false, error: 'Le fichier doit être une image' }
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB max
      return { success: false, error: 'L\'image ne doit pas dépasser 10MB' }
    }

    // Générer un nom de fichier unique
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.name.split('.').pop()
    const fileName = `${folder}/${timestamp}-${randomString}.${fileExtension}`

    // Upload vers Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      console.error('Upload error:', error)
      return { success: false, error: 'Erreur lors de l\'upload de l\'image' }
    }

    // Récupérer l'URL publique
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path)

    return { success: true, url: publicUrl }

  } catch (error: any) {
    console.error('Upload error:', error)
    return { success: false, error: error.message || 'Erreur inconnue' }
  }
}

/**
 * Upload multiple images
 */
export async function uploadMultipleImages(
  files: File[], 
  bucket: string = 'event-images',
  folder: string = 'events'
): Promise<UploadResult[]> {
  const uploadPromises = files.map(file => uploadImage(file, bucket, folder))
  return Promise.all(uploadPromises)
}

/**
 * Supprimer une image du storage
 */
export async function deleteImage(
  url: string, 
  bucket: string = 'event-images'
): Promise<boolean> {
  try {
    // Extraire le chemin du fichier depuis l'URL
    const urlParts = url.split('/')
    const fileName = urlParts[urlParts.length - 1]
    const folder = urlParts[urlParts.length - 2]
    const filePath = `${folder}/${fileName}`

    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath])

    return !error
  } catch (error) {
    console.error('Delete error:', error)
    return false
  }
}

/**
 * Redimensionner une image avant upload (optionnel)
 */
export function resizeImage(
  file: File, 
  maxWidth: number = 1200, 
  maxHeight: number = 800,
  quality: number = 0.8
): Promise<File> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      // Calculer les nouvelles dimensions
      let { width, height } = img
      
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height
          height = maxHeight
        }
      }

      canvas.width = width
      canvas.height = height

      // Dessiner l'image redimensionnée
      ctx?.drawImage(img, 0, 0, width, height)

      // Convertir en blob puis en File
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const resizedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now()
            })
            resolve(resizedFile)
          } else {
            reject(new Error('Erreur lors du redimensionnement'))
          }
        },
        file.type,
        quality
      )
    }

    img.onerror = () => reject(new Error('Erreur lors du chargement de l\'image'))
    img.src = URL.createObjectURL(file)
  })
}
