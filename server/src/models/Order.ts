import { Schema, model, type InferSchemaType } from 'mongoose';

const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    requestKey: { type: String, unique: true, sparse: true, select: false },
    customerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    deliveryAddress: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pinCode: { type: String, required: true, trim: true },
    products: { type: [orderItemSchema], required: true, validate: [(items: unknown[]) => items.length > 0, 'Order needs at least one item'] },
    subtotal: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, required: true, default: 'mock-payment' },
    paymentStatus: { type: String, required: true, enum: ['mock-paid'], default: 'mock-paid' },
    orderStatus: { type: String, required: true, enum: ['confirmed', 'processing'], default: 'confirmed' },
  },
  { timestamps: true, versionKey: false },
);

export type OrderDocument = InferSchemaType<typeof orderSchema>;
export const Order = model('Order', orderSchema);
