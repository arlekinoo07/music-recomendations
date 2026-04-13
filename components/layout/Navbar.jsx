'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AUTH_CHANGE_EVENT, getCurrentUser } from '../../lib/demoAuth'

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const pathname = usePathname()

  const navLinks = [
    { path: '/', name: 'Главная', icon: 'fa-home' },
    { path: '/recommendations', name: 'Рекомендации', icon: 'fa-compass' },
    { path: '/playlists', name: 'Плейлисты', icon: 'fa-list-ul' },
    { path: '/profile', name: 'Профиль', icon: 'fa-user' },
  ]

  const isActive = (path) => pathname === path

  useEffect(() => {
    const syncUser = () => setCurrentUser(getCurrentUser())

    syncUser()
    window.addEventListener('storage', syncUser)
    window.addEventListener(AUTH_CHANGE_EVENT, syncUser)

    return () => {
      window.removeEventListener('storage', syncUser)
      window.removeEventListener(AUTH_CHANGE_EVENT, syncUser)
    }
  }, [])

  return (
    <nav className="bg-white/90 backdrop-blur-md sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <i className="fas fa-music text-2xl text-primary-600 group-hover:text-primary-500 transition-colors"></i>
            <span className="font-bold text-xl bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
              Artemx
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 ${
                  isActive(link.path)
                    ? 'text-primary-600 bg-primary-50 font-semibold'
                    : 'text-dark-600 hover:text-primary-600 hover:bg-primary-50'
                }`}
              >
                <i className={`fas ${link.icon} text-sm`}></i>
                <span>{link.name}</span>
              </Link>
            ))}

            <div className="flex items-center gap-3 rounded-full bg-primary-50 px-4 py-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-primary-500 text-white font-semibold">
                {currentUser?.name?.[0]?.toUpperCase() || 'G'}
              </div>
              <div className="leading-tight">
                <div className="text-sm font-semibold text-dark-700">
                  {currentUser?.name || 'Гость'}
                </div>
                <div className="text-xs text-dark-400">
                  {currentUser ? 'Вы вошли в профиль' : 'Войдите для сохранения данных'}
                </div>
              </div>
            </div>
          </div>

          <button
            className="md:hidden text-dark-600 hover:text-primary-600 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-2xl`}></i>
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-dark-100 animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                  isActive(link.path)
                    ? 'text-primary-600 bg-primary-50 font-semibold'
                    : 'text-dark-600 hover:text-primary-600 hover:bg-primary-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                <i className={`fas ${link.icon} w-5`}></i>
                <span>{link.name}</span>
              </Link>
            ))}

            <div className="mt-4 rounded-2xl bg-primary-50 px-4 py-3">
              <div className="text-sm font-semibold text-dark-700">
                {currentUser?.name || 'Гость'}
              </div>
              <div className="text-xs text-dark-400 mt-1">
                {currentUser?.email || 'Авторизуйтесь, чтобы открыть профиль'}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
