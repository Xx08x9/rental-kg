import { useState } from 'react'
import {
  Camera, Plus, Package, ClipboardList, CalendarDays,
  Wallet, Settings, LogOut, Trash2, CheckCircle2, Clock3
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import './AccountPages.css'

const initialEquipment = [
  { id: 1, name: 'Sony FX3 Cinema Line', category: 'Камеры', price: 4500, status: 'Опубликовано' },
  { id: 2, name: 'Sony FE 24–70mm', category: 'Объективы', price: 1800, status: 'Опубликовано' },
  { id: 3, name: 'DJI RS 3 Pro', category: 'Стабилизаторы', price: 1600, status: 'Черновик' },
]

export default function OwnerPage() {
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    localStorage.removeItem('user')
    navigate('/')
  }

  const [activeTab, setActiveTab] = useState('Обзор')
  const [equipment, setEquipment] = useState(initialEquipment)
  const [showForm, setShowForm] = useState(false)

  const menu = [
    { name: 'Обзор', icon: Package },
    { name: 'Моя техника', icon: Camera },
    { name: 'Заявки', icon: ClipboardList },
    { name: 'Календарь', icon: CalendarDays },
    { name: 'Доходы', icon: Wallet },
    { name: 'Настройки', icon: Settings },
  ]

  function addEquipment(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = form.get('name').trim()
    const price = Number(form.get('price'))
    const category = form.get('category')

    if (!name || !price || price < 1) return

    setEquipment(current => [
      ...current,
      { id: Date.now(), name, price, category, status: 'Черновик' }
    ])
    setShowForm(false)
    event.currentTarget.reset()
    setActiveTab('Моя техника')
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">
        <Link to="/" className="dashboard-back">← Вернуться на главную</Link>

        <div className="dashboard-heading">
          <div>
            <span className="dashboard-eyebrow">RENTAL KG / OWNER SPACE</span>
            <h1>Кабинет владельца</h1>
            <p>Управляй объявлениями и заявками на аренду.</p>
          </div>
          <div className="dashboard-user">
            <div className="dashboard-avatar owner-avatar">В</div>
            <div><strong>Владелец</strong><span>Партнёр RENTAL KG</span></div>
          </div>
        </div>

        <div className="dashboard-layout">
          <aside className="dashboard-sidebar">
            <div className="dashboard-menu-title">УПРАВЛЕНИЕ</div>
            {menu.map(({ name, icon: Icon }) => (
              <button key={name} className={activeTab === name ? 'dashboard-menu-item active' : 'dashboard-menu-item'} onClick={() => setActiveTab(name)}>
                <Icon size={18}/>{name}
              </button>
            ))}
            <div className="dashboard-sidebar-bottom"><button type="button" onClick={handleLogout}><LogOut size={17} /> Выйти из аккаунта</button></div>
          </aside>

          <section className="dashboard-content">
            {activeTab === 'Обзор' && (
              <>
                <div className="dashboard-welcome">
                  <div><span>ПАНЕЛЬ ВЛАДЕЛЬЦА</span><h2>Добро пожаловать!</h2><p>Следи за своей техникой и новыми заявками.</p></div>
                  <div className="welcome-mark">R</div>
                </div>
                <div className="dashboard-stats">
                  <article><span>Единиц техники</span><strong>{equipment.length}</strong><small>В твоём каталоге</small></article>
                  <article><span>Новые заявки</span><strong>2</strong><small>Требуют внимания</small></article>
                  <article><span>Доход за месяц</span><strong>24 500</strong><small>Сом · демо-данные</small></article>
                </div>
                <div className="dashboard-section-heading"><div><h2>Моя техника</h2><p>Твои объявления на платформе</p></div><button onClick={() => setActiveTab('Моя техника')}>Все товары</button></div>
                <EquipmentList equipment={equipment.slice(0, 3)} onDelete={id => setEquipment(items => items.filter(item => item.id !== id))}/>
              </>
            )}

            {activeTab === 'Моя техника' && (
              <>
                <div className="dashboard-section-heading"><div><h2>Моя техника</h2><p>Управление объявлениями</p></div><button className="dashboard-primary" onClick={() => setShowForm(!showForm)}><Plus size={16}/> Добавить технику</button></div>
                {showForm && (
                  <form className="equipment-form" onSubmit={addEquipment}>
                    <h3>Новое объявление</h3>
                    <label>Название оборудования<input name="name" placeholder="Например, Sony FX3" required/></label>
                    <label>Категория<select name="category"><option>Камеры</option><option>Объективы</option><option>Свет</option><option>Стабилизаторы</option><option>Звук</option><option>Мониторы</option></select></label>
                    <label>Цена за сутки (сом)<input name="price" type="number" min="1" placeholder="4500" required/></label>
                    <div className="equipment-form-actions"><button type="button" className="dashboard-secondary" onClick={() => setShowForm(false)}>Отмена</button><button className="dashboard-primary" type="submit">Добавить</button></div>
                  </form>
                )}
                <EquipmentList equipment={equipment} onDelete={id => setEquipment(items => items.filter(item => item.id !== id))}/>
              </>
            )}

            {activeTab === 'Заявки' && <div className="dashboard-panel"><h2>Заявки на аренду</h2><div className="owner-request"><div><strong>Sony FX3 Cinema Line</strong><span>25–28 ноября · 13 500 сом</span></div><span className="request-status pending"><Clock3 size={13}/> Новая заявка</span></div><p className="demo-note">Приём и отклонение настоящих заявок подключим к серверу.</p></div>}
            {activeTab === 'Календарь' && <div className="dashboard-empty"><CalendarDays/><h2>Календарь аренды</h2><p>Здесь появится расписание занятости оборудования.</p></div>}
            {activeTab === 'Доходы' && <div className="dashboard-panel"><h2>Доходы</h2><div className="income-number">24 500 сом</div><p>Демонстрационная сумма за месяц. Реальные доходы появятся после подключения Backend.</p></div>}
            {activeTab === 'Настройки' && <div className="dashboard-panel"><h2>Профиль владельца</h2><div className="profile-fields"><label>Имя владельца<input placeholder="Название или имя"/></label><label>Телефон<input placeholder="+996 ___ ___ ___"/></label><label>Город<input defaultValue="Бишкек"/></label></div><button className="dashboard-primary" onClick={() => alert('Сохранение подключим после создания Backend')}>Сохранить</button></div>}
          </section>
        </div>
      </div>
    </main>
  )
}

function EquipmentList({ equipment, onDelete }) {
  return (
    <div className="owner-equipment-list">
      {equipment.map(item => (
        <article className="owner-equipment-card" key={item.id}>
          <div className="request-icon"><Camera/></div>
          <div className="request-main"><strong>{item.name}</strong><span>{item.category}</span></div>
          <div className="request-side"><strong>{item.price.toLocaleString('ru-RU')} сом / день</strong><span className={`request-status ${item.status === 'Опубликовано' ? 'confirmed' : 'pending'}`}>{item.status}</span></div>
          <button className="delete-equipment" onClick={() => onDelete(item.id)} aria-label="Удалить объявление"><Trash2 size={17}/></button>
        </article>
      ))}
      {equipment.length === 0 && <p className="demo-note">Пока нет оборудования. Добавь первое объявление.</p>}
    </div>
  )
}
