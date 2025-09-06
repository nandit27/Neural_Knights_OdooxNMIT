import express from "express";
import { body, validationResult } from "express-validator";
import Purchase from "../models/Purchase.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// POST /api/purchases/checkout - Create purchase from cart
router.post(
  "/checkout",
  [
    auth,
    body("shippingAddress").optional().isObject(),
    body("paymentMethod")
      .optional()
      .isIn(["cash", "card", "paypal", "bank_transfer", "other"]),
    body("notes").optional().isString().isLength({ max: 500 }),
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

      const { shippingAddress, paymentMethod = "cash", notes } = req.body;

      // Get user from auth middleware
      const user = req.user;

      // Get user's cart
      const cart = await Cart.findByUser(user._id);
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Cart is empty",
        });
      }

      // Validate cart items and group by seller
      const sellerGroups = new Map();
      const unavailableItems = [];

      for (const item of cart.items) {
        const product = await Product.findById(item.product).populate("seller");

        if (!product || product.status !== "active") {
          unavailableItems.push({
            productId: item.product,
            title: product?.title || "Unknown Product",
          });
          continue;
        }

        // Can't buy your own products
        if (product.seller._id.toString() === user._id.toString()) {
          return res.status(400).json({
            success: false,
            message: `You cannot purchase your own product: ${product.title}`,
          });
        }

        const sellerId = product.seller._id.toString();

        if (!sellerGroups.has(sellerId)) {
          sellerGroups.set(sellerId, {
            seller: product.seller,
            items: [],
            totalAmount: 0,
            totalItems: 0,
          });
        }

        const sellerGroup = sellerGroups.get(sellerId);
        sellerGroup.items.push({
          product: product._id,
          title: product.title,
          price: product.price,
          quantity: item.quantity,
          condition: product.condition,
          images: product.images,
          category: product.category,
        });
        sellerGroup.totalAmount += product.price * item.quantity;
        sellerGroup.totalItems += item.quantity;
      }

      if (unavailableItems.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Some items are no longer available",
          unavailableItems,
        });
      }

      if (sellerGroups.size === 0) {
        return res.status(400).json({
          success: false,
          message: "No valid items to purchase",
        });
      }

      // Create separate purchases for each seller
      const purchases = [];

      for (const [sellerId, sellerGroup] of sellerGroups) {
        const purchase = new Purchase({
          buyer: user._id,
          seller: sellerGroup.seller._id,
          items: sellerGroup.items,
          totalAmount: sellerGroup.totalAmount,
          totalItems: sellerGroup.totalItems,
          paymentMethod,
          shippingAddress,
          notes: {
            buyer: notes,
          },
          timeline: [
            {
              status: "pending",
              timestamp: new Date(),
              note: "Purchase created",
              updatedBy: user._id,
            },
          ],
        });

        await purchase.save();
        purchases.push(purchase);

        // Mark products as sold
        for (const item of sellerGroup.items) {
          await Product.findByIdAndUpdate(item.product, { status: "sold" });
        }
      }

      // Clear the cart
      await cart.clearCart();

      // Populate purchases before returning
      const populatedPurchases = await Purchase.find({
        _id: { $in: purchases.map((p) => p._id) },
      })
        .populate("seller", "username profileImage email")
        .populate("items.product", "title images category");

      res.status(201).json({
        success: true,
        message: "Purchase completed successfully",
        data: populatedPurchases,
      });
    } catch (error) {
      console.error("Checkout error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to process checkout",
        error: error.message,
      });
    }
  },
);

// GET /api/purchases - Get user's purchases (as buyer)
router.get("/", requireAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // User is already authenticated and available in req.user
    const user = req.user;

    const filter = { buyer: user._id };
    if (status && status !== "all") {
      filter.status = status;
    }

    const purchases = await Purchase.find(filter)
      .populate("seller", "username profileImage email rating totalRatings")
      .populate("items.product", "title images category")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalPurchases = await Purchase.countDocuments(filter);
    const totalPages = Math.ceil(totalPurchases / parseInt(limit));

    res.json({
      success: true,
      data: purchases,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalPurchases,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get purchases error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch purchases",
      error: error.message,
    });
  }
});

// GET /api/purchases/sales - Get user's sales (as seller)
router.get("/sales", requireAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // User is already authenticated and available in req.user
    const user = req.user;

    const filter = { seller: user._id };
    if (status && status !== "all") {
      filter.status = status;
    }

    const sales = await Purchase.find(filter)
      .populate("buyer", "username profileImage email")
      .populate("items.product", "title images category")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalSales = await Purchase.countDocuments(filter);
    const totalPages = Math.ceil(totalSales / parseInt(limit));

    res.json({
      success: true,
      data: sales,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalSales,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get sales error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch sales",
      error: error.message,
    });
  }
});

// GET /api/purchases/:id - Get single purchase details
router.get("/:id", requireAuth, async (req, res) => {
  try {
    // User is already authenticated and available in req.user
    const user = req.user;

    const purchase = await Purchase.findById(req.params.id)
      .populate("buyer", "username profileImage email")
      .populate("seller", "username profileImage email rating totalRatings")
      .populate("items.product", "title images category")
      .populate("timeline.updatedBy", "username");

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase not found",
      });
    }

    // Check if user is buyer or seller
    const isBuyer = purchase.buyer._id.toString() === user._id.toString();
    const isSeller = purchase.seller._id.toString() === user._id.toString();

    if (!isBuyer && !isSeller) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.json({
      success: true,
      data: purchase,
      userRole: isBuyer ? "buyer" : "seller",
    });
  } catch (error) {
    console.error("Get purchase details error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch purchase details",
      error: error.message,
    });
  }
});

