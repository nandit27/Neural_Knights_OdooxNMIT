import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Filter,
  Grid3X3,
  List,
  ChevronDown,
  Heart,
  Eye,
  MapPin,
  Star,
  ArrowRight,
  Leaf,
  Recycle,
  Users,
  Package,
} from "lucide-react";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { useApp } from "../context/AppContext";
import {
  productsAPI,
  formatPrice,
  formatDate,
  getCategoryPlaceholderImage,
} from "../services/api";

const LandingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [showFilters, setShowFilters] = useState(false);

  const {
    searchQuery,
    selectedCategory,
    priceRange,
    sortBy,
    sortOrder,
    actions,
  } = useApp();

  // Initialize search from URL params
  useEffect(() => {
    const search = searchParams.get("search");
    const category = searchParams.get("category");

    if (search) {
      actions.setSearchQuery(search);
    }
    if (category) {
      actions.setSelectedCategory(category);
    }
  }, [searchParams, actions]);

  // Fetch products based on filters
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params = {
          page: 1,
          limit: 12,
          search: searchQuery,
          category: selectedCategory !== "all" ? selectedCategory : undefined,
          minPrice: priceRange.min > 0 ? priceRange.min : undefined,
          maxPrice: priceRange.max < 10000 ? priceRange.max : undefined,
          sortBy,
          sortOrder,
        };

        const response = await productsAPI.getProducts(params);
        setProducts(response.data || []);
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchQuery, selectedCategory, priceRange, sortBy, sortOrder]);

  // Fetch categories and featured products on mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [categoriesResponse, featuredResponse] = await Promise.all([
          productsAPI.getCategories(),
          productsAPI.getFeaturedProducts(8),
        ]);

        setCategories(categoriesResponse.data || []);
        setFeaturedProducts(featuredResponse.data || []);
      } catch (error) {
        console.error("Error fetching initial data:", error);
      }
    };

    fetchInitialData();
  }, []);

  const handleSearch = (query) => {
    actions.setSearchQuery(query);
    const params = new URLSearchParams(searchParams);
    if (query) {
      params.set("search", query);
    } else {
      params.delete("search");
    }
    setSearchParams(params);
  };

  const handleCategoryChange = (category) => {
    actions.setSelectedCategory(category);
    const params = new URLSearchParams(searchParams);
    if (category && category !== "all") {
      params.set("category", category);
    } else {
      params.delete("category");
    }
    setSearchParams(params);
  };

  const handleLikeProduct = async (productId) => {
    try {
      const response = await productsAPI.likeProduct(productId);
      actions.toggleProductLike(
        productId,
        response.data.isLiked,
        response.data.likeCount,
      );
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const stats = [
    { label: "Active Users", value: "10K+", icon: Users },
    { label: "Items Sold", value: "25K+", icon: Package },
    { label: "CO₂ Saved", value: "500T", icon: Leaf },
    { label: "Waste Diverted", value: "50T", icon: Recycle },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Banner Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-emerald-50 via-white to-blue-50 py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-6xl font-bold text-gray-900 mb-6"
            >
              Discover{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-blue-600">
                Sustainable
              </span>
              <br />
              Second-Hand Treasures
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto"
            >
              Join thousands of eco-conscious shoppers finding amazing pre-owned
              items while reducing environmental impact. Every purchase makes a
              difference.
            </motion.p>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="max-w-2xl mx-auto mb-8"
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="Search for amazing second-hand finds..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-12 pr-4 py-4 text-lg rounded-2xl border-2 border-gray-200 focus:border-emerald-400 focus:ring-emerald-400 shadow-lg"
                />
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-100 rounded-xl mb-2">
                    <stat.icon className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Categories Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="py-16 bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Browse by Category
          </h2>

          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              onClick={() => handleCategoryChange("all")}
              className="rounded-full"
            >
              All Categories
            </Button>
            {categories.slice(0, 8).map((category) => (
              <Button
                key={category.name}
                variant={
                  selectedCategory === category.name ? "default" : "outline"
                }
                onClick={() => handleCategoryChange(category.name)}
                className="rounded-full"
              >
                {category.name} ({category.count})
              </Button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Filters and Sort */}
      <section className="py-6 bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="h-4 w-4" />
                Filters
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${showFilters ? "rotate-180" : ""}`}
                />
              </Button>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">View:</span>
                <div className="flex border rounded-lg overflow-hidden">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="rounded-none"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="rounded-none"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Select
                value={sortBy}
                onValueChange={(value) => actions.setSortBy(value)}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">Date Added</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                  <SelectItem value="title">Name</SelectItem>
                  <SelectItem value="views">Popularity</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={sortOrder}
                onValueChange={(value) => actions.setSortOrder(value)}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">Descending</SelectItem>
                  <SelectItem value="asc">Ascending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Extended Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-6 pt-6 border-t border-gray-200"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price Range
                    </label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={priceRange.min || ""}
                        onChange={(e) =>
                          actions.setPriceRange({
                            ...priceRange,
                            min: parseInt(e.target.value) || 0,
                          })
                        }
                      />
                      <span className="text-gray-500">to</span>
                      <Input
                        type="number"
                        placeholder="Max"
                        value={priceRange.max === 10000 ? "" : priceRange.max}
                        onChange={(e) =>
                          actions.setPriceRange({
                            ...priceRange,
                            max: parseInt(e.target.value) || 10000,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Condition
                    </label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Any condition" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Any condition</SelectItem>
                        <SelectItem value="New">New</SelectItem>
                        <SelectItem value="Like New">Like New</SelectItem>
                        <SelectItem value="Good">Good</SelectItem>
                        <SelectItem value="Fair">Fair</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-end">
                    <Button
                      onClick={() => {
                        actions.setSearchQuery("");
                        actions.setSelectedCategory("all");
                        actions.setPriceRange({ min: 0, max: 10000 });
                        setSearchParams({});
                      }}
                      variant="outline"
                      className="w-full"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="bg-gray-200 aspect-square rounded-2xl mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <motion.div
              layout
              className={`grid gap-6 ${
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : "grid-cols-1 max-w-4xl mx-auto"
              }`}
            >
              {products.map((product, index) => (
                <motion.div
                  key={product._id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <Card className="overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 rounded-2xl">
                    <div className="relative">
                      <img
                        src={
                          product.images?.[0] ||
                          getCategoryPlaceholderImage(product.category)
                        }
                        alt={product.title}
                        className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      <div className="absolute top-3 right-3">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleLikeProduct(product._id)}
                          className="bg-white/80 backdrop-blur-sm hover:bg-white rounded-full w-9 h-9 p-0"
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              product.isLiked
                                ? "fill-red-500 text-red-500"
                                : "text-gray-600"
                            }`}
                          />
                        </Button>
                      </div>

                      <div className="absolute bottom-3 left-3 flex items-center gap-2 text-white text-xs">
                        <div className="bg-black/50 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {product.views}
                        </div>
                        <div className="bg-black/50 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                          <Heart className="h-3 w-3" />
                          {product.likeCount || 0}
                        </div>
                      </div>
                    </div>

                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-1">
                          {product.title}
                        </h3>
                        <div className="text-lg font-bold text-emerald-600">
                          {formatPrice(product.price)}
                        </div>
                      </div>

                      <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                        {product.description}
                      </p>

                      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <span className="bg-gray-100 px-2 py-1 rounded-full">
                          {product.condition}
                        </span>
                        <span>{product.category}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img
                            src={
                              product.seller?.profileImage ||
                              "https://via.placeholder.com/32x32?text=U"
                            }
                            alt={product.seller?.username}
                            className="w-6 h-6 rounded-full"
                          />
                          <span className="text-xs text-gray-600">
                            {product.seller?.username}
                          </span>
                        </div>

                        <Link to={`/products/${product._id}`}>
                          <Button size="sm" className="rounded-full">
                            View
                            <ArrowRight className="h-3 w-3 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-16">
              <div className="w-32 h-32 bg-gradient-to-br from-emerald-50 to-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="h-12 w-12 text-emerald-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                No products found
              </h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                {searchQuery
                  ? `We couldn't find any products matching "${searchQuery}". Try different keywords or explore our categories below.`
                  : "No products match your current filters. Try adjusting your search criteria."}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button
                  onClick={() => {
                    actions.setSearchQuery("");
                    actions.setSelectedCategory("all");
                    actions.setPriceRange({ min: 0, max: 10000 });
                    setSearchParams({});
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <Package className="h-4 w-4 mr-2" />
                  Browse All Products
                </Button>

                {searchQuery && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      actions.setSearchQuery("");
                      setSearchParams((prev) => {
                        const newParams = new URLSearchParams(prev);
                        newParams.delete("search");
                        return newParams;
                      });
                    }}
                  >
                    Clear Search
                  </Button>
                )}
              </div>

              {/* Popular categories suggestion */}
              <div className="mt-12">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  Try browsing popular categories
                </h4>
                <div className="flex flex-wrap justify-center gap-3">
                  {["electronics", "clothing", "home-garden", "books"].map(
                    (category) => (
                      <Button
                        key={category}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          actions.setSelectedCategory(category);
                          actions.setSearchQuery("");
                          setSearchParams({ category });
                        }}
                        className="capitalize hover:bg-emerald-50 hover:border-emerald-300"
                      >
                        {category.replace("-", " & ")}
                      </Button>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Featured Products Section */}
      {featuredProducts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="py-16 bg-gradient-to-br from-emerald-50 to-blue-50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Featured Finds
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Discover our handpicked selection of amazing second-hand items
                loved by our community.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 4).map((product, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl">
                    <div className="relative">
                      <img
                        src={
                          product.images?.[0] ||
                          getCategoryPlaceholderImage(product.category)
                        }
                        alt={product.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-3 left-3">
                        <div className="bg-emerald-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                          Featured
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                        {product.title}
                      </h3>
                      <div className="text-lg font-bold text-emerald-600 mb-2">
                        {formatPrice(product.price)}
                      </div>
                      <Link to={`/products/${product._id}`}>
                        <Button className="w-full rounded-full">
                          View Details
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>
      )}
    </div>
  );
};

export default LandingPage;
