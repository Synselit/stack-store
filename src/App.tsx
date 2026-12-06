import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CartDrawer, cartKey, cartLines, maxQuantity, readCart } from './Cart'
import type { Cart } from './Cart'
import { Icon } from './Icon'
import { categories, money, productImage, products } from './products'
import type { Category, Product } from './products'

type Sort = 'featured' | 'low' | 'high' | 'name'
type Price = { min: string; max: string }
const emptyPrice: Price = { min: '', max: '' }
const sortOptions: { value: Sort; label: string }[] = [
  { value: 'featured', label: 'За замовчуванням' },
  { value: 'low', label: 'Спочатку дешевші' },
  { value: 'high', label: 'Спочатку дорожчі' },
  { value: 'name', label: 'За назвою' },
]

function Brand() {
  return <a className="brand" href="#home" aria-label="STACK — головна"><Icon name="stack" size={25} />STACK<span>.</span></a>
}

function App() {
  const [route, setRoute] = useState(() => location.hash.slice(1) || 'home')
  const [cart, setCart] = useState<Cart>(readCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [price, setPrice] = useState<Price>(emptyPrice)
  const [draftPrice, setDraftPrice] = useState<Price>(emptyPrice)
  const [sort, setSort] = useState<Sort>('featured')
  const [notice, setNotice] = useState('')
  const [receipt, setReceipt] = useState<{ id: string; total: number } | null>(null)
  const search = useRef<HTMLInputElement>(null)
  const searchPending = useRef(false)
  const pricePanel = useRef<HTMLDetailsElement>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const checkoutLock = useRef(false)

  const catalogPage = route === 'catalog' || route === 'home'
  const currentProduct = route.startsWith('product/') ? products.find(item => item.id === route.slice(8)) : undefined
  const lines = cartLines(cart)
  const count = lines.reduce((sum, item) => sum + item.quantity, 0)
  const total = lines.reduce((sum, item) => sum + item.quantity * item.product.price, 0)

  useEffect(() => {
    const syncRoute = () => setRoute(location.hash.slice(1) || 'home')
    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => {
    try { localStorage.setItem(cartKey, JSON.stringify(cart)) } catch { /* Cart remains available in memory. */ }
  }, [cart])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  useLayoutEffect(() => {
    if (route === 'catalog') {
      document.getElementById('catalog')?.scrollIntoView()
      if (searchPending.current) search.current?.focus({ preventScroll: true })
      searchPending.current = false
    } else {
      window.scrollTo(0, 0)
    }
    if (route !== 'checkout') checkoutLock.current = false
  }, [route])

  useEffect(() => {
    const title = currentProduct?.name ?? ({
      catalog: 'Каталог', checkout: 'Оформлення', order: 'Замовлення',
    } as Record<string, string>)[route]
    document.title = title ? title + ' — STACK' : 'STACK — Периферія для твого сетапу'
  }, [route, currentProduct])

  function openSearch() {
    if (route === 'catalog') {
      document.getElementById('catalog')?.scrollIntoView()
      search.current?.focus({ preventScroll: true })
    } else {
      searchPending.current = true
      location.hash = 'catalog'
    }
  }

  function notify(message: string) {
    window.clearTimeout(toastTimer.current)
    setNotice(message)
    toastTimer.current = window.setTimeout(() => setNotice(''), 3100)
  }

  function add(product: Product) {
    setCart(previous => ({ ...previous, [product.id]: Math.min((previous[product.id] ?? 0) + 1, maxQuantity) }))
    notify(product.name + ' додано в кошик')
  }

  function changeQuantity(id: string, quantity: number) {
    setCart(previous => {
      const next = { ...previous }
      if (quantity > 0) next[id] = Math.min(quantity, maxQuantity)
      else delete next[id]
      return next
    })
  }

  function clearFilters() {
    setCategory('')
    setQuery('')
    setPrice(emptyPrice)
    setDraftPrice(emptyPrice)
    setSort('featured')
  }

  function submitOrder() {
    if (!count || checkoutLock.current) return
    checkoutLock.current = true
    setReceipt({ id: 'ST-' + crypto.randomUUID().slice(0, 8).toUpperCase(), total })
    setCart({})
    location.hash = 'order'
  }

  const searchTerms = query.toLocaleLowerCase('uk-UA').trim().split(/\s+/).filter(Boolean)
  const filtered = products.filter(product => {
    const searchable = [product.name, product.category, product.summary, product.description].join(' ').toLocaleLowerCase('uk-UA')
    return (!category || product.category === category)
      && searchTerms.every(term => searchable.includes(term))
      && (!price.min || product.price >= Number(price.min))
      && (!price.max || product.price <= Number(price.max))
  })
  if (sort === 'low') filtered.sort((a, b) => a.price - b.price)
  if (sort === 'high') filtered.sort((a, b) => b.price - a.price)
  if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name, 'uk'))

  const hasPrice = Boolean(price.min || price.max)
  const invalidPrice = Boolean(draftPrice.min && draftPrice.max && Number(draftPrice.min) > Number(draftPrice.max))

  return <>
    <header className="site-header" id="home">
      <div className="shell header-inner">
        <Brand />
        <nav className="main-nav" aria-label="Основна навігація">
          <a href="#home" aria-current={route === 'home' ? 'page' : undefined}>Головна</a>
          <a href="#catalog" aria-current={route === 'catalog' || currentProduct ? 'page' : undefined}>Каталог</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button search-toggle" onClick={openSearch} aria-label="Шукати в каталозі"><Icon name="search" size={21} /></button>
          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={'Кошик, товарів: ' + count}>
            <Icon name="bag" size={21} /><span className="bag-label">Кошик</span><span className="bag-count">{count}</span>
          </button>
        </div>
      </div>
    </header>

    <main className="shell">
      {catalogPage && <>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="signal" /> Колекція STACK</p>
            <h1 id="hero-title">Точність у<br />кожному<br />дотику.</h1>
            <p className="hero-description">Клавіатури, миші та аксесуари для роботи, гри й усього між ними.</p>
            <a href="#catalog" className="button primary hero-button">Перейти до каталогу <Icon name="arrow" size={19} /></a>
          </div>
          <div className="hero-art">
            <img src={import.meta.env.BASE_URL + "images/hero.jpg"} alt="Клавіатура на темному робочому столі під моніторами" fetchPriority="high" />
            <a className="hero-caption" href="#product/form-75"><span>Оглянути Keychron K8</span><Icon name="diagonal" size={16} /></a>
          </div>
        </section>
        <section id="catalog" className="catalog" aria-labelledby="catalog-title">
          <div className="catalog-heading">
            <div><h2 id="catalog-title">Каталог</h2><p>Периферія для твого сетапу · ціни демонстраційні</p></div>
            <div className="search-field">
              <Icon name="search" size={18} />
              <input ref={search} type="search" aria-label="Пошук товарів" placeholder="Пошук товарів" value={query} onChange={event => setQuery(event.target.value)} />
            </div>
          </div>
          <div className="catalog-toolbar">
            <div className="categories" role="group" aria-label="Категорії товарів">
              <button aria-pressed={!category} onClick={() => setCategory('')}>Усі товари</button>
              {categories.map(item => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
            </div>
            <div className="filters">
              <details className="price-filter" ref={pricePanel} onToggle={event => { if (event.currentTarget.open) setDraftPrice(price) }}>
                <summary className={'filter-button' + (hasPrice ? ' selected' : '')}><Icon name="filter" size={17} /> Ціна <Icon name="chevron" size={13} /></summary>
                <form className="price-popover" onSubmit={event => {
                  event.preventDefault()
                  if (invalidPrice) return
                  setPrice(draftPrice)
                  if (pricePanel.current) pricePanel.current.open = false
                }}>
                  <strong>Діапазон цін</strong>
                  <div className="price-fields">
                    <label>Від, ₴<input type="number" min="0" step="1" placeholder="0" value={draftPrice.min} onChange={event => setDraftPrice({ ...draftPrice, min: event.target.value })} /></label>
                    <label>До, ₴<input type="number" min="0" step="1" placeholder="4 590" value={draftPrice.max} onChange={event => setDraftPrice({ ...draftPrice, max: event.target.value })} /></label>
                  </div>
                  {invalidPrice && <p role="alert">Мінімальна ціна має бути меншою або рівною максимальній.</p>}
                  <button type="submit" className="button primary full-width" disabled={invalidPrice}>Застосувати</button>
                </form>
              </details>
              <label className="sort-field">
                <Icon name="sort" size={16} />
                <select aria-label="Сортування" value={sort} onChange={event => setSort(event.target.value as Sort)}>
                  {sortOptions.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
                <Icon name="chevron" size={13} />
              </label>
            </div>
          </div>
          <div className="results">
            <span role="status">Товарів: {filtered.length} із {products.length}</span>
            {hasPrice && <button className="active-filter" onClick={() => setPrice(emptyPrice)} aria-label="Скинути фільтр за ціною">
              {price.min ? 'Від ' + money(Number(price.min)) : ''}{price.min && price.max ? ' · ' : ''}{price.max ? 'До ' + money(Number(price.max)) : ''} <Icon name="close" size={13} />
            </button>}
          </div>
          {filtered.length ? <div className="product-grid">
            {filtered.map(product => <article className="product-card" key={product.id}>
              <a className="product-picture" href={'#product/' + product.id} aria-label={'Переглянути ' + product.name}>
                <img src={productImage(product.id)} alt={product.summary} loading="lazy" />
                <span className="picture-arrow"><Icon name="diagonal" size={17} /></span>
              </a>
              <div className="product-info">
                <h3><a href={'#product/' + product.id}>{product.name}</a></h3>
                <p>{product.summary}</p>
                <strong>{money(product.price)}</strong>
                <button className="product-add icon-button" onClick={() => add(product)} disabled={cart[product.id] >= maxQuantity}
                  aria-label={'Додати ' + product.name + ' у кошик'}><Icon name="plus" size={19} /></button>
              </div>
            </article>)}
          </div> : <div className="empty catalog-empty">
            <Icon name="search" size={30} /><h3>Товарів не знайдено</h3>
            <p>Спробуйте інший запит або змініть фільтри.</p>
            <button className="button secondary" onClick={clearFilters}>Скинути фільтри</button>
          </div>}
        </section>
      </>}
      {currentProduct && <section className="inner-page detail" aria-labelledby="detail-title">
        <a className="back-link" href="#catalog"><Icon name="back" size={17} /> Назад до каталогу</a>
        <div className="detail-grid">
          <div className="detail-image"><img src={productImage(currentProduct.id)} alt={currentProduct.summary} /></div>
          <div className="detail-copy">
            <p className="eyebrow"><span className="signal" /> {currentProduct.category}</p>
            <h1 id="detail-title">{currentProduct.name}</h1>
            <p className="detail-description">{currentProduct.description}</p>
            <p className="detail-price">{money(currentProduct.price)} <small>Демонстраційна ціна</small></p>
            <button className="button primary" onClick={() => add(currentProduct)} disabled={cart[currentProduct.id] >= maxQuantity}><Icon name="bag" size={19} /> Додати в кошик</button>
            <h2>Характеристики</h2>
            <dl>{currentProduct.specs.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
          </div>
        </div>
      </section>}
      {route === 'checkout' && <section className="inner-page checkout" aria-labelledby="checkout-title">
        <button className="back-link" onClick={() => setCartOpen(true)}><Icon name="back" size={17} /> До кошика</button>
        <h1 id="checkout-title">Оформлення</h1>
        {count ? <div className="checkout-grid">
          <div><p className="eyebrow"><span className="signal" /> Демозамовлення</p><h2>Перевірте товари</h2>
            <p>Ціни демонстраційні. Оплата, доставка й персональні дані не потрібні.</p>
          </div>
          <div className="order-summary">
            <h2>Ваше замовлення</h2>
            <ul>{lines.map(({ product, quantity }) => <li key={product.id}><span>{product.name} <small>× {quantity}</small></span><strong>{money(product.price * quantity)}</strong></li>)}</ul>
            <div className="total"><span>Разом (демо)</span><strong>{money(total)}</strong></div>
            <button className="button primary full-width" onClick={submitOrder}>Підтвердити демозамовлення <Icon name="arrow" size={18} /></button>
          </div>
        </div> : <div className="empty catalog-empty"><h2>Кошик порожній</h2><a className="button primary" href="#catalog">До каталогу <Icon name="arrow" /></a></div>}
      </section>}
      {route === 'order' && <section className="inner-page order-result" aria-labelledby="order-title">
        <div className="empty">
          {receipt && <span className="receipt-check"><Icon name="check" size={27} /></span>}
          <h1 id="order-title">{receipt ? 'Замовлення підтверджено' : 'Демозамовлення'}</h1>
          <p>{receipt ? receipt.id + ' · ' + money(receipt.total) + ' (демо)' : 'Оберіть товари в каталозі, щоб оформити демозамовлення.'}</p>
          <a className="button primary" href="#catalog">Повернутися до каталогу <Icon name="arrow" /></a>
        </div>
      </section>}
      {!catalogPage && !currentProduct && route !== 'checkout' && route !== 'order' && <section className="inner-page empty" aria-labelledby="missing-title">
        <h1 id="missing-title">Сторінку не знайдено</h1><a className="button primary" href="#catalog">До каталогу <Icon name="arrow" /></a>
      </section>}
    </main>
    <footer className="site-footer">
      <div className="shell footer-inner">
        <Brand />
        <p>Демонстраційний магазин комп’ютерної периферії. <a className="photo-credits" href={import.meta.env.BASE_URL + "photo-credits.html"}>Джерела фото</a></p>
        <a className="footer-link" href="#catalog">Каталог <Icon name="diagonal" size={15} /></a>
      </div>
    </footer>
    <CartDrawer open={cartOpen} cart={cart} total={total} onClose={() => setCartOpen(false)} onChange={changeQuantity} />
    <div className={'toast' + (notice ? ' visible' : '')} role="status">
      {notice && <><Icon name="check" size={19} />{notice}</>}
    </div>
  </>
}
export default App
