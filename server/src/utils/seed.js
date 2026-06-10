import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { slugify } from './slugify.js';

const seedData = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany(),
    Category.deleteMany(),
    Product.deleteMany(),
    Coupon.deleteMany(),
  ]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@shopsphere.com',
    password: 'admin123',
    role: 'admin',
    isVerified: true,
  });

  const vendor = await User.create({
    name: 'Tech Vendor',
    email: 'vendor@shopsphere.com',
    password: 'vendor123',
    role: 'vendor',
    isVerified: true,
    vendorProfile: {
      storeName: 'TechHub Store',
      storeDescription: 'Premium electronics and gadgets',
      isApproved: true,
    },
  });

  await User.create({
    name: 'John Doe',
    email: 'user@shopsphere.com',
    password: 'user123',
    role: 'user',
    isVerified: true,
  });

  const categories = await Category.insertMany([
    { name: 'Electronics', slug: 'electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400', order: 1 },
    { name: 'Fashion', slug: 'fashion', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400', order: 2 },
    { name: 'Home & Living', slug: 'home-living', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400', order: 3 },
    { name: 'Sports', slug: 'sports', image: 'https://images.unsplash.com/photo-1461896836934-ff08ba4351d0?w=400', order: 4 },
    { name: 'Books', slug: 'books', image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400', order: 5 },
    { name: 'Beauty', slug: 'beauty', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400', order: 6 },
  ]);

  const productsData = [
    { name: 'Wireless Bluetooth Headphones', price: 2999, comparePrice: 4999, category: 0, isFeatured: true, isBestSeller: true },
    { name: 'Smart Watch Pro', price: 8999, comparePrice: 12999, category: 0, isFeatured: true, isNewArrival: true },
    { name: 'Premium Leather Jacket', price: 5999, comparePrice: 8999, category: 1, isBestSeller: true },
    { name: 'Running Shoes Ultra', price: 3499, comparePrice: 5499, category: 3, isFeatured: true },
    { name: 'Modern Desk Lamp', price: 1499, comparePrice: 2499, category: 2, isNewArrival: true },
    { name: 'Organic Face Cream', price: 899, comparePrice: 1299, category: 5, isBestSeller: true },
    { name: 'Programming Masterclass Book', price: 599, comparePrice: 999, category: 4, isNewArrival: true },
    { name: '4K Webcam HD', price: 4499, comparePrice: 6999, category: 0, isFeatured: true },
    { name: 'Cotton T-Shirt Pack', price: 1299, comparePrice: 1999, category: 1, isBestSeller: true },
    { name: 'Yoga Mat Premium', price: 999, comparePrice: 1599, category: 3, isNewArrival: true },
    { name: 'Smart Home Speaker', price: 3999, comparePrice: 5999, category: 0, isBestSeller: true },
    { name: 'Ceramic Plant Pot Set', price: 799, comparePrice: 1299, category: 2, isFeatured: true },
  ];

  const productImages = [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600',
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600',
    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',
    'https://images.unsplash.com/photo-1587826080692-f439cd0eae37?w=600',
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
    'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600',
    'https://images.unsplash.com/photo-1543512214-318c7553f230?w=600',
    'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600',
  ];

  const products = productsData.map((p, i) => ({
    name: p.name,
    slug: slugify(p.name),
    description: `High-quality ${p.name} with premium features and excellent build quality. Perfect for everyday use with outstanding performance and durability.`,
    shortDescription: `Premium ${p.name.split(' ').slice(-2).join(' ')}`,
    brand: 'ShopSphere',
    category: categories[p.category]._id,
    vendor: vendor._id,
    price: p.price,
    comparePrice: p.comparePrice,
    images: [productImages[i], productImages[(i + 1) % productImages.length]],
    stock: Math.floor(Math.random() * 100) + 10,
    variants: [
      { size: 'S', color: 'Black', price: p.price, stock: 20 },
      { size: 'M', color: 'White', price: p.price, stock: 30 },
      { size: 'L', color: 'Blue', price: p.price + 200, stock: 15 },
    ],
    ratings: 4 + Math.random(),
    numReviews: Math.floor(Math.random() * 50) + 5,
    isFeatured: p.isFeatured || false,
    isBestSeller: p.isBestSeller || false,
    isNewArrival: p.isNewArrival || false,
    sold: Math.floor(Math.random() * 200),
    tags: ['premium', 'bestseller'],
  }));

  await Product.insertMany(products);

  await Coupon.create({
    code: 'WELCOME10',
    description: '10% off on your first order',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 500,
    maxDiscount: 500,
    usageLimit: 1000,
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  });

  console.log('Database seeded successfully!');
  console.log('Admin: admin@shopsphere.com / admin123');
  console.log('Vendor: vendor@shopsphere.com / vendor123');
  console.log('User: user@shopsphere.com / user123');

  await mongoose.connection.close();
  process.exit(0);
};

seedData().catch((err) => {
  console.error(err);
  process.exit(1);
});
