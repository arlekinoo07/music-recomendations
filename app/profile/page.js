'use client'

import { useEffect, useState } from 'react'
import {
  AUTH_CHANGE_EVENT,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../../lib/demoAuth'

const initialLoginState = {
  email: '',
  password: '',
}

const initialRegisterState = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export default function ProfilePage() {
  const [mode, setMode] = useState('login')
  const [currentUser, setCurrentUser] = useState(null)
  const [loginForm, setLoginForm] = useState(initialLoginState)
  const [registerForm, setRegisterForm] = useState(initialRegisterState)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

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

  const handleLoginSubmit = (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      const user = loginUser(loginForm)
      setCurrentUser(user)
      setMessage('Вы успешно вошли в профиль.')
      setLoginForm(initialLoginState)
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  const handleRegisterSubmit = (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (registerForm.password.length < 4) {
      setError('Пароль должен содержать минимум 4 символа.')
      return
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      setError('Пароли не совпадают.')
      return
    }

    try {
      const user = registerUser(registerForm)
      setCurrentUser(user)
      setMessage('Профиль создан, вход выполнен автоматически.')
      setRegisterForm(initialRegisterState)
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  const handleLogout = () => {
    logoutUser()
    setCurrentUser(null)
    setMessage('Вы вышли из профиля.')
    setError('')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-dark-700 via-dark-800 to-primary-700 px-6 py-10 md:px-10 text-white mb-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.18),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(249,205,112,0.2),_transparent_30%)]" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.3em] text-primary-100 mb-3">
              Личный кабинет
            </p>
            <h1 className="text-3xl md:text-5xl font-bold leading-tight">
              Простой профиль с регистрацией и авторизацией
            </h1>
            <p className="text-primary-100 mt-4 text-base md:text-lg">
              Для курсовой здесь работает демо-авторизация без сервера: данные сохраняются в браузере.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full max-w-md">
            {[
              { label: 'Вход', value: 'login', icon: 'fa-right-to-bracket' },
              { label: 'Регистрация', value: 'register', icon: 'fa-user-plus' },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setMode(tab.value)}
                className={`rounded-2xl border px-4 py-4 text-left transition-all duration-300 ${
                  mode === tab.value
                    ? 'border-white/70 bg-white/15'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                <i className={`fas ${tab.icon} mb-3 text-lg`} />
                <div className="font-semibold">{tab.label}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {!!message && (
        <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">
          {message}
        </div>
      )}

      {!!error && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      {currentUser ? (
        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="card p-6 md:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-primary-400 text-white text-3xl font-bold">
                {currentUser.name?.[0]?.toUpperCase() || 'A'}
              </div>

              <div className="flex-1">
                <p className="text-sm uppercase tracking-[0.25em] text-primary-500 mb-2">
                  Ваш профиль
                </p>
                <h2 className="text-3xl font-bold text-dark-700">{currentUser.name}</h2>
                <p className="text-dark-500 mt-2">{currentUser.email}</p>
                <p className="text-sm text-dark-400 mt-3">
                  Аккаунт создан локально в этом браузере для демонстрации курсового проекта.
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-primary-50 p-5">
                <div className="text-sm text-dark-400">Любимое настроение</div>
                <div className="mt-2 text-xl font-semibold text-dark-700">
                  {currentUser.favoriteMood}
                </div>
              </div>
              <div className="rounded-3xl bg-primary-50 p-5">
                <div className="text-sm text-dark-400">Статус</div>
                <div className="mt-2 text-xl font-semibold text-dark-700">
                  Авторизован
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6 md:p-8">
            <p className="text-sm uppercase tracking-[0.25em] text-primary-500 mb-3">
              Быстрые действия
            </p>
            <div className="space-y-3 text-dark-600">
              <p>Профиль уже активен, теперь можно развивать его дальше: избранное, история прослушивания, плейлисты.</p>
              <p>Текущая версия сделана максимально просто, чтобы ее можно было показать в курсовой без сервера и базы данных.</p>
            </div>

            <button type="button" onClick={handleLogout} className="btn-secondary mt-6 w-full justify-center">
              <i className="fas fa-arrow-right-from-bracket" />
              Выйти
            </button>
          </div>
        </section>
      ) : (
        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="card p-6 md:p-8">
            <div className="mb-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={mode === 'login' ? 'btn-primary' : 'btn-secondary'}
              >
                Вход
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={mode === 'register' ? 'btn-primary' : 'btn-secondary'}
              >
                Регистрация
              </button>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-dark-600 mb-2">Email</label>
                  <input
                    type="email"
                    required
                    className="input-field"
                    placeholder="you@example.com"
                    value={loginForm.email}
                    onChange={(event) =>
                      setLoginForm((currentState) => ({ ...currentState, email: event.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-600 mb-2">Пароль</label>
                  <input
                    type="password"
                    required
                    className="input-field"
                    placeholder="Введите пароль"
                    value={loginForm.password}
                    onChange={(event) =>
                      setLoginForm((currentState) => ({ ...currentState, password: event.target.value }))
                    }
                  />
                </div>

                <button type="submit" className="btn-primary w-full justify-center">
                  <i className="fas fa-right-to-bracket" />
                  Войти
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-dark-600 mb-2">Имя</label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="Как к вам обращаться"
                    value={registerForm.name}
                    onChange={(event) =>
                      setRegisterForm((currentState) => ({ ...currentState, name: event.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-600 mb-2">Email</label>
                  <input
                    type="email"
                    required
                    className="input-field"
                    placeholder="you@example.com"
                    value={registerForm.email}
                    onChange={(event) =>
                      setRegisterForm((currentState) => ({ ...currentState, email: event.target.value }))
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-dark-600 mb-2">Пароль</label>
                    <input
                      type="password"
                      required
                      className="input-field"
                      placeholder="Минимум 4 символа"
                      value={registerForm.password}
                      onChange={(event) =>
                        setRegisterForm((currentState) => ({ ...currentState, password: event.target.value }))
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-dark-600 mb-2">Повтор пароля</label>
                    <input
                      type="password"
                      required
                      className="input-field"
                      placeholder="Повторите пароль"
                      value={registerForm.confirmPassword}
                      onChange={(event) =>
                        setRegisterForm((currentState) => ({
                          ...currentState,
                          confirmPassword: event.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full justify-center">
                  <i className="fas fa-user-plus" />
                  Создать профиль
                </button>
              </form>
            )}
          </div>

          <div className="card p-6 md:p-8">
            <p className="text-sm uppercase tracking-[0.25em] text-primary-500 mb-3">
              Адаптация под мобилку
            </p>
            <div className="space-y-3 text-sm text-dark-600">
              <p>Формы и карточки складываются в одну колонку на узких экранах.</p>
              <p>Навигация уже использует мобильное меню, а кнопки сделаны крупными для тапа пальцем.</p>
              <p>Поля ввода и блоки профиля растягиваются на всю ширину, поэтому на телефоне интерфейс остается удобным.</p>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
