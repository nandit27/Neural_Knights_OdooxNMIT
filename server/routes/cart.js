import express from "express";
import { body, validationResult } from "express-validator";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// GET /api/cart - Get user's cart
router.get("/", auth, async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const cart = await Cart.findByUser(user._id);

    // Ensure cart has proper structure
    const cartData = cart || {
      user: user._id,
      items: [],
      totalItems: 0,
      totalPrice: 0,
    };

    // Ensure items array exists
    if (!cartData.items) {
      cartData.items = [];
    }

    res.json({
      success: true,
      data: cartData,
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch cart",
      error: error.message,
    });
  }
});

// POST /api/cart/add - Add item to cart
router.post(
  "/add",
  [
    auth,
    body("productId").isMongoId().withMessage("Valid product ID required"),
    body("quantity")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Quantity must be at least 1"),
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

      const { productId, quantity = 1 } = req.body;
      const user = req.user;

      // Check if product exists and is available
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      if (product.status !== "active") {
        return res.status(400).json({
          success: false,
          message: "Product is not available",
        });
      }

      // Check if user is trying to add their own product
      if (product.seller.toString() === user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: "You cannot add your own product to cart",
        });
      }

      // Get or create cart
      let cart = await Cart.createOrGet(user._id);

      // Check if item already exists in cart
      const existingItem = cart.getItemById(productId);
      if (existingItem) {
        return res.status(400).json({
          success: false,
          message:
            "Item already in cart. Use update endpoint to change quantity.",
        });
      }

      // Add item to cart
      await cart.addItem(productId, product.price, parseInt(quantity));

      // Populate and return updated cart
      const updatedCart = await Cart.findByUser(user._id);

      res.json({
        success: true,
        message: "Item added to cart successfully",
        data: updatedCart,
      });
    } catch (error) {
      console.error("Add to cart error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to add item to cart",
        error: error.message,
      });
    }
  },
);

// PUT /api/cart/update - Update item quantity in cart
router.put(
  "/update",
  [
    auth,
    body("productId").isMongoId().withMessage("Invalid product ID"),
    body("quantity")
      .isInt({ min: 0 })
      .withMessage("Quantity must be a non-negative integer"),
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

      const { productId, quantity } = req.body;

      // User is already authenticated and available in req.user
      const user = req.user;

      // Get cart
      const cart = await Cart.findByUser(user._id);
      if (!cart) {
        return res.status(404).json({
          success: false,
          message: "Cart not found",
        });
      }

      // Check if item exists in cart
      const existingItem = cart.getItemById(productId);
      if (!existingItem) {
        return res.status(404).json({
          success: false,
          message: "Item not found in cart",
        });
      }

      // Update quantity (if 0, item will be removed)
      if (quantity === 0) {
        await cart.removeItem(productId);
      } else {
        await cart.updateItemQuantity(productId, parseInt(quantity));
      }

      // Get updated cart
      const updatedCart = await Cart.findByUser(user._id);

      res.json({
        success: true,
        message:
          quantity === 0
            ? "Item removed from cart"
            : "Cart updated successfully",
        data: updatedCart,
      });
    } catch (error) {
      console.error("Update cart error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update cart",
        error: error.message,
      });
    }
  },
);

// DELETE /api/cart/remove/:productId - Remove item from cart
router.delete("/remove/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params;

    // User is already authenticated and available in req.user
    const user = req.user;

    // Get cart
    const cart = await Cart.findByUser(user._id);
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    // Check if item exists in cart
    const existingItem = cart.getItemById(productId);
    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    // Remove item
    await cart.removeItem(productId);

    // Get updated cart
    const updatedCart = await Cart.findByUser(user._id);

    res.json({
      success: true,
      message: "Item removed from cart successfully",
      data: updatedCart,
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to remove item from cart",
      error: error.message,
    });
  }
});

// DELETE /api/cart/clear - Clear entire cart
router.delete("/clear", auth, async (req, res) => {
  try {
    const user = req.user;

    // Get cart
    const cart = await Cart.findByUser(user._id);
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    // Clear cart
    await cart.clearCart();

    res.json({
      success: true,
      message: "Cart cleared successfully",
      data: {
        user: user._id,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      },
    });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to clear cart",
      error: error.message,
    });
  }
});

// GET /api/cart/count - Get cart item count
router.get("/count", auth, async (req, res) => {
  try {
    const user = req.user;

    const cart = await Cart.findOne({ user: user._id, isActive: true });
    const itemCount = cart ? cart.totalItems : 0;

    res.json({
      success: true,
      data: {
        itemCount,
      },
    });
  } catch (error) {
    console.error("Get cart count error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get cart count",
      error: error.message,
    });
  }
});

// POST /api/cart/validate - Validate cart items (check availability, prices)
router.post("/validate", auth, async (req, res) => {
  try {
    const user = req.user;

    const cart = await Cart.findByUser(user._id);
    if (!cart || cart.items.length === 0) {
      return res.json({
        success: true,
        data: {
          isValid: true,
          issues: [],
          cart: cart || { items: [], totalItems: 0, totalPrice: 0 },
        },
      });
    }

    const issues = [];
    const validItems = [];

    // Check each item
    for (const item of cart.items) {
      const product = await Product.findById(item.product);

      if (!product) {
        issues.push({
          productId: item.product,
          type: "not_found",
          message: "Product no longer exists",
        });
        continue;
      }

      if (product.status !== "active") {
        issues.push({
          productId: item.product,
          type: "unavailable",
          message: "Product is no longer available",
        });
        continue;
      }

      if (product.price !== item.price) {
        issues.push({
          productId: item.product,
          type: "price_changed",
          message: `Price changed from $${item.price} to $${product.price}`,
          oldPrice: item.price,
          newPrice: product.price,
        });
        // Update price in cart
        item.price = product.price;
      }

      validItems.push(item);
    }

    // Remove invalid items and update cart if needed
    if (
      issues.some((issue) => ["not_found", "unavailable"].includes(issue.type))
    ) {
      cart.items = validItems;
      await cart.save();
    }

    const isValid = issues.length === 0;

    res.json({
      success: true,
      data: {
        isValid,
        issues,
        cart: await Cart.findByUser(user._id),
      },
    });
  } catch (error) {
    console.error("Validate cart error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to validate cart",
      error: error.message,
    });
  }
});

export default router;
