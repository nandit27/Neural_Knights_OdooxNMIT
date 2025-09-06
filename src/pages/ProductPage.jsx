import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import {
  Heart,
  Share2,
  ShoppingCart,
  Star,
  MapPin,
  Calendar,
  Package,
  Shield,
  ArrowLeft,
  User,
  MessageCircle,
  Truck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { useApp } from "../context/AppContext";
import { productsAPI, cartAPI, handleApiError } from "../services/api";

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, actions } = useApp();

  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await productsAPI.getProduct(id);
        const productData = response.data.product;
        const relatedProductsData = response.data.relatedProducts;
        
        setProduct(productData);
        setIsLiked(productData.isLiked || false);
        setLikeCount(productData.likeCount || 0);

        // Set seller information (it's already populated in the product data)
        if (productData.seller) {
          setSeller(productData.seller);
        }

        // Set related products from the API response
        setRelatedProducts(relatedProductsData || []);
      } catch (err) {
        setError(err.message);
        toast.error("Failed to load product details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleLike = async () => {
    if (!user) {
      toast.error("Please sign in to like products");
      return;
    }

    try {
      const result = await productsAPI.likeProduct(id);
      setIsLiked(result.isLiked);
      setLikeCount(result.likeCount);
      toast.success(result.isLiked ? "Product liked!" : "Product unliked!");
    } catch (err) {
      const errors = handleApiError(err);
      toast.error(errors[0].msg);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: product.title,
        text: product.description,
        url: window.location.href,
      });
    } catch (err) {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied to clipboard!");
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.error("Please sign in to add items to cart");
      return;
    }

    if (product.seller._id === user._id) {
      toast.error("You cannot buy your own product");
      return;
    }

    try {
      setAddingToCart(true);
      
      // Make API call to add item to cart
      const response = await cartAPI.addToCart(product._id, quantity);
      
      // Update local cart state
      actions.setCart(response.data);
      
      toast.success("Product added to cart!");
    } catch (err) {
      toast.error("Failed to add product to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
    setTimeout(() => {
      navigate("/cart");
    }, 500);
  };

  const nextImage = () => {
    setSelectedImageIndex((prev) =>
      prev === product.images.length - 1 ? 0 : prev + 1,
    );
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) =>
      prev === 0 ? product.images.length - 1 : prev - 1,
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-gray-200 rounded-lg"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-20 bg-gray-200 rounded"></div>
                <div className="h-12 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="py-20">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Product Not Found
            </h1>
            <p className="text-gray-600 mb-6">
              The product you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => navigate("/")} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isInCart = cart.items.some((item) => item.product._id === product._id);
  const isOwner = user?._id === product.seller._id;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-8">
          <Link to="/" className="hover:text-emerald-600">
            Home
          </Link>
          <span>/</span>
          <Link
            to={`/?category=${product.category}`}
            className="hover:text-emerald-600 capitalize"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="relative bg-white rounded-2xl shadow-lg overflow-hidden">
              <img
                src={
                  product.images[selectedImageIndex] ||
                  "https://via.placeholder.com/600x400?text=No+Image"
                }
                alt={product.title}
                className="w-full h-96 object-cover"
              />
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg transition-all"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg transition-all"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    {product.images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`w-3 h-3 rounded-full transition-all ${
                          index === selectedImageIndex
                            ? "bg-white"
                            : "bg-white/50"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Images */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.slice(0, 4).map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`relative bg-white rounded-lg overflow-hidden border-2 transition-all ${
                      index === selectedImageIndex
                        ? "border-emerald-500"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.title} ${index + 1}`}
                      className="w-full h-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {product.title}
              </h1>
              <div className="flex items-center space-x-4">
                <span className="text-3xl font-bold text-emerald-600">
                  ${product.price}
                </span>
                {product.originalPrice &&
                  product.originalPrice > product.price && (
                    <span className="text-xl text-gray-500 line-through">
                      ${product.originalPrice}
                    </span>
                  )}
                <span className="bg-emerald-100 text-emerald-800 text-sm font-medium px-3 py-1 rounded-full capitalize">
                  {product.condition}
                </span>
              </div>
            </div>

            {/* Product Stats */}
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center">
                <Heart
                  className={`h-4 w-4 mr-1 ${isLiked ? "fill-red-500 text-red-500" : ""}`}
                />
                {likeCount} likes
              </div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                Listed {new Date(product.createdAt).toLocaleDateString()}
              </div>
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-1" />
                {product.location || "Location not specified"}
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Description
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Product Details */}
            <Card>
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Category:</span>
                  <span className="font-medium capitalize">
                    {product.category}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Condition:</span>
                  <span className="font-medium capitalize">
                    {product.condition}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Available Quantity:</span>
                  <span className="font-medium">{product.quantity || 1}</span>
                </div>
                {product.brand && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Brand:</span>
                    <span className="font-medium">{product.brand}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            {!isOwner && (
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <label htmlFor="quantity" className="text-sm font-medium">
                      Quantity:
                    </label>
                    <select
                      id="quantity"
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {[...Array(Math.min(product.quantity || 1, 10))].map(
                        (_, i) => (
                          <option key={i} value={i + 1}>
                            {i + 1}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button
                    onClick={handleAddToCart}
                    disabled={addingToCart}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {isInCart ? "Added to Cart" : "Add to Cart"}
                  </Button>
                  <Button
                    onClick={handleBuyNow}
                    variant="outline"
                    className="flex-1 border-emerald-600 text-emerald-600 hover:bg-emerald-50"
                  >
                    Buy Now
                  </Button>
                </div>

                <div className="flex space-x-2">
                  <Button
                    onClick={handleLike}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Heart
                      className={`h-4 w-4 mr-2 ${isLiked ? "fill-red-500 text-red-500" : ""}`}
                    />
                    {isLiked ? "Liked" : "Like"}
                  </Button>
                  <Button
                    onClick={handleShare}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            )}

            {isOwner && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                  This is your product. You can manage it from your{" "}
                  <Link to="/my-listings" className="font-medium underline">
                    listings page
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Seller Info */}
        {seller && (
          <Card className="mb-12">
            <CardHeader>
              <CardTitle>Sold by</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                  {seller.profileImage ? (
                    <img
                      src={seller.profileImage}
                      alt={seller.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-8 w-8 text-gray-400" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">
                    {seller.username}
                  </h3>
                  <p className="text-gray-600">
                    Member since {new Date(seller.createdAt).getFullYear()}
                  </p>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center text-yellow-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="ml-1 text-sm">
                        {seller.rating || 5.0}
                      </span>
                    </div>
                    <span className="text-sm text-gray-600">
                      {seller.productCount || 0} products
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    onClick={() => navigate(`/user/${seller._id}`)}
                    variant="outline"
                    size="sm"
                  >
                    View Profile
                  </Button>
                  {!isOwner && (
                    <Button variant="outline" size="sm">
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Message
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Safety & Trust */}
        <Card className="mb-12">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center space-x-3">
                <Shield className="h-8 w-8 text-emerald-600" />
                <div>
                  <h4 className="font-medium">Secure Payments</h4>
                  <p className="text-sm text-gray-600">
                    Your payment information is protected
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Truck className="h-8 w-8 text-emerald-600" />
                <div>
                  <h4 className="font-medium">Fast Delivery</h4>
                  <p className="text-sm text-gray-600">
                    Quick and reliable shipping
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <MessageCircle className="h-8 w-8 text-emerald-600" />
                <div>
                  <h4 className="font-medium">24/7 Support</h4>
                  <p className="text-sm text-gray-600">
                    Get help whenever you need it
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Related Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <Link
                    key={relatedProduct._id}
                    to={`/products/${relatedProduct._id}`}
                    className="group"
                  >
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden transition-all group-hover:shadow-md">
                      <img
                        src={
                          relatedProduct.images[0] ||
                          "https://via.placeholder.com/300x200?text=No+Image"
                        }
                        alt={relatedProduct.title}
                        className="w-full h-40 object-cover"
                      />
                      <div className="p-4">
                        <h4 className="font-medium text-gray-900 mb-1 line-clamp-2">
                          {relatedProduct.title}
                        </h4>
                        <p className="text-emerald-600 font-semibold">
                          ${relatedProduct.price}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ProductPage;
