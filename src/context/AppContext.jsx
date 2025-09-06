import React, { createContext, useContext, useReducer, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { cartAPI } from "../services/api";

// Initial state
const initialState = {
  user: null,
  cart: {
    items: [],
    totalItems: 0,
    totalPrice: 0,
  },
  products: [],
  categories: [],
  loading: {
    cart: false,
    products: false,
    user: false,
  },
  error: null,
  searchQuery: "",
  selectedCategory: "all",
  priceRange: { min: 0, max: 10000 },
  sortBy: "createdAt",
  sortOrder: "desc",
};

// Action types
const actionTypes = {
  SET_USER: "SET_USER",
  SET_CART: "SET_CART",
  ADD_TO_CART: "ADD_TO_CART",
  UPDATE_CART_ITEM: "UPDATE_CART_ITEM",
  REMOVE_FROM_CART: "REMOVE_FROM_CART",
  CLEAR_CART: "CLEAR_CART",
  SET_PRODUCTS: "SET_PRODUCTS",
  ADD_PRODUCT: "ADD_PRODUCT",
  UPDATE_PRODUCT: "UPDATE_PRODUCT",
  DELETE_PRODUCT: "DELETE_PRODUCT",
  SET_CATEGORIES: "SET_CATEGORIES",
  SET_LOADING: "SET_LOADING",
  SET_ERROR: "SET_ERROR",
  CLEAR_ERROR: "CLEAR_ERROR",
  SET_SEARCH_QUERY: "SET_SEARCH_QUERY",
  SET_SELECTED_CATEGORY: "SET_SELECTED_CATEGORY",
  SET_PRICE_RANGE: "SET_PRICE_RANGE",
  SET_SORT_BY: "SET_SORT_BY",
  SET_SORT_ORDER: "SET_SORT_ORDER",
  TOGGLE_PRODUCT_LIKE: "TOGGLE_PRODUCT_LIKE",
};

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.SET_USER:
      return {
        ...state,
        user: action.payload,
      };

    case actionTypes.SET_CART:
      const cartData = action.payload || {
        items: [],
        totalItems: 0,
        totalPrice: 0,
      };
      return {
        ...state,
        cart: {
          items: cartData.items || [],
          totalItems: cartData.totalItems || 0,
          totalPrice: cartData.totalPrice || 0,
        },
      };

    case actionTypes.ADD_TO_CART:
      const cartItems = state.cart.items || [];
      const existingItemIndex = cartItems.findIndex(
        (item) => item.product?._id === action.payload?.product?._id,
      );

      if (existingItemIndex > -1) {
        // Item already exists, update quantity
        const updatedItems = [...cartItems];
        updatedItems[existingItemIndex].quantity +=
          action.payload.quantity || 1;

        return {
          ...state,
          cart: {
            ...state.cart,
            items: updatedItems,
            totalItems: updatedItems.reduce(
              (total, item) => total + (item.quantity || 0),
              0,
            ),
            totalPrice: updatedItems.reduce(
              (total, item) => total + (item.price || 0) * (item.quantity || 0),
              0,
            ),
          },
        };
      } else {
        // New item
        const newItems = [...cartItems, action.payload];
        return {
          ...state,
          cart: {
            ...state.cart,
            items: newItems,
            totalItems: newItems.reduce(
              (total, item) => total + (item.quantity || 0),
              0,
            ),
            totalPrice: newItems.reduce(
              (total, item) => total + (item.price || 0) * (item.quantity || 0),
              0,
            ),
          },
        };
      }

    case actionTypes.UPDATE_CART_ITEM:
      const currentCartItems = state.cart.items || [];
      const updatedCartItems = currentCartItems.map((item) =>
        item.product?._id === action.payload.productId
          ? { ...item, quantity: action.payload.quantity }
          : item,
      );

      return {
        ...state,
        cart: {
          ...state.cart,
          items: updatedCartItems,
          totalItems: updatedCartItems.reduce(
            (total, item) => total + (item.quantity || 0),
            0,
          ),
          totalPrice: updatedCartItems.reduce(
            (total, item) => total + (item.price || 0) * (item.quantity || 0),
            0,
          ),
        },
      };

    case actionTypes.REMOVE_FROM_CART:
      const remainingItems = (state.cart.items || []).filter(
        (item) => item.product?._id !== action.payload,
      );

      return {
        ...state,
        cart: {
          ...state.cart,
          items: remainingItems,
          totalItems: remainingItems.reduce(
            (total, item) => total + (item.quantity || 0),
            0,
          ),
          totalPrice: remainingItems.reduce(
            (total, item) => total + (item.price || 0) * (item.quantity || 0),
            0,
          ),
        },
      };

    case actionTypes.CLEAR_CART:
      return {
        ...state,
        cart: {
          items: [],
          totalItems: 0,
          totalPrice: 0,
        },
      };

    case actionTypes.SET_PRODUCTS:
      return {
        ...state,
        products: action.payload,
      };

    case actionTypes.ADD_PRODUCT:
      return {
        ...state,
        products: [action.payload, ...state.products],
      };

    case actionTypes.UPDATE_PRODUCT:
      return {
        ...state,
        products: state.products.map((product) =>
          product._id === action.payload._id ? action.payload : product,
        ),
      };

    case actionTypes.DELETE_PRODUCT:
      return {
        ...state,
        products: state.products.filter(
          (product) => product._id !== action.payload,
        ),
      };

    case actionTypes.SET_CATEGORIES:
      return {
        ...state,
        categories: action.payload,
      };

    case actionTypes.SET_LOADING:
      return {
        ...state,
        loading: {
          ...state.loading,
          [action.payload.key]: action.payload.value,
        },
      };

    case actionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    case actionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case actionTypes.SET_SEARCH_QUERY:
      return {
        ...state,
        searchQuery: action.payload,
      };

    case actionTypes.SET_SELECTED_CATEGORY:
      return {
        ...state,
        selectedCategory: action.payload,
      };

    case actionTypes.SET_PRICE_RANGE:
      return {
        ...state,
        priceRange: action.payload,
      };

    case actionTypes.SET_SORT_BY:
      return {
        ...state,
        sortBy: action.payload,
      };

    case actionTypes.SET_SORT_ORDER:
      return {
        ...state,
        sortOrder: action.payload,
      };

    case actionTypes.TOGGLE_PRODUCT_LIKE:
      return {
        ...state,
        products: state.products.map((product) =>
          product._id === action.payload.productId
            ? {
                ...product,
                isLiked: action.payload.isLiked,
                likeCount: action.payload.likeCount,
              }
            : product,
        ),
      };

    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Context provider
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { user: authUser, isAuthenticated, isLoading } = useAuth();

  // Sync custom auth user with app state and load cart
  useEffect(() => {
    const initializeUserData = async () => {
      if (!isLoading && authUser) {
        dispatch({
          type: actionTypes.SET_USER,
          payload: {
            _id: authUser._id,
            id: authUser._id, // Keep both for compatibility
            email: authUser.email,
            firstName: authUser.firstName,
            lastName: authUser.lastName,
            username: authUser.username,
            profileImage: authUser.profileImage,
          },
        });

        // Load user's cart
        try {
          const response = await cartAPI.getCart();
          dispatch({
            type: actionTypes.SET_CART,
            payload: response.data,
          });
        } catch (error) {
          console.error("Failed to load cart:", error);
          // Initialize empty cart on error
          dispatch({
            type: actionTypes.SET_CART,
            payload: {
              items: [],
              totalItems: 0,
              totalPrice: 0,
            },
          });
        }
      } else if (!isLoading && !authUser) {
        dispatch({
          type: actionTypes.SET_USER,
          payload: null,
        });
        // Clear cart when user logs out
        dispatch({
          type: actionTypes.CLEAR_CART,
        });
      }
    };

    initializeUserData();
  }, [authUser, isAuthenticated, isLoading]);

  // Action creators
  const actions = {
    setUser: (user) => dispatch({ type: actionTypes.SET_USER, payload: user }),

    setCart: (cart) => dispatch({ type: actionTypes.SET_CART, payload: cart }),

    addToCart: (item) =>
      dispatch({ type: actionTypes.ADD_TO_CART, payload: item }),

    updateCartItem: (productId, quantity) =>
      dispatch({
        type: actionTypes.UPDATE_CART_ITEM,
        payload: { productId, quantity },
      }),

    removeFromCart: (productId) =>
      dispatch({ type: actionTypes.REMOVE_FROM_CART, payload: productId }),

    clearCart: () => dispatch({ type: actionTypes.CLEAR_CART }),

    setProducts: (products) =>
      dispatch({ type: actionTypes.SET_PRODUCTS, payload: products }),

    addProduct: (product) =>
      dispatch({ type: actionTypes.ADD_PRODUCT, payload: product }),

    updateProduct: (product) =>
      dispatch({ type: actionTypes.UPDATE_PRODUCT, payload: product }),

    deleteProduct: (productId) =>
      dispatch({ type: actionTypes.DELETE_PRODUCT, payload: productId }),

    setCategories: (categories) =>
      dispatch({ type: actionTypes.SET_CATEGORIES, payload: categories }),

    setLoading: (key, value) =>
      dispatch({ type: actionTypes.SET_LOADING, payload: { key, value } }),

    setError: (error) =>
      dispatch({ type: actionTypes.SET_ERROR, payload: error }),

    clearError: () => dispatch({ type: actionTypes.CLEAR_ERROR }),

    setSearchQuery: (query) =>
      dispatch({ type: actionTypes.SET_SEARCH_QUERY, payload: query }),

    setSelectedCategory: (category) =>
      dispatch({ type: actionTypes.SET_SELECTED_CATEGORY, payload: category }),

    setPriceRange: (range) =>
      dispatch({ type: actionTypes.SET_PRICE_RANGE, payload: range }),

    setSortBy: (sortBy) =>
      dispatch({ type: actionTypes.SET_SORT_BY, payload: sortBy }),

    setSortOrder: (order) =>
      dispatch({ type: actionTypes.SET_SORT_ORDER, payload: order }),

    toggleProductLike: (productId, isLiked, likeCount) =>
      dispatch({
        type: actionTypes.TOGGLE_PRODUCT_LIKE,
        payload: { productId, isLiked, likeCount },
      }),
  };

  const value = {
    ...state,
    actions,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Custom hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};

// Selectors for better performance
export const useAppSelector = (selector) => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppSelector must be used within an AppProvider");
  }
  return selector(context);
};

export default AppContext;
