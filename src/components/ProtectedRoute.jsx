import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'

const API_URL = 'http://127.0.0.1:8000'

export default function ProtectedRoute({ allowedRoles, children }) {
  const [status, setStatus] = useState('loading')
  const rolesKey = allowedRoles.join('|')

  useEffect(() => {
    let active = true

    async function checkUser() {
      let access = localStorage.getItem('access')

      if (!access) {
        if (active) setStatus('unauthorized')
        return
      }

      try {
        let response = await fetch(`${API_URL}/api/auth/me/`, {
          headers: { Authorization: `Bearer ${access}` },
        })

        // Если access-токен истёк, пробуем обновить его
        if (response.status === 401) {
          const refresh = localStorage.getItem('refresh')

          if (!refresh) {
            localStorage.removeItem('access')
            localStorage.removeItem('refresh')
            localStorage.removeItem('user')
            if (active) setStatus('unauthorized')
            return
          }

          const refreshResponse = await fetch(
            `${API_URL}/api/auth/token/refresh/`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refresh }),
            }
          )

          if (!refreshResponse.ok) {
            if (refreshResponse.status === 401 || refreshResponse.status === 400) {
              localStorage.removeItem('access')
              localStorage.removeItem('refresh')
              localStorage.removeItem('user')
              if (active) setStatus('unauthorized')
            } else {
              if (active) setStatus('error')
            }
            return
          }

          const tokenData = await refreshResponse.json()
          access = tokenData.access

          if (!access) {
            if (active) setStatus('error')
            return
          }

          localStorage.setItem('access', access)

          if (tokenData.refresh) {
            localStorage.setItem('refresh', tokenData.refresh)
          }

          // Повторно проверяем пользователя с новым токеном
          response = await fetch(`${API_URL}/api/auth/me/`, {
            headers: { Authorization: `Bearer ${access}` },
          })
        }

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem('access')
            localStorage.removeItem('refresh')
            localStorage.removeItem('user')
            if (active) setStatus('unauthorized')
          } else {
            if (active) setStatus('error')
          }
          return
        }

        const user = await response.json()

        if (!active) return

        localStorage.setItem('user', JSON.stringify(user))

        if (rolesKey.split('|').includes(user.role)) {
          setStatus('authorized')
        } else {
          setStatus('forbidden')
        }
      } catch {
        if (active) setStatus('error')
      }
    }

    checkUser()

    return () => {
      active = false
    }
  }, [rolesKey])

  if (status === 'loading') {
    return <div className="auth-loading">Проверяем доступ...</div>
  }

  if (status === 'unauthorized' || status === 'forbidden') {
    return <Navigate to="/" replace />
  }

  if (status === 'error') {
    return (
      <div className="auth-loading">
        Не удалось связаться с сервером. Проверь, запущен ли Django.
      </div>
    )
  }

  return children
}
