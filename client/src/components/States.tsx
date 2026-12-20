import { Link } from 'react-router-dom';

export function LoadingState() {
  return <div className="state-card loading-state" role="status"><span className="spinner" /> Loading the good stuff…</div>;
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return <div className="product-grid skeleton-grid" role="status" aria-label="Loading products" aria-busy="true">
    {Array.from({ length: count }, (_, index) => <div className="skeleton-card" key={index}><span /><i /><b /></div>)}
  </div>;
}

export function ErrorState({ message }: { message: string }) {
  return <div className="state-card error-state" role="alert"><strong>We couldn’t load this just now.</strong><span>{message}</span></div>;
}

export function EmptyState({ title, detail, action = 'Start shopping' }: { title: string; detail: string; action?: string }) {
  return <div className="state-card empty-state"><div className="empty-icon">◌</div><h2>{title}</h2><p>{detail}</p><Link className="button" to="/products">{action}</Link></div>;
}
