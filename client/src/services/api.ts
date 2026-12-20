import type { CheckoutInput, Order, Product } from '../types';

interface ApiErrorBody {
  error?: string;
  details?: {
    fieldErrors?: Record<string, string[] | undefined>;
    formErrors?: string[];
  };
}

const fieldLabels: Record<string, string> = {
  customerName: 'Full name',
  email: 'Email address',
  phone: 'Phone number',
  deliveryAddress: 'Delivery address',
  city: 'City',
  state: 'State',
  pinCode: 'PIN code',
  items: 'Cart items',
};

class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
  } catch {
    throw new ApiError('Cannot reach the shop service. Please make sure the server is running.');
  }
  const body: ApiErrorBody = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fieldErrors = Object.entries(body.details?.fieldErrors ?? {}).flatMap(([field, messages]) =>
      (messages ?? []).map((message) => `${fieldLabels[field] ?? field}: ${message}`),
    );
    const messages = [...fieldErrors, ...(body.details?.formErrors ?? [])];
    throw new ApiError(
      messages.length ? `Please check your details. ${messages.join(' ')}` : body.error || 'Request failed. Please try again.',
      response.status,
    );
  }
  return body as T;
}

export const productApi = {
  list: (search = '', category = '') => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'All') params.set('category', category);
    const suffix = params.size ? `?${params.toString()}` : '';
    return request<{ products: Product[]; categories: string[] }>(`/api/products${suffix}`);
  },
  get: (id: string) => request<{ product: Product }>(`/api/products/${id}`),
};

export const orderApi = {
  create: (input: CheckoutInput, requestKey: string) =>
    request<{ order: Order; wasExisting: boolean }>('/api/orders', {
      method: 'POST',
      headers: { 'Idempotency-Key': requestKey },
      body: JSON.stringify(input),
    }),
  get: (orderId: string) => request<{ order: Order }>(`/api/orders/${encodeURIComponent(orderId)}`),
};

export { ApiError };
