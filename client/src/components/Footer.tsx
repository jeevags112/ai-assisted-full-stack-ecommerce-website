import { Link } from 'react-router-dom';

export function Footer() {
  return <footer className="site-footer">
    <div className="container footer-topline"><span>BUILD YOUR NEXT LOADOUT</span><span>✦</span><span>PLAY YOUR WAY</span></div>
    <div className="container footer-grid">
      <div className="footer-story"><Link className="brand footer-brand" to="/"><span className="brand-mark"><span>N</span><i>✦</i></span><span className="brand-name">NEXUS<span className="brand-light">.GEAR</span></span></Link><p>Gaming accessories for the setups, sessions, and players that make it their own.</p></div>
      <div><h3>Gaming gear</h3><Link to="/products">All accessories</Link><Link to="/products?category=Gaming Keyboards">Keyboards</Link><Link to="/products?category=Gaming Mice">Mice</Link><Link to="/products?category=Gaming Headsets">Headsets</Link></div>
      <div><h3>Your setup</h3><Link to="/wishlist">Wishlist</Link><Link to="/cart">Shopping cart</Link><Link to="/products">Keep browsing</Link></div>
      <div><h3>Project details</h3><span>Mock checkout only</span><span>No real payment is collected</span><span>Product stock from the shop API</span></div>
    </div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} Nexus Gear</span><span>Find your edge. Build your setup.</span><Link to="/">Back to top ↑</Link></div>
  </footer>;
}
