import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  MoreHorizontal,
  Search,
  Filter,
  SortDesc,
  Package,
  DollarSign,
  Heart,
  TrendingUp,
  AlertCircle,
  Calendar,
  Star,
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
import { productsAPI, usersAPI, handleApiError } from "../services/api";

const MyListingsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { actions } = useApp();

  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalListings: 0,
    activeListings: 0,
    totalViews: 0,
    totalLikes: 0,
    totalEarnings: 0,
    soldItems: 0,
  });

  // Filters and search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const [deleting, setDeleting] = useState({});

  const fetchListings = async () => {
    if (!user) return;

    try {
      setLoading(true);
      console.log("user is :",user);
      console.log("Fetching listings for user:", user._id);
      const response = await productsAPI.getUserProducts(user._id, {
        sortBy,
        sortOrder,
      });
      setListings(response.products || []);
      setFilteredListings(response.products || []);

      // Calculate stats
      const totalListings = response.products?.length || 0;
      const activeListings =
        response.products?.filter((p) => p.status === "active")?.length || 0;
      const totalViews =
        response.products?.reduce((sum, p) => sum + (p.views || 0), 0) || 0;
      const totalLikes =
        response.products?.reduce((sum, p) => sum + (p.likeCount || 0), 0) || 0;
      const soldItems =
        response.products?.filter((p) => p.status === "sold")?.length || 0;

      setStats({
        totalListings,
        activeListings,
        totalViews,
        totalLikes,
        totalEarnings: 0, // This would come from purchases API
        soldItems,
      });
    } catch (err) {
      const errors = handleApiError(err);
      toast.error(errors[0]?.msg || "Failed to load listings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [user, sortBy, sortOrder]);

  // Add visibility change listener to refresh listings when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && user) {
        fetchListings();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user]);

  useEffect(() => {
    let filtered = [...listings];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (listing) =>
          listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          listing.description.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((listing) => listing.status === statusFilter);
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter(
        (listing) => listing.category === categoryFilter,
      );
    }

    setFilteredListings(filtered);
  }, [listings, searchQuery, statusFilter, categoryFilter]);

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) {
      return;
    }

    try {
      setDeleting((prev) => ({ ...prev, [listingId]: true }));
      await productsAPI.deleteProduct(listingId);
      setListings((prev) =>
        prev.filter((listing) => listing._id !== listingId),
      );
      actions.deleteProduct(listingId);
      toast.success("Listing deleted successfully!");
    } catch (err) {
      const errors = handleApiError(err);
      toast.error(errors[0].msg);
    } finally {
      setDeleting((prev) => ({ ...prev, [listingId]: false }));
    }
  };

  const handleStatusChange = async (listingId, newStatus) => {
    try {
      const updatedProduct = await productsAPI.updateProduct(listingId, {
        status: newStatus,
      });

      setListings((prev) =>
        prev.map((listing) =>
          listing._id === listingId
            ? { ...listing, status: newStatus }
            : listing,
        ),
      );

      actions.updateProduct(updatedProduct);
      toast.success(`Product marked as ${newStatus}`);
    } catch (err) {
      const errors = handleApiError(err);
      toast.error(errors[0].msg);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "bg-green-100 text-green-800", label: "Active" },
      sold: { color: "bg-blue-100 text-blue-800", label: "Sold" },
      inactive: { color: "bg-gray-100 text-gray-800", label: "Inactive" },
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
    };

    const config = statusConfig[status] || statusConfig.active;
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  const categories = [...new Set(listings.map((listing) => listing.category))];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-lg p-6 h-24"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg p-6 h-32"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              My Listings
            </h1>
            <p className="text-gray-600">
              Manage your products and track their performance
            </p>
          </div>
          <Button
            onClick={() => navigate("/add-product")}
            size="lg"
            className="bg-emerald-600 hover:bg-emerald-700 mt-4 sm:mt-0"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add New Product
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
                    Total Listings
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.totalListings}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.activeListings}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Eye className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Total Views
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.totalViews}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Heart className="h-8 w-8 text-red-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    Total Likes
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.totalLikes}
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
                    placeholder="Search your listings..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category
                        .replace("-", " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase())}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={`${sortBy}-${sortOrder}`}
                onValueChange={(value) => {
                  const [field, order] = value.split("-");
                  setSortBy(field);
                  setSortOrder(order);
                }}
              >
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SortDesc className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt-desc">Newest First</SelectItem>
                  <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="views-desc">Most Viewed</SelectItem>
                  <SelectItem value="likeCount-desc">Most Liked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Listings */}
        {filteredListings.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {listings.length === 0
                  ? "No listings yet"
                  : "No matching listings"}
              </h3>
              <p className="text-gray-600 mb-6">
                {listings.length === 0
                  ? "Start by creating your first product listing"
                  : "Try adjusting your search or filters"}
              </p>
              {listings.length === 0 && (
                <Button
                  onClick={() => navigate("/add-product")}
                  size="lg"
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Create Your First Listing
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredListings.map((listing) => (
              <Card
                key={listing._id}
                className="overflow-hidden hover:shadow-md transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Product Image */}
                    <div className="flex-shrink-0">
                      <img
                        src={
                          listing.images[0] ||
                          "https://via.placeholder.com/150x150?text=No+Image"
                        }
                        alt={listing.title}
                        className="w-full sm:w-24 h-48 sm:h-24 object-cover rounded-lg"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 mb-1">
                            {listing.title}
                          </h3>
                          <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                            {listing.description}
                          </p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="capitalize">
                              {listing.category?.replace("-", " ")}
                            </span>
                            <span>•</span>
                            <span className="capitalize">
                              {listing.condition}
                            </span>
                            <span>•</span>
                            <span className="flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {new Date(listing.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-2 mt-2 sm:mt-0">
                          <div className="text-right">
                            <p className="text-2xl font-bold text-emerald-600">
                              ${listing.price}
                            </p>
                            {listing.originalPrice && (
                              <p className="text-sm text-gray-500 line-through">
                                ${listing.originalPrice}
                              </p>
                            )}
                          </div>
                          {getStatusBadge(listing.status)}
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center space-x-6 text-sm text-gray-600 mb-4">
                        <div className="flex items-center">
                          <Eye className="h-4 w-4 mr-1" />
                          {listing.views || 0} views
                        </div>
                        <div className="flex items-center">
                          <Heart className="h-4 w-4 mr-1" />
                          {listing.likeCount || 0} likes
                        </div>
                        <div className="flex items-center">
                          <Package className="h-4 w-4 mr-1" />
                          Qty: {listing.quantity || 1}
                        </div>
                        {listing.soldQuantity && (
                          <div className="flex items-center text-green-600">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            {listing.soldQuantity} sold
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={() => navigate(`/products/${listing._id}`)}
                          variant="outline"
                          size="sm"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Button>

                        <Button
                          onClick={() =>
                            navigate(`/products/${listing._id}/edit`)
                          }
                          variant="outline"
                          size="sm"
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>

                        {listing.status === "active" && (
                          <Button
                            onClick={() =>
                              handleStatusChange(listing._id, "inactive")
                            }
                            variant="outline"
                            size="sm"
                          >
                            Mark as Inactive
                          </Button>
                        )}

                        {listing.status === "inactive" && (
                          <Button
                            onClick={() =>
                              handleStatusChange(listing._id, "active")
                            }
                            variant="outline"
                            size="sm"
                            className="text-emerald-600 border-emerald-600 hover:bg-emerald-50"
                          >
                            Mark as Active
                          </Button>
                        )}

                        {listing.status === "active" && (
                          <Button
                            onClick={() =>
                              handleStatusChange(listing._id, "sold")
                            }
                            variant="outline"
                            size="sm"
                            className="text-blue-600 border-blue-600 hover:bg-blue-50"
                          >
                            Mark as Sold
                          </Button>
                        )}

                        <Button
                          onClick={() => handleDeleteListing(listing._id)}
                          disabled={deleting[listing._id]}
                          variant="outline"
                          size="sm"
                          className="text-red-600 border-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          {deleting[listing._id] ? "Deleting..." : "Delete"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Performance Tips */}
        {listings.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Tips to Improve Your Listings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">
                    Boost Visibility
                  </h4>
                  <ul className="space-y-1">
                    <li>• Add more high-quality photos</li>
                    <li>• Use relevant keywords in your title</li>
                    <li>• Update your listings regularly</li>
                    <li>• Respond quickly to messages</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">
                    Increase Sales
                  </h4>
                  <ul className="space-y-1">
                    <li>• Offer competitive pricing</li>
                    <li>• Provide detailed descriptions</li>
                    <li>• Be honest about condition</li>
                    <li>• Consider bundling related items</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default MyListingsPage;
