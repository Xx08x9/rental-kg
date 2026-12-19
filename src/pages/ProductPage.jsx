
import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  Heart,
  ShieldCheck,
  Truck,
  CheckCircle2,
  CalendarDays,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn
} from 'lucide-react'
import { getEquipment } from '../api'
import '../ProductPage.css'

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

  useEffect(() => {
    getEquipment()
      .then(data => setProducts(data))
      .catch(error => setLoadError(error.message || 'Не удалось загрузить оборудование'))
      .finally(() => setLoading(false))
  }, [])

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

  return (
    <main className="product-page">
      <div className="product-container">

        <Link to="/" className="product-back">
          <ArrowLeft size={18} />
          Назад в каталог
        </Link>

        <div className="product-layout">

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
                    <img src={photo} alt={`${product.name} — фото ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </section>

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
                  onChange={e => setEndDate(e.target.value)}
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
              onClick={() => {
                if (!startDate || !endDate) {
                  alert('Сначала выбери даты аренды')
                  return
                }

                if (endDate <= startDate) {
                  alert('Дата возврата должна быть позже даты получения')
                  return
                }

                alert('Заявка будет доступна после подключения системы бронирования')
              }}
            >
              Оставить заявку
            </button>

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
    </main>
  )
}
