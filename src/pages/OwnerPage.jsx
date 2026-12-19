
import { useEffect, useState } from 'react'
import {
  Camera, Plus, Package, ClipboardList, CalendarDays,
  Wallet, Settings, LogOut, Trash2, CheckCircle2, Clock3,
  X, UploadCloud, Image as ImageIcon
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import './AccountPages.css'

const API_URL = 'http://127.0.0.1:8000'

const categories = [
  { value: 'cameras', label: 'Камеры' },
  { value: 'lenses', label: 'Объективы' },
  { value: 'light', label: 'Свет' },
  { value: 'audio', label: 'Звук' },
  { value: 'stabilizers', label: 'Стабилизаторы' },
  { value: 'drones', label: 'Дроны' },
  { value: 'accessories', label: 'Аксессуары' },
]

const categoryNames = Object.fromEntries(
  categories.map(item => [item.value, item.label])
)

function getErrorMessage(data) {
  if (typeof data === 'string') return data
  if (data?.detail) return data.detail

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
      .join('\n')
  }

  return 'Произошла ошибка. Попробуй ещё раз.'
}

export default function OwnerPage() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('Обзор')
  const [equipment, setEquipment] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)

  const menu = [
    { name: 'Обзор', icon: Package },
    { name: 'Моя техника', icon: Camera },
    { name: 'Заявки', icon: ClipboardList },
    { name: 'Календарь', icon: CalendarDays },
    { name: 'Доходы', icon: Wallet },
    { name: 'Настройки', icon: Settings },
  ]

  function handleLogout() {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    localStorage.removeItem('user')
    navigate('/')
  }

  async function loadEquipment() {
    const token = localStorage.getItem('access')

    if (!token) {
      setError('Необходимо войти в аккаунт.')
      setLoading(false)
      return
    }

    try {
      setError('')

      const response = await fetch(`${API_URL}/api/equipment/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(getErrorMessage(data))
      }

      setEquipment(data)
    } catch (err) {
      setError(err.message || 'Не удалось загрузить оборудование.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEquipment()
  }, [])

  async function addEquipment(event) {
    event.preventDefault()

    const token = localStorage.getItem('access')
    if (!token) {
      setError('Необходимо войти в аккаунт.')
      return
    }

    const form = new FormData(event.currentTarget)

    setSaving(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/equipment/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: form,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(getErrorMessage(data))
      }

      setEquipment(current => [data, ...current])
      setShowForm(false)
      setSelectedImage(null)
      event.currentTarget.reset()
      setActiveTab('Моя техника')
    } catch (err) {
      setError(err.message || 'Не удалось добавить оборудование.')
    } finally {
      setSaving(false)
    }
  }

  async function deleteEquipment(id) {
    if (!window.confirm('Удалить это оборудование?')) return

    const token = localStorage.getItem('access')

    try {
      const response = await fetch(`${API_URL}/api/equipment/${id}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(getErrorMessage(data))
      }

      setEquipment(current => current.filter(item => item.id !== id))
      setError('')
    } catch (err) {
      setError(err.message || 'Не удалось удалить оборудование.')
    }
  }

  function formatStatus(status) {
    if (status === 'published') return 'Опубликовано'
    if (status === 'draft') return 'Черновик'
    if (status === 'archived') return 'В архиве'
    return status
  }

  const publishedCount = equipment.filter(item => item.status === 'published').length
  const draftCount = equipment.filter(item => item.status === 'draft').length

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">

        <Link to="/" className="dashboard-back">
          ← Вернуться на главную
        </Link>

        <div className="dashboard-heading">
          <div>
            <span className="dashboard-eyebrow">RENTAL KG / OWNER SPACE</span>
            <h1>Кабинет владельца</h1>
            <p>Управляй объявлениями и оборудованием.</p>
          </div>

          <div className="dashboard-user">
            <div className="dashboard-avatar owner-avatar">В</div>
            <div>
              <strong>Владелец</strong>
              <span>Партнёр RENTAL KG</span>
            </div>
          </div>
        </div>

        <div className="dashboard-layout">

          <aside className="dashboard-sidebar">
            <div className="dashboard-menu-title">УПРАВЛЕНИЕ</div>

            {menu.map(({ name, icon: Icon }) => (
              <button
                key={name}
                className={activeTab === name ? 'dashboard-menu-item active' : 'dashboard-menu-item'}
                onClick={() => setActiveTab(name)}
              >
                <Icon size={18} />
                {name}
              </button>
            ))}

            <div className="dashboard-sidebar-bottom">
              <button type="button" onClick={handleLogout}>
                <LogOut size={17} />
                Выйти из аккаунта
              </button>
            </div>
          </aside>

          <section className="dashboard-content">

            {error && (
              <div className="dashboard-panel" style={{ color: '#c04444', whiteSpace: 'pre-wrap' }}>
                {error}
              </div>
            )}

            {activeTab === 'Обзор' && (
              <>
                <div className="dashboard-welcome">
                  <div>
                    <span>ПАНЕЛЬ ВЛАДЕЛЬЦА</span>
                    <h2>Добро пожаловать!</h2>
                    <p>Следи за своей техникой и объявлениями.</p>
                  </div>
                  <div className="welcome-mark">R</div>
                </div>

                <div className="dashboard-stats">
                  <article>
                    <span>Единиц техники</span>
                    <strong>{equipment.length}</strong>
                    <small>В базе данных</small>
                  </article>

                  <article>
                    <span>Опубликовано</span>
                    <strong>{publishedCount}</strong>
                    <small>В общем каталоге</small>
                  </article>

                  <article>
                    <span>Черновики</span>
                    <strong>{draftCount}</strong>
                    <small>Не опубликованы</small>
                  </article>
                </div>

                <div className="dashboard-section-heading">
                  <div>
                    <h2>Моя техника</h2>
                    <p>Твои объявления на платформе</p>
                  </div>

                  <button onClick={() => setActiveTab('Моя техника')}>
                    Все товары
                  </button>
                </div>

                {loading
                  ? <p className="demo-note">Загружаем оборудование...</p>
                  : <EquipmentList
                      equipment={equipment.slice(0, 3)}
                      onDelete={deleteEquipment}
                      formatStatus={formatStatus}
                    />
                }
              </>
            )}

            {activeTab === 'Моя техника' && (
              <>
                <div className="dashboard-section-heading">
                  <div>
                    <h2>Моя техника</h2>
                    <p>Управление объявлениями</p>
                  </div>

                  <button
                    className="dashboard-primary"
                    onClick={() => {
                      setShowForm(!showForm)
                      setSelectedImage(null)
                    }}
                  >
                    {showForm ? <X size={16} /> : <Plus size={16} />}
                    {showForm ? 'Закрыть' : 'Добавить технику'}
                  </button>
                </div>

                {showForm && (
                  <form className="equipment-form" onSubmit={addEquipment}>
                    <h3>Новое объявление</h3>

                    <label>
                      Название оборудования
                      <input
                        name="name"
                        placeholder="Например, Sony FX3"
                        required
                        maxLength={200}
                      />
                    </label>

                    <label>
                      Категория
                      <select name="category" required defaultValue="cameras">
                        {categories.map(category => (
                          <option key={category.value} value={category.value}>
                            {category.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Описание
                      <textarea
                        name="description"
                        placeholder="Расскажи об оборудовании..."
                        rows="4"
                      />
                    </label>

                    <label>
                      Цена за сутки (сом)
                      <input
                        name="price_per_day"
                        type="number"
                        min="1"
                        placeholder="4500"
                        required
                      />
                    </label>

                    <label>
                      Фотография оборудования
                      <input
                        name="image"
                        type="file"
                        accept="image/*"
                        onChange={event => setSelectedImage(event.target.files[0] || null)}
                      />
                    </label>

                    {selectedImage && (
                      <div className="selected-image-info">
                        <ImageIcon size={17} />
                        {selectedImage.name}
                      </div>
                    )}

                    <label>
                      Статус объявления
                      <select name="status" defaultValue="published">
                        <option value="published">Опубликовать</option>
                        <option value="draft">Сохранить как черновик</option>
                      </select>
                    </label>

                    <div className="equipment-form-actions">
                      <button
                        type="button"
                        className="dashboard-secondary"
                        onClick={() => {
                          setShowForm(false)
                          setSelectedImage(null)
                        }}
                        disabled={saving}
                      >
                        Отмена
                      </button>

                      <button
                        className="dashboard-primary"
                        type="submit"
                        disabled={saving}
                      >
                        <Plus size={16} />
                        {saving ? 'Сохраняем...' : 'Сохранить оборудование'}
                      </button>
                    </div>
                  </form>
                )}

                {loading
                  ? <p className="demo-note">Загружаем оборудование...</p>
                  : <EquipmentList
                      equipment={equipment}
                      onDelete={deleteEquipment}
                      formatStatus={formatStatus}
                    />
                }
              </>
            )}

            {activeTab === 'Заявки' && (
              <div className="dashboard-panel">
                <h2>Заявки на аренду</h2>
                <p className="demo-note">
                  Система заявок пока находится в разработке.
                </p>
              </div>
            )}

            {activeTab === 'Календарь' && (
              <div className="dashboard-empty">
                <CalendarDays />
                <h2>Календарь аренды</h2>
                <p>Здесь появится расписание занятости оборудования.</p>
              </div>
            )}

            {activeTab === 'Доходы' && (
              <div className="dashboard-panel">
                <h2>Доходы</h2>
                <p>Статистика доходов появится после подключения бронирования.</p>
              </div>
            )}

            {activeTab === 'Настройки' && (
              <div className="dashboard-panel">
                <h2>Профиль владельца</h2>
                <p>Настройки профиля будут добавлены позже.</p>
              </div>
            )}

          </section>
        </div>
      </div>
    </main>
  )
}

function EquipmentList({ equipment, onDelete, formatStatus }) {
  return (
    <div className="owner-equipment-list">
      {equipment.map(item => (
        <article className="owner-equipment-card" key={item.id}>
          <div className="request-icon">
            {item.image
              ? <img src={item.image.startsWith('http') ? item.image : `${API_URL}${item.image}`} alt={item.name} />
              : <Camera />
            }
          </div>

          <div className="request-main">
            <strong>{item.name}</strong>
            <span>{categoryNames[item.category] || item.category}</span>
          </div>

          <div className="request-side">
            <strong>{Number(item.price_per_day).toLocaleString('ru-RU')} сом / день</strong>
            <span className={`request-status ${item.status === 'published' ? 'confirmed' : 'pending'}`}>
              {formatStatus(item.status)}
            </span>
          </div>

          <button
            className="delete-equipment"
            onClick={() => onDelete(item.id)}
            aria-label="Удалить объявление"
          >
            <Trash2 size={17} />
          </button>
        </article>
      ))}

      {equipment.length === 0 && (
        <p className="demo-note">
          Пока нет оборудования. Добавь первое объявление.
        </p>
      )}
    </div>
  )
}
