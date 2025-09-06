import axios from "axios";

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5004/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    // Get token from localStorage
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Something went wrong";

    // Handle specific error cases
    if (error.response?.status === 401) {
      // Token might be expired or invalid
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      console.warn("Authentication expired - redirecting to login");

      // Redirect to login if not already on auth page
      if (!window.location.pathname.includes("/auth")) {
        window.location.href = "/auth";
      }
    }

    return Promise.reject({
      message,
      status: error.response?.status,
      data: error.response?.data,
    });
  },
);

// Auth API
export const authAPI = {
  login: (identifier, password) =>
    api.post("/auth/login", { identifier, password }),
  register: (userData) => api.post("/auth/register", userData),
  getProfile: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
  changePassword: (currentPassword, newPassword) =>
    api.post("/auth/change-password", { currentPassword, newPassword }),
  logout: () => api.post("/auth/logout"),
  deleteAccount: () => api.delete("/auth/account"),
  getUserById: (id) => api.get(`/auth/users/${id}`),
};

// Products API
export const productsAPI = {
  getProducts: (params = {}) => api.get("/products", { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  createProduct: (data) => api.post("/products", data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`),
  likeProduct: (id) => api.post(`/products/${id}/like`),
  getCategories: () => api.get("/products/categories"),
  getFeaturedProducts: (limit = 8) =>
    api.get(`/products/featured?limit=${limit}`),
  getUserProducts: (userId, params = {}) =>
    api.get(`/products/user/${userId}`, { params }),
  searchProducts: (query, params = {}) =>
    api.get("/products", { params: { search: query, ...params } }),
};

// Cart API
export const cartAPI = {
  getCart: () => api.get("/cart"),
  addToCart: (productId, quantity = 1) =>
    api.post("/cart/add", { productId, quantity }),
  updateCart: (productId, quantity) =>
    api.put("/cart/update", { productId, quantity }),
  removeFromCart: (productId) => api.delete(`/cart/remove/${productId}`),
  clearCart: () => api.delete("/cart/clear"),
  getCartCount: () => api.get("/cart/count"),
  validateCart: () => api.post("/cart/validate"),
};

// Purchases API
export const purchasesAPI = {
  checkout: (data) => api.post("/purchases/checkout", data),
  getPurchases: (params = {}) => api.get("/purchases", { params }),
  getSales: (params = {}) => api.get("/purchases/sales", { params }),
  getPurchase: (id) => api.get(`/purchases/${id}`),
  updatePurchaseStatus: (id, status, note, trackingNumber) =>
    api.put(`/purchases/${id}/status`, { status, note, trackingNumber }),
  ratePurchase: (id, score, review) =>
    api.post(`/purchases/${id}/rate`, { score, review }),
  raiseDispute: (id, reason, description) =>
    api.post(`/purchases/${id}/dispute`, { reason, description }),
  getStats: () => api.get("/purchases/stats/summary"),
};

// Users API
export const usersAPI = {
  getProfile: () => api.get("/users/profile"),
  updateProfile: (data) => api.put("/users/profile", data),
  getUser: (id) => api.get(`/users/${id}`),
  getUserProducts: (id, params = {}) =>
    api.get(`/users/${id}/products`, { params }),
  searchUsers: (query, params = {}) =>
    api.get("/users/search", { params: { q: query, ...params } }),
  getDashboardStats: () => api.get("/users/dashboard/stats"),
  updateProfileImage: (imageUrl) =>
    api.put("/users/profile/image", { imageUrl }),
  deactivateAccount: () => api.delete("/users/account"),
};

// Utility functions
export const handleApiError = (error) => {
  // Only log non-auth errors to reduce console noise
  if (error.status !== 401) {
    console.error("API Error:", error);
  }

  if (error.status === 400) {
    return error.data?.errors || [{ msg: error.message }];
  }

  if (error.status === 401) {
    return [{ msg: "Please sign in to continue" }];
  }

  if (error.status === 403) {
    return [{ msg: "You don't have permission to perform this action" }];
  }

  if (error.status === 404) {
    return [{ msg: "Resource not found" }];
  }

  if (error.status >= 500) {
    return [{ msg: "Server error. Please try again later." }];
  }

  return [{ msg: error.message || "Something went wrong" }];
};

export const uploadImage = async (file) => {
  // This would typically upload to a service like Cloudinary
  // For now, we'll return a placeholder URL
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      // In a real app, you'd upload to your image service here
      resolve(
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=300&fit=crop&auto=format&q=60",
      );
    };
    reader.readAsDataURL(file);
  });
};

export const getCategoryPlaceholderImage = (category) => {
  const categoryImages = {
    electronics:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=300&fit=crop&auto=format&q=60",
    clothing:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=300&fit=crop&auto=format&q=60",
    "home-garden":
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop&auto=format&q=60",
    books:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop&auto=format&q=60",
    sports:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop&auto=format&q=60",
    toys: "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=400&h=300&fit=crop&auto=format&q=60",
    automotive:
      "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400&h=300&fit=crop&auto=format&q=60",
    "health-beauty":
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=300&fit=crop&auto=format&q=60",
    jewelry:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=300&fit=crop&auto=format&q=60",
    "art-collectibles":
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format&q=60",
    "musical-instruments":
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop&auto=format&q=60",
    other:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=300&fit=crop&auto=format&q=60",
  };

  return categoryImages[category] || categoryImages.other;
};

export const formatPrice = (price) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
};

export const formatDate = (date) => {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

export const formatDateTime = (date) => {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

export default api;
