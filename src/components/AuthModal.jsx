import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, UserRound, ShieldCheck, ArrowRight } from 'lucide-react'

const API_URL = 'http://127.0.0.1:8000'

function AuthModal({ onClose }) {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const requestCode = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/api/auth/request-code/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Не удалось отправить код')
      }

      setStep('code')
      setMessage('Код отправлен. Проверь терминал Django.')
    } catch (err) {
      setError(err.message || 'Ошибка соединения с сервером')
    } finally {
      setLoading(false)
    }
  }

  const verifyCode = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/auth/verify-code/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code: code.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Неверный код')
      }

      localStorage.setItem('access', data.access)
      localStorage.setItem('refresh', data.refresh)
      localStorage.setItem('user', JSON.stringify(data.user))

      onClose()

      if (data.user.role === 'employee' || data.user.role === 'admin') {
        navigate('/owner')
      } else {
        navigate('/account')
      }
    } catch (err) {
      setError(err.message || 'Ошибка соединения с сервером')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="account-modal auth-modal" onClick={event => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={19} />
        </button>

        <div className="modal-brand-mark">R</div>
        <div className="section-kicker">RENTAL KG ACCOUNT</div>

        {step === 'email' ? (
          <>
            <h2>Добро пожаловать.</h2>
            <p>Введи email, чтобы войти или создать аккаунт.</p>

            <form onSubmit={requestCode} className="auth-form">
              <label htmlFor="auth-email">Электронная почта</label>
              <input
                id="auth-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
              />
              <button className="account-choice auth-submit" type="submit" disabled={loading}>
                <span><UserRound size={19} /></span>
                <div><strong>{loading ? 'Отправляем...' : 'Получить код'}</strong><small>Вход по электронной почте</small></div>
                <ArrowRight size={18} />
              </button>
            </form>
          </>
        ) : (
          <>
            <h2>Проверь почту.</h2>
            <p>Введи шестизначный код для {email}.</p>

            <form onSubmit={verifyCode} className="auth-form">
              <label htmlFor="auth-code">Код подтверждения</label>
              <input
                id="auth-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={event => setCode(event.target.value.replace(/\D/g, ''))}
                required
              />
              <button className="account-choice auth-submit" type="submit" disabled={loading || code.length !== 6}>
                <span><ShieldCheck size={19} /></span>
                <div><strong>{loading ? 'Проверяем...' : 'Подтвердить код'}</strong><small>Безопасный вход в Rental KG</small></div>
                <ArrowRight size={18} />
              </button>
              <button type="button" className="auth-back" onClick={() => { setStep('email'); setCode(''); setError(''); setMessage('') }}>
                Изменить email
              </button>
            </form>
          </>
        )}

        {message && <div className="auth-message">{message}</div>}
        {error && <div className="auth-error">{error}</div>}

        <div className="modal-security">
          <ShieldCheck size={14} /> Защищённый вход по email
        </div>
      </div>
    </div>
  )
}

export default AuthModal
