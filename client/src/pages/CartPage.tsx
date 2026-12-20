import { Link } from 'react-router-dom';
import { EmptyState } from '../components/States';
import { QuantityControl } from '../components/QuantityControl';
import { useCart } from '../hooks/useCart';
import { formatPrice } from '../utils/currency';

export function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  if (items.length === 0) return <section className="page-section container"><EmptyState title="Your loadout is waiting." detail="Browse gaming accessories and find your next setup upgrade." action="Explore gaming gear" /></section>;
  return <section className="page-section container"><div className="page-title compact"><p className="eyebrow">YOUR LOADOUT</p><h1>Ready for the next round?</h1></div><div className="cart-layout"><div className="cart-items">{items.map((item) => <article className="cart-item" key={item._id}><Link to={`/products/${item._id}`}><img src={item.image} alt={item.name} /></Link><div className="cart-item-info"><p className="category-label">{item.category}</p><Link to={`/products/${item._id}`}>{item.name}</Link><strong>{formatPrice(item.price)}</strong><div className="cart-item-actions"><QuantityControl quantity={item.quantity} max={Math.min(item.stock, 20)} onChange={(quantity) => updateQuantity(item._id, quantity)} label={`Quantity for ${item.name}`} /><button className="remove-button" type="button" onClick={() => removeItem(item._id)}>Remove</button></div></div><strong className="cart-line-total">{formatPrice(item.price * item.quantity)}</strong></article>)}</div><aside className="order-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div><div><span>Delivery</span><strong className="free">Free</strong></div><div className="summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div><p className="summary-note">Taxes are included. Payments are simulated for this educational project.</p><Link className="button button-full" to="/checkout">Continue to demo checkout →</Link><Link className="continue-link" to="/products">← Keep browsing gear</Link></aside></div></section>;
}
