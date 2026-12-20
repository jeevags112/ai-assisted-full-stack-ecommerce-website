import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CartDrawer } from './components/CartDrawer';
import { useCart } from './hooks/useCart';
import { useLocation } from 'react-router-dom';

export default function App() {
  const { notice, drawerOpen } = useCart();
  const { pathname } = useLocation();

  useEffect(() => {
    const root = document.querySelector('.page-transition');
    if (!root) return;
    if (!('IntersectionObserver' in window)) {
      document.documentElement.classList.add('no-scroll-reveal');
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    const observe = (node: ParentNode) => {
      if (node instanceof HTMLElement && node.matches('[data-reveal]')) observer.observe(node);
      node.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => observer.observe(element));
    };
    observe(root);
    const mutations = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node instanceof HTMLElement) observe(node);
    })));
    mutations.observe(root, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);

  return <div className="app-shell"><Header /><main key={pathname} className="page-transition"><Outlet /></main><Footer /><CartDrawer />{notice && !drawerOpen && <div className="toast" role="status">✓ {notice}</div>}</div>;
}
