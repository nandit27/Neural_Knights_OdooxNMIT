import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  CreditCard,
  Package,
  Heart,
  ShoppingBag,
} from "lucide-react";

import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { useApp } from "../context/AppContext";
import { cartAPI, purchasesAPI, handleApiError } from "../services/api";

const CartPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, actions } = useApp();

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const [checkingOut, setCheckingOut] = useState(false);
  const [selectedItems, setSelectedItems] = useState({});

  useEffect(() => {
    const fetchCart = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const response = await cartAPI.getCart();
        const cartData = response.data;
        actions.setCart(cartData);

        // Initialize selected items (all selected by default)
        const initialSelection = {};
        if (cartData.items && Array.isArray(cartData.items)) {
          cartData.items.forEach((item) => {
            initialSelection[item.product._id] = true;
          });
        }
        setSelectedItems(initialSelection);
      } catch (err) {
        // Handle auth errors gracefully
        if (err.status === 401) {
          // User not authenticated, set empty cart
          actions.setCart({
            items: [],
            totalItems: 0,
            totalPrice: 0,
          });
        } else {
          const errors = handleApiError(err);
          toast.error(errors[0]?.msg || "Failed to load cart");
          // Set empty cart on error to prevent crashes
          actions.setCart({
            items: [],
            totalItems: 0,
            totalPrice: 0,
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [user]);

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) {
      handleRemoveItem(productId);
      return;
    }

    try {
      setUpdating((prev) => ({ ...prev, [productId]: true }));
      const response = await cartAPI.updateCart(productId, newQuantity);
      actions.setCart(response.data);
      toast.success("Cart updated!");
    } catch (err) {
      if (err.status === 401) {
        toast.error("Please sign in to update your cart");
      } else {
        const errors = handleApiError(err);
        toast.error(errors[0].msg);
      }
    } finally {
      setUpdating((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      setUpdating((prev) => ({ ...prev, [productId]: true }));
      const response = await cartAPI.removeFromCart(productId);
      actions.setCart(response.data);
      setSelectedItems((prev) => {
        const updated = { ...prev };
        delete updated[productId];
        return updated; 
      });
      toast.success("Item removed from cart!");
    } catch (err) {
      if (err.status === 401) {
        toast.error("Please sign in to modify your cart");
      } else {
        const errors = handleApiError(err);
        toast.error(errors[0].msg);
      }
    } finally {
      setUpdating((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const handleClearCart = async () => {
    try {
      await cartAPI.clearCart();
      actions.clearCart();
      setSelectedItems({});
      toast.success("Cart cleared!");
    } catch (err) {
      if (err.status === 401) {
        toast.error("Please sign in to clear your cart");
      } else {
        const errors = handleApiError(err);
        toast.error(errors[0].msg);
      }
    }
  };

  const handleSelectItem = (productId) => {
    setSelectedItems((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handleSelectAll = () => {
    const allSelected = Object.keys(selectedItems).every(
      (key) => selectedItems[key],
    );
    const newSelection = {};
    cart.items.forEach((item) => {
      newSelection[item.product._id] = !allSelected;
    });
    setSelectedItems(newSelection);
  };

  const getSelectedItems = () => {
    return cart.items.filter((item) => selectedItems[item.product._id]);
  };

  const getSelectedTotal = () => {
    const selected = getSelectedItems();
    return selected.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );
  };

  const handleCheckout = async () => {
    const selected = getSelectedItems();

    if (selected.length === 0) {
      toast.error("Please select items to checkout");
      return;
    }

    try {
      setCheckingOut(true);

      const checkoutData = {
        items: selected.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
          price: item.price,
        })),
        totalAmount: getSelectedTotal(),
        paymentMethod: "card", // Use valid payment method
      };

      const result = await purchasesAPI.checkout(checkoutData);

      if (result.checkoutUrl) {
        // Redirect to Stripe checkout
        window.location.href = result.checkoutUrl;
      } else {
        // Handle successful checkout
        toast.success("Order placed successfully!");

        // Remove purchased items from cart
        selected.forEach((item) => {
          actions.removeFromCart(item.product._id);
        });

        navigate("/purchases");
      }
    } catch (err) {
      if (err.status === 401) {
        toast.error("Please sign in to checkout");
      } else {
        const errors = handleApiError(err);
        toast.error(errors[0].msg);
      }
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg p-6">
                  <div className="flex space-x-4">
                    <div className="h-20 w-20 bg-gray-200 rounded-lg"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="py-20">
            <ShoppingCart className="h-24 w-24 text-gray-400 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Your cart is empty
            </h1>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Looks like you haven't added any items to your cart yet. Start
              shopping to fill it up!
            </p>
            <div className="space-y-4">
              <Button
                onClick={() => navigate("/")}
                size="lg"
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <ShoppingBag className="h-5 w-5 mr-2" />
                Start Shopping
              </Button>
              <div className="flex justify-center space-x-4">
                <Link
                  to="/my-listings"
                  className="text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  View Your Listings
                </Link>
                <span className="text-gray-300">|</span>
                <Link
                  to="/purchases"
                  className="text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  View Past Purchases
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Shopping Cart
            </h1>
            <p className="text-gray-600">
              {cart.totalItems} {cart.totalItems === 1 ? "item" : "items"} in
              your cart
            </p>
          </div>
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            className="hidden sm:flex"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Continue Shopping
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {/* Select All */}
            <div className="flex items-center justify-between bg-white rounded-lg p-4 shadow-sm">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={Object.keys(selectedItems).every(
                    (key) => selectedItems[key],
                  )}
                  onChange={handleSelectAll}
                  className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm font-medium text-gray-900">
                  Select All ({cart.items.length} items)
                </span>
              </label>
              {cart.items.length > 0 && (
                <Button
                  onClick={handleClearCart}
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear Cart
                </Button>
              )}
            </div>

            {/* Cart Items List */}
            {cart.items.map((item) => (
              <Card key={item.product._id} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex space-x-4">
                    {/* Selection Checkbox */}
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedItems[item.product._id] || false}
                        onChange={() => handleSelectItem(item.product._id)}
                        className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                      />
                    </div>

                    {/* Product Image */}
                    <div className="flex-shrink-0">
                      <img
                        src={
                          item.product.images[0] ||
                          "https://via.placeholder.com/150x150?text=No+Image"
                        }
                        alt={item.product.title}
                        className="h-24 w-24 object-cover rounded-lg"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <Link
                            to={`/products/${item.product._id}`}
                            className="text-lg font-medium text-gray-900 hover:text-emerald-600 line-clamp-2"
                          >
                            {item.product.title}
                          </Link>
                          <p className="text-sm text-gray-500 mt-1">
                            Condition: {item.product.condition}
                          </p>
                          <p className="text-sm text-gray-500">
                            Seller: {item.product.seller?.firstName}{" "}
                            {item.product.seller?.lastName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-gray-900">
                            ${item.price}
                          </p>
                          <p className="text-sm text-gray-500">each</p>
                        </div>
                      </div>

                      {/* Quantity and Actions */}
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2">
                          <Button
                            onClick={() =>
                              handleQuantityChange(
                                item.product._id,
                                item.quantity - 1,
                              )
                            }
                            disabled={updating[item.product._id]}
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="text-lg font-medium min-w-[3rem] text-center">
                            {item.quantity}
                          </span>
                          <Button
                            onClick={() =>
                              handleQuantityChange(
                                item.product._id,
                                item.quantity + 1,
                              )
                            }
                            disabled={
                              updating[item.product._id] ||
                              item.quantity >= (item.product.quantity || 10)
                            }
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="flex items-center space-x-2">
                          <p className="text-lg font-semibold text-emerald-600">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                          <Button
                            onClick={() => handleRemoveItem(item.product._id)}
                            disabled={updating[item.product._id]}
                            variant="outline"
                            size="sm"
                            className="text-red-600 border-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span>Selected Items ({getSelectedItems().length})</span>
                  <span>${getSelectedTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span className="text-emerald-600">Free</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax</span>
                  <span>${(getSelectedTotal() * 0.08).toFixed(2)}</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-emerald-600">
                      ${(getSelectedTotal() * 1.08).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={handleCheckout}
              disabled={checkingOut || getSelectedItems().length === 0}
              size="lg"
              className="w-full bg-emerald-600 hover:bg-emerald-700"
            >
              {checkingOut ? (
                "Processing..."
              ) : (
                <>
                  <CreditCard className="h-5 w-5 mr-2" />
                  Proceed to Checkout
                </>
              )}
            </Button>

            {/* Security Notice */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Package className="h-4 w-4" />
                <span>Secure checkout with SSL encryption</span>
              </div>
            </div>

            {/* Continue Shopping */}
            <Button
              onClick={() => navigate("/")}
              variant="outline"
              size="lg"
              className="w-full sm:hidden"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Continue Shopping
            </Button>
          </div>
        </div>

        {/* Recently Viewed */}
        <div className="mt-12">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            You might also like
          </h3>
          <div className="text-center py-8 text-gray-500">
            <Heart className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Recommendations based on your cart will appear here</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
