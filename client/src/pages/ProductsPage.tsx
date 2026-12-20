import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, ErrorState, ProductGridSkeleton } from '../components/States';
import { productApi } from '../services/api';
import type { Product } from '../types';
import { isGamingCategory, isGamingProduct } from '../utils/gamingCatalog';

export function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const category = params.get('category') ?? 'All';
  const [query, setQuery] = useState(search);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => setQuery(search), [search]);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    productApi.list(search, category).then(({ products: received, categories: available }) => {
      if (active) {
        setProducts(received.filter(isGamingProduct));
        setCategories(available.filter(isGamingCategory));
      }
    }).catch((reason: Error) => active && setError(reason.message)).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [search, category]);

  const updateParams = (nextSearch: string, nextCategory: string) => {
    const next = new URLSearchParams();
    if (nextSearch.trim()) next.set('search', nextSearch.trim());
    if (nextCategory !== 'All') next.set('category', nextCategory);
    setParams(next);
  };
  const submit = (event: FormEvent) => { event.preventDefault(); updateParams(query, category); };

  return <section className="page-section container catalogue-page">
    <div className="page-title" data-reveal><p className="eyebrow">NEXUS GEAR · GAMING ACCESSORIES</p><h1>Build your loadout.</h1><p>Shop gaming gear for your desk, your match, and everything between.</p></div>
    <div className="catalogue-controls" data-reveal>
      <form className="catalogue-search" onSubmit={submit}><label className="sr-only" htmlFor="catalogue-search">Search gaming gear</label><input id="catalogue-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search keyboards, mice, headsets…" /><button className="button button-small" type="submit">Search <span>↗</span></button></form>
      <div className="filter-row" aria-label="Gaming accessory categories"><button className={category === 'All' ? 'active' : ''} onClick={() => updateParams(search, 'All')}>All gear</button>{categories.map((item) => <button className={category === item ? 'active' : ''} key={item} onClick={() => updateParams(search, item)}>{item}</button>)}</div>
    </div>
    {loading ? <ProductGridSkeleton count={8} /> : error ? <ErrorState message={error} /> : products.length === 0 ? <EmptyState title="No gear found" detail="Try another search or browse all gaming accessories." action="Browse all gear" /> : <>
      <div className="catalogue-results-heading"><p className="result-count">{products.length} {products.length === 1 ? 'item' : 'items'} to explore{search ? ` for “${search}”` : ''}</p><span>Find the right piece for your setup.</span></div>
      <div className="product-grid">{products.map((product) => <div data-reveal key={product._id}><ProductCard product={product} /></div>)}</div>
    </>}
  </section>;
}
