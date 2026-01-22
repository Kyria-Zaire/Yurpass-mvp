import React from 'react'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  color?: 'purple' | 'white' | 'gray'
  text?: string
  className?: string
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-16 h-16'
}

const colorClasses = {
  purple: 'border-purple-600 border-t-transparent',
  white: 'border-white border-t-transparent',
  gray: 'border-gray-600 border-t-transparent'
}

export default function LoadingSpinner({ 
  size = 'md', 
  color = 'purple', 
  text, 
  className = '' 
}: LoadingSpinnerProps) {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div 
        className={`${sizeClasses[size]} border-4 rounded-full animate-spin ${colorClasses[color]}`}
      />
      {text && (
        <p className={`mt-3 text-sm ${
          color === 'purple' ? 'text-purple-400' : 
          color === 'white' ? 'text-white' : 'text-gray-400'
        }`}>
          {text}
        </p>
      )}
    </div>
  )
}

// Composants pré-configurés pour les cas d'usage courants
export function FullScreenSpinner({ text = 'Chargement...' }: { text?: string }) {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <LoadingSpinner size="xl" color="purple" text={text} />
    </div>
  )
}

export function InlineSpinner({ text }: { text?: string }) {
  return (
    <div className="flex items-center space-x-2">
      <LoadingSpinner size="sm" color="white" />
      {text && <span className="text-white text-sm">{text}</span>}
    </div>
  )
}

export function ButtonSpinner() {
  return <LoadingSpinner size="sm" color="white" />
}
