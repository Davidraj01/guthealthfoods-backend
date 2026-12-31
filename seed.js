// Usage: npm run seed
// Seeds the 6 Gut Health Foods products from the WhatsApp Business catalog (+91 93457 51785),
// with 100g and 200g pack options grouped cleanly inside each product card.
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Product from './models/Product.js';
import User from './models/User.js';

const NO_OIL = 'Oil-free';
const NO_FRY = 'Air roasted';
const NO_SUGAR = 'No added sugar';

const products = [
  {
    name: 'Pepper Cashew & Pumpkin Seed',
    category: 'roasted',
    tagline: 'Broken cashews & pumpkin seeds, oil-free.',
    description:
      'Dry-roasted broken cashews and pumpkin seeds tossed with black pepper and rock salt. Crunchy, protein-rich and made without a drop of oil.',
    ingredients: ['Broken Cashew', 'Pumpkin Seeds', 'Black Pepper', 'Rock Salt'],
    badges: [NO_OIL, NO_FRY, 'High protein'],
    highlights: ['Made with broken cashews', 'Magnesium & zinc from pumpkin seeds', 'Oil-free roasted crunch'],
    variants: [
      { label: '100g', price: 120, mrp: 150 },
      { label: '200g', price: 260, mrp: 300 },
    ],
    featured: true,
  },
  {
    name: 'Spicy Nuts & Seeds Mixture',
    category: 'roasted',
    tagline: 'Air-roasted peanuts, seeds & broken almonds.',
    description:
      'Air-roasted peanuts, pumpkin seeds, broken almonds, sunflower seeds, raisins and warm spices. Ready-to-eat crunch with zero deep fry.',
    ingredients: ['Peanut', 'Pumpkin Seeds', 'Broken Almond', 'Sunflower Seeds', 'Raisins', 'Spices'],
    badges: [NO_OIL, NO_FRY],
    highlights: ['Air-roasted, never fried', 'Balanced plant protein & fibre', 'Everyday desk-drawer snack'],
    variants: [
      { label: '100g', price: 90, mrp: 110 },
      { label: '200g', price: 180, mrp: 200 },
    ],
    featured: true,
  },
  {
    name: 'Black Raisins and Flax Seeds',
    category: 'roasted',
    tagline: 'Flax seed, raisins & white sesame — no sugar.',
    description:
      'Naturally sweet mix of roasted flax seeds, black raisins and white sesame seeds. Simple, gut-friendly and made with zero added sugar.',
    ingredients: ['Flax Seed', 'Black Raisins', 'White Sesame'],
    badges: [NO_SUGAR, NO_OIL],
    highlights: ['Sweets made of raisins alone', 'Rich in fibre & omega-3 (ALA)', 'No added sugar'],
    variants: [
      { label: '100g', price: 80, mrp: 110 },
      { label: '200g', price: 190 },
    ],
    featured: true,
  },
  {
    name: 'Flax Seed Laddu',
    category: 'laddu',
    tagline: 'Omega-3 laddus, sweetened with raisins & dates.',
    description:
      'Wholesome handcrafted flax seed laddus made without refined sugar or jaggery. Naturally sweet, fibre-rich and filling.',
    ingredients: ['Flax Seed', 'Raisins', 'Dates', 'Almond'],
    badges: [NO_SUGAR, NO_OIL],
    highlights: ['Rich in omega-3 (ALA)', 'High fibre for digestion', 'No added sugar'],
    variants: [{ label: '200g', price: 150, mrp: 190 }],
    featured: true,
  },
  {
    name: 'Green Gram Laddu',
    category: 'laddu',
    tagline: 'Green gram, almond & sunflower seeds.',
    description:
      'Soft laddus crafted with green gram, almonds, sunflower seeds, flax seeds and natural sweetness. Gentle on the gut with zero added sugar.',
    ingredients: ['Green Gram', 'Almond', 'Sunflower Seeds', 'Flax Seed', 'Raisins', 'Dates'],
    badges: [NO_SUGAR, NO_OIL],
    highlights: ['Plant protein from green gram', 'Fibre-rich everyday bite', 'No added sugar'],
    variants: [{ label: '200g', price: 150, mrp: 190 }],
    featured: true,
  },
  {
    name: 'Peanuts Balls with Raisins & Dates',
    category: 'laddu',
    tagline: 'Peanut, sunflower & flax seeds bound by dates.',
    description:
      'Hand-rolled peanut energy balls with sunflower seeds, flax seeds, raisins and soft dates. Sweetened naturally — zero added sugar or oil.',
    ingredients: ['Peanut', 'Seeds', 'Sunflower Seeds', 'Flax Seeds', 'Raisins', 'Dates'],
    badges: [NO_SUGAR, NO_OIL],
    highlights: ['Naturally sweetened by raisins & dates', 'Plant protein & omega-3', 'No added sugar'],
    variants: [
      { label: '100g', price: 75, mrp: 110 },
      { label: '200g', price: 150, mrp: 200 },
    ],
    featured: true,
  },
  {
    name: 'Whole Pepper Cashew',
    category: 'roasted',
    tagline: 'Whole cashews dry-roasted with black pepper.',
    description:
      'Crunchy whole cashews dry-roasted without oil and tossed with freshly cracked black pepper and rock salt.',
    ingredients: ['Whole Cashew', 'Black Pepper', 'Rock Salt'],
    badges: [NO_OIL, NO_FRY, 'High protein'],
    highlights: ['Whole crunchy cashews', 'Freshly cracked black pepper', 'Zero oil, zero deep fry'],
    variants: [{ label: '100g', price: 150, mrp: 180 }],
    featured: true,
  },
  {
    name: 'Roasted and Salted Peanut',
    category: 'roasted',
    tagline: 'Classic dry-roasted peanuts with a light pinch of salt.',
    description:
      'Golden peanuts slow dry-roasted without a drop of oil and lightly seasoned with salt for a crisp, wholesome snack.',
    ingredients: ['Peanut', 'Rock Salt'],
    badges: [NO_OIL, NO_FRY],
    highlights: ['Oil-free slow roast', 'Natural plant protein', '200g value pouch'],
    variants: [{ label: '200g', price: 80, mrp: 100 }],
    featured: true,
  },
];

const slugify = (s) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

async function run() {
  await connectDB();

  await Product.deleteMany({});
  await Product.insertMany(
    products.map((p, i) => ({ ...p, slug: slugify(p.name), sortOrder: i }))
  );
  console.log(`Seeded ${products.length} products (with 100g & 200g variants combined) from WhatsApp catalog`);

  const email = (process.env.ADMIN_EMAIL || 'admin@guthealthfoods.com').toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin ${email} already exists (password left unchanged)`);
  } else {
    await User.create({ email, password: process.env.ADMIN_PASSWORD || 'ChangeMe123!' });
    console.log(`Created admin ${email}`);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
