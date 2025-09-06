import express from "express";
import { body, validationResult } from "express-validator";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { auth, optionalAuth } from "../middleware/auth.js";

const router = express.Router();

// GET /api/products - Get all products with filtering, search, and pagination
router.get("/", optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      minPrice,
      maxPrice,
      condition,
      sortBy = "createdAt",
      sortOrder = "desc",
      sellerId,
    } = req.query;
    console.log(req.query);
    // Build filter object
    const filter = { status: "active" };

    if (category && category !== "all") {
      filter.category = category;
    }

    if (sellerId) {
      filter.seller = sellerId;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    if (condition) {
      filter.condition = condition;
    }

    // Handle search
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    // Calculate skip value for pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === "asc" ? 1 : -1;

    // Execute query
    const products = await Product.find(filter)
      .populate("seller", "username profileImage rating totalRatings")
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
    console.log(products);
    // Get total count for pagination
    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / parseInt(limit));

    // Add like status for authenticated users
    if (req.user) {
      const userId = req.user._id;
      products.forEach((product) => {
        product.isLiked = product.likes
          ? product.likes.some((like) => like.toString() === userId.toString())
          : false;
        product.likeCount = product.likes ? product.likes.length : 0;
      });
    } else {
      products.forEach((product) => {
        product.isLiked = false;
        product.likeCount = product.likes ? product.likes.length : 0;
      });
    }
    console.log(products);
    res.json({
      success: true,
      data: products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalProducts,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
});

// GET /api/products/categories - Get all categories with product counts
router.get("/categories", async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: { status: "active" } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const formattedCategories = categories.map((cat) => ({
      name: cat._id,
      count: cat.count,
    }));

    res.json({
      success: true,
      data: formattedCategories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
      error: error.message,
    });
  }
});

// GET /api/products/featured - Get featured/popular products
router.get("/featured", optionalAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 8;

    // Get products with most views and likes
    const products = await Product.find({ status: "active" })
      .populate("seller", "username profileImage rating totalRatings")
      .sort({ views: -1, "likes.length": -1, createdAt: -1 })
      .limit(limit)
      .lean();

    // Add like status for authenticated users
    if (req.user) {
      const userId = req.user._id;
      products.forEach((product) => {
        product.isLiked = product.likes
          ? product.likes.some((like) => like.toString() === userId.toString())
          : false;
        product.likeCount = product.likes ? product.likes.length : 0;
      });
    } else {
      products.forEach((product) => {
        product.isLiked = false;
        product.likeCount = product.likes ? product.likes.length : 0;
      });
    }

    res.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("Get featured products error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch featured products",
      error: error.message,
    });
  }
});

// GET /api/products/:id - Get single product by ID
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("seller", "username profileImage rating totalRatings createdAt")
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Increment views (don't count seller's own views)
    if (
      !req.user ||
      req.user._id.toString() !== product.seller._id.toString()
    ) {
      await Product.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
      product.views += 1;
    }

    // Add like status for authenticated users
    if (req.user) {
      product.isLiked = product.likes
        ? product.likes.some(
            (like) => like.toString() === req.user._id.toString(),
          )
        : false;
    } else {
      product.isLiked = false;
    }

    product.likeCount = product.likes ? product.likes.length : 0;

    // Get related products
    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      status: "active",
    })
      .populate("seller", "username profileImage")
      .limit(4)
      .lean();

    res.json({
      success: true,
      data: {
        product,
        relatedProducts,
      },
    });
  } catch (error) {
    console.error("Get product error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
});

