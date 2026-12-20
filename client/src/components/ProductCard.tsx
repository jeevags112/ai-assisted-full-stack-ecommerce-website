import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import type { Product } from '../types';
import { formatPrice } from '../utils/currency';
import { ProductQuickView } from './ProductQuickView';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const soldOut = product.stock === 0;
  const saved = isSaved(product._id);

  return <>
    <article className="product-card">
      <div className="product-image-wrap">
        <Link to={`/products/${product._id}`} aria-label={`View ${product.name}`}>
          <img src={product.image} alt={product.name} className="product-image" loading="lazy" />
        </Link>
        <span className="category-tag">{product.category}</span>
        <div className="product-card-actions">
          <button className={`icon-button wishlist-button${saved ? ' is-saved' : ''}`} type="button" onClick={() => toggle(product)} aria-label={saved ? `Remove ${product.name} from saved items` : `Save ${product.name}`} aria-pressed={saved}>
            {saved ? '♥' : '♡'}
          </button>
          <button className="quick-view-button" type="button" onClick={() => setQuickViewOpen(true)}>Quick view <span>↗</span></button>
        </div>
      </div>
      <div className="product-copy">
        <p className="product-category">{product.category}</p>
        <Link to={`/products/${product._id}`} className="product-name">{product.name}</Link>
        <div className="product-card-bottom">
          <strong>{formatPrice(product.price)}</strong>
          <button className="button button-small" type="button" onClick={() => addItem(product)} disabled={soldOut}>{soldOut ? 'Sold out' : 'Add to cart +'}</button>
        </div>
      </div>
    </article>
    {quickViewOpen && <ProductQuickView product={product} onClose={() => setQuickViewOpen(false)} />}
  </>;
}
