import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, CalendarDays, ArrowUpRight, ArrowRight, Heart, ShoppingBag,
  Menu, X, Camera, Video, Aperture, Lightbulb, Mic, Monitor,
  SlidersHorizontal, Plus, Check, Package, MapPin, UserRound,
  BriefcaseBusiness, LayoutDashboard, Boxes, ClipboardList, ShieldCheck,
  Clock3, Sparkles, ChevronRight, Filter, CircleHelp
} from 'lucide-react'
import './App.css'
import AuthModal from './components/AuthModal'

const categories = [
  { name: 'Камеры', icon: Camera, count: 12 },
  { name: 'Объективы', icon: Aperture, count: 18 },
  { name: 'Свет', icon: Lightbulb, count: 9 },
  { name: 'Стабилизаторы', icon: Video, count: 7 },
  { name: 'Звук', icon: Mic, count: 11 },
  { name: 'Мониторы', icon: Monitor, count: 6 },
]

const products = [
  { id: 1, name: 'Sony FX3 Cinema Line', category: 'Камеры', price: 4500, tag: 'Популярное', image: '/images/products/sony-fx3-1.png', status: 'Доступна сегодня', spec: 'Full Frame · 4K 120fps' },
  { id: 2, name: 'Sony FE 24–70mm f/2.8 GM', category: 'Объективы', price: 1800, tag: 'Выбор операторов', image: '/images/products/lens24-70.jpg', status: 'Доступен сегодня', spec: 'E-mount · G Master' },
  { id: 3, name: 'Blackmagic Cinema Camera 6K', category: 'Камеры', price: 3500, tag: 'Новинка', image: '/images/products/bmckk6k.jpg', status: 'Доступна завтра', spec: '6K · Full Frame' },
  { id: 4, name: 'Aputure LS 600X Pro', category: 'Свет', price: 2200, tag: 'Для съёмок', image: '/images/products/apature1.jpg', status: 'Доступен сегодня', spec: 'Bi-Color · 600W' },
  { id: 5, name: 'DJI RS 4 Mini', category: 'Стабилизаторы', price: 1600, tag: 'Популярное', image: '/images/products/stabdji.png', status: 'Доступен сегодня', spec: '3-axis · стабилизация' },
  { id: 6, name: 'Zoom H5 Studio', category: 'Звук', price: 900, tag: 'Компактный', image: '/images/products/recorder1.jpg', status: 'Доступен сегодня', spec: '4 дорожки · XLR' },
  { id: 7, name: 'Portkeys HD7T 7″', category: 'Мониторы', price: 700, tag: 'Для оператора', image: '/images/products/monic1.png', status: 'Доступен завтра', spec: '7″ · 1000 nit' },
  { id: 8, name: 'Viltrox AF 35mm F1.2 LAB', category: 'Объективы', price: 1400, tag: 'Выбор операторов', image: '/images/products/viltrox1.jpeg', status: 'Доступен сегодня', spec: 'Sony E · Full Frame' },
]

