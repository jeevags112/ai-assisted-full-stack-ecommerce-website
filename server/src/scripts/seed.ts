import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { Product } from '../models/Product.js';

const gamingProducts = [
  {
    name: 'Pulse TKL Mechanical Keyboard',
    description: 'A compact mechanical gaming keyboard with tactile keys and a configurable RGB-style backlight.',
    price: 5499,
    image: 'https://images.unsplash.com/photo-1629429407759-01cd3d7cfb38?auto=format&fit=crop&w=1000&q=85',
    category: 'Gaming Keyboards',
    stock: 18,
  },
  {
    name: 'Vector Precision Gaming Mouse',
    description: 'A responsive wired gaming mouse with adjustable sensitivity and programmable side buttons.',
    price: 2299,
    image: 'https://images.unsplash.com/photo-1629429408209-1f912961dbd8?auto=format&fit=crop&w=1000&q=85',
    category: 'Gaming Mice',
    stock: 24,
  },
  {
    name: 'Echo Surround Gaming Headset',
    description: 'Over-ear gaming headphones with cushioned ear cups and a flexible boom microphone.',
    price: 3999,
    image: 'https://images.unsplash.com/photo-1599669454699-248893623440?auto=format&fit=crop&w=1000&q=85',
    category: 'Gaming Headsets',
    stock: 15,
  },
  {
    name: 'Apex Wireless Gaming Controller',
    description: 'A wireless game controller with familiar dual-stick controls for compatible gaming setups.',
    price: 4499,
    image: 'https://images.unsplash.com/photo-1585620385456-4759f9b5c7d9?auto=format&fit=crop&w=1000&q=85',
    category: 'Gaming Controllers',
    stock: 12,
  },
  {
    name: 'Glide XL RGB Gaming Mousepad',
    description: 'An extended desk mat with a smooth tracking surface and edge lighting for a coordinated setup.',
    price: 1799,
    image: 'https://images.unsplash.com/photo-1769991442675-02ef3361883a?auto=format&fit=crop&w=1000&q=85',
    category: 'Gaming Mousepads',
    stock: 21,
  },
  {
    name: 'Phantom 27 Gaming Monitor',
    description: 'A sharp, wide-display monitor designed to give games and everyday desktop work more room.',
    price: 18999,
    image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1000&q=85',
    category: 'Gaming Monitors',
    stock: 7,
  },
  {
    name: 'Streamline USB Gaming Microphone',
    description: 'A desktop USB microphone with a compact stand for clearer voice chat and game streaming.',
    price: 3299,
    image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=1000&q=85',
    category: 'Gaming Microphones',
    stock: 9,
  },
  {
    name: 'Prism RGB Setup Light Bar',
    description: 'A color-changing ambient light bar to add a soft gaming-inspired glow to a desk or display.',
    price: 2499,
    image: 'https://images.unsplash.com/photo-1696710257827-75e2e5954059?auto=format&fit=crop&w=1000&q=85',
    category: 'RGB Lighting',
    stock: 14,
  },
];

export async function seedGamingProducts(): Promise<void> {
  let added = 0;
  for (const product of gamingProducts) {
    const result = await Product.updateOne(
      { name: product.name },
      { $setOnInsert: product },
      { upsert: true },
    );
    added += result.upsertedCount;
  }
  console.info(`Added ${added} gaming products; existing products were left unchanged.`);
}

export async function seedProductsIfEmpty(): Promise<void> {
  if (await Product.countDocuments() === 0) await seedGamingProducts();
}

async function runSeed(): Promise<void> {
  await connectDatabase();
  await seedGamingProducts();
  await disconnectDatabase();
}

if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
  runSeed().catch(async (error) => {
    console.error('Seeding failed:', error);
    await disconnectDatabase();
    process.exit(1);
  });
}
