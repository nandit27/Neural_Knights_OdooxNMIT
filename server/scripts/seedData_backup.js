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
    clerkId: "user_2abc123def456",
    username: "ecowarrior23",
    email: "eco.warrior@email.com",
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
  },
  {
    clerkId: "user_3def456ghi789",
    username: "vintagelover",
    email: "vintage.lover@email.com",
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
  },
  {
    clerkId: "user_4ghi789jkl012",
    username: "techrecycler",
    email: "tech.recycler@email.com",
    firstName: "Sarah",
    lastName: "Kim",
    bio: "Electronics enthusiast helping devices find new homes instead of landfills.",
    profileImage:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face",
    phone: "+1-555-0125",
    address: {
      street: "789 Tech Boulevard",
      city: "Austin",
      state: "TX",
      zipCode: "78701",
      country: "USA",
    },
    rating: 4.9,
    totalRatings: 42,
  },
  {
    clerkId: "user_5jkl012mno345",
    username: "fashionforward",
    email: "fashion.forward@email.com",
    firstName: "Luna",
    lastName: "Rodriguez",
    bio: "Sustainable fashion advocate. Pre-loved clothes with style!",
    profileImage:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face",
    phone: "+1-555-0126",
    address: {
      street: "321 Fashion Drive",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      country: "USA",
    },
    rating: 4.7,
    totalRatings: 33,
  },
  {
    clerkId: "user_6mno345pqr678",
    username: "homefinds",
    email: "home.finds@email.com",
    firstName: "David",
    lastName: "Chen",
    bio: "Home decor enthusiast sharing beautiful pre-owned pieces.",
    profileImage:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
    phone: "+1-555-0127",
    address: {
      street: "654 Home Lane",
      city: "Seattle",
      state: "WA",
      zipCode: "98101",
      country: "USA",
    },
    rating: 4.5,
    totalRatings: 29,
  },
];

