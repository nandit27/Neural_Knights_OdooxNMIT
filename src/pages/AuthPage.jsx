import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, User, UserPlus, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { toast } from "sonner";

const AuthPage = () => {
  const { login, register, isLoading } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form states
  const [loginForm, setLoginForm] = useState({
    identifier: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
  });

  const [errors, setErrors] = useState({});

  // Handle login form submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrors({});

    // Basic validation
    if (!loginForm.identifier.trim()) {
      setErrors({ identifier: "Username or email is required" });
      return;
    }

    if (!loginForm.password) {
      setErrors({ password: "Password is required" });
      return;
    }

    const result = await login(loginForm.identifier, loginForm.password);

    if (result.success) {
      // Auth context will handle the redirect
      toast.success("Welcome back!");
    }
  };

  // Handle register form submission
  const handleRegister = async (e) => {
    e.preventDefault();
    setErrors({});

    // Basic validation
    const validationErrors = {};

    if (!registerForm.username.trim()) {
      validationErrors.username = "Username is required";
    } else if (registerForm.username.length < 3) {
      validationErrors.username = "Username must be at least 3 characters";
    } else if (!/^[a-zA-Z0-9_]+$/.test(registerForm.username)) {
      validationErrors.username =
        "Username can only contain letters, numbers, and underscores";
    }

    if (!registerForm.email.trim()) {
      validationErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(registerForm.email)) {
      validationErrors.email = "Please enter a valid email";
    }

    if (!registerForm.password) {
      validationErrors.password = "Password is required";
    } else if (registerForm.password.length < 6) {
      validationErrors.password = "Password must be at least 6 characters";
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      validationErrors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const { confirmPassword, ...registerData } = registerForm;
    const result = await register(registerData);

    if (result.success) {
      toast.success("Account created successfully!");
    }
  };

  // Handle input changes for login form
  const handleLoginChange = (field, value) => {
    setLoginForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  // Handle input changes for register form
  const handleRegisterChange = (field, value) => {
    setRegisterForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  // Demo account login
  const handleDemoLogin = async () => {
    await login("demo@ecofinds.com", "demo123");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-800">EcoFinds</h1>
          <p className="text-gray-600 mt-2">Sustainable Marketplace</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-center">
              {isLoginMode ? "Welcome Back" : "Create Account"}
            </CardTitle>
            <p className="text-center text-gray-600">
              {isLoginMode
                ? "Sign in to your account to continue"
                : "Join EcoFinds and start trading sustainably"}
            </p>
          </CardHeader>

          <CardContent>
            <AnimatePresence mode="wait">
              {isLoginMode ? (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleLogin}
                  className="space-y-4"
                >
                  {/* Username/Email field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Username or Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="text"
                        value={loginForm.identifier}
                        onChange={(e) =>
                          handleLoginChange("identifier", e.target.value)
                        }
                        className={`pl-10 ${errors.identifier ? "border-red-500" : ""}`}
                        placeholder="Enter username or email"
                        disabled={isLoading}
                      />
                    </div>
                    {errors.identifier && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.identifier}
                      </p>
                    )}
                  </div>

                  {/* Password field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type={showPassword ? "text" : "password"}
                        value={loginForm.password}
                        onChange={(e) =>
                          handleLoginChange("password", e.target.value)
                        }
                        className={`pl-10 pr-10 ${errors.password ? "border-red-500" : ""}`}
                        placeholder="Enter password"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        disabled={isLoading}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Submit button */}
                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    disabled={isLoading}
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    {isLoading ? "Signing In..." : "Sign In"}
                  </Button>

                  {/* Demo login button */}
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleDemoLogin}
                    disabled={isLoading}
                  >
                    Try Demo Account
                  </Button>
                </motion.form>
              ) : (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleRegister}
                  className="space-y-4"
                >
                  {/* First and Last Name */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        First Name
                      </label>
                      <Input
                        type="text"
                        value={registerForm.firstName}
                        onChange={(e) =>
                          handleRegisterChange("firstName", e.target.value)
                        }
                        placeholder="First name"
                        disabled={isLoading}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Last Name
                      </label>
                      <Input
                        type="text"
                        value={registerForm.lastName}
                        onChange={(e) =>
                          handleRegisterChange("lastName", e.target.value)
                        }
                        placeholder="Last name"
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  {/* Username */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Username
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="text"
                        value={registerForm.username}
                        onChange={(e) =>
                          handleRegisterChange("username", e.target.value)
                        }
                        className={`pl-10 ${errors.username ? "border-red-500" : ""}`}
                        placeholder="Choose a username"
                        disabled={isLoading}
                      />
                    </div>
                    {errors.username && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.username}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="email"
                        value={registerForm.email}
                        onChange={(e) =>
                          handleRegisterChange("email", e.target.value)
                        }
                        className={`pl-10 ${errors.email ? "border-red-500" : ""}`}
                        placeholder="Enter your email"
                        disabled={isLoading}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type={showPassword ? "text" : "password"}
                        value={registerForm.password}
                        onChange={(e) =>
                          handleRegisterChange("password", e.target.value)
                        }
                        className={`pl-10 pr-10 ${errors.password ? "border-red-500" : ""}`}
                        placeholder="Create a password"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        disabled={isLoading}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type={showConfirmPassword ? "text" : "password"}
                        value={registerForm.confirmPassword}
                        onChange={(e) =>
                          handleRegisterChange(
                            "confirmPassword",
                            e.target.value,
                          )
                        }
                        className={`pl-10 pr-10 ${errors.confirmPassword ? "border-red-500" : ""}`}
                        placeholder="Confirm your password"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        disabled={isLoading}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>

                  {/* Submit button */}
                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    disabled={isLoading}
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    {isLoading ? "Creating Account..." : "Create Account"}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Toggle between login and register */}
            <div className="mt-6 text-center">
              <p className="text-gray-600">
                {isLoginMode
                  ? "Don't have an account?"
                  : "Already have an account?"}
              </p>
              <button
                onClick={() => {
                  setIsLoginMode(!isLoginMode);
                  setErrors({});
                  setLoginForm({ identifier: "", password: "" });
                  setRegisterForm({
                    username: "",
                    email: "",
                    password: "",
                    confirmPassword: "",
                    firstName: "",
                    lastName: "",
                  });
                }}
                className="text-emerald-600 hover:text-emerald-700 font-medium mt-1"
                disabled={isLoading}
              >
                {isLoginMode ? "Create an account" : "Sign in instead"}
              </button>
            </div>

            {/* Demo accounts info */}
            {isLoginMode && (
              <div className="mt-6 p-4 bg-emerald-50 rounded-lg">
                <h4 className="font-medium text-emerald-800 mb-2">
                  Demo Accounts:
                </h4>
                <div className="text-sm text-emerald-700 space-y-1">
                  <p>
                    <strong>Demo:</strong> demo@ecofinds.com / demo123
                  </p>
                  <p>
                    <strong>Emma:</strong> eco.warrior@email.com / password123
                  </p>
                  <p>
                    <strong>Marcus:</strong> vintage.lover@email.com /
                    password123
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AuthPage;
