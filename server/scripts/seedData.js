import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";
import Purchase from "../models/Purchase.js";

// Load environment variables
dotenv.config();

// Sample data
const sampleUsers = [
  {
    username: "ecowarrior23",
    email: "eco.warrior@email.com",
    password: "password123",
    firstName: "Emma",
    lastName: "Green",
    bio: "Passionate about sustainable living and finding great second-hand treasures!",
    profileImage:
      "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face",
    phone: "+1-555-0123",
    address: {
      street: "123 Eco Street",
      city: "San Francisco",
      state: "CA",
      zipCode: "94102",
      country: "USA",
    },
    rating: 4.8,
    totalRatings: 25,
    isEmailVerified: true,
  },
  {
    username: "vintagelover",
    email: "vintage.lover@email.com",
    password: "password123",
    firstName: "Marcus",
    lastName: "Thompson",
    bio: "Collector of vintage items and antiques. Selling my curated finds!",
    profileImage:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face",
    phone: "+1-555-0124",
    address: {
      street: "456 Vintage Ave",
      city: "Portland",
      state: "OR",
      zipCode: "97205",
      country: "USA",
    },
    rating: 4.6,
    totalRatings: 18,
    isEmailVerified: true,
  },
  {
    username: "techsaver",
    email: "tech.saver@email.com",
    password: "password123",
    firstName: "Alex",
    lastName: "Chen",
    bio: "Tech enthusiast selling refurbished electronics and gadgets.",
    profileImage:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
    phone: "+1-555-0125",
    address: {
      street: "789 Tech Blvd",
      city: "Austin",
      state: "TX",
      zipCode: "73301",
      country: "USA",
    },
    rating: 4.9,
    totalRatings: 42,
    isEmailVerified: true,
  },
  {
    username: "greenliving",
    email: "green.living@email.com",
    password: "password123",
    firstName: "Sarah",
    lastName: "Johnson",
    bio: "Promoting sustainable living through quality second-hand goods.",
    profileImage:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face",
    phone: "+1-555-0126",
    address: {
      street: "321 Green Way",
      city: "Seattle",
      state: "WA",
      zipCode: "98101",
      country: "USA",
    },
    rating: 4.7,
    totalRatings: 31,
    isEmailVerified: true,
  },
  {
    username: "bookworm42",
    email: "book.worm@email.com",
    password: "password123",
    firstName: "David",
    lastName: "Wilson",
    bio: "Bibliophile with a huge collection of books to share with fellow readers.",
    profileImage:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face",
    phone: "+1-555-0127",
    address: {
      street: "654 Library Lane",
      city: "Boston",
      state: "MA",
      zipCode: "02101",
      country: "USA",
    },
    rating: 4.5,
    totalRatings: 23,
    isEmailVerified: true,
  },
  {
    username: "demo",
    email: "demo@ecofinds.com",
    password: "demo123",
    firstName: "Demo",
    lastName: "User",
    bio: "Demo account for testing EcoFinds marketplace.",
    profileImage:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop&crop=face",
    phone: "+1-555-0100",
    address: {
      street: "100 Demo Street",
      city: "Demo City",
      state: "DC",
      zipCode: "12345",
      country: "USA",
    },
    rating: 5.0,
    totalRatings: 1,
    isEmailVerified: true,
  },
];

