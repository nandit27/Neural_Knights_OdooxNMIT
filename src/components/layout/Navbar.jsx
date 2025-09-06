import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  Plus,
  Package,
  User,
  Heart,
  Home,
} from "lucide-react";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useApp } from "../../context/AppContext";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, actions } = useApp();
  const { isAuthenticated, isLoading, user, logout } = useAuth();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      actions.setSearchQuery(searchQuery);
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const navigationItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "My Listings", href: "/my-listings", icon: Package },
    { name: "Purchases", href: "/purchases", icon: Heart },
    { name: "Profile", href: "/profile", icon: User },
  ];

  const isActivePage = (href) => {
    if (href === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(href);
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200/50 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <motion.div whileHover={{ scale: 1.05 }} className="flex-shrink-0">
            <Link
              to="/"
              className="flex items-center space-x-2 text-xl font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <span>EcoFinds</span>
            </Link>
          </motion.div>

          {/* Search Bar - Hidden on mobile */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} className="w-full relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full rounded-full border-gray-200 focus:border-emerald-400 focus:ring-emerald-400"
                />
              </div>
            </form>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated && (
              <>
                {/* Add Product Button */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    asChild
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-4 py-2 flex items-center space-x-2"
                  >
                    <Link to="/add-product">
                      <Plus className="h-4 w-4" />
                      <span>Sell</span>
                    </Link>
                  </Button>
                </motion.div>

                {/* Cart Button */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={() => {
                      if (isLoading) return;
                      if (!isAuthenticated) {
                        navigate("/auth");
                      } else {
                        navigate("/cart");
                      }
                    }}
                    variant="ghost"
                    className="relative rounded-full p-2"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {cart.totalItems > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium"
                      >
                        {cart.totalItems}
                      </motion.span>
                    )}
                  </Button>
                </motion.div>

                {/* Navigation Links */}
                <div className="flex items-center space-x-1">
                  {navigationItems.slice(1).map((item) => (
                    <motion.div
                      key={item.name}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        onClick={() => {
                          if (isLoading) return;
                          if (!isAuthenticated) {
                            navigate("/auth");
                          } else {
                            navigate(item.href);
                          }
                        }}
                        variant={isActivePage(item.href) ? "default" : "ghost"}
                        className={`rounded-full ${
                          isActivePage(item.href)
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                            : "hover:bg-gray-100"
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        <span className="hidden lg:inline">{item.name}</span>
                      </Button>
                    </motion.div>
                  ))}
                </div>

                {/* User Profile Button */}
                <div className="relative">
                  <Button
                    onClick={() => navigate("/profile")}
                    className="bg-gray-100 hover:bg-gray-200 rounded-full p-2"
                  >
                    <User className="h-5 w-5" />
                  </Button>
                </div>
              </>
            )}

            {!isAuthenticated && !isLoading && (
              <Button 
                onClick={() => navigate("/auth")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-6 py-2"
              >
                Sign In
              </Button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2"
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-full rounded-full border-gray-200 focus:border-emerald-400 focus:ring-emerald-400"
            />
          </form>
        </div>
      </div>

      {/* Mobile Menu */}
      <motion.div
        initial={false}
        animate={
          isMenuOpen
            ? { height: "auto", opacity: 1 }
            : { height: 0, opacity: 0 }
        }
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="md:hidden overflow-hidden bg-white border-t border-gray-200"
      >
        <div className="px-4 py-2 space-y-1">
          {isAuthenticated && (
            <>
              {navigationItems.map((item) => (
                <motion.div
                  key={item.name}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      if (isLoading) return;
                      if (!isAuthenticated) {
                        navigate("/auth");
                      } else {
                        navigate(item.href);
                      }
                    }}
                    className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left ${
                      isActivePage(item.href)
                        ? "bg-emerald-100 text-emerald-700"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </button>
                </motion.div>
              ))}

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (isLoading) return;
                    if (!isAuthenticated) {
                      navigate("/auth");
                    } else {
                      navigate("/cart");
                    }
                  }}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors w-full text-left"
                >
                  <div className="flex items-center space-x-3">
                    <ShoppingCart className="h-4 w-4" />
                    <span>Cart</span>
                  </div>
                  {cart.totalItems > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                      {cart.totalItems}
                    </span>
                  )}
                </button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/add-product"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Sell Item</span>
                </Link>
              </motion.div>

              <div className="pt-2 border-t border-gray-200">
                <div className="px-3 py-2">
                  <button
                    onClick={logout}
                    className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg px-3 py-2 text-sm font-medium"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}

          {!isAuthenticated && !isLoading && (
            <div className="px-3 py-2">
              <Button 
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate("/auth");
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
              >
                Sign In
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.nav>
  );
};

export default Navbar;
