import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import type { Product } from '../types';
import { formatPrice } from '../utils/currency';

export function ProductQuickView({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addItem } = useCart();

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return createPortal(<div className="overlay-backdrop quick-view-backdrop" onMouseDown={(event) => {
    if (event.target === event.currentTarget) onClose();
  }}>
    <section className="quick-view-panel" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">
      <button className="icon-button quick-view-close" type="button" onClick={onClose} aria-label="Close quick view">×</button>
      <div className="quick-view-image"><img src={product.image} alt={product.name} /></div>
      <div className="quick-view-copy">
        <p className="eyebrow">{product.category}</p>
        <h2 id="quick-view-title">{product.name}</h2>
        <strong className="detail-price">{formatPrice(product.price)}</strong>
        <p>{product.description}</p>
        <p className={product.stock ? 'stock' : 'stock stock-out'}>
          {product.stock ? `${product.stock} in stock · ready to ship` : 'Currently sold out'}
        </p>
        <button className="button button-full" type="button" disabled={!product.stock} onClick={() => {
          addItem(product);
          onClose();
        }}>
          {product.stock ? 'Add to cart' : 'Sold out'}
        </button>
        <Link className="text-link quick-view-details" to={`/products/${product._id}`} onClick={onClose}>View full details →</Link>
      </div>
    </section>
  </div>, document.body);
}
