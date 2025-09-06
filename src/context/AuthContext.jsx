import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

const AuthContext = createContext({});

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem("auth_token");
        const storedUser = localStorage.getItem("auth_user");

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          setIsAuthenticated(true);

          // Verify token is still valid by fetching user profile
          try {
            const response = await fetch("/api/auth/me", {
              headers: {
                Authorization: `Bearer ${storedToken}`,
                "Content-Type": "application/json",
              },
            });

            if (!response.ok) {
              throw new Error("Token validation failed");
            }

            const data = await response.json();
            if (data.success && data.data.user) {
              setUser(data.data.user);
            } else {
              throw new Error("Invalid user data");
            }
          } catch (error) {
            // Token is invalid, clear auth state
            console.warn("Token validation failed:", error.message);
            await logout();
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        await logout();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (identifier, password) => {
    try {
      setIsLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      if (data.success && data.data) {
        const { user: userData, token: authToken } = data.data;

        // Store in state
        setUser(userData);
        setToken(authToken);
        setIsAuthenticated(true);

        // Store in localStorage
        localStorage.setItem("auth_token", authToken);
        localStorage.setItem("auth_user", JSON.stringify(userData));

        toast.success("Login successful!");
        return { success: true, user: userData };
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error.message || "Login failed");
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setIsLoading(true);

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      if (data.success && data.data) {
        const { user: newUser, token: authToken } = data.data;

        // Store in state
        setUser(newUser);
        setToken(authToken);
        setIsAuthenticated(true);

        // Store in localStorage
        localStorage.setItem("auth_token", authToken);
        localStorage.setItem("auth_user", JSON.stringify(newUser));

        toast.success("Account created successfully!");
        return { success: true, user: newUser };
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(error.message || "Registration failed");
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Call logout endpoint if token exists
      if (token) {
        try {
          await fetch("/api/auth/logout", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });
        } catch (error) {
          // Don't fail logout if API call fails
          console.warn("Logout API call failed:", error);
        }
      }

      // Clear state
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);

      // Clear localStorage
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");

      toast.success("Logged out successfully!");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed");
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profileData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      if (data.success && data.data.user) {
        const updatedUser = data.data.user;
        setUser(updatedUser);
        localStorage.setItem("auth_user", JSON.stringify(updatedUser));

        toast.success("Profile updated successfully!");
        return { success: true, user: updatedUser };
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error(error.message || "Profile update failed");
      return { success: false, error: error.message };
    }
  };

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    try {
      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password change failed");
      }

      toast.success("Password changed successfully!");
      return { success: true };
    } catch (error) {
      console.error("Password change error:", error);
      toast.error(error.message || "Password change failed");
      return { success: false, error: error.message };
    }
  };

  // Delete account
  const deleteAccount = async () => {
    try {
      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await fetch("/api/auth/account", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Account deletion failed");
      }

      // Clear auth state after successful deletion
      await logout();
      toast.success("Account deleted successfully!");
      return { success: true };
    } catch (error) {
      console.error("Account deletion error:", error);
      toast.error(error.message || "Account deletion failed");
      return { success: false, error: error.message };
    }
  };

  // Get auth headers for API calls
  const getAuthHeaders = () => {
    if (!token) {
      return {};
    }

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  // Check if user has permission for an action
  const hasPermission = (permission) => {
    if (!user) return false;

    // For now, all authenticated users have basic permissions
    // You can extend this based on user roles/permissions
    switch (permission) {
      case "create_product":
      case "update_profile":
      case "delete_account":
        return isAuthenticated;
      case "admin":
        return user.isAdmin || false;
      default:
        return isAuthenticated;
    }
  };

  const value = {
    // State
    user,
    token,
    isLoading,
    isAuthenticated,

    // Actions
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    deleteAccount,

    // Utilities
    getAuthHeaders,
    hasPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};

// HOC for components that require authentication
export const withAuth = (Component) => {
  return function AuthenticatedComponent(props) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      );
    }

    if (!isAuthenticated) {
      // Redirect to login or show auth form
      return <div>Please log in to access this page.</div>;
    }

    return <Component {...props} />;
  };
};

export default AuthContext;
