import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/States';
import { useWishlist } from '../hooks/useWishlist';

export function WishlistPage() {
  const { products } = useWishlist();

  return <section className="page-section container">
    <div className="page-title">
      <p className="eyebrow">YOUR NEXUS WISHLIST</p>
      <h1>Save your next upgrade.</h1>
      <p>Keep the gear you’re eyeing close at hand.</p>
    </div>
    {products.length
      ? <div className="product-grid">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div>
      : <EmptyState title="No gear saved yet." detail="Tap the heart on an item to add it to your wishlist." action="Explore gaming gear" />}
  </section>;
}
