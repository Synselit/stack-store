import { useEffect, useRef } from 'react'
import { Icon } from './Icon'
import { money, productImage, products } from './products'

export type Cart = Record<string, number>
export const cartKey = 'stack-cart-v1'
export const maxQuantity = 99
export const cartLines = (cart: Cart) => products
  .filter(product => cart[product.id] > 0)
  .map(product => ({ product, quantity: cart[product.id] }))

export function readCart(): Cart {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(cartKey) ?? 'null')
    if (!saved || typeof saved !== 'object') return {}
    const result: Cart = {}
    for (const { id } of products) {
      const quantity = (saved as Record<string, unknown>)[id]
      if (typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0) {
        result[id] = Math.min(quantity, maxQuantity)
      }
    }
    return result
  } catch {
    return {}
  }
}

export function CartDrawer({ open, cart, total, onClose, onChange }: {
  open: boolean
  cart: Cart
  total: number
  onClose: () => void
  onChange: (id: string, quantity: number) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const lines = cartLines(cart)

  useEffect(() => {
    const element = dialog.current
    if (open && element && !element.open) element.showModal()
    if (!open && element?.open) element.close()
  }, [open])

  return (
    <dialog ref={dialog} className="drawer" aria-labelledby="cart-title"
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="drawer-inner">
        <header className="drawer-header">
          <h2 id="cart-title">Кошик</h2>
          <button className="icon-button" onClick={onClose} aria-label="Закрити кошик" autoFocus><Icon name="close" /></button>
        </header>
        {lines.length ? <>
          <ul className="cart-lines">
            {lines.map(({ product, quantity }) => <li key={product.id} className="cart-line">
              <img src={productImage(product.id)} alt="" />
              <div className="cart-line-info">
                <a href={'#product/' + product.id} onClick={onClose}>{product.name}</a>
                <span>{money(product.price)}</span>
                <div className="quantity" aria-label={'Кількість ' + product.name} role="group">
                  <button onClick={() => onChange(product.id, quantity - 1)} disabled={quantity === 1} aria-label={'Зменшити кількість ' + product.name}><Icon name="minus" size={15} /></button>
                  <output>{quantity}</output>
                  <button onClick={() => onChange(product.id, quantity + 1)} disabled={quantity === maxQuantity} aria-label={'Збільшити кількість ' + product.name}><Icon name="plus" size={15} /></button>
                </div>
              </div>
              <div className="cart-line-end">
                <strong>{money(product.price * quantity)}</strong>
                <button className="text-button" onClick={() => onChange(product.id, 0)} aria-label={'Видалити ' + product.name}>Видалити</button>
              </div>
            </li>)}
          </ul>
          <footer className="drawer-footer">
            <div className="total"><span>Разом (демо)</span><strong>{money(total)}</strong></div>
            <a className="button primary full-width" href="#checkout" onClick={onClose}>До оформлення <Icon name="arrow" /></a>
          </footer>
        </> : <div className="empty drawer-empty">
          <Icon name="bag" size={32} />
          <h3>Кошик порожній</h3>
          <p>Додайте товар із каталогу, щоб оформити демозамовлення.</p>
          <a className="button primary" href="#catalog" onClick={onClose}>До каталогу <Icon name="arrow" /></a>
        </div>}
      </div>
    </dialog>
  )
}