const sampleProducts = [
  {
    title: "Vintage Polaroid Camera",
    description:
      "Beautiful vintage Polaroid camera in excellent working condition. Comes with original leather case and instruction manual. Perfect for analog photography enthusiasts!",
    category: "electronics",
    price: 125.0,
    condition: "good",
    brand: "Polaroid",
    model: "SX-70",
    yearOfManufacture: 1975,
    material: "Plastic and Metal",
    color: "Brown",
    originalPackaging: false,
    manualIncluded: true,
    workingConditionDescription:
      "All functions work perfectly. Tested with film.",
    images: [
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1516834474-48c0abc2a902?w=400&h=400&fit=crop",
    ],
    tags: ["vintage", "camera", "polaroid", "analog", "photography"],
    isNegotiable: true,
    location: "Portland, OR",
    views: 145,
    likes: [],
  },
  {
    title: 'MacBook Pro 13" 2019',
    description:
      "Well-maintained MacBook Pro 13-inch from 2019. Intel Core i5 processor, 8GB RAM, 256GB SSD. Minor cosmetic wear but runs perfectly. Great for students or professionals.",
    category: "electronics",
    price: 850.0,
    condition: "good",
    brand: "Apple",
    model: 'MacBook Pro 13"',
    yearOfManufacture: 2019,
    material: "Aluminum",
    color: "Space Gray",
    originalPackaging: true,
    manualIncluded: true,
    workingConditionDescription: "Runs macOS perfectly, battery health at 87%",
    images: [
      "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop",
    ],
    tags: ["laptop", "macbook", "apple", "computer", "work"],
    isNegotiable: true,
    location: "Austin, TX",
    views: 289,
    likes: [],
  },
  {
    title: "Vintage Levi's 501 Jeans",
    description:
      "Classic vintage Levi's 501 jeans in excellent condition. Size 32x34. Perfect fade and no holes or stains. A timeless piece for any wardrobe.",
    category: "clothing",
    price: 45.0,
    condition: "like-new",
    brand: "Levi's",
    model: "501",
    yearOfManufacture: 1995,
    material: "100% Cotton Denim",
    color: "Blue",
    workingConditionDescription: "No wear, perfect condition",
    images: [
      "https://images.unsplash.com/photo-1542272454315-7ad8f7e3e7d4?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=400&fit=crop",
    ],
    tags: ["jeans", "levis", "vintage", "denim", "fashion"],
    isNegotiable: false,
    location: "Denver, CO",
    views: 98,
    likes: [],
  },
  {
    title: "Mid-Century Modern Coffee Table",
    description:
      "Beautiful mid-century modern coffee table with walnut finish. Some minor scratches but overall in great condition. Perfect centerpiece for any living room.",
    category: "home-garden",
    price: 35.0,
    condition: "good",
    brand: "West Elm",
    yearOfManufacture: 2018,
    dimensions: {
      length: 120,
      width: 60,
      height: 45,
      unit: "cm",
    },
    material: "Walnut Wood",
    color: "Walnut Brown",
    workingConditionDescription:
      "Sturdy and functional, minor surface scratches",
    images: [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop",
    ],
    tags: ["furniture", "coffee table", "mid-century", "walnut", "home decor"],
    isNegotiable: true,
    location: "Boston, MA",
    views: 76,
    likes: [],
  },
  {
    title: "The Complete Harry Potter Book Set",
    description:
      "Complete set of Harry Potter books by J.K. Rowling. All 7 books in hardcover. Some shelf wear but pages are in excellent condition. Perfect for any Potter fan!",
    category: "books",
    price: 45.0,
    condition: "good",
    brand: "Scholastic",
    material: "Paper/Hardcover",
    color: "Various",
    workingConditionDescription: "All pages intact, minor cover wear",
    images: [
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
    ],
    tags: ["books", "harry potter", "hardcover", "complete set", "reading"],
    isNegotiable: false,
    location: "San Francisco, CA",
    views: 134,
    likes: [],
  },
  {
    title: "Nintendo Switch Console",
    description:
      "Nintendo Switch console in great condition. Comes with Joy-Con controllers, dock, and charger. Light use, no scratches on screen. Perfect for gaming on the go!",
    category: "toys",
    price: 225.0,
    condition: "like-new",
    brand: "Nintendo",
    model: "Switch",
    yearOfManufacture: 2021,
    material: "Plastic",
    color: "Neon Blue/Red",
    originalPackaging: true,
    manualIncluded: true,
    workingConditionDescription:
      "Perfect working condition, battery life excellent",
    images: [
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400&h=400&fit=crop",
    ],
    tags: ["nintendo", "switch", "gaming", "console", "handheld"],
    isNegotiable: true,
    location: "Miami, FL",
    views: 267,
    likes: [],
  },
  {
    title: "Patagonia Fleece Jacket",
    description:
      "Cozy Patagonia fleece jacket in forest green. Size Medium. Excellent condition with no stains or tears. Perfect for outdoor activities and cold weather.",
    category: "clothing",
    price: 65.0,
    condition: "like-new",
    brand: "Patagonia",
    yearOfManufacture: 2022,
    material: "Polyester Fleece",
    color: "Forest Green",
    workingConditionDescription: "Like new condition, worn only a few times",
    images: [
      "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop",
    ],
    tags: ["jacket", "patagonia", "fleece", "outdoor", "hiking"],
    isNegotiable: false,
    location: "Seattle, WA",
    views: 89,
    likes: [],
  },
  {
    title: "Ceramic Plant Pot Set",
    description:
      "Set of 3 beautiful ceramic plant pots in different sizes. White with minimalist design. Perfect for indoor plants. One small chip on the largest pot but otherwise excellent.",
    category: "home-garden",
    price: 28.0,
    condition: "good",
    material: "Ceramic",
    color: "White",
    workingConditionDescription: "Small chip on largest pot, others perfect",
    images: [
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400&h=400&fit=crop",
    ],
    tags: ["plant pots", "ceramic", "home decor", "plants", "set"],
    isNegotiable: true,
    location: "Nashville, TN",
    views: 45,
    likes: [],
  },
  {
    title: "Professional Hair Dryer",
    description:
      "Professional grade hair dryer with multiple heat and speed settings. Barely used, works perfectly. Comes with diffuser and concentrator attachments.",
    category: "health-beauty",
    price: 80.0,
    condition: "like-new",
    brand: "Dyson",
    model: "Supersonic",
    material: "Plastic and Metal",
    color: "Pink/Rose Gold",
    originalPackaging: true,
    manualIncluded: true,
    workingConditionDescription: "Perfect working condition, like new",
    images: [
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop",
    ],
    tags: ["hair dryer", "dyson", "beauty", "professional", "styling"],
    isNegotiable: true,
    location: "Chicago, IL",
    views: 156,
    likes: [],
  },
  {
    title: "Acoustic Guitar - Yamaha FG800",
    description:
      "Beautiful Yamaha FG800 acoustic guitar in excellent condition. Perfect for beginners or experienced players. Includes soft case and extra strings. Great sound quality.",
    category: "musical-instruments",
    price: 180.0,
    condition: "excellent",
    brand: "Yamaha",
    model: "FG830",
    yearOfManufacture: 2020,
    material: "Solid Sitka Spruce Top",
    color: "Natural",
    originalPackaging: false,
    manualIncluded: false,
    workingConditionDescription:
      "Excellent sound quality, no buzzing or issues",
    images: [
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=400&h=400&fit=crop",
    ],
    tags: ["guitar", "yamaha", "acoustic", "music", "instrument"],
    isNegotiable: true,
    location: "Los Angeles, CA",
    views: 123,
    likes: [],
  },
];

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/ecofinds",
    );
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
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
    console.log("🧹 Cleared existing data");
  } catch (error) {
    console.error("❌ Error clearing data:", error);
  }
};

