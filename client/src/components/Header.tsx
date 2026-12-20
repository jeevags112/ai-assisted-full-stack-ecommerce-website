import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { productApi } from '../services/api';
import type { Product } from '../types';
import { isGamingProduct } from '../utils/gamingCatalog';

export function Header() {
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [searchError, setSearchError] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { itemCount, setDrawerOpen } = useCart();
  const { products: savedProducts } = useWishlist();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchFocused(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const query = search.trim();
    if (query.length < 2) {
      setSuggestions([]);
      setSearchError('');
      return;
    }

    let active = true;
    const timeout = window.setTimeout(() => {
      productApi.list(query).then(({ products }) => {
        if (active) {
          setSuggestions(products.filter(isGamingProduct).slice(0, 4));
          setSearchError('');
        }
      }).catch((reason: Error) => {
        if (active) {
          setSuggestions([]);
          setSearchError(reason.message);
        }
      });
    }, 220);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [search]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setSearchFocused(false);
    setSearchOpen(false);
    setMenuOpen(false);
    navigate(`/products${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`);
  };

  return <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
    <div className="announcement-bar"><span>Gear up. Lock in. Play on.</span><span className="announcement-divider">✦</span><span>Demo checkout · no real payments</span></div>
    <div className="header-inner container">
      <button className="mobile-menu-toggle icon-button" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => { setMenuOpen((open) => !open); setSearchOpen(false); }}>
        <span className={menuOpen ? 'menu-lines is-open' : 'menu-lines'}><i /><i /></span>
      </button>
      <Link className="brand" to="/" aria-label="Nexus Gear home">
        <span className="brand-mark"><span>N</span><i>✦</i></span>
        <span className="brand-name">NEXUS<span className="brand-light">.GEAR</span></span>
      </Link>
      <button className="mobile-search-toggle icon-button" type="button" aria-label="Open product search" aria-expanded={searchOpen} onClick={() => setSearchOpen((open) => !open)}>⌕</button>
      <button className="mobile-bag-trigger" type="button" onClick={() => setDrawerOpen(true)} aria-label={`Open cart, ${itemCount} items`}>Cart <span>{itemCount}</span></button>
      <form className={`header-search${searchFocused ? ' is-focused' : ''}${searchOpen ? ' is-mobile-open' : ''}`} onSubmit={submitSearch} role="search">
        <label className="sr-only" htmlFor="site-search">Search the shop</label>
        <span className="search-glyph" aria-hidden="true">⌕</span>
        <input id="site-search" value={search} onFocus={() => setSearchFocused(true)} onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)} onChange={(event) => setSearch(event.target.value)} placeholder="Search gaming gear…" autoComplete="off" />
        {search && <button className="search-clear" type="button" aria-label="Clear search" onClick={() => setSearch('')}>×</button>}
        {searchFocused && search.trim().length >= 2 && <div className="search-suggestions" role="listbox" aria-label="Search suggestions">
          {suggestions.length ? suggestions.map((product) => <Link className="suggestion-item" key={product._id} to={`/products/${product._id}`} onMouseDown={(event) => event.preventDefault()} onClick={() => { setSearchFocused(false); setSearch(''); }}>
            <img src={product.image} alt="" loading="lazy" />
            <span><small>{product.category}</small><strong>{product.name}</strong></span>
            <b>↗</b>
          </Link>) : searchError ? <p className="suggestion-message">{searchError}</p> : <p className="suggestion-message">Looking for a match…</p>}
          <button className="suggestion-all" type="submit">See all results for “{search.trim()}” <span>→</span></button>
        </div>}
      </form>
      <nav className={menuOpen ? 'header-nav is-open' : 'header-nav'} aria-label="Main navigation">
        <NavLink to="/products">Gear</NavLink>
        <NavLink to="/products?category=Gaming Keyboards">Keyboards</NavLink>
        <NavLink to="/products?category=Gaming Mice">Mice</NavLink>
        <NavLink to="/products?category=Gaming Headsets">Headsets</NavLink>
        <NavLink to="/products?category=Gaming Controllers">Controllers</NavLink>
        <NavLink to="/wishlist" className="saved-link">Wishlist <span>{savedProducts.length > 0 ? savedProducts.length : ''}</span></NavLink>
        <button className="bag-trigger" type="button" onClick={() => { setDrawerOpen(true); setMenuOpen(false); }} aria-label={`Open cart, ${itemCount} items`}>
          <span className="bag-label">Cart</span><span key={itemCount} className="bag-count">{itemCount}</span><span className="bag-icon" aria-hidden="true">↗</span>
        </button>
      </nav>
    </div>
  </header>;
}
