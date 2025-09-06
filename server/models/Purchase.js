import mongoose from 'mongoose';

const purchaseSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  seller: {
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
    title: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    condition: {
      type: String,
      required: true
    },
    images: [String],
    category: String
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  totalItems: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'completed',
      'cancelled',
      'refunded'
    ],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'paypal', 'bank_transfer', 'other'],
    default: 'cash'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    phoneNumber: String
  },
  shippingMethod: {
    type: String,
    enum: ['pickup', 'standard', 'express', 'overnight'],
    default: 'pickup'
  },
  shippingCost: {
    type: Number,
    default: 0,
    min: 0
  },
  trackingNumber: {
    type: String,
    trim: true
  },
  notes: {
    buyer: {
      type: String,
      maxlength: 500
    },
    seller: {
      type: String,
      maxlength: 500
    },
    admin: {
      type: String,
      maxlength: 500
    }
  },
  timeline: [{
    status: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  rating: {
    buyerRating: {
      score: {
        type: Number,
        min: 1,
        max: 5
      },
      review: {
        type: String,
        maxlength: 500
      },
      date: Date
    },
    sellerRating: {
      score: {
        type: Number,
        min: 1,
        max: 5
      },
      review: {
        type: String,
        maxlength: 500
      },
      date: Date
    }
  },
  disputeRaised: {
    type: Boolean,
    default: false
  },
  disputeDetails: {
    reason: String,
    description: String,
    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    raisedAt: Date,
    status: {
      type: String,
      enum: ['pending', 'investigating', 'resolved', 'closed'],
      default: 'pending'
    }
  },
  refundRequested: {
    type: Boolean,
    default: false
  },
  refundDetails: {
    amount: Number,
    reason: String,
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    requestedAt: Date,
    processedAt: Date,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'processed'],
      default: 'pending'
    }
  },
  estimatedDeliveryDate: {
    type: Date
  },
  actualDeliveryDate: {
    type: Date
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
purchaseSchema.index({ buyer: 1 });
purchaseSchema.index({ seller: 1 });
purchaseSchema.index({ status: 1 });
purchaseSchema.index({ createdAt: -1 });
purchaseSchema.index({ 'items.product': 1 });

// Virtual for calculating subtotal
purchaseSchema.virtual('subtotal').get(function() {
  return this.totalAmount - this.shippingCost;
});

// Instance methods
purchaseSchema.methods.updateStatus = function(newStatus, updatedBy, note = '') {
  this.status = newStatus;

  // Add to timeline
  this.timeline.push({
    status: newStatus,
    timestamp: new Date(),
    note,
    updatedBy
  });

  // Set completion date if completed
  if (newStatus === 'completed') {
    this.completedAt = new Date();
  }

  // Set delivery date if delivered
  if (newStatus === 'delivered') {
    this.actualDeliveryDate = new Date();
  }

  return this.save();
};

purchaseSchema.methods.addBuyerRating = function(score, review) {
  this.rating.buyerRating = {
    score,
    review,
    date: new Date()
  };
  return this.save();
};

purchaseSchema.methods.addSellerRating = function(score, review) {
  this.rating.sellerRating = {
    score,
    review,
    date: new Date()
  };
  return this.save();
};

purchaseSchema.methods.raiseDispute = function(reason, description, raisedBy) {
  this.disputeRaised = true;
  this.disputeDetails = {
    reason,
    description,
    raisedBy,
    raisedAt: new Date(),
    status: 'pending'
  };
  return this.save();
};

purchaseSchema.methods.requestRefund = function(amount, reason, requestedBy) {
  this.refundRequested = true;
  this.refundDetails = {
    amount,
    reason,
    requestedBy,
    requestedAt: new Date(),
    status: 'pending'
  };
  return this.save();
};

purchaseSchema.methods.canBeCancelled = function() {
  return ['pending', 'confirmed'].includes(this.status);
};

purchaseSchema.methods.canBeRated = function() {
  return ['delivered', 'completed'].includes(this.status);
};

// Static methods
purchaseSchema.statics.findByBuyer = function(buyerId) {
  return this.find({ buyer: buyerId })
    .populate('seller', 'username profileImage')
    .populate('items.product', 'title images category')
    .sort({ createdAt: -1 });
};

purchaseSchema.statics.findBySeller = function(sellerId) {
  return this.find({ seller: sellerId })
    .populate('buyer', 'username profileImage')
    .populate('items.product', 'title images category')
    .sort({ createdAt: -1 });
};

purchaseSchema.statics.findByStatus = function(status) {
  return this.find({ status })
    .populate('buyer', 'username profileImage')
    .populate('seller', 'username profileImage')
    .populate('items.product', 'title images category')
    .sort({ createdAt: -1 });
};

purchaseSchema.statics.getRecentPurchases = function(limit = 10) {
  return this.find()
    .populate('buyer', 'username profileImage')
    .populate('seller', 'username profileImage')
    .populate('items.product', 'title images category')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Pre-save middleware
purchaseSchema.pre('save', function(next) {
  // Auto-calculate total amount if not set
  if (!this.totalAmount && this.items.length > 0) {
    this.totalAmount = this.items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0) + this.shippingCost;
  }

  // Auto-calculate total items if not set
  if (!this.totalItems && this.items.length > 0) {
    this.totalItems = this.items.reduce((total, item) => {
      return total + item.quantity;
    }, 0);
  }

  next();
});

export default mongoose.model('Purchase', purchaseSchema);
