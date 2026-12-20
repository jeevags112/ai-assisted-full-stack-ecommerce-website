import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/States';
import { orderApi } from '../services/api';
import type { Order } from '../types';
import { formatPrice } from '../utils/currency';

export function OrderConfirmationPage() {
  const { orderId = '' } = useParams();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const [order, setOrder] = useState<Order | null>(stateOrder ?? null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!stateOrder);
  useEffect(() => {
    if (stateOrder) return;
    let active = true;
    orderApi.get(orderId).then(({ order: received }) => active && setOrder(received)).catch((reason: Error) => active && setError(reason.message)).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [orderId, stateOrder]);
  if (loading) return <section className="page-section container"><LoadingState /></section>;
  if (error || !order) return <section className="page-section container"><ErrorState message={error || 'Order unavailable.'} /></section>;
  return <section className="page-section container confirmation"><div className="confirmation-mark">✓</div><p className="eyebrow">ORDER CONFIRMED</p><h1>That’s a wrap, {order.customerName.split(' ')[0]}.</h1><p className="confirmation-lede">Thanks for your order. We’ve saved your mock purchase and will keep the good vibes moving.</p><div className="confirmation-id">Order reference <strong>{order.orderId}</strong></div><div className="confirmation-grid"><section className="confirmation-card"><h2>Order details</h2>{order.products.map((item) => <div className="confirmation-item" key={`${item.product}-${item.name}`}><img src={item.image} alt="" /><span>{item.name}<small>Quantity {item.quantity}</small></span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}<div className="summary-total"><span>Total paid (mock)</span><strong>{formatPrice(order.totalAmount)}</strong></div></section><section className="confirmation-card"><h2>Delivering to</h2><p><strong>{order.customerName}</strong><br />{order.deliveryAddress}<br />{order.city}, {order.state} {order.pinCode}</p><p>{order.email}<br />{order.phone}</p><div className="order-status">● {order.orderStatus}</div></section></div><Link className="button" to="/products">Continue shopping →</Link></section>;
}