const sampleProducts = [
  {
    title: "Vintage Leather Jacket",
    description:
      "Classic brown leather jacket in excellent condition. Perfect for fall and winter. Genuine leather with minimal wear.",
    category: "clothing",
    price: 89.99,
    originalPrice: 250.0,
    condition: "excellent",
    brand: "Wilson's Leather",
    yearOfManufacture: 2018,
    color: "Brown",
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1594633313593-bab3825d0caf?w=400&h=400&fit=crop",
    ],
    location: "San Francisco, CA",
    tags: ["vintage", "leather", "jacket", "brown", "winter"],
    views: 45,
    featured: true,
  },
  {
    title: "iPhone 12 Pro - Unlocked",
    description:
      "iPhone 12 Pro 128GB in Pacific Blue. Excellent condition with original box and charger. Battery health 89%.",
    category: "electronics",
    price: 599.99,
    originalPrice: 999.0,
    condition: "excellent",
    brand: "Apple",
    model: "iPhone 12 Pro",
    yearOfManufacture: 2020,
    color: "Pacific Blue",
    images: [
      "https://images.unsplash.com/photo-1605787020600-b9ebd5df1d07?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop",
    ],
    location: "Portland, OR",
    tags: ["iphone", "apple", "smartphone", "unlocked", "blue"],
    views: 123,
    featured: true,
  },
  {
    title: "Antique Oak Dining Table",
    description:
      "Beautiful solid oak dining table from the 1960s. Seats 6 people comfortably. Some minor scratches but structurally perfect.",
    category: "home-garden",
    price: 450.0,
    condition: "good",
    brand: "Craftsman",
    yearOfManufacture: 1965,
    material: "Oak Wood",
    dimensions: {
      length: 180,
      width: 90,
      height: 75,
      unit: "cm",
    },
    color: "Natural Wood",
    images: [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop",
    ],
    location: "Austin, TX",
    tags: ["antique", "dining", "table", "oak", "vintage"],
    views: 67,
    featured: false,
  },
  {
    title: "The Great Gatsby - First Edition",
    description:
      "1925 first edition of The Great Gatsby by F. Scott Fitzgerald. Rare collectible in very good condition.",
    category: "books",
    price: 2500.0,
    condition: "good",
    yearOfManufacture: 1925,
    images: [
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=400&fit=crop",
    ],
    location: "Seattle, WA",
    tags: ["book", "first-edition", "gatsby", "fitzgerald", "rare"],
    views: 89,
    featured: true,
  },
  {
    title: "Professional Tennis Racket",
    description:
      "Wilson Pro Staff tennis racket, barely used. Perfect for intermediate to advanced players. Grip size 4 3/8.",
    category: "sports",
    price: 125.0,
    originalPrice: 200.0,
    condition: "like-new",
    brand: "Wilson",
    model: "Pro Staff",
    color: "Black/Red",
    images: [
      "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop",
    ],
    location: "Boston, MA",
    tags: ["tennis", "racket", "wilson", "sports", "professional"],
    views: 34,
    featured: false,
  },
  {
    title: "Vintage Camera Collection",
    description:
      "Collection of 3 vintage film cameras including Canon AE-1, Pentax K1000, and Nikon FM. All in working condition.",
    category: "electronics",
    price: 350.0,
    condition: "good",
    brand: "Various",
    yearOfManufacture: 1978,
    images: [
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop",
    ],
    location: "San Francisco, CA",
    tags: ["camera", "vintage", "film", "canon", "nikon", "pentax"],
    views: 78,
    featured: false,
  },
];

// Database connection
const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/ecofinds",
    );
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
};

// Clear existing data
const clearData = async () => {
  try {
    await User.deleteMany({});
    await Product.deleteMany({});
    await Cart.deleteMany({});
    await Purchase.deleteMany({});
    console.log("🗑️  Existing data cleared");
  } catch (error) {
    console.error("❌ Error clearing data:", error);
  }
};

// Seed users
const seedUsers = async () => {
  try {
    const users = [];

    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      users.push(user);
    }

    console.log(`👥 Created ${users.length} users`);
    return users;
  } catch (error) {
    console.error("❌ Error creating users:", error);
    return [];
  }
};

// Seed products
const seedProducts = async (users) => {
  try {
    const products = [];

    for (let i = 0; i < sampleProducts.length; i++) {
      const productData = {
        ...sampleProducts[i],
        seller: users[i % users.length]._id,
        status: "active",
      };

      const product = new Product(productData);
      await product.save();
      products.push(product);
    }

    console.log(`📦 Created ${products.length} products`);
    return products;
  } catch (error) {
    console.error("❌ Error creating products:", error);
    return [];
  }
};

