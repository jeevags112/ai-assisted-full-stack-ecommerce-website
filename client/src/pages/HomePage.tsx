import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState, LoadingState, ProductGridSkeleton } from '../components/States';
import { ProductCard } from '../components/ProductCard';
import { productApi } from '../services/api';
import type { Product } from '../types';
import { formatPrice } from '../utils/currency';
import { isGamingCategory, isGamingProduct } from '../utils/gamingCatalog';

const categoryNotes: Record<string, string> = {
  'Gaming Keyboards': 'Find your rhythm. Own every keystroke.',
  'Gaming Mice': 'Dial in speed, control, and precision.',
  'Gaming Headsets': 'Get closer to every callout.',
  'Gaming Controllers': 'Comfort and control, in your hands.',
  'Gaming Mousepads': 'Make room for bigger plays.',
  'Gaming Monitors': 'Bring every frame into focus.',
  'Gaming Microphones': 'Make your voice part of the match.',
  'RGB Lighting': 'Set the mood for your setup.',
};

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [subscribed, setSubscribed] = useState(false);
  const trendingRail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    productApi.list().then(({ products: received, categories: receivedCategories }) => {
      if (active) {
        setProducts(received.filter(isGamingProduct));
        setCategories(receivedCategories.filter(isGamingCategory));
      }
    }).catch((reason: Error) => active && setError(reason.message)).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const featured = products[0];
  const newArrivals = products.slice(0, 4);
  const trending = products.slice(0, 5);
  const categoryCards = useMemo(() => categories.map((category) => ({
    category,
    product: products.find((item) => item.category === category),
  })), [categories, products]);

  const submitNewsletter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubscribed(true);
    event.currentTarget.reset();
  };

  return <>
    <section className="hero hero-premium">
      <div className="hero-grain" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy" data-reveal>
          <p className="eyebrow">YOUR SETUP. YOUR NEXT LEVEL.</p>
          <h1>Gear up. <em>Play beyond.</em></h1>
          <p className="hero-text">Find the gear that fits your play: keyboards, mice, headsets, and the details that make a setup yours.</p>
          <div className="hero-actions">
            <Link className="button button-light" to="/products">Explore gaming gear <span>↗</span></Link>
            <a className="hero-text-link" href="#new-arrivals">See the latest gear <span>↓</span></a>
          </div>
          <div className="hero-note"><span>✦</span> Built around the way you play.</div>
        </div>
        <div className="hero-art" data-reveal>
          {featured ? <img className="hero-product-image" src={featured.image} alt={featured.name} fetchPriority="high" /> : <div className="hero-art-placeholder" aria-hidden="true" />}
          <div className="hero-art-caption"><span>THE NEXUS LOADOUT</span><strong>Make every move count.</strong></div>
          <span className="hero-orbit orbit-one" aria-hidden="true" />
          <span className="hero-orbit orbit-two" aria-hidden="true" />
          {featured && <Link className="hero-product-tag" to={`/products/${featured._id}`}><span>Meet your next favourite</span><strong>{featured.name}</strong><b>{formatPrice(featured.price)} <i>↗</i></b></Link>}
        </div>
      </div>
      <a className="hero-scroll" href="#shop-by-category" aria-label="Scroll to shop by category"><span /> EXPLORE THE LOADOUT</a>
    </section>

    <section id="shop-by-category" className="category-section container">
      <div className="section-heading" data-reveal>
        <div><p className="eyebrow">BUILD YOUR LOADOUT</p><h2>Shop gaming gear</h2></div>
        <Link className="text-link" to="/products">Browse all gear <span>↗</span></Link>
      </div>
      {loading ? <LoadingState /> : error ? <ErrorState message={error} /> : <div className="category-editorial-grid">
        {categoryCards.map(({ category, product }, index) => <Link className={`category-editorial-card category-editorial-${index % 3}`} data-reveal key={category} to={`/products?category=${encodeURIComponent(category)}`}>
          {product && <img src={product.image} alt="" loading="lazy" />}
          <span className="category-card-index">0{index + 1} / 0{categoryCards.length}</span>
          <span className="category-card-copy"><small>{categoryNotes[category] ?? 'A few good things, chosen with care.'}</small><strong>{category}</strong><b>Explore category <i>↗</i></b></span>
        </Link>)}
      </div>}
    </section>

    {featured && <section className="featured-section">
      <div className="container featured-layout" data-reveal>
        <div className="featured-image"><img src={featured.image} alt={featured.name} loading="lazy" /><span>NEXUS PICK</span></div>
        <div className="featured-copy"><p className="eyebrow">THE SETUP SPOTLIGHT</p><h2>Small upgrades. <em>Big energy.</em></h2><p>Take a closer look at a featured piece from the current gaming collection.</p><div className="featured-product-line"><span>{featured.name}</span><strong>{formatPrice(featured.price)}</strong></div><Link className="button" to={`/products/${featured._id}`}>View gear <span>↗</span></Link></div>
      </div>
    </section>}

    <section className="trending-section">
      <div className="container">
        <div className="section-heading" data-reveal>
          <div><p className="eyebrow">FEATURED GEAR</p><h2>Find your next upgrade.</h2></div>
          <div className="trending-heading-actions"><Link className="text-link" to="/products">Shop gaming gear <span>↗</span></Link><div className="rail-controls"><button type="button" aria-label="Scroll products left" onClick={() => trendingRail.current?.scrollBy({ left: -340, behavior: 'smooth' })}>←</button><button type="button" aria-label="Scroll products right" onClick={() => trendingRail.current?.scrollBy({ left: 340, behavior: 'smooth' })}>→</button></div></div>
        </div>
        {loading ? <ProductGridSkeleton count={4} /> : error ? <ErrorState message={error} /> : <div className="product-rail" ref={trendingRail}>
          {trending.map((product) => <div data-reveal key={product._id}><ProductCard product={product} /></div>)}
        </div>}
      </div>
    </section>

    <section id="new-arrivals" className="new-arrivals-section">
      <div className="container">
        <div className="section-heading" data-reveal><div><p className="eyebrow">FRESH LOADOUTS</p><h2>New to Nexus.</h2></div><Link className="text-link" to="/products">See all gear <span>↗</span></Link></div>
        {loading ? <ProductGridSkeleton count={4} /> : error ? <ErrorState message={error} /> : <div className="product-grid">
          {newArrivals.map((product) => <div data-reveal key={product._id}><ProductCard product={product} /></div>)}
        </div>}
      </div>
    </section>

    <section className="promise-section container" data-reveal>
      <div className="promise-heading"><p className="eyebrow">READY FOR YOUR NEXT ROUND</p><h2>Make your setup <em>feel like yours.</em></h2></div>
      <div className="promise-grid">
        <article><span>01</span><h3>Build your loadout</h3><p>Browse gaming gear by the part of your setup you want to upgrade.</p></article>
        <article><span>02</span><h3>Know what’s in stock</h3><p>Product availability and quantity limits use the shop’s live inventory.</p></article>
        <article><span>03</span><h3>Try the demo checkout</h3><p>Orders are simulated for this project; no real payment details are collected.</p></article>
      </div>
    </section>

    <section className="newsletter-section">
      <div className="container newsletter-inner" data-reveal>
        <div><p className="eyebrow">THE NEXUS SIGNAL</p><h2>Stay in the game.</h2><p>Get a preview of the latest gear and setup ideas.</p></div>
        {subscribed ? <p className="newsletter-success" role="status">Thanks for checking in. This demo isn’t connected to a mailing list yet.</p> : <form className="newsletter-form" onSubmit={submitNewsletter}>
          <label className="sr-only" htmlFor="newsletter-email">Your email address</label>
          <input id="newsletter-email" type="email" placeholder="Your email address" required />
          <button type="submit" aria-label="Join the Nexus newsletter">Sign up <span>↗</span></button>
          <small>This demo does not send or store your email.</small>
        </form>}
      </div>
    </section>
  </>;
}
