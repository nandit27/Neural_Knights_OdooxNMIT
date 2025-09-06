import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  totalItems: {
    type: Number,
    default: 0
  },
  totalPrice: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better query performance
cartSchema.index({ user: 1 });
cartSchema.index({ 'items.product': 1 });

// Virtual for calculating total items and price
cartSchema.virtual('itemCount').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

cartSchema.virtual('totalAmount').get(function() {
  return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
});

// Instance methods
cartSchema.methods.addItem = function(productId, price, quantity = 1) {
  const existingItemIndex = this.items.findIndex(
    item => item.product.toString() === productId.toString()
  );

  if (existingItemIndex > -1) {
    // Item exists, update quantity
    this.items[existingItemIndex].quantity += quantity;
  } else {
    // New item, add to cart
    this.items.push({
      product: productId,
      quantity,
      price
    });
  }

  this.updateTotals();
  return this.save();
};

cartSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(
    item => item.product.toString() !== productId.toString()
  );
  this.updateTotals();
  return this.save();
};

cartSchema.methods.updateItemQuantity = function(productId, quantity) {
  const itemIndex = this.items.findIndex(
    item => item.product.toString() === productId.toString()
  );

  if (itemIndex > -1) {
    if (quantity <= 0) {
      this.items.splice(itemIndex, 1);
    } else {
      this.items[itemIndex].quantity = quantity;
    }
    this.updateTotals();
    return this.save();
  }
  throw new Error('Item not found in cart');
};

cartSchema.methods.updateTotals = function() {
  this.totalItems = this.items.reduce((total, item) => total + item.quantity, 0);
  this.totalPrice = this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

cartSchema.methods.clearCart = function() {
  this.items = [];
  this.totalItems = 0;
  this.totalPrice = 0;
  return this.save();
};

cartSchema.methods.getItemById = function(productId) {
  return this.items.find(item => item.product.toString() === productId.toString());
};

// Static methods
cartSchema.statics.findByUser = function(userId) {
  return this.findOne({ user: userId, isActive: true })
    .populate({
      path: 'items.product',
      select: 'title price images category status',
      populate: {
        path: 'seller',
        select: 'username profileImage'
      }
    })
    .populate('user', 'username email');
};

cartSchema.statics.createOrGet = async function(userId) {
  let cart = await this.findByUser(userId);
  if (!cart) {
    cart = new this({ user: userId });
    await cart.save();
  }
  return cart;
};

// Pre-save middleware to update totals
cartSchema.pre('save', function(next) {
  this.updateTotals();
  next();
});

// Pre-remove middleware to clean up references
cartSchema.pre('remove', function(next) {
  // Any cleanup logic if needed
  next();
});

export default mongoose.model('Cart', cartSchema);
