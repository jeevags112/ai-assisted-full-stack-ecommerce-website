import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { QuantityControl } from '../components/QuantityControl';
import { ErrorState, LoadingState } from '../components/States';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { productApi } from '../services/api';
import type { Product } from '../types';
import { formatPrice } from '../utils/currency';
import { isGamingProduct } from '../utils/gamingCatalog';

export function ProductDetailsPage() {
  const { productId = '' } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [relatedError, setRelatedError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setRelatedError('');
    productApi.get(productId).then(({ product: received }) => {
      if (active) setProduct(received);
    }).catch((reason: Error) => active && setError(reason.message)).finally(() => active && setLoading(false));
    productApi.list().then(({ products }) => {
      if (active) setRelated(products.filter((item) => item._id !== productId && isGamingProduct(item)).slice(0, 4));
    }).catch((reason: Error) => {
      if (active) {
        setRelated([]);
        setRelatedError(reason.message);
      }
    });
    setQuantity(1);
    setZoomed(false);
    return () => { active = false; };
  }, [productId]);

  if (loading) return <section className="page-section container"><LoadingState /></section>;
  if (error || !product) return <section className="page-section container"><ErrorState message={error || 'Product unavailable.'} /><Link className="text-link back-link" to="/products">← Back to shop</Link></section>;
  const soldOut = product.stock === 0;
  const saved = isSaved(product._id);

  return <>
    <section className="page-section container detail-page">
      <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/products">Collection</Link><span>/</span><span>{product.category}</span></div>
      <div className="product-detail">
        <div className={`detail-image-wrap${zoomed ? ' is-zoomed' : ''}`}>
          <img src={product.image} alt={product.name} />
          <span className="detail-image-label">{product.category} · NEXUS GEAR</span>
          <button type="button" className="zoom-toggle" aria-pressed={zoomed} onClick={() => setZoomed((current) => !current)}>{zoomed ? '− Zoom out' : '+ Zoom in'}</button>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{product.category} / GAMING GEAR</p>
          <h1>{product.name}</h1>
          <p className="detail-description">{product.description}</p>
          <div className="detail-price-row"><strong className="detail-price">{formatPrice(product.price)}</strong><span>Inclusive of all taxes</span></div>
          <p className={soldOut ? 'stock stock-out' : 'stock'}><span className="stock-dot" />{soldOut ? 'Currently sold out' : `${product.stock} in stock · ready to ship`}</p>
          {!soldOut && <div className="detail-actions"><QuantityControl quantity={quantity} max={Math.min(product.stock, 20)} onChange={setQuantity} /><button className="button add-to-cart" type="button" onClick={() => addItem(product, quantity)}>Add to cart <span>·</span> {formatPrice(product.price * quantity)}</button></div>}
          <button className={`detail-wishlist${saved ? ' is-saved' : ''}`} type="button" onClick={() => toggle(product)} aria-pressed={saved}>{saved ? '♥ Saved to your list' : '♡ Save for later'}</button>
          <div className="detail-perks"><span><i>✦</i> Live stock count</span><span><i>♡</i> Save to your wishlist</span><span><i>⌑</i> Demo checkout</span></div>
          <details className="product-note"><summary>Product details <span>+</span></summary><p>{product.description} This demo lists the product information and availability currently provided by the shop.</p></details>
        </div>
      </div>
    </section>
    {(related.length > 0 || relatedError) && <section className="related-section">
      <div className="container">
        <div className="section-heading"><div><p className="eyebrow">KEEP BUILDING YOUR LOADOUT</p><h2>More gaming gear.</h2></div><Link className="text-link" to={`/products?category=${encodeURIComponent(product.category)}`}>More {product.category} <span>↗</span></Link></div>
        {relatedError ? <ErrorState message={relatedError} /> : <div className="product-grid">{related.map((item) => <div data-reveal key={item._id}><ProductCard product={item} /></div>)}</div>}
      </div>
    </section>}
  </>;
}