// POST /api/products - Create a new product
router.post(
  "/",
  auth,
  [
    body("title")
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage("Title must be 3-100 characters"),
    body("description")
      .trim()
      .isLength({ min: 10, max: 1000 })
      .withMessage("Description must be 10-1000 characters"),
    body("category")
      .isIn([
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
      ])
      .withMessage("Invalid category"),
    body("price")
      .isFloat({ min: 0 })
      .withMessage("Price must be a positive number"),
    body("condition")
      .isIn(["new", "like-new", "excellent", "good", "fair", "poor"])
      .withMessage("Invalid condition"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation errors",
          errors: errors.array(),
        });
      }

      // User is already authenticated and available in req.user
      const user = req.user;

      const {
        title,
        description,
        category,
        price,
        condition,
        brand,
        model,
        yearOfManufacture,
        dimensions,
        weight,
        material,
        color,
        originalPackaging,
        manualIncluded,
        workingConditionDescription,
        isNegotiable,
        location,
        shippingOptions,
        images,
      } = req.body;

      const product = new Product({
        title,
        description,
        category,
        price: parseFloat(price),
        condition,
        seller: user._id,
        brand,
        model,
        yearOfManufacture,
        dimensions,
        weight,
        material,
        color,
        originalPackaging: originalPackaging || false,
        manualIncluded: manualIncluded || false,
        workingConditionDescription,
        isNegotiable: isNegotiable !== false,
        location,
        shippingOptions: {
          pickup: true,
          shipping: false,
          shippingCost: 0,
          ...shippingOptions,
        },
        images:
          images && images.length > 0
            ? images
            : ["https://via.placeholder.com/400x300?text=Product+Image"],
      });

      await product.save();

      // Populate seller info before returning
      await product.populate("seller", "username profileImage");

      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: product,
      });
    } catch (error) {
      console.error("Create product error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create product",
        error: error.message,
      });
    }
  },
);

// PUT /api/products/:id - Update a product
router.put(
  "/:id",
  auth,
  [
    body("title").optional().trim().isLength({ min: 3, max: 100 }),
    body("description").optional().trim().isLength({ min: 10, max: 1000 }),
    body("price").optional().isFloat({ min: 0 }),
    body("condition")
      .optional()
      .isIn(["new", "like-new", "excellent", "good", "fair", "poor"]),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation errors",
          errors: errors.array(),
        });
      }

      const product = await Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      // Check if user owns the product
      if (product.seller.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "You can only edit your own products",
        });
      }

      // Update allowed fields
      const updateFields = [
        "title",
        "description",
        "category",
        "price",
        "condition",
        "brand",
        "model",
        "yearOfManufacture",
        "dimensions",
        "weight",
        "material",
        "color",
        "originalPackaging",
        "manualIncluded",
        "workingConditionDescription",
        "isNegotiable",
        "location",
        "shippingOptions",
        "images",
        "status",
      ];

      updateFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          product[field] = req.body[field];
        }
      });

      await product.save();
      await product.populate("seller", "username profileImage");

      res.json({
        success: true,
        message: "Product updated successfully",
        data: product,
      });
    } catch (error) {
      console.error("Update product error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update product",
        error: error.message,
      });
    }
  },
);

// DELETE /api/products/:id - Delete a product
router.delete("/:id", auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Check if user owns the product
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own products",
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
});

// POST /api/products/:id/like - Toggle like on product
router.post("/:id/like", auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // User is already authenticated and available in req.user
    const userIndex = product.likes.findIndex(
      (like) => like.toString() === req.user._id.toString(),
    );
    const isLiked = userIndex === -1;

    if (isLiked) {
      product.likes.push(req.user._id);
    } else {
      product.likes.splice(userIndex, 1);
    }

    await product.save();

    res.json({
      success: true,
      message: isLiked ? "Product liked" : "Product unliked",
      data: {
        isLiked,
        likeCount: product.likes.length,
      },
    });
  } catch (error) {
    console.error("Toggle like error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to toggle like",
      error: error.message,
    });
  }
});

// GET /api/products/user/:userId - Get products by user
router.get("/user/:userId", optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      status,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = { seller: req.params.userId };

    // Handle status filter - convert 'available' to 'active' for new schema
    if (status && status !== "all") {
      if (status === "available") {
        filter.status = "active";
      } else {
        filter.status = status;
      }
    }

    // Build sort object
    const sortObj = {};
    sortObj[sortBy] = sortOrder === "asc" ? 1 : -1;

    const products = await Product.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / parseInt(limit));

    // Add like status for authenticated users
    if (req.user) {
      const userId = req.user._id;
      products.forEach((product) => {
        product.isLiked = product.likes
          ? product.likes.some((like) => like.toString() === userId.toString())
          : false;
        product.likeCount = product.likes ? product.likes.length : 0;
      });
    } else {
      products.forEach((product) => {
        product.isLiked = false;
        product.likeCount = product.likes ? product.likes.length : 0;
      });
    }

    res.json({
      success: true,
      products: products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalProducts,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get user products error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user products",
      error: error.message,
    });
  }
});

export default router;
