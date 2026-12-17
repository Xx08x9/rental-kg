import { useState } from 'react'
import {
  UserRound, ClipboardList, Heart, Package,
  Settings, LogOut, ArrowUpRight, Clock3,
  CheckCircle2, XCircle
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import './AccountPages.css'

const requests = [
  { id: 'RK-001', item: 'Sony FX3 Cinema Line', dates: '25–28 ноября 2026', price: '13 500 сом', status: 'На рассмотрении' },
  { id: 'RK-002', item: 'DJI RS 3 Pro', dates: '10–12 ноября 2026', price: '3 200 сом', status: 'Подтверждена' },
  { id: 'RK-003', item: 'Объектив Sigma Art 35mm', dates: '2–3 ноября 2026', price: '2 800 сом', status: 'Завершена' },
]

export default function AccountPage() {
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    localStorage.removeItem('user')
    navigate('/')
  }

  const [activeTab, setActiveTab] = useState('Обзор')

  const menu = [
    { name: 'Обзор', icon: Package },
    { name: 'Мои заявки', icon: ClipboardList },
    { name: 'Избранное', icon: Heart },
    { name: 'Профиль', icon: UserRound },
    { name: 'Настройки', icon: Settings },
  ]

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">
        <Link to="/" className="dashboard-back">← Вернуться на главную</Link>

        <div className="dashboard-heading">
          <div>
            <span className="dashboard-eyebrow">RENTAL KG / PERSONAL SPACE</span>
            <h1>Личный кабинет</h1>
            <p>Управляй своими заявками и арендой оборудования.</p>
          </div>
          <div className="dashboard-user">
            <div className="dashboard-avatar">О</div>
            <div><strong>Омар</strong><span>Арендатор</span></div>
          </div>
        </div>

        <div className="dashboard-layout">
          <aside className="dashboard-sidebar">
            <div className="dashboard-menu-title">МЕНЮ</div>
            {menu.map(({ name, icon: Icon }) => (
              <button
                key={name}
                className={activeTab === name ? 'dashboard-menu-item active' : 'dashboard-menu-item'}
                onClick={() => setActiveTab(name)}
              >
                <Icon size={18} /> {name}
              </button>
            ))}
            <div className="dashboard-sidebar-bottom">
              <button type="button" onClick={handleLogout}><LogOut size={17} /> Выйти из аккаунта</button>
            </div>
          </aside>

          <section className="dashboard-content">
            {activeTab === 'Обзор' && (
              <>
                <div className="dashboard-welcome">
                  <div><span>РАДЫ ТЕБЯ ВИДЕТЬ</span><h2>Привет, Омар!</h2><p>Вот что происходит с твоими арендами.</p></div>
                  <div className="welcome-mark">R</div>
                </div>

                <div className="dashboard-stats">
                  <article><span>Всего заявок</span><strong>3</strong><small>За всё время</small></article>
                  <article><span>Активные аренды</span><strong>1</strong><small>Сейчас в работе</small></article>
                  <article><span>Избранное</span><strong>4</strong><small>Сохранённые товары</small></article>
                </div>

                <div className="dashboard-section-heading"><div><h2>Последние заявки</h2><p>История твоих обращений</p></div><button onClick={() => setActiveTab('Мои заявки')}>Все заявки <ArrowUpRight size={16}/></button></div>
                <div className="request-list">
                  {requests.slice(0, 2).map(request => (
                    <article className="request-card" key={request.id}>
                      <div className="request-icon"><Package /></div>
                      <div className="request-main"><strong>{request.item}</strong><span>{request.id} · {request.dates}</span></div>
                      <div className="request-side"><strong>{request.price}</strong><span className={`request-status ${request.status === 'Подтверждена' ? 'confirmed' : 'pending'}`}><Clock3 size={13}/>{request.status}</span></div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'Мои заявки' && (
              <>
                <div className="dashboard-section-heading"><div><h2>Мои заявки</h2><p>Все обращения по аренде оборудования</p></div></div>
                <div className="request-list">
                  {requests.map(request => (
                    <article className="request-card" key={request.id}>
                      <div className="request-icon"><ClipboardList /></div>
                      <div className="request-main"><strong>{request.item}</strong><span>{request.id} · {request.dates}</span></div>
                      <div className="request-side"><strong>{request.price}</strong><span className={`request-status ${request.status === 'Подтверждена' || request.status === 'Завершена' ? 'confirmed' : 'pending'}`}>{request.status}</span></div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'Избранное' && <div className="dashboard-empty"><Heart/><h2>Избранное</h2><p>Здесь будут отображаться сохранённые товары.</p><Link to="/">Перейти в каталог</Link></div>}

            {activeTab === 'Профиль' && (
              <div className="dashboard-panel"><h2>Мой профиль</h2><div className="profile-fields"><label>Имя<input defaultValue="Омар" /></label><label>Телефон<input placeholder="+996 ___ ___ ___" /></label><label>Email<input placeholder="Введите электронную почту" /></label></div><button className="dashboard-primary" onClick={() => alert('Сохранение профиля подключим после создания Backend')}>Сохранить изменения</button></div>
            )}

            {activeTab === 'Настройки' && <div className="dashboard-panel"><h2>Настройки аккаунта</h2><p>Управление уведомлениями и безопасностью появится после подключения авторизации.</p></div>}
          </section>
        </div>
      </div>
    </main>
  )
}
