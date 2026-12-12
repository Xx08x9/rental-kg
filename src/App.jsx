import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, CalendarDays, ChevronDown, ArrowUpRight, ArrowRight,
  Heart, ShoppingBag, Menu, X, Camera, Video, Aperture,
  Lightbulb, Mic, Monitor, SlidersHorizontal, Plus, Check,
  Package, MapPin, Sparkles, UserRound, BriefcaseBusiness
} from 'lucide-react'
import './App.css'

const categories = [
  { name: 'Камеры', icon: Camera },
  { name: 'Объективы', icon: Aperture },
  { name: 'Свет', icon: Lightbulb },
  { name: 'Стабилизаторы', icon: Video },
  { name: 'Звук', icon: Mic },
  { name: 'Мониторы', icon: Monitor },
]

const products = [
  {
    id: 1, name: 'Sony FX3 Cinema Line', category: 'Камеры',
    price: 4500, tag: 'Популярное',
    image: '/images/products/sony-fx3-1.png'
  },
  {
    id: 2, name: 'Объектив Sony FE 24–70mm', category: 'Объективы',
    price: 1800, tag: 'Выбор операторов',
    image: '/images/products/lens24-70.jpg'
  },
  {
    id: 3, name: 'Кинокамера Blackmagic 6K', category: 'Камеры',
    price: 3500, tag: 'Новинка',
    image: '/images/products/bmckk6k.jpg'
  },
  {
    id: 4, name: 'Aputure LS 600X pro 2700-6500K V-mount', category: 'Свет',
    price: 2200, tag: 'Для съёмок',
    image: '/images/products/apature1.jpg'
  },
  {
    id: 5, name: 'DJI RS 4 Mini', category: 'Стабилизаторы',
    price: 1600, tag: 'Популярное',
    image: '/images/products/stabdji.png'
  },
  {
    id: 6, name: 'Аудиорекордер Zoom H5 Studio', category: 'Звук',
    price: 900, tag: 'Компактный',
    image: '/images/products/recorder1.jpg'
  },
  {
    id: 7, name: 'Монитор для видеосъемки Portkeys HD7T 7" 1000nit 1280×800”', category: 'Мониторы',
    price: 700, tag: 'Для оператора',
    image: '/images/products/monic1.png'
  },
  {
    id: 8, name: 'Объектив Viltrox AF 35 мм F1.2 LAB FE для Sony E-mount Full Frame', category: 'Объективы',
    price: 1400, tag: 'Выбор операторов',
    image: '/images/products/viltrox1.jpeg'
  },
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

  const visibleProducts = useMemo(() => products.filter(product => {
    const matchesCategory = activeCategory === 'Все' || product.category === activeCategory
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase())
    const matchesFavorites = !showFavorites || favorites.includes(product.id)
    const matchesPrice = product.price <= maxPrice
    return matchesCategory && matchesSearch && matchesFavorites && matchesPrice
  }).sort((a, b) => {
    if (sortOrder === 'cheap') return a.price - b.price
    if (sortOrder === 'expensive') return b.price - a.price
    return 0
  }), [activeCategory, search, showFavorites, favorites, maxPrice, sortOrder])

  const toggleFavorite = (id) => {
    setFavorites(current => current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id])
  }

  const addToCart = (id) => {
    setCart(current => current.includes(id) ? current : [...current, id])
  }

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
    setMobileMenu(false)
  }

  return (
    <div className="site-shell">
      <div className="announcement">
        <span className="announcement-dot" />
        Пространство для вашей следующей большой съёмки
        <span className="announcement-location"><MapPin size={12} /> Бишкек, Кыргызстан</span>
      </div>

      <header className="header">
        <a className="brand" href="#">
          <span className="brand-symbol">R</span>
          <span className="brand-name">RENTAL<span>KG</span></span>
        </a>

        <nav className={mobileMenu ? 'nav nav-open' : 'nav'}>
          <a href="#catalog" onClick={e => { e.preventDefault(); scrollToCatalog() }}>Каталог</a>
          <a href="#categories">Категории</a>
          <a href="#sets">Комплекты</a>
          <a href="#owners">Для владельцев</a>
        </nav>

        <div className="header-actions">
          <button className="login-button" onClick={() => setShowLogin(true)}>
            Войти <UserRound size={16} />
          </button>
          <button className="icon-button" onClick={() => { setShowFavorites(!showFavorites); scrollToCatalog() }} aria-label="Избранное">
            <Heart size={19} />
            {favorites.length > 0 && <span className="count">{favorites.length}</span>}
          </button>
          <button className="icon-button cart-button" onClick={() => setShowCart(true)} aria-label="Корзина">
            <ShoppingBag size={19} />
            {cart.length > 0 && <span className="count">{cart.length}</span>}
          </button>
          <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Меню">
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {showLogin && (
        <div className="login-overlay" onClick={() => setShowLogin(false)}>
          <div className="login-modal" onClick={e => e.stopPropagation()}>
            <button className="login-close" onClick={() => setShowLogin(false)}>×</button>
            <div className="login-logo">R</div>
            <span className="login-eyebrow">RENTAL KG ACCOUNT</span>
            <h2>Добро пожаловать</h2>
            <p>Выберите тип аккаунта для продолжения</p>

            <button className="login-option" onClick={() => navigate('/account')}>
              <span className="login-option-icon"><UserRound /></span>
              <span>
                <strong>Я пользователь</strong>
                <small>Аренда техники и мои заказы</small>
              </span>
              <ArrowUpRight size={19} />
            </button>

            <button className="login-option" onClick={() => navigate('/owner')}>
              <span className="login-option-icon"><BriefcaseBusiness /></span>
              <span>
                <strong>Я сотрудник / владелец</strong>
                <small>Управление оборудованием и заявками</small>
              </span>
              <ArrowUpRight size={19} />
            </button>

            <div className="login-footer">Безопасное пространство RENTAL KG</div>
          </div>
        </div>
      )}

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={14} /> RENTAL EQUIPMENT PLATFORM</div>
            <h1>Твоя идея.<br /><span>Твоя съёмка.</span></h1>
            <p className="hero-description">
              Профессиональная кинотехника для историй, которые хочется рассказывать.
              Найди оборудование для своего следующего проекта.
            </p>
            <div className="hero-actions">
              <button className="button button-dark" onClick={scrollToCatalog}>
                Смотреть каталог <ArrowUpRight size={17} />
              </button>
              <a className="text-link" href="#sets">Подобрать комплект <ArrowRight size={16} /></a>
            </div>
            <div className="hero-note">
              <span className="avatar-stack"><i>O</i><i>R</i><i>K</i></span>
              <span>Всё для съёмки — в одном месте</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-glow" />
            <div className="hero-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1400&q=90"
                alt="Киносъёмка и профессиональная камера"
              />
            </div>
            <div className="floating-card floating-top">
              <span className="floating-icon"><Camera size={17} /></span>
              <span><strong>Pro equipment</strong><small>Для любого проекта</small></span>
            </div>
            <div className="floating-card floating-bottom">
              <span className="status-dot" />
              <span><strong>Бишкек</strong><small>Аренда рядом с тобой</small></span>
            </div>
            <div className="hero-caption">CREATE WITHOUT LIMITS — 01 / 04</div>
          </div>
        </section>

        <section className="search-section">
          <div className="search-panel">
            <div className="search-field">
              <Search size={19} />
              <div>
                <label>Что ищем?</label>
                <input value={search} onChange={e => { setSearch(e.target.value); setShowFavorites(false) }} placeholder="Камера, объектив, свет..." />
              </div>
            </div>
            <div className="search-divider" />
            <div className="search-field date-field">
              <CalendarDays size={19} />
              <div>
                <label>Период аренды</label>
                <input type="text" placeholder="Выберите даты" onFocus={e => e.target.type = 'date'} />
              </div>
            </div>
            <button className="button button-dark search-submit" onClick={scrollToCatalog}>
              Найти оборудование <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="search-caption"><SlidersHorizontal size={13} /> Подбор оборудования по категориям и параметрам</div>
        </section>

        <section className="categories-section section" id="categories">
          <div className="section-heading">
            <div>
              <div className="eyebrow">EXPLORE EQUIPMENT</div>
              <h2>Найди своё <span>оборудование.</span></h2>
            </div>
            <p>Всё необходимое для создания<br />визуальных историй.</p>
          </div>
          <div className="category-grid">
            {categories.map(({ name, icon: Icon }, index) => (
              <button
                className={`category-card ${activeCategory === name ? 'category-active' : ''}`}
                key={name}
                onClick={() => { setActiveCategory(activeCategory === name ? 'Все' : name); setShowFavorites(false); scrollToCatalog() }}
              >
                <span className="category-number">0{index + 1}</span>
                <span className="category-icon"><Icon size={25} strokeWidth={1.5} /></span>
                <span className="category-name">{name}</span>
                <ArrowUpRight className="category-arrow" size={17} />
              </button>
            ))}
          </div>
        </section>

        <section className="catalog-section section" id="catalog">
          <div className="section-heading catalog-heading">
            <div>
              <div className="eyebrow">THE EQUIPMENT EDIT</div>
              <h2>{showFavorites ? 'Избранное.' : 'Выбирай. Снимай. Создавай.'}</h2>
              <p className="catalog-subtitle">{showFavorites ? 'Техника, которую ты сохранил.' : 'Проверенная техника для профессионального результата.'}</p>
            </div>
            <div className="catalog-controls">
              <button className="filter-pill" onClick={() => { setActiveCategory('Все'); setShowFavorites(false) }}>
                Все позиции <ChevronDown size={15} />
              </button>
              <a href="#catalog" className="text-link desktop-link">Весь каталог <ArrowUpRight size={16} /></a>
            </div>
          </div>

          <div className="filter-row">
            {['Все', ...categories.map(c => c.name)].map(category => (
              <button key={category} className={`filter-chip ${activeCategory === category ? 'filter-chip-active' : ''}`} onClick={() => { setActiveCategory(category); setShowFavorites(false) }}>
                {category}
              </button>
            ))}
          </div>

          <div className="advanced-filters">
            <label className="price-filter">
              <span>Цена до: <strong>{maxPrice.toLocaleString('ru-RU')} сом / день</strong></span>
              <input type="range" min="500" max="10000" step="500" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} />
            </label>
            <label className="sort-filter">
              <span>Сортировка</span>
              <select value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
                <option value="default">По умолчанию</option>
                <option value="cheap">Сначала дешевле</option>
                <option value="expensive">Сначала дороже</option>
              </select>
            </label>
            <span className="results-count">Найдено: {visibleProducts.length}</span>
          </div>

          <div className="product-grid">
            {visibleProducts.map(product => (
              <article
                className="product-card"
                key={product.id}
                onClick={() => navigate(`/product/${product.id}`)}
                onKeyDown={e => {
                  if (e.key === 'Enter') navigate(`/product/${product.id}`)
                }}
                role="link"
                tabIndex={0}
              >
                <div className="product-image">
                  <img src={product.image} alt={product.name} loading="lazy" />
                  <span className="product-tag">{product.tag}</span>
                  <button className={`favorite-button ${favorites.includes(product.id) ? 'is-favorite' : ''}`} onClick={e => { e.stopPropagation(); toggleFavorite(product.id) }} aria-label="Добавить в избранное">
                    <Heart size={17} fill={favorites.includes(product.id) ? 'currentColor' : 'none'} />
                  </button>
                  <span className="product-index">№ 0{product.id}</span>
                </div>
                <div className="product-info">
                  <div className="product-category">{product.category}</div>
                  <h3>{product.name}</h3>
                  <div className="product-bottom">
                    <div className="product-price"><strong>{product.price.toLocaleString('ru-RU')} сом</strong><span> / день</span></div>
                    <button className={`add-button ${cart.includes(product.id) ? 'added' : ''}`} onClick={e => { e.stopPropagation(); addToCart(product.id) }}>
                      {cart.includes(product.id) ? <><Check size={16} /> Добавлено</> : <><Plus size={16} /> В корзину</>}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {visibleProducts.length === 0 && <div className="empty-state">Ничего не найдено. Попробуй изменить поиск или категорию.</div>}
        </section>

        <section className="sets-section section" id="sets">
          <div className="sets-visual">
            <img src="https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&q=85" alt="Съёмочная площадка" loading="lazy" />
            <span className="sets-image-label">BUILT FOR YOUR STORY</span>
          </div>
          <div className="sets-copy">
            <div className="eyebrow">CURATED FOR CREATORS</div>
            <h2>Не просто техника.<br /><span>Готовое решение.</span></h2>
            <p>Собирай комплекты для короткометражного кино, рекламы, интервью и контента. Всё необходимое — в одном заказе.</p>
            <a className="button button-light" href="#catalog">Собрать комплект <ArrowUpRight size={17} /></a>
          </div>
        </section>

        <section className="owners-section section" id="owners">
          <div className="owners-icon"><Package size={25} /></div>
          <div>
            <div className="eyebrow">FOR EQUIPMENT OWNERS</div>
            <h2>Твоя техника может<br />работать на тебя.</h2>
            <p>Размещай оборудование, получай заявки и находи клиентов для аренды.</p>
          </div>
          <a href="mailto:hello@rental.kg" className="button button-dark">Стать партнёром <ArrowUpRight size={17} /></a>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#"><span className="brand-symbol">R</span><span className="brand-name">RENTAL<span>KG</span></span></a>
        <p>Платформа аренды кинооборудования в Кыргызстане.</p>
        <span>© 2026 RENTAL KG. Сделано для создателей.</span>
      </footer>

      {showCart && (
        <div className="modal-backdrop" onClick={() => setShowCart(false)}>
          <div className="cart-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div><div className="eyebrow">YOUR SELECTION</div><h2>Корзина <span>({cart.length})</span></h2></div>
              <button className="icon-button" onClick={() => setShowCart(false)}><X /></button>
            </div>
            {cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={30} /><p>Пока здесь пусто</p><span>Добавь оборудование из каталога</span></div> :
              <div className="cart-items">
                {products.filter(p => cart.includes(p.id)).map(p => (
                  <div className="cart-item" key={p.id}>
                    <img src={p.image} alt={p.name} />
                    <div><strong>{p.name}</strong><span>{p.price.toLocaleString('ru-RU')} сом / день</span></div>
                    <button onClick={() => setCart(cart.filter(id => id !== p.id))}><X size={16} /></button>
                  </div>
                ))}
                <div className="cart-total"><span>Итого за день</span><strong>{products.filter(p => cart.includes(p.id)).reduce((sum, p) => sum + p.price, 0).toLocaleString('ru-RU')} сом</strong></div>
                <a className="button button-dark checkout-button" href="mailto:hello@rental.kg?subject=Заявка%20на%20аренду">Оставить заявку <ArrowUpRight size={17} /></a>
              </div>
            }
          </div>
        </div>
      )}
    </div>
  )
}

export default App
