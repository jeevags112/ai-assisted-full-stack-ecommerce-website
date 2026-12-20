export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  orderId: string;
  customerName: string;
  email: string;
  phone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  pinCode: string;
  products: OrderItem[];
  subtotal: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

export interface CheckoutInput {
  customerName: string;
  email: string;
  phone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  pinCode: string;
  items: Array<{ productId: string; quantity: number }>;
}
