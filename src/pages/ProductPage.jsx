import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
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
import '../ProductPage.css'

const products = [
  {
    id: 1,
    name: 'Sony FX3 Cinema Line',
    category: 'Камеры',
    price: 4500,
    image: '/images/products/sony-fx3-1.png',
    images: [
      '/images/products/sony-fx3-1.png',
      'https://images.unsplash.com/photo-1519183071298-a2962be90b8e?w=1200&q=90',
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200&q=90',
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1200&q=90'
    ],
    description: 'Полнокадровая кинокамера для профессиональной видеосъёмки.',
    specs: [
      ['Тип', 'Кинокамера'],
      ['Сенсор', 'Full-frame'],
      ['Бренд', 'Sony'],
      ['Категория', 'Камеры']
    ]
  },
  {
    id: 2,
    name: 'Объектив Sony FE 24–70mm',
    category: 'Объективы',
    price: 1800,
    image: 'https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=1200&q=90',
    description: 'Универсальный объектив для портретной, репортажной и постановочной съёмки.',
    specs: [
      ['Тип', 'Зум-объектив'],
      ['Фокусное расстояние', '24–70mm'],
      ['Бренд', 'Sony'],
      ['Категория', 'Объективы']
    ]
  },
  {
    id: 3,
    name: 'Кинокамера Blackmagic 6K',
    category: 'Камеры',
    price: 3500,
    image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200&q=90',
    description: 'Кинокамера для создания профессионального видеоконтента и короткометражных фильмов.',
    specs: [
      ['Тип', 'Кинокамера'],
      ['Разрешение', 'До 6K'],
      ['Бренд', 'Blackmagic'],
      ['Категория', 'Камеры']
    ]
  },
  {
    id: 4,
    name: 'Профессиональный свет Aputure',
    category: 'Свет',
    price: 2200,
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=1200&q=90',
    description: 'Профессиональное осветительное оборудование для кино- и видеосъёмки.',
    specs: [
      ['Тип', 'Осветительное оборудование'],
      ['Назначение', 'Кино и видеосъёмка'],
      ['Бренд', 'Aputure'],
      ['Категория', 'Свет']
    ]
  },
  {
    id: 5,
    name: 'Стабилизатор DJI RS 3 Pro',
    category: 'Стабилизаторы',
    price: 1600,
    image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&q=90',
    description: 'Стабилизатор для плавных и динамичных движений камеры во время съёмки.',
    specs: [
      ['Тип', 'Электронный стабилизатор'],
      ['Назначение', 'Стабилизация камеры'],
      ['Бренд', 'DJI'],
      ['Категория', 'Стабилизаторы']
    ]
  },
  {
    id: 6,
    name: 'Рекордер Zoom H6',
    category: 'Звук',
    price: 900,
    image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1200&q=90',
    description: 'Портативный аудиорекордер для записи звука на съёмочной площадке.',
    specs: [
      ['Тип', 'Аудиорекордер'],
      ['Назначение', 'Запись звука'],
      ['Бренд', 'Zoom'],
      ['Категория', 'Звук']
    ]
  },
  {
    id: 7,
    name: 'Монитор Feelworld 7”',
    category: 'Мониторы',
    price: 700,
    image: 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=1200&q=90',
    description: 'Внешний монитор для контроля изображения во время видеосъёмки.',
    specs: [
      ['Тип', 'Внешний монитор'],
      ['Диагональ', '7 дюймов'],
      ['Бренд', 'Feelworld'],
      ['Категория', 'Мониторы']
    ]
  },
  {
    id: 8,
    name: 'Объектив Sigma Art 35mm',
    category: 'Объективы',
    price: 1400,
    image: 'https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?w=1200&q=90',
    description: 'Светосильный объектив для художественной и повседневной видеосъёмки.',
    specs: [
      ['Тип', 'Фикс-объектив'],
      ['Фокусное расстояние', '35mm'],
      ['Бренд', 'Sigma'],
      ['Категория', 'Объективы']
    ]
  }
]

function getLocalDate() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function ProductPage() {
  const { id } = useParams()
  const product = products.find(item => item.id === Number(id))

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [favorite, setFavorite] = useState(false)
  const [activePhoto, setActivePhoto] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  if (!product) {
    return (
      <main className="product-not-found">
        <h1>Оборудование не найдено</h1>
        <Link to="/">Вернуться в каталог</Link>
      </main>
    )
  }

  const rentalDays = startDate && endDate && endDate > startDate
    ? Math.round(
        (new Date(`${endDate}T00:00:00`) - new Date(`${startDate}T00:00:00`))
        / (1000 * 60 * 60 * 24)
      )
    : 0

  const totalPrice = rentalDays * product.price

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
              <img
                src={(product.images || [product.image])[activePhoto]}
                alt={product.name}
                onClick={() => setLightboxOpen(true)}
              />

              <button
                className="gallery-arrow gallery-arrow-left"
                onClick={() => setActivePhoto((activePhoto - 1 + (product.images || [product.image]).length) % (product.images || [product.image]).length)}
                aria-label="Предыдущее фото"
              >
                <ChevronLeft />
              </button>

              <button
                className="gallery-arrow gallery-arrow-right"
                onClick={() => setActivePhoto((activePhoto + 1) % (product.images || [product.image]).length)}
                aria-label="Следующее фото"
              >
                <ChevronRight />
              </button>

              <button
                className="gallery-zoom"
                onClick={() => setLightboxOpen(true)}
                aria-label="Увеличить фотографию"
              >
                <ZoomIn size={18} />
              </button>

              <div className="product-photo-label">
              <span>RENTAL KG</span>
                <span>Оборудование для твоей съёмки</span>
              </div>
            </div>

            <div className="product-thumbnails">
              {(product.images || [product.image]).map((photo, index) => (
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
          </section>

          {lightboxOpen && (
            <div className="product-lightbox" onClick={() => setLightboxOpen(false)}>
              <button
                className="lightbox-close"
                onClick={() => setLightboxOpen(false)}
                aria-label="Закрыть"
              >
                <X />
              </button>
              <button
                className="lightbox-arrow"
                onClick={e => {
                  e.stopPropagation()
                  setActivePhoto((activePhoto - 1 + (product.images || [product.image]).length) % (product.images || [product.image]).length)
                }}
                aria-label="Предыдущее фото"
              >
                <ChevronLeft />
              </button>
              <img
                src={(product.images || [product.image])[activePhoto]}
                alt={product.name}
                onClick={e => e.stopPropagation()}
              />
              <button
                className="lightbox-arrow"
                onClick={e => {
                  e.stopPropagation()
                  setActivePhoto((activePhoto + 1) % (product.images || [product.image]).length)
                }}
                aria-label="Следующее фото"
              >
                <ChevronRight />
              </button>
            </div>
          )}

          <section className="product-information">

            <div className="product-category">
              {product.category}
            </div>

            <h1>{product.name}</h1>

            <p className="product-description">
              {product.description}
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

                alert('Заявка будет доступна после подключения сервера')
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

          {product.specs.map(([name, value]) => (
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
