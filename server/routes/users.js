import express from "express";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Purchase from "../models/Purchase.js";
import { auth, requireAuth, optionalAuth } from "../middleware/auth.js";

const router = express.Router();

// GET /api/users/profile - Get current user's profile
router.get("/profile", requireAuth, async (req, res) => {
  try {
    // User is already authenticated and available in req.user
    const user = req.user;

    // Get additional stats
    const productCount = await Product.countDocuments({ seller: user._id });
    const purchaseCount = await Purchase.countDocuments({ buyer: user._id });
    const saleCount = await Purchase.countDocuments({ seller: user._id });

    const profileData = {
      ...user.getPublicProfile(),
      email: user.email,
      phone: user.phone,
      address: user.address,
      isActive: user.isActive,
      stats: {
        productsListed: productCount,
        purchasesMade: purchaseCount,
        productsSold: saleCount,
      },
    };

    res.json({
      success: true,
      data: profileData,
    });
  } catch (error) {
    console.error("Get user profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user profile",
      error: error.message,
    });
  }
});

// PUT /api/users/profile - Update user profile
router.put(
  "/profile",
  [
    requireAuth,
    body("username")
      .optional()
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage("Username must be 3-30 characters"),
    body("firstName")
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage("First name must be max 50 characters"),
    body("lastName")
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage("Last name must be max 50 characters"),
    body("bio")
      .optional()
      .isLength({ max: 500 })
      .withMessage("Bio must be max 500 characters"),
    body("phone")
      .optional()
      .trim()
      .isMobilePhone()
      .withMessage("Invalid phone number"),
    body("address.street").optional().trim().isLength({ max: 100 }),
    body("address.city").optional().trim().isLength({ max: 50 }),
    body("address.state").optional().trim().isLength({ max: 50 }),
    body("address.zipCode").optional().trim().isLength({ max: 20 }),
    body("address.country").optional().trim().isLength({ max: 50 }),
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
      let user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const { username, firstName, lastName, bio, phone, address } = req.body;

      // Check if username is already taken
      if (username && username !== user.username) {
        const existingUser = await User.findOne({
          username,
          clerkId: { $ne: req.user.id },
        });

        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: "Username already taken",
          });
        }
      }

      // Update fields
      if (username !== undefined) user.username = username;
      if (firstName !== undefined) user.firstName = firstName;
      if (lastName !== undefined) user.lastName = lastName;
      if (bio !== undefined) user.bio = bio;
      if (phone !== undefined) user.phone = phone;

      if (address) {
        user.address = {
          ...user.address,
          ...address,
        };
      }

      await user.save();

      res.json({
        success: true,
        message: "Profile updated successfully",
        data: user.getPublicProfile(),
      });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update profile",
        error: error.message,
      });
    }
  },
);

// GET /api/users/:id - Get public profile of another user
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get user's stats
    const stats = await Promise.all([
      Product.countDocuments({ seller: user._id, status: "available" }),
      Product.countDocuments({ seller: user._id, status: "sold" }),
      Purchase.countDocuments({ seller: user._id, status: "completed" }),
    ]);

    const publicProfile = {
      ...user.getPublicProfile(),
      stats: {
        activeProducts: stats[0],
        soldProducts: stats[1],
        completedSales: stats[2],
      },
    };

    // If viewing own profile, include more details
    if (req.user && req.user.id === user.clerkId) {
      const purchaseCount = await Purchase.countDocuments({ buyer: user._id });
      publicProfile.stats.purchasesMade = purchaseCount;
      publicProfile.email = user.email;
    }

    res.json({
      success: true,
      data: publicProfile,
    });
  } catch (error) {
    console.error("Get public profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user profile",
      error: error.message,
    });
  }
});