// Seed carts (add some products to user carts)
const seedCarts = async (users, products) => {
  try {
    const carts = [];

    // Create carts for first 3 users
    for (let i = 0; i < Math.min(3, users.length); i++) {
      const cartProducts = products.slice(i * 2, i * 2 + 2).map((product) => ({
        product: product._id,
        quantity: 1,
        addedAt: new Date(),
      }));

      if (cartProducts.length > 0) {
        const cart = new Cart({
          user: users[i]._id,
          products: cartProducts,
          totalItems: cartProducts.length,
          totalPrice: cartProducts.reduce((sum, item) => {
            const product = products.find((p) => p._id.equals(item.product));
            return sum + (product ? product.price : 0);
          }, 0),
        });

        await cart.save();
        carts.push(cart);
      }
    }

    console.log(`🛒 Created ${carts.length} carts`);
    return carts;
  } catch (error) {
    console.error("❌ Error creating carts:", error);
    return [];
  }
};

// Seed purchases (create some purchase history)
const seedPurchases = async (users, products) => {
  try {
    const purchases = [];

    // Create some purchases for the first few users
    for (let i = 0; i < Math.min(3, users.length); i++) {
      const purchaseProducts = products.slice(i, i + 1).map((product) => ({
        product: product._id,
        quantity: 1,
        price: product.price,
        seller: product.seller,
      }));

      if (purchaseProducts.length > 0) {
        const totalAmount = purchaseProducts.reduce(
          (sum, item) => sum + item.price,
          0,
        );

        const purchase = new Purchase({
          buyer: users[i]._id,
          products: purchaseProducts,
          totalAmount,
          status: "delivered",
          shippingAddress: users[i].address,
          paymentMethod: "credit_card",
          orderDate: new Date(
            Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
          ), // Random date within last 30 days
          deliveryDate: new Date(
            Date.now() - Math.random() * 15 * 24 * 60 * 60 * 1000,
          ), // Random date within last 15 days
        });

        await purchase.save();
        purchases.push(purchase);
      }
    }

    console.log(`💳 Created ${purchases.length} purchases`);
    return purchases;
  } catch (error) {
    console.error("❌ Error creating purchases:", error);
    return [];
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log("🌱 Starting database seeding...");

    await connectDB();
    await clearData();

    const users = await seedUsers();
    if (users.length === 0) {
      console.error("❌ No users created, stopping seeding process");
      return;
    }

    const products = await seedProducts(users);
    if (products.length === 0) {
      console.error("❌ No products created, stopping seeding process");
      return;
    }

    const carts = await seedCarts(users, products);
    const purchases = await seedPurchases(users, products);

    console.log("🎉 Database seeding completed successfully!");
    console.log(`📊 Summary:`);
    console.log(`   • Users: ${users.length}`);
    console.log(`   • Products: ${products.length}`);
    console.log(`   • Carts: ${carts.length}`);
    console.log(`   • Purchases: ${purchases.length}`);

    console.log("\n🔐 Demo Accounts:");
    console.log(`   • Email: demo@ecofinds.com | Password: demo123`);
    console.log(`   • Email: eco.warrior@email.com | Password: password123`);
    console.log(`   • Email: vintage.lover@email.com | Password: password123`);
    console.log(`   • Email: tech.saver@email.com | Password: password123`);
  } catch (error) {
    console.error("❌ Error during seeding:", error);
  } finally {
    await mongoose.connection.close();
    console.log("📪 Database connection closed");
    process.exit(0);
  }
};

// Run the seeding if this file is executed directly
if (process.argv[1].includes("seedData.js")) {
  seedDatabase();
}

export default seedDatabase;
