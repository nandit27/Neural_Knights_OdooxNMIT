import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import {
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  Star,
  MessageSquare,
  Download,
  RefreshCw,
  Filter,
  Search,
  Calendar,
  DollarSign,
  User,
  MapPin,
  AlertTriangle,
} from "lucide-react";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { useApp } from "../context/AppContext";
import { purchasesAPI, handleApiError } from "../services/api";

const PurchasesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { actions } = useApp();

  const [purchases, setPurchases] = useState([]);
  const [filteredPurchases, setFilteredPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPurchases: 0,
    totalSpent: 0,
    pendingOrders: 0,
    completedOrders: 0,
  });

  // Filters and search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [reviewData, setReviewData] = useState({
    rating: 5,
    review: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchPurchases = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const response = await purchasesAPI.getPurchases({
          sortBy,
          sortOrder,
        });

        setPurchases(response.purchases || []);
        setFilteredPurchases(response.purchases || []);

        // Calculate stats
        const totalPurchases = response.purchases?.length || 0;
        const totalSpent =
          response.purchases?.reduce((sum, p) => sum + p.totalAmount, 0) || 0;
        const pendingOrders =
          response.purchases?.filter((p) =>
            ["pending", "processing", "shipped"].includes(p.status),
          )?.length || 0;
        const completedOrders =
          response.purchases?.filter((p) => p.status === "delivered")?.length ||
          0;

        setStats({
          totalPurchases,
          totalSpent,
          pendingOrders,
          completedOrders,
        });
      } catch (err) {
        // Handle auth errors gracefully
        if (err.status === 401) {
          // User not authenticated, set empty purchases
          setPurchases([]);
          setFilteredPurchases([]);
          setStats({
            totalPurchases: 0,
            totalSpent: 0,
            pendingOrders: 0,
            completedOrders: 0,
          });
        } else {
          const errors = handleApiError(err);
          toast.error(errors[0].msg);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPurchases();
  }, [user, sortBy, sortOrder]);

  useEffect(() => {
    let filtered = [...purchases];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (purchase) =>
          purchase.items.some((item) =>
            item.product.title
              .toLowerCase()
              .includes(searchQuery.toLowerCase()),
          ) ||
          purchase.orderId.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (purchase) => purchase.status === statusFilter,
      );
    }

    // Date filter
    if (dateFilter !== "all") {
      const now = new Date();
      const filterDate = new Date();

      switch (dateFilter) {
        case "week":
          filterDate.setDate(now.getDate() - 7);
          break;
        case "month":
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case "quarter":
          filterDate.setMonth(now.getMonth() - 3);
          break;
        case "year":
          filterDate.setFullYear(now.getFullYear() - 1);
          break;
        default:
          break;
      }

      if (dateFilter !== "all") {
        filtered = filtered.filter(
          (purchase) => new Date(purchase.createdAt) >= filterDate,
        );
      }
    }

    setFilteredPurchases(filtered);
  }, [purchases, searchQuery, statusFilter, dateFilter]);

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "processing":
        return <Package className="h-4 w-4 text-blue-500" />;
      case "shipped":
        return <Truck className="h-4 w-4 text-purple-500" />;
      case "delivered":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "cancelled":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "refunded":
        return <RefreshCw className="h-4 w-4 text-orange-500" />;
      default:
        return <Package className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
      processing: { color: "bg-blue-100 text-blue-800", label: "Processing" },
      shipped: { color: "bg-purple-100 text-purple-800", label: "Shipped" },
      delivered: { color: "bg-green-100 text-green-800", label: "Delivered" },
      cancelled: { color: "bg-red-100 text-red-800", label: "Cancelled" },
      refunded: { color: "bg-orange-100 text-orange-800", label: "Refunded" },
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span
        className={`px-3 py-1 text-xs font-medium rounded-full ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const handleSubmitReview = async () => {
    if (!selectedPurchase || !reviewData.review.trim()) {
      toast.error("Please provide a review");
      return;
    }

    try {
      setSubmittingReview(true);
      await purchasesAPI.ratePurchase(
        selectedPurchase._id,
        reviewData.rating,
        reviewData.review,
      );

      setPurchases((prev) =>
        prev.map((purchase) =>
          purchase._id === selectedPurchase._id
            ? { ...purchase, hasReview: true }
            : purchase,
        ),
      );

      toast.success("Review submitted successfully!");
      setReviewModalOpen(false);
      setSelectedPurchase(null);
      setReviewData({ rating: 5, review: "" });
    } catch (err) {
      if (err.status === 401) {
        toast.error("Please sign in to submit reviews");
      } else {
        const errors = handleApiError(err);
        toast.error(errors[0].msg);
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleRaiseDispute = async (purchaseId) => {
    const reason = prompt("Please provide a reason for the dispute:");
    if (!reason) return;

    const description = prompt("Please provide additional details:");
    if (!description) return;

    try {
      await purchasesAPI.raiseDispute(purchaseId, reason, description);
      toast.success(
        "Dispute raised successfully. We'll review your case within 48 hours.",
      );
    } catch (err) {
      if (err.status === 401) {
        toast.error("Please sign in to raise disputes");
      } else {
        const errors = handleApiError(err);
        toast.error(errors[0].msg);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-lg p-6 h-24"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg p-6 h-40"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              My Purchases
            </h1>
            <p className="text-gray-600">
              Track your orders and manage your purchase history
            </p>
          </div>
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            className="mt-4 sm:mt-0"
          >
            Continue Shopping
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Package className="h-8 w-8 text-emerald-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Total Orders
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.totalPurchases}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Total Spent
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${stats.totalSpent.toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.pendingOrders}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.completedOrders}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search orders by product name or order ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <Calendar className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="week">Past Week</SelectItem>
                  <SelectItem value="month">Past Month</SelectItem>
                  <SelectItem value="quarter">Past 3 Months</SelectItem>
                  <SelectItem value="year">Past Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Purchase History */}
        {filteredPurchases.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {purchases.length === 0
                  ? "No purchases yet"
                  : "No matching orders"}
              </h3>
              <p className="text-gray-600 mb-6">
                {purchases.length === 0
                  ? "Start shopping to see your order history here"
                  : "Try adjusting your search or filters"}
              </p>
              {purchases.length === 0 && (
                <Button
                  onClick={() => navigate("/")}
                  size="lg"
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  Start Shopping
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredPurchases.map((purchase) => (
              <Card key={purchase._id} className="overflow-hidden">
                <CardHeader className="bg-gray-50">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        Order #{purchase.orderId}
                      </CardTitle>
                      <p className="text-sm text-gray-600 mt-1">
                        Placed on{" "}
                        {new Date(purchase.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                      <div className="text-right">
                        <p className="text-lg font-semibold text-gray-900">
                          ${purchase.totalAmount.toFixed(2)}
                        </p>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(purchase.status)}
                          {getStatusBadge(purchase.status)}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  {/* Order Items */}
                  <div className="space-y-4 mb-6">
                    {purchase.items.map((item, index) => (
                      <div key={index} className="flex space-x-4">
                        <img
                          src={
                            item.product.images[0] ||
                            "https://via.placeholder.com/80x80?text=No+Image"
                          }
                          alt={item.product.title}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <Link
                            to={`/products/${item.product._id}`}
                            className="text-sm font-medium text-gray-900 hover:text-emerald-600 line-clamp-2"
                          >
                            {item.product.title}
                          </Link>
                          <p className="text-sm text-gray-600">
                            Qty: {item.quantity} × ${item.price.toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-500">
                            Sold by {item.product.seller?.firstName}{" "}
                            {item.product.seller?.lastName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            ${(item.quantity * item.price).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Shipping Info */}
                  {purchase.shippingAddress && (
                    <div className="border-t pt-4 mb-4">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        Shipping Address
                      </h4>
                      <div className="text-sm text-gray-600">
                        <p>{purchase.shippingAddress.name}</p>
                        <p>{purchase.shippingAddress.street}</p>
                        <p>
                          {purchase.shippingAddress.city},{" "}
                          {purchase.shippingAddress.state}{" "}
                          {purchase.shippingAddress.zipCode}
                        </p>
                        <p>{purchase.shippingAddress.country}</p>
                      </div>
                    </div>
                  )}

                  {/* Tracking Info */}
                  {purchase.trackingNumber && (
                    <div className="border-t pt-4 mb-4">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                        <Truck className="h-4 w-4 mr-2" />
                        Tracking Information
                      </h4>
                      <p className="text-sm text-gray-600">
                        Tracking Number:{" "}
                        <span className="font-mono">
                          {purchase.trackingNumber}
                        </span>
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 pt-4 border-t">
                    {purchase.status === "delivered" && !purchase.hasReview && (
                      <Button
                        onClick={() => {
                          setSelectedPurchase(purchase);
                          setReviewModalOpen(true);
                        }}
                        variant="outline"
                        size="sm"
                        className="text-emerald-600 border-emerald-600 hover:bg-emerald-50"
                      >
                        <Star className="h-4 w-4 mr-2" />
                        Leave Review
                      </Button>
                    )}

                    {["delivered", "cancelled", "refunded"].includes(
                      purchase.status,
                    ) && (
                      <Button
                        onClick={() => handleRaiseDispute(purchase._id)}
                        variant="outline"
                        size="sm"
                        className="text-orange-600 border-orange-600 hover:bg-orange-50"
                      >
                        <AlertTriangle className="h-4 w-4 mr-2" />
                        Raise Dispute
                      </Button>
                    )}

                    <Button
                      onClick={() => navigate(`/purchases/${purchase._id}`)}
                      variant="outline"
                      size="sm"
                    >
                      View Details
                    </Button>

                    {purchase.invoice && (
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download Invoice
                      </Button>
                    )}

                    {purchase.status === "pending" && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        Cancel Order
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Review Modal */}
        {reviewModalOpen && selectedPurchase && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Leave a Review</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rating
                  </label>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setReviewData((prev) => ({ ...prev, rating: star }))
                        }
                        className={`p-1 ${
                          star <= reviewData.rating
                            ? "text-yellow-400"
                            : "text-gray-300"
                        }`}
                      >
                        <Star className="h-6 w-6 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Review
                  </label>
                  <textarea
                    value={reviewData.review}
                    onChange={(e) =>
                      setReviewData((prev) => ({
                        ...prev,
                        review: e.target.value,
                      }))
                    }
                    placeholder="Share your experience with this purchase..."
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex space-x-3">
                  <Button
                    onClick={() => {
                      setReviewModalOpen(false);
                      setSelectedPurchase(null);
                      setReviewData({ rating: 5, review: "" });
                    }}
                    variant="outline"
                    className="flex-1"
                    disabled={submittingReview}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitReview}
                    disabled={submittingReview || !reviewData.review.trim()}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  >
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default PurchasesPage;
