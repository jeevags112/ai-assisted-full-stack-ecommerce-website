import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { formatPrice } from '../utils/currency';
import { QuantityControl } from './QuantityControl';

export function CartDrawer() {
  const { items, subtotal, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  return <div className="overlay-backdrop drawer-backdrop" onMouseDown={(event) => {
    if (event.target === event.currentTarget) setDrawerOpen(false);
  }}>
    <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <div className="drawer-heading">
        <div><p className="eyebrow">YOUR LOADOUT</p><h2 id="drawer-title">Shopping cart <span>({items.reduce((count, item) => count + item.quantity, 0)})</span></h2></div>
        <button className="icon-button drawer-close" type="button" onClick={() => setDrawerOpen(false)} aria-label="Close cart">×</button>
      </div>
      {items.length ? <>
        <div className="drawer-items">
          {items.map((item) => <article className="drawer-item" key={item._id}>
            <Link to={`/products/${item._id}`} onClick={() => setDrawerOpen(false)}><img src={item.image} alt={item.name} /></Link>
            <div className="drawer-item-copy">
              <p>{item.category}</p>
              <Link to={`/products/${item._id}`} onClick={() => setDrawerOpen(false)}>{item.name}</Link>
              <strong>{formatPrice(item.price)}</strong>
              <div className="drawer-item-controls">
                <QuantityControl quantity={item.quantity} max={Math.min(item.stock, 20)} label={`Quantity for ${item.name}`} onChange={(quantity) => updateQuantity(item._id, quantity)} />
                <button className="remove-button" type="button" onClick={() => removeItem(item._id)}>Remove</button>
              </div>
            </div>
          </article>)}
        </div>
        <div className="drawer-summary">
          <div className="summary-total"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <p>Delivery is on us. Mock payment only.</p>
          <Link className="button button-full" to="/checkout" onClick={() => setDrawerOpen(false)}>Continue to checkout <span>→</span></Link>
          <Link className="drawer-view-bag" to="/cart" onClick={() => setDrawerOpen(false)}>View full cart</Link>
        </div>
      </> : <div className="drawer-empty"><span>✦</span><h3>Your next upgrade starts here.</h3><p>Browse accessories and build your gaming setup.</p><Link className="button" to="/products" onClick={() => setDrawerOpen(false)}>Explore gaming gear</Link></div>}
    </aside>
  </div>;
}
