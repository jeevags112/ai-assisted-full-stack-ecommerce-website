import { FormEvent, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/States';
import { useCart } from '../hooks/useCart';
import { ApiError, orderApi } from '../services/api';
import type { CheckoutInput } from '../types';
import { formatPrice } from '../utils/currency';

const initialForm = { customerName: '', email: '', phone: '', deliveryAddress: '', city: '', state: '', pinCode: '' };
type FormFields = typeof initialForm;

function validate(form: FormFields): Partial<Record<keyof FormFields, string>> {
  const errors: Partial<Record<keyof FormFields, string>> = {};
  if (form.customerName.trim().length < 2) errors.customerName = 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Enter a valid email address.';
  if (!/^[0-9+()\-\s]{7,20}$/.test(form.phone)) errors.phone = 'Enter a valid phone number.';
  if (form.deliveryAddress.trim().length < 8) errors.deliveryAddress = 'Please enter a complete delivery address.';
  if (form.city.trim().length < 2) errors.city = 'Enter your city.';
  if (form.state.trim().length < 2) errors.state = 'Enter your state.';
  if (!/^[A-Za-z0-9 -]{4,12}$/.test(form.pinCode)) errors.pinCode = 'Enter a valid PIN or postal code.';
  return errors;
}

export function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [form, setForm] = useState<FormFields>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormFields, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const requestKey = useRef(typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
  const navigate = useNavigate();

  if (!items.length) return <section className="page-section container"><EmptyState title="Your cart is empty." detail="Add an item before heading to checkout." action="Explore gaming gear" /></section>;
  const updateField = (key: keyof FormFields, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate(form); setErrors(nextErrors); setSubmitError('');
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    const payload: CheckoutInput = { ...form, items: items.map((item) => ({ productId: item._id, quantity: item.quantity })) };
    try {
      const { order } = await orderApi.create(payload, requestKey.current);
      clearCart();
      navigate(`/order-confirmation/${order.orderId}`, { replace: true, state: { order } });
    } catch (reason) {
      setSubmitError(reason instanceof ApiError ? reason.message : 'Unable to place your order. Please try again.');
    } finally { setSubmitting(false); }
  };
  const fields: Array<{ key: keyof FormFields; label: string; type?: string; full?: boolean; placeholder?: string }> = [
    { key: 'customerName', label: 'Full name', placeholder: 'Aarav Sharma' }, { key: 'email', label: 'Email address', type: 'email', placeholder: 'you@example.com' }, { key: 'phone', label: 'Phone number', type: 'tel', placeholder: '+91 98765 43210' }, { key: 'deliveryAddress', label: 'Delivery address', full: true, placeholder: 'Flat, building, street and area' }, { key: 'city', label: 'City', placeholder: 'Bengaluru' }, { key: 'state', label: 'State', placeholder: 'Karnataka' }, { key: 'pinCode', label: 'PIN code', placeholder: '560001' },
  ];
  return <section className="page-section container"><div className="checkout-heading"><div><p className="eyebrow">CHECKOUT</p><h1>Where should we send it?</h1><p>A few details and your order is on its way. No real payment will be taken.</p></div><Link className="text-link" to="/cart">← Back to cart</Link></div><div className="checkout-layout"><form className="checkout-form" onSubmit={submit} noValidate><h2>Delivery details</h2><div className="form-grid">{fields.map((field) => <label className={field.full ? 'form-field full' : 'form-field'} key={field.key}>{field.label}<input type={field.type ?? 'text'} value={form[field.key]} placeholder={field.placeholder} onChange={(event) => updateField(field.key, event.target.value)} aria-invalid={Boolean(errors[field.key])} />{errors[field.key] && <small className="field-error">{errors[field.key]}</small>}</label>)}</div><div className="mock-payment"><span>✓</span><div><strong>Mock payment enabled</strong><p>This is an educational demo. No card or payment information is collected.</p></div></div>{submitError && <div className="form-error" role="alert">{submitError}</div>}<button className="button button-full" disabled={submitting}>{submitting ? 'Placing your order…' : `Place mock order · ${formatPrice(subtotal)}`}</button></form><aside className="checkout-summary"><h2>In your cart</h2>{items.map((item) => <div className="checkout-item" key={item._id}><img src={item.image} alt="" /><span>{item.name} <small>× {item.quantity}</small></span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}<div className="summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div></aside></div></section>;
}
