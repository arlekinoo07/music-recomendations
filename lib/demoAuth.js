export const AUTH_CHANGE_EVENT = 'artemx-auth-change'

const USERS_KEY = 'artemx-users'
const CURRENT_USER_KEY = 'artemx-current-user'

function isBrowser() {
  return typeof window !== 'undefined'
}

function readJson(key, fallbackValue) {
  if (!isBrowser()) {
    return fallbackValue
  }

  try {
    const rawValue = window.localStorage.getItem(key)
    return rawValue ? JSON.parse(rawValue) : fallbackValue
  } catch {
    return fallbackValue
  }
}

function writeJson(key, value) {
  if (!isBrowser()) {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
}

function notifyAuthChange() {
  if (!isBrowser()) {
    return
  }

  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

export function getUsers() {
  return readJson(USERS_KEY, [])
}

export function getCurrentUser() {
  return readJson(CURRENT_USER_KEY, null)
}

export function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const users = getUsers()

  if (users.some((user) => user.email === normalizedEmail)) {
    throw new Error('Пользователь с таким email уже зарегистрирован.')
  }

  const nextUser = {
    id: String(Date.now()),
    name: name.trim(),
    email: normalizedEmail,
    password,
    createdAt: new Date().toISOString(),
    favoriteMood: 'Спокойное',
  }

  const nextUsers = [...users, nextUser]
  writeJson(USERS_KEY, nextUsers)
  writeJson(CURRENT_USER_KEY, nextUser)
  notifyAuthChange()

  return nextUser
}

export function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = getUsers().find(
    (currentUser) =>
      currentUser.email === normalizedEmail && currentUser.password === password
  )

  if (!user) {
    throw new Error('Неверный email или пароль.')
  }

  writeJson(CURRENT_USER_KEY, user)
  notifyAuthChange()

  return user
}

export function logoutUser() {
  if (!isBrowser()) {
    return
  }

  window.localStorage.removeItem(CURRENT_USER_KEY)
  notifyAuthChange()
}