// PUT /api/purchases/:id/status - Update purchase status (seller only)
router.put(
  "/:id/status",
  [
    requireAuth,
    body("status").isIn([
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "completed",
      "cancelled",
    ]),
    body("note").optional().isString().isLength({ max: 500 }),
    body("trackingNumber").optional().isString(),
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

      const { status, note, trackingNumber } = req.body;

      // Get user from database
      const user = await User.findOne({ clerkId: req.user.id });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const purchase = await Purchase.findById(req.params.id);
      if (!purchase) {
        return res.status(404).json({
          success: false,
          message: "Purchase not found",
        });
      }

      // Only seller can update status
      if (purchase.seller.toString() !== user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Only seller can update purchase status",
        });
      }

      // Update status
      await purchase.updateStatus(status, user._id, note);

      // Update tracking number if provided
      if (trackingNumber) {
        purchase.trackingNumber = trackingNumber;
        await purchase.save();
      }

      // Populate and return updated purchase
      const updatedPurchase = await Purchase.findById(purchase._id)
        .populate("buyer", "username profileImage")
        .populate("seller", "username profileImage")
        .populate("items.product", "title images")
        .populate("timeline.updatedBy", "username");

      res.json({
        success: true,
        message: "Purchase status updated successfully",
        data: updatedPurchase,
      });
    } catch (error) {
      console.error("Update purchase status error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update purchase status",
        error: error.message,
      });
    }
  },
);

// POST /api/purchases/:id/rate - Rate a purchase
router.post(
  "/:id/rate",
  [
    requireAuth,
    body("score")
      .isInt({ min: 1, max: 5 })
      .withMessage("Score must be between 1 and 5"),
    body("review")
      .optional()
      .isString()
      .isLength({ max: 500 })
      .withMessage("Review must be max 500 characters"),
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

      const { score, review } = req.body;

      // Get user from database
      const user = await User.findOne({ clerkId: req.user.id });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const purchase = await Purchase.findById(req.params.id);
      if (!purchase) {
        return res.status(404).json({
          success: false,
          message: "Purchase not found",
        });
      }

      // Check if purchase can be rated
      if (!purchase.canBeRated()) {
        return res.status(400).json({
          success: false,
          message: "Purchase cannot be rated at this stage",
        });
      }

      const isBuyer = purchase.buyer.toString() === user._id.toString();
      const isSeller = purchase.seller.toString() === user._id.toString();

      if (!isBuyer && !isSeller) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      // Add rating
      if (isBuyer && !purchase.rating.buyerRating.score) {
        await purchase.addBuyerRating(score, review);

        // Update seller's overall rating
        const seller = await User.findById(purchase.seller);
        if (seller) {
          await seller.updateRating(score);
        }
      } else if (isSeller && !purchase.rating.sellerRating.score) {
        await purchase.addSellerRating(score, review);
      } else {
        return res.status(400).json({
          success: false,
          message: "You have already rated this purchase",
        });
      }

      const updatedPurchase = await Purchase.findById(purchase._id)
        .populate("buyer", "username profileImage")
        .populate("seller", "username profileImage")
        .populate("items.product", "title images");

      res.json({
        success: true,
        message: "Rating added successfully",
        data: updatedPurchase,
      });
    } catch (error) {
      console.error("Rate purchase error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to rate purchase",
        error: error.message,
      });
    }
  },
);

// POST /api/purchases/:id/dispute - Raise a dispute
router.post(
  "/:id/dispute",
  [
    requireAuth,
    body("reason").isString().notEmpty().withMessage("Reason is required"),
    body("description")
      .isString()
      .isLength({ min: 10, max: 1000 })
      .withMessage("Description must be 10-1000 characters"),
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

      const { reason, description } = req.body;

      // Get user from database
      const user = await User.findOne({ clerkId: req.user.id });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const purchase = await Purchase.findById(req.params.id);
      if (!purchase) {
        return res.status(404).json({
          success: false,
          message: "Purchase not found",
        });
      }

      const isBuyer = purchase.buyer.toString() === user._id.toString();
      const isSeller = purchase.seller.toString() === user._id.toString();

      if (!isBuyer && !isSeller) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      if (purchase.disputeRaised) {
        return res.status(400).json({
          success: false,
          message: "Dispute has already been raised for this purchase",
        });
      }

      await purchase.raiseDispute(reason, description, user._id);

      res.json({
        success: true,
        message: "Dispute raised successfully",
        data: {
          disputeId: purchase._id,
          status: "pending",
        },
      });
    } catch (error) {
      console.error("Raise dispute error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to raise dispute",
        error: error.message,
      });
    }
  },
);

// GET /api/purchases/stats - Get purchase statistics for user
router.get("/stats/summary", requireAuth, async (req, res) => {
  try {
    // User is already authenticated and available in req.user
    const user = req.user;

    // Get purchase statistics
    const purchaseStats = await Purchase.aggregate([
      { $match: { buyer: user._id } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);

    // Get sales statistics
    const salesStats = await Purchase.aggregate([
      { $match: { seller: user._id } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$totalAmount" },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        purchases: purchaseStats,
        sales: salesStats,
      },
    });
  } catch (error) {
    console.error("Get purchase stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch purchase statistics",
      error: error.message,
    });
  }
});

export default router;
