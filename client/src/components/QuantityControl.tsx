interface QuantityControlProps {
  quantity: number;
  max: number;
  onChange: (quantity: number) => void;
  label?: string;
}

export function QuantityControl({ quantity, max, onChange, label = 'Quantity' }: QuantityControlProps) {
  return <div className="quantity-control" aria-label={label}>
    <button type="button" onClick={() => onChange(quantity - 1)} disabled={quantity <= 1} aria-label="Decrease quantity">−</button>
    <span aria-live="polite">{quantity}</span>
    <button type="button" onClick={() => onChange(quantity + 1)} disabled={quantity >= max} aria-label="Increase quantity">+</button>
  </div>;
}
