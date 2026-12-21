
import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  Heart,
  ShieldCheck,
  Truck,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  FileText,
  CalendarDays,
  Send,
  LoaderCircle,
  Camera
} from 'lucide-react'
import { getEquipment } from '../api'
import '../ProductPage.css'

const API_URL = 'http://127.0.0.1:8000'

function getLocalDate() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function ProductPage() {
  const { id } = useParams()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [favorite, setFavorite] = useState(false)
  const [activePhoto, setActivePhoto] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const [showBookingForm, setShowBookingForm] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [purpose, setPurpose] = useState('')
  const [deliveryMethod, setDeliveryMethod] = useState('pickup')
  const [termsAccepted, setTermsAccepted] = useState(false)

  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState(false)

  useEffect(() => {
    getEquipment()
      .then(data => setProducts(data))
      .catch(error => setLoadError(error.message || 'Не удалось загрузить оборудование'))
      .finally(() => setLoading(false))
  }, [])

  // Закрытие модального окна клавишей Escape
  useEffect(() => {
    if (!showBookingForm) return

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !bookingLoading) {
        setShowBookingForm(false)
      }
    }

    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [showBookingForm, bookingLoading])

  const product = products.find(item => item.id === Number(id))

  if (loading) {
    return (
      <main className="product-not-found">
        <h1>Загружаем оборудование...</h1>
      </main>
    )
  }

  if (loadError) {
    return (
      <main className="product-not-found">
        <h1>{loadError}</h1>
        <Link to="/">Вернуться в каталог</Link>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="product-not-found">
        <h1>Оборудование не найдено</h1>
        <Link to="/">Вернуться в каталог</Link>
      </main>
    )
  }

  const photos = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : []

  const rentalDays = startDate && endDate && endDate > startDate
    ? Math.round(
        (new Date(`${endDate}T00:00:00`) - new Date(`${startDate}T00:00:00`))
        / (1000 * 60 * 60 * 24)
      )
    : 0

  const totalPrice = rentalDays * product.price

  const previousPhoto = () => {
    setActivePhoto(current => (current - 1 + photos.length) % photos.length)
  }

  const nextPhoto = () => {
    setActivePhoto(current => (current + 1) % photos.length)
  }

  const openBookingForm = () => {
    setBookingMessage('')
    setBookingSuccess(false)

    if (!startDate || !endDate) {
      setBookingMessage('Сначала выбери даты аренды.')
      return
    }

    if (endDate <= startDate) {
      setBookingMessage('Дата возврата должна быть позже даты получения.')
      return
    }

    setShowBookingForm(true)
  }

  const closeBookingForm = () => {
    if (bookingLoading) return
    setShowBookingForm(false)
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault()

    setBookingMessage('')
    setBookingSuccess(false)

    const accessToken = localStorage.getItem('access')

    if (!accessToken) {
      setBookingMessage('Для отправки заявки сначала войди в аккаунт клиента.')
      return
    }

    let user = {}

    try {
      user = JSON.parse(localStorage.getItem('user') || '{}')
    } catch {
      user = {}
    }

    if (user.role !== 'customer') {
      setBookingMessage('Создавать заявки могут только клиенты. Войди в клиентский аккаунт.')
      return
    }

    if (!termsAccepted) {
      setBookingMessage('Необходимо принять условия аренды.')
      return
    }

    setBookingLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/bookings/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          equipment: product.id,
          full_name: fullName.trim(),
          phone: phone.trim(),
          purpose: purpose.trim(),
          delivery_method: deliveryMethod,
          start_date: startDate,
          end_date: endDate,
          terms_accepted: termsAccepted,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (response.status === 401) {
        throw new Error('Сессия завершилась. Войди в аккаунт повторно.')
      }

      if (!response.ok) {
        const errorMessage =
          data.detail ||
          data.start_date?.[0] ||
          data.end_date?.[0] ||
          data.full_name?.[0] ||
          data.phone?.[0] ||
          data.purpose?.[0] ||
          data.terms_accepted?.[0] ||
          'Не удалось отправить заявку.'

        throw new Error(errorMessage)
      }

      setBookingSuccess(true)
      setBookingMessage(
        `Заявка №${data.id} отправлена! Ожидай подтверждения владельца.`
      )

      setFullName('')
      setPhone('')
      setPurpose('')
      setTermsAccepted(false)
      setShowBookingForm(false)

    } catch (error) {
      setBookingMessage(
        error.message || 'Не удалось связаться с сервером.'
      )
    } finally {
      setBookingLoading(false)
    }
  }

  return (
    <main className="product-page">
      <div className="product-container">

        <Link to="/" className="product-back">
          <ArrowLeft size={18} />
          Назад в каталог
        </Link>

        <div className="product-layout">

          {/* ГАЛЕРЕЯ */}
          <section className="product-gallery-section">
            <div className="product-gallery">
              {photos.length > 0 ? (
                <img
                  src={photos[activePhoto]}
                  alt={product.name}
                  onClick={() => setLightboxOpen(true)}
                />
              ) : (
                <div className="product-photo-placeholder">
                  <span>RENTAL KG</span>
                  <p>Фотография пока не добавлена</p>
                </div>
              )}

              {photos.length > 1 && (
                <>
                  <button
                    className="gallery-arrow gallery-arrow-left"
                    onClick={previousPhoto}
                    aria-label="Предыдущее фото"
                  >
                    <ChevronLeft />
                  </button>

                  <button
                    className="gallery-arrow gallery-arrow-right"
                    onClick={nextPhoto}
                    aria-label="Следующее фото"
                  >
                    <ChevronRight />
                  </button>
                </>
              )}

              {photos.length > 0 && (
                <button
                  className="gallery-zoom"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Увеличить фотографию"
                >
                  <ZoomIn size={18} />
                </button>
              )}

              <div className="product-photo-label">
                <span>RENTAL KG</span>
                <span>Оборудование для твоей съёмки</span>
              </div>
            </div>

            {photos.length > 1 && (
              <div className="product-thumbnails">
                {photos.map((photo, index) => (
                  <button
                    key={photo}
                    className={activePhoto === index ? 'active' : ''}
                    onClick={() => setActivePhoto(index)}
                    aria-label={`Фото ${index + 1}`}
                  >
                    <img
                      src={photo}
                      alt={`${product.name} — фото ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* УВЕЛИЧЕНИЕ ФОТО */}
          {lightboxOpen && photos.length > 0 && (
            <div
              className="product-lightbox"
              onClick={() => setLightboxOpen(false)}
            >
              <button
                className="lightbox-close"
                onClick={() => setLightboxOpen(false)}
                aria-label="Закрыть"
              >
                <X />
              </button>

              {photos.length > 1 && (
                <button
                  className="lightbox-arrow"
                  onClick={e => {
                    e.stopPropagation()
                    previousPhoto()
                  }}
                  aria-label="Предыдущее фото"
                >
                  <ChevronLeft />
                </button>
              )}

              <img
                src={photos[activePhoto]}
                alt={product.name}
                onClick={e => e.stopPropagation()}
              />

              {photos.length > 1 && (
                <button
                  className="lightbox-arrow"
                  onClick={e => {
                    e.stopPropagation()
                    nextPhoto()
                  }}
                  aria-label="Следующее фото"
                >
                  <ChevronRight />
                </button>
              )}
            </div>
          )}

          {/* ИНФОРМАЦИЯ О ТОВАРЕ */}
          <section className="product-information">

            <div className="product-category">
              {product.category}
            </div>

            <h1>{product.name}</h1>

            <p className="product-description">
              {product.description || 'Описание пока не добавлено.'}
            </p>

            <div className="product-price">
              {product.price.toLocaleString('ru-RU')} сом
              <span>/ сутки</span>
            </div>

            <div className="product-divider" />

            <h3>Выбери даты аренды</h3>

            <div className="product-date-fields">
              <label>
                Дата получения
                <input
                  type="date"
                  value={startDate}
                  min={getLocalDate()}
                  onChange={e => {
                    setStartDate(e.target.value)
                    setBookingMessage('')

                    if (endDate && e.target.value >= endDate) {
                      setEndDate('')
                    }
                  }}
                />
              </label>

              <label>
                Дата возврата
                <input
                  type="date"
                  value={endDate}
                  min={startDate || getLocalDate()}
                  onChange={e => {
                    setEndDate(e.target.value)
                    setBookingMessage('')
                  }}
                  disabled={!startDate}
                />
              </label>
            </div>

            {rentalDays > 0 && (
              <div className="rental-calculation">
                <div>
                  <span>Стоимость за сутки</span>
                  <strong>{product.price.toLocaleString('ru-RU')} сом</strong>
                </div>

                <div>
                  <span>Количество дней</span>
                  <strong>{rentalDays}</strong>
                </div>

                <div className="rental-total">
                  <span>Итого за аренду</span>
                  <strong>{totalPrice.toLocaleString('ru-RU')} сом</strong>
                </div>
              </div>
            )}

            <button
              className="product-book-button"
              onClick={openBookingForm}
              type="button"
            >
              <CalendarDays size={18} />
              Оставить заявку
            </button>

            {!showBookingForm && bookingMessage && (
              <div
                className={`booking-message ${bookingSuccess ? 'success' : 'error'}`}
                role="status"
              >
                {bookingMessage}
              </div>
            )}

            <button
              className={`product-favorite-button ${favorite ? 'active' : ''}`}
              onClick={() => setFavorite(!favorite)}
            >
              <Heart size={18} fill={favorite ? 'currentColor' : 'none'} />
              {favorite ? 'В избранном' : 'В избранное'}
            </button>

            <div className="product-benefits">
              <div>
                <ShieldCheck />
                <span>Проверенное оборудование</span>
              </div>

              <div>
                <Truck />
                <span>Самовывоз или доставка</span>
              </div>

              <div>
                <CheckCircle2 />
                <span>Заявка владельцу оборудования</span>
              </div>
            </div>

          </section>
        </div>

        {/* ХАРАКТЕРИСТИКИ */}
        <section className="product-specifications">
          <h2>Характеристики</h2>

          {(product.specs || []).map(([name, value]) => (
            <div className="specification-row" key={name}>
              <span>{name}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </section>

      </div>

      {/* МОДАЛЬНОЕ ОКНО БРОНИРОВАНИЯ */}
      {showBookingForm && (
        <div
          className="booking-modal-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              closeBookingForm()
            }
          }}
        >
          <div
            className="booking-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
          >
            <div className="booking-modal-header">
              <div>
                <span className="booking-modal-kicker">
                  RENTAL KG / BOOKING
                </span>
                <h2 id="booking-modal-title">Оформление аренды</h2>
                <p>Заполни данные — заявка поступит владельцу оборудования.</p>
              </div>

              <button
                type="button"
                className="booking-modal-close"
                onClick={closeBookingForm}
                disabled={bookingLoading}
                aria-label="Закрыть форму"
              >
                <X size={21} />
              </button>
            </div>

            <div className="booking-modal-product">
              <div className="booking-modal-product-icon">
                <Camera size={23} />
              </div>

              <div className="booking-modal-product-name">
                <span>ВЫБРАННОЕ ОБОРУДОВАНИЕ</span>
                <strong>{product.name}</strong>
                <small>{startDate} — {endDate}</small>
              </div>

              <div className="booking-modal-price">
                <strong>{totalPrice.toLocaleString('ru-RU')}</strong>
                <span>сом</span>
              </div>
            </div>

            <form onSubmit={handleBookingSubmit} className="booking-modal-form">

              <div className="booking-modal-section-title">
                <span>01</span>
                Контактная информация
              </div>

              <div className="booking-modal-grid">
                <label>
                  ФИО
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Имя и фамилия"
                    maxLength={200}
                    required
                  />
                </label>

                <label>
                  Номер телефона
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+996 700 000 000"
                    maxLength={30}
                    required
                  />
                </label>
              </div>

              <div className="booking-modal-section-title">
                <span>02</span>
                Детали аренды
              </div>

              <label>
                Цель аренды
                <textarea
                  value={purpose}
                  onChange={e => setPurpose(e.target.value)}
                  placeholder="Например: съёмка короткометражного фильма..."
                  rows={3}
                  required
                />
              </label>

              <label>
                Способ получения
                <select
                  value={deliveryMethod}
                  onChange={e => setDeliveryMethod(e.target.value)}
                >
                  <option value="pickup">Самовывоз</option>
                  <option value="delivery">Доставка</option>
                </select>
              </label>

              <div className="booking-modal-terms">
                <div className="booking-modal-terms-heading">
                  <FileText size={18} />
                  Условия аренды и ответственность
                </div>

                <p>
                  Принимая условия, я подтверждаю, что обязуюсь бережно
                  обращаться с оборудованием, вернуть его в согласованный
                  срок и в полученном состоянии. В случае повреждения,
                  утраты или невозврата оборудования вопрос возмещения
                  ущерба решается в соответствии с согласованным договором
                  аренды и документами о состоянии оборудования при передаче.
                </p>

                <label className="booking-modal-checkbox">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={e => setTermsAccepted(e.target.checked)}
                    required
                  />
                  <span>
                    Я прочитал(а) и принимаю условия аренды и ответственность
                    за оборудование.
                  </span>
                </label>
              </div>

              {bookingMessage && (
                <div className="booking-message error" role="alert">
                  {bookingMessage}
                </div>
              )}

              <button
                type="submit"
                className="booking-modal-submit"
                disabled={bookingLoading}
              >
                {bookingLoading ? (
                  <>
                    <LoaderCircle size={18} />
                    Отправляем заявку...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Отправить заявку
                  </>
                )}
              </button>

              <p className="booking-modal-note">
                Заявка поступит владельцу оборудования. Аренда подтверждается
                после согласования.
              </p>

            </form>
          </div>
        </div>
      )}

    </main>
  )
}