// GET /api/users/:id/products - Get user's products
router.get("/:id/products", optionalAuth, async (req, res) => {
  try {
    const { page = 1, limit = 12, status = "available" } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const user = await User.findById(req.params.id);
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const filter = { seller: user._id };

    // If viewing own products, can see all statuses
    const isOwnProfile = req.user && req.user.id === user.clerkId;

    if (!isOwnProfile) {
      filter.status = "available"; // Others can only see available products
    } else if (status !== "all") {
      filter.status = status;
    }

    const products = await Product.find(filter)
      .populate("seller", "username profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / parseInt(limit));

    // Add like status for authenticated users
    if (req.user) {
      const currentUser = await User.findOne({ clerkId: req.user.id });
      if (currentUser) {
        products.forEach((product) => {
          product.isLiked = product.likes
            ? product.likes.includes(currentUser._id)
            : false;
          product.likeCount = product.likes ? product.likes.length : 0;
        });
      }
    } else {
      products.forEach((product) => {
        product.isLiked = false;
        product.likeCount = product.likes ? product.likes.length : 0;
      });
    }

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
    console.error("Get user products error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user products",
      error: error.message,
    });
  }
});

// GET /api/users/search - Search users
router.get("/search", async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Search query must be at least 2 characters",
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const searchRegex = new RegExp(q.trim(), "i");

    const users = await User.find({
      isActive: true,
      $or: [
        { username: searchRegex },
        { firstName: searchRegex },
        { lastName: searchRegex },
      ],
    })
      .select(
        "username firstName lastName profileImage bio rating totalRatings createdAt",
      )
      .sort({ rating: -1, totalRatings: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalUsers = await User.countDocuments({
      isActive: true,
      $or: [
        { username: searchRegex },
        { firstName: searchRegex },
        { lastName: searchRegex },
      ],
    });

    const totalPages = Math.ceil(totalUsers / parseInt(limit));

    res.json({
      success: true,
      data: users,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalUsers,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search users",
      error: error.message,
    });
  }
});

// GET /api/users/dashboard/stats - Get dashboard statistics
router.get("/dashboard/stats", requireAuth, async (req, res) => {
  try {
    // User is already authenticated and available in req.user
    const user = req.user;

    // Get comprehensive stats
    const [
      totalProducts,
      activeProducts,
      soldProducts,
      totalPurchases,
      completedPurchases,
      pendingPurchases,
      totalSales,
      completedSales,
      totalEarnings,
      recentActivity,
    ] = await Promise.all([
      Product.countDocuments({ seller: user._id }),
      Product.countDocuments({ seller: user._id, status: "available" }),
      Product.countDocuments({ seller: user._id, status: "sold" }),
      Purchase.countDocuments({ buyer: user._id }),
      Purchase.countDocuments({ buyer: user._id, status: "completed" }),
      Purchase.countDocuments({
        buyer: user._id,
        status: { $in: ["pending", "confirmed", "processing"] },
      }),
      Purchase.countDocuments({ seller: user._id }),
      Purchase.countDocuments({ seller: user._id, status: "completed" }),
      Purchase.aggregate([
        { $match: { seller: user._id, status: "completed" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Product.find({ seller: user._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("title price status createdAt"),
    ]);

    const stats = {
      products: {
        total: totalProducts,
        active: activeProducts,
        sold: soldProducts,
      },
      purchases: {
        total: totalPurchases,
        completed: completedPurchases,
        pending: pendingPurchases,
      },
      sales: {
        total: totalSales,
        completed: completedSales,
        earnings: totalEarnings[0]?.total || 0,
      },
      recentActivity,
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
      error: error.message,
    });
  }
});

// PUT /api/users/profile/image - Update profile image
router.put(
  "/profile/image",
  [requireAuth, body("imageUrl").isURL().withMessage("Invalid image URL")],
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

      const { imageUrl } = req.body;

      const user = await User.findOne({ clerkId: req.user.id });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      user.profileImage = imageUrl;
      await user.save();

      res.json({
        success: true,
        message: "Profile image updated successfully",
        data: {
          profileImage: user.profileImage,
        },
      });
    } catch (error) {
      console.error("Update profile image error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update profile image",
        error: error.message,
      });
    }
  },
);

// DELETE /api/users/account - Deactivate account
router.delete("/account", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Mark user as inactive instead of deleting
    user.isActive = false;
    await user.save();

    // Mark all active products as inactive
    await Product.updateMany(
      { seller: user._id, status: "available" },
      { status: "inactive" },
    );

    res.json({
      success: true,
      message: "Account deactivated successfully",
    });
  } catch (error) {
    console.error("Deactivate account error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to deactivate account",
      error: error.message,
    });
  }
});

export default router;
