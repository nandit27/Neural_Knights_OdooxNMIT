import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "electronics",
        "clothing",
        "home-garden",
        "books",
        "sports",
        "toys",
        "automotive",
        "health-beauty",
        "jewelry",
        "art-collectibles",
        "musical-instruments",
        "other",
      ],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      min: 0,
    },
    condition: {
      type: String,
      required: true,
      enum: ["new", "like-new", "excellent", "good", "fair", "poor"],
    },
    images: [
      {
        type: String,
        default: "https://via.placeholder.com/400x300?text=Product+Image",
      },
    ],
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "sold", "inactive", "pending"],
      default: "active",
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    brand: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    model: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    yearOfManufacture: {
      type: Number,
      min: 1900,
      max: new Date().getFullYear(),
    },
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      unit: {
        type: String,
        enum: ["cm", "inch", "mm"],
        default: "cm",
      },
    },
    weight: {
      value: Number,
      unit: {
        type: String,
        enum: ["kg", "g", "lb", "oz"],
        default: "kg",
      },
    },
    material: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    color: {
      type: String,
      trim: true,
      maxlength: 30,
    },
    originalPackaging: {
      type: Boolean,
      default: false,
    },
    manualIncluded: {
      type: Boolean,
      default: false,
    },
    workingConditionDescription: {
      type: String,
      maxlength: 500,
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    views: {
      type: Number,
      default: 0,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index: true,
      },
    ],
    isNegotiable: {
      type: Boolean,
      default: true,
    },
    location: {
      type: String,
      trim: true,
    },
    shippingOptions: {
      pickup: {
        type: Boolean,
        default: true,
      },
      shipping: {
        type: Boolean,
        default: false,
      },
      shippingCost: {
        type: Number,
        default: 0,
      },
    },
    featured: {
      type: Boolean,
      default: false,
    },
    soldQuantity: {
      type: Number,
      default: 0,
    },
    isLiked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Indexes for better query performance
productSchema.index({ seller: 1 });
productSchema.index({ category: 1 });
productSchema.index({ status: 1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ featured: 1 });
productSchema.index({ title: "text", description: "text", tags: "text" });

// Compound indexes
productSchema.index({ category: 1, status: 1 });
productSchema.index({ seller: 1, status: 1 });
productSchema.index({ price: 1, status: 1 });

// Virtual for like count
productSchema.virtual("likeCount").get(function () {
  return this.likes ? this.likes.length : 0;
});

// Virtual for availability
productSchema.virtual("isAvailable").get(function () {
  return this.status === "active" && this.quantity > this.soldQuantity;
});

// Instance methods
productSchema.methods.incrementViews = function () {
  this.views += 1;
  return this.save();
};

productSchema.methods.toggleLike = function (userId) {
  const userIndex = this.likes.indexOf(userId);
  if (userIndex > -1) {
    this.likes.splice(userIndex, 1);
    return { isLiked: false, likeCount: this.likes.length };
  } else {
    this.likes.push(userId);
    return { isLiked: true, likeCount: this.likes.length };
  }
};

productSchema.methods.markAsSold = function (quantity = 1) {
  this.soldQuantity += quantity;
  if (this.soldQuantity >= this.quantity) {
    this.status = "sold";
  }
  return this.save();
};

productSchema.methods.updateQuantity = function (newQuantity) {
  this.quantity = newQuantity;
  if (this.soldQuantity >= this.quantity) {
    this.status = "sold";
  } else if (this.status === "sold" && this.soldQuantity < this.quantity) {
    this.status = "active";
  }
  return this.save();
};

// Static methods
productSchema.statics.findAvailable = function () {
  return this.find({ status: "active" });
};

productSchema.statics.findByCategory = function (category) {
  return this.find({ category, status: "active" });
};

productSchema.statics.findBySeller = function (sellerId) {
  return this.find({ seller: sellerId });
};

productSchema.statics.findFeatured = function (limit = 8) {
  return this.find({
    status: "active",
    featured: true,
  })
    .limit(limit)
    .sort({ createdAt: -1 });
};

productSchema.statics.searchProducts = function (query, filters = {}) {
  const searchQuery = {
    status: "active",
    ...filters,
  };

  if (query && query.trim()) {
    searchQuery.$or = [
      { title: { $regex: query, $options: "i" } },
      { description: { $regex: query, $options: "i" } },
      { tags: { $in: [new RegExp(query, "i")] } },
      { brand: { $regex: query, $options: "i" } },
    ];
  }

  return this.find(searchQuery);
};

productSchema.statics.getCategories = function () {
  return this.distinct("category", { status: "active" });
};

productSchema.statics.getPriceRange = function (category = null) {
  const match = { status: "active" };
  if (category) {
    match.category = category;
  }

  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        minPrice: { $min: "$price" },
        maxPrice: { $max: "$price" },
        avgPrice: { $avg: "$price" },
      },
    },
  ]);
};

// Pre-save middleware
productSchema.pre("save", function (next) {
  // Auto-generate tags from title and description if not provided
  if (
    (!this.tags || this.tags.length === 0) &&
    (this.isModified("title") || this.isModified("description"))
  ) {
    const text =
      `${this.title} ${this.description} ${this.brand || ""}`.toLowerCase();
    const words = text.match(/\b\w{3,}\b/g) || [];
    this.tags = [...new Set(words)].slice(0, 10); // Limit to 10 unique tags
  }

  // Ensure soldQuantity doesn't exceed quantity
  if (this.soldQuantity > this.quantity) {
    this.soldQuantity = this.quantity;
  }

  // Auto-update status based on quantity
  if (this.soldQuantity >= this.quantity && this.status === "active") {
    this.status = "sold";
  }

  next();
});

// Pre-find middleware to populate seller info when needed
productSchema.pre(/^find/, function () {
  // Only populate if explicitly requested to avoid performance issues
  if (this.getOptions().populate) {
    this.populate("seller", "firstName lastName profileImage rating");
  }
});

export default mongoose.model("Product", productSchema);