// Seed users
const seedUsers = async () => {
  try {
    const users = await User.insertMany(sampleUsers);
    console.log(`👤 Created ${users.length} sample users`);
    return users;
  } catch (error) {
    console.error("❌ Error seeding users:", error);
    return [];
  }
};

// Seed products
const seedProducts = async (users) => {
  try {
    const productsWithSellers = sampleProducts.map((product, index) => ({
      ...product,
      seller: users[index % users.length]._id, // Rotate through users
      likes: users
        .slice(0, Math.floor(Math.random() * 3) + 1)
        .map((user) => user._id), // Random likes
    }));

    const products = await Product.insertMany(productsWithSellers);
    console.log(`📦 Created ${products.length} sample products`);
    return products;
  } catch (error) {
    console.error("❌ Error seeding products:", error);
    return [];
  }
};

// Seed sample carts
const seedCarts = async (users, products) => {
  try {
    const sampleCarts = [];

    // Create carts for first 2 users
    for (let i = 0; i < Math.min(2, users.length); i++) {
      const user = users[i];
      const userProducts = products.filter(
        (p) => p.seller.toString() !== user._id.toString(),
      );
      const cartProducts = userProducts.slice(
        0,
        Math.floor(Math.random() * 3) + 1,
      );

      const cartItems = cartProducts.map((product) => ({
        product: product._id,
        quantity: Math.floor(Math.random() * 2) + 1,
        price: product.price,
        addedAt: new Date(),
      }));

      const totalItems = cartItems.reduce(
        (sum, item) => sum + item.quantity,
        0,
      );
      const totalPrice = cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );

      sampleCarts.push({
        user: user._id,
        items: cartItems,
        totalItems,
        totalPrice,
        isActive: true,
      });
    }

    if (sampleCarts.length > 0) {
      const carts = await Cart.insertMany(sampleCarts);
      console.log(`🛒 Created ${carts.length} sample carts`);
      return carts;
    }

    return [];
  } catch (error) {
    console.error("❌ Error seeding carts:", error);
    return [];
  }
};

// Seed sample purchases
const seedPurchases = async (users, products) => {
  try {
    const samplePurchases = [];

    // Create some sample purchases
    for (let i = 0; i < Math.min(3, users.length - 1); i++) {
      const buyer = users[i];
      const seller = users[i + 1];
      const product = products.find(
        (p) => p.seller.toString() === seller._id.toString(),
      );

      if (product) {
        const purchase = {
          buyer: buyer._id,
          seller: seller._id,
          items: [
            {
              product: product._id,
              title: product.title,
              price: product.price,
              quantity: 1,
              condition: product.condition,
              images: product.images,
              category: product.category,
            },
          ],
          totalAmount: product.price,
          totalItems: 1,
          status: ["completed", "delivered", "shipped"][
            Math.floor(Math.random() * 3)
          ],
          paymentMethod: "cash",
          paymentStatus: "paid",
          timeline: [
            {
              status: "pending",
              timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
              note: "Purchase created",
              updatedBy: buyer._id,
            },
            {
              status: "completed",
              timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
              note: "Order completed successfully",
              updatedBy: seller._id,
            },
          ],
          rating: {
            buyerRating: {
              score: Math.floor(Math.random() * 2) + 4, // 4 or 5 stars
              review: "Great seller, item exactly as described!",
              date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
            },
          },
          completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        };

        samplePurchases.push(purchase);
      }
    }

    if (samplePurchases.length > 0) {
      const purchases = await Purchase.insertMany(samplePurchases);
      console.log(`💳 Created ${purchases.length} sample purchases`);
      return purchases;
    }

    return [];
  } catch (error) {
    console.error("❌ Error seeding purchases:", error);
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
  } catch (error) {
    console.error("❌ Error during seeding:", error);
  } finally {
    await mongoose.connection.close();
    console.log("📪 Database connection closed");
    process.exit(0);
  }
};

// Run the seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}

export default seedDatabase;