function App() {
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState('Все')
  const [search, setSearch] = useState('')
  const [favorites, setFavorites] = useState([])
  const [cart, setCart] = useState([])
  const [showFavorites, setShowFavorites] = useState(false)
  const [showCart, setShowCart] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [sortOrder, setSortOrder] = useState('default')
  const [maxPrice, setMaxPrice] = useState(10000)
  const [rentalDate, setRentalDate] = useState('')

  const visibleProducts = useMemo(() => products.filter(product => {
    const matchesCategory = activeCategory === 'Все' || product.category === activeCategory
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase())
    const matchesFavorites = !showFavorites || favorites.includes(product.id)
    return matchesCategory && matchesSearch && matchesFavorites && product.price <= maxPrice
  }).sort((a, b) => {
    if (sortOrder === 'cheap') return a.price - b.price
    if (sortOrder === 'expensive') return b.price - a.price
    return 0
  }), [activeCategory, search, showFavorites, favorites, maxPrice, sortOrder])

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
    setMobileMenu(false)
  }

  const toggleFavorite = (id) => {
    setFavorites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  const addToCart = (id) => {
    setCart(current => current.includes(id) ? current : [...current, id])
  }

  const cartTotal = products.filter(p => cart.includes(p.id)).reduce((sum, p) => sum + p.price, 0)

  return (
    <div className="platform-shell">
      <div className="topline">
        <div className="topline-left"><span className="live-dot" /> ПЛАТФОРМА АРЕНДЫ КИНООБОРУДОВАНИЯ</div>
        <div className="topline-right"><MapPin size={13} /> Бишкек, Кыргызстан <span className="topline-divider" /> Поддержка <CircleHelp size={13} /></div>
      </div>

      <header className="platform-header">
        <a className="platform-brand" href="#">
          <span className="brand-mark">R</span>
          <span>RENTAL<span className="brand-muted">KG</span><small>EQUIPMENT PLATFORM</small></span>
        </a>

        <nav className={mobileMenu ? 'platform-nav nav-visible' : 'platform-nav'}>
          <a className="nav-active" href="#overview" onClick={() => setMobileMenu(false)}><LayoutDashboard size={15} /> Обзор</a>
          <a href="#catalog" onClick={() => { setMobileMenu(false); scrollToCatalog() }}><Boxes size={15} /> Каталог</a>
          <a href="#how-it-works" onClick={() => setMobileMenu(false)}><ClipboardList size={15} /> Как это работает</a>
          <a href="#owners" onClick={() => setMobileMenu(false)}><BriefcaseBusiness size={15} /> Партнёрам</a>
        </nav>

        <div className="header-tools">
          <button className="header-icon" onClick={() => { setShowFavorites(!showFavorites); scrollToCatalog() }} aria-label="Избранное">
            <Heart size={17} />{favorites.length > 0 && <span className="tiny-count">{favorites.length}</span>}
          </button>
          <button className="header-icon cart-trigger" onClick={() => setShowCart(true)} aria-label="Заявка">
            <ShoppingBag size={17} />{cart.length > 0 && <span className="tiny-count">{cart.length}</span>}
          </button>
          <button className="header-login" onClick={() => setShowLogin(true)}>Войти <UserRound size={15} /></button>
          <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Меню">{mobileMenu ? <X /> : <Menu />}</button>
        </div>
      </header>

      <main>
        <section className="dashboard-hero" id="overview">
          <div className="hero-main">
            <div className="hero-kicker"><Sparkles size={14} /> YOUR PRODUCTION WORKSPACE <span>01 / 04</span></div>
            <h1>Всё для твоей<br /><em>следующей съёмки.</em></h1>
            <p>Профессиональное оборудование, прозрачные условия аренды и удобное управление съёмочным комплектом — в одном пространстве.</p>
            <div className="hero-buttons">
              <button className="primary-action" onClick={scrollToCatalog}>Открыть каталог <ArrowUpRight size={17} /></button>
              <a className="secondary-action" href="#how-it-works">Как это работает <ArrowRight size={16} /></a>
            </div>
            <div className="hero-trust"><ShieldCheck size={16} /> Проверка оборудования перед каждой выдачей <span>·</span> Бишкек</div>
          </div>

          <div className="hero-side">
            <div className="hero-image">
              <img src="/images/products/backround.jpg" alt="Профессиональная киносъёмка" />
              <div className="image-shade" />
              <div className="image-label"><span className="live-dot" /> RENTAL KG / PRO GEAR</div>
              <div className="image-bottom"><span>BUILD YOUR KIT</span><strong>CREATE<br />WITHOUT LIMITS.</strong></div>
            </div>
            <div className="floating-stat stat-one"><span className="stat-icon"><Camera size={16} /></span><span><strong>Pro equipment</strong><small>Для любого проекта</small></span></div>
            <div className="floating-stat stat-two"><span className="stat-icon green"><Check size={16} /></span><span><strong>Готово к аренде</strong><small>Проверенная техника</small></span></div>
          </div>
        </section>

        <section className="quick-stats" aria-label="Преимущества платформы">
          <div className="quick-stat"><span className="quick-stat-icon"><Boxes size={17} /></span><div><strong>Проф. оборудование</strong><small>Камеры, оптика, свет и звук</small></div></div>
          <div className="quick-stat"><span className="quick-stat-icon"><CalendarDays size={17} /></span><div><strong>Гибкие даты</strong><small>Подбор периода аренды</small></div></div>
          <div className="quick-stat"><span className="quick-stat-icon"><ShieldCheck size={17} /></span><div><strong>Прозрачная выдача</strong><small>Фиксация состояния техники</small></div></div>
          <div className="quick-stat"><span className="quick-stat-icon"><Clock3 size={17} /></span><div><strong>Экономия времени</strong><small>Всё в одном рабочем месте</small></div></div>
        </section>

        <section className="workspace-section" id="catalog">
          <div className="workspace-heading">
            <div>
              <div className="section-kicker">EQUIPMENT WORKSPACE / 01</div>
              <h2>{showFavorites ? 'Сохранённое оборудование' : 'Подбери оборудование'}</h2>
              <p>Выбирай технику под задачу и собирай комплект для своего проекта.</p>
            </div>
            <div className="availability-badge"><span className="live-dot" /> Обновляемый каталог</div>
          </div>

          <div className="catalog-toolbar">
            <div className="catalog-search"><Search size={18} /><input value={search} onChange={e => { setSearch(e.target.value); setShowFavorites(false) }} placeholder="Поиск по названию оборудования..." /></div>
            <label className="date-control"><CalendarDays size={17} /><span>Дата аренды</span><input type="date" value={rentalDate} onChange={e => setRentalDate(e.target.value)} /></label>
            <button className="filter-button" onClick={() => { setActiveCategory('Все'); setSearch(''); setMaxPrice(10000); setShowFavorites(false) }}><SlidersHorizontal size={16} /> Сбросить</button>
          </div>

          <div className="category-strip">
            <button className={activeCategory === 'Все' ? 'category-tab selected' : 'category-tab'} onClick={() => { setActiveCategory('Все'); setShowFavorites(false) }}>Всё оборудование <span>{products.length}</span></button>
            {categories.map(({ name, icon: Icon, count }) => (
              <button key={name} className={activeCategory === name ? 'category-tab selected' : 'category-tab'} onClick={() => { setActiveCategory(name); setShowFavorites(false) }}><Icon size={15} /> {name} <span>{count}</span></button>
            ))}
          </div>

          <div className="catalog-meta">
            <div><strong>{showFavorites ? 'Избранное' : activeCategory === 'Все' ? 'Все позиции' : activeCategory}</strong><span>{visibleProducts.length} позиций в подборке</span></div>
            <div className="catalog-sort">
              <label>Бюджет до</label>
              <select value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}>
                <option value={10000}>Без ограничений</option><option value={1500}>1 500 сом / день</option><option value={2500}>2 500 сом / день</option><option value={5000}>5 000 сом / день</option>
              </select>
              <label>Сортировка</label>
              <select value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
                <option value="default">По умолчанию</option><option value="cheap">Сначала дешевле</option><option value="expensive">Сначала дороже</option>
              </select>
            </div>
          </div>

          <div className="equipment-grid">
            {visibleProducts.map(product => (
              <article className="equipment-card" key={product.id} onClick={() => navigate(`/product/${product.id}`)} role="link" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') navigate(`/product/${product.id}`) }}>
                <div className="equipment-photo">
                  <img src={product.image} alt={product.name} loading="lazy" />
                  <span className="equipment-tag">{product.tag}</span>
                  <button className={favorites.includes(product.id) ? 'save-equipment saved' : 'save-equipment'} onClick={e => { e.stopPropagation(); toggleFavorite(product.id) }} aria-label="В избранное"><Heart size={17} fill={favorites.includes(product.id) ? 'currentColor' : 'none'} /></button>
                  <span className="equipment-number">GEAR / 0{product.id}</span>
                </div>
                <div className="equipment-details">
                  <div className="equipment-category">{product.category}<span className="available-dot" /> <span className="availability-text">{product.status}</span></div>
                  <h3>{product.name}</h3>
                  <p className="equipment-spec">{product.spec}</p>
                  <div className="equipment-card-bottom">
                    <div><strong>{product.price.toLocaleString('ru-RU')} сом</strong><small> / день</small></div>
                    <button className={cart.includes(product.id) ? 'add-equipment added' : 'add-equipment'} onClick={e => { e.stopPropagation(); addToCart(product.id) }}>{cart.includes(product.id) ? <><Check size={15} /> В заявке</> : <><Plus size={15} /> Добавить</>}</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {visibleProducts.length === 0 && <div className="no-results">Ничего не найдено. Измени запрос или параметры фильтрации.</div>}
          <div className="catalog-footnote"><ShieldCheck size={15} /> Наличие и стоимость уточняются при подтверждении заявки.</div>
        </section>

        <section className="workflow-section" id="how-it-works">
          <div className="workflow-intro">
            <div className="section-kicker">SIMPLE RENTAL FLOW / 02</div>
            <h2>От идеи до съёмки.<br /><em>Без лишних шагов.</em></h2>
            <p>Понятный процесс аренды помогает сосредоточиться на главном — твоём проекте.</p>
          </div>
          <div className="workflow-steps">
            <div className="workflow-step"><span>01</span><div className="workflow-step-icon"><Search size={19} /></div><h3>Выбери технику</h3><p>Найди нужное оборудование в каталоге и собери комплект.</p></div>
            <div className="workflow-step"><span>02</span><div className="workflow-step-icon"><CalendarDays size={19} /></div><h3>Оставь заявку</h3><p>Укажи даты и отправь список оборудования на подтверждение.</p></div>
            <div className="workflow-step"><span>03</span><div className="workflow-step-icon"><ShieldCheck size={19} /></div><h3>Получи комплект</h3><p>Проверь состояние техники и зафиксируй комплект при выдаче.</p></div>
          </div>
        </section>

        <section className="owners-panel" id="owners">
          <div className="owners-panel-icon"><BriefcaseBusiness size={22} /></div>
          <div className="owners-panel-copy"><div className="section-kicker">FOR EQUIPMENT OWNERS</div><h2>Оборудование должно работать.</h2><p>Размещай свою технику, управляй заявками и развивай прокат вместе с RENTAL KG.</p></div>
          <button className="owner-action" onClick={() => navigate('/owner')}>Кабинет партнёра <ArrowUpRight size={17} /></button>
        </section>
      </main>

      <footer className="platform-footer">
        <a className="platform-brand footer-brand" href="#"><span className="brand-mark">R</span><span>RENTAL<span className="brand-muted">KG</span><small>EQUIPMENT PLATFORM</small></span></a>
        <p>Профессиональная аренда кинооборудования в Кыргызстане.</p>
        <span>© 2026 RENTAL KG · BUILT FOR CREATORS</span>
      </footer>

      {showLogin && <AuthModal onClose={() => setShowLogin(false)} />}

      {showCart && <div className="overlay cart-overlay" onClick={() => setShowCart(false)}><aside className="request-drawer" onClick={e => e.stopPropagation()}>
        <div className="drawer-heading"><div><div className="section-kicker">YOUR RENTAL REQUEST</div><h2>Моя заявка <span>({cart.length})</span></h2></div><button className="modal-close" onClick={() => setShowCart(false)}><X /></button></div>
        {cart.length === 0 ? <div className="drawer-empty"><ShoppingBag size={30} /><strong>Список пока пуст</strong><p>Добавь оборудование из каталога, чтобы собрать заявку.</p><button className="primary-action" onClick={() => { setShowCart(false); scrollToCatalog() }}>Открыть каталог <ArrowRight size={16} /></button></div> :
          <><div className="request-items">{products.filter(p => cart.includes(p.id)).map(p => <div className="request-item" key={p.id}><img src={p.image} alt={p.name} /><div><strong>{p.name}</strong><small>{p.price.toLocaleString('ru-RU')} сом / день</small></div><button onClick={() => setCart(current => current.filter(id => id !== p.id))}><X size={16} /></button></div>)}</div>
          <div className="request-summary"><span>Ориентировочно за день</span><strong>{cartTotal.toLocaleString('ru-RU')} сом</strong></div>
          <a className="primary-action request-submit" href={`mailto:hello@rental.kg?subject=${encodeURIComponent('Заявка на аренду RENTAL KG')}&body=${encodeURIComponent('Здравствуйте! Хочу уточнить наличие оборудования.\\n\\n' + products.filter(p => cart.includes(p.id)).map(p => `${p.name} — ${p.price} сом/день`).join('\\n') + (rentalDate ? `\\nДата аренды: ${rentalDate}` : ''))}`}>Отправить заявку <ArrowUpRight size={17} /></a></>}
      </aside></div>}
    </div>
  )
}

export default App
