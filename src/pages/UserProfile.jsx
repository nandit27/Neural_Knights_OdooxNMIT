import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { toast } from "sonner";
import {
  User,
  Edit,
  Camera,
  MapPin,
  Calendar,
  Star,
  Package,
  Heart,
  TrendingUp,
  Mail,
  Phone,
  Globe,
  Settings,
  Shield,
  Bell,
  CreditCard,
  LogOut,
  Eye,
  MessageCircle,
  Award,
  BarChart3,
  AlertTriangle,
} from "lucide-react";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { authAPI, productsAPI, handleApiError } from "../services/api";




const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { actions } = useApp();

  const [profile, setProfile] = useState(null);
  const [userProducts, setUserProducts] = useState([]);
  const [userStats, setUserStats] = useState({
    totalProducts: 0,
    totalSales: 0,
    totalEarnings: 0,
    joinDate: null,
    rating: 5.0,
    totalReviews: 0,
    responseRate: 95,
    totalViews: 0,
  });

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    bio: "",
    location: "",
    website: "",
    phone: "",
    preferences: {
      emailNotifications: true,
      pushNotifications: true,
      marketingEmails: false,
      publicProfile: true,
    },
  });

  const [imageUploading, setImageUploading] = useState(false);

  const isOwnProfile = !id || id === currentUser?._id;

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const userId = id || currentUser?._id;

        if (!userId) return;

        let userData;
        if (isOwnProfile) {
          const response = await authAPI.getProfile();
          userData = response.data.user;
        } else {
          const response = await authAPI.getUserById(userId);
          userData = response.data.user;
        }

        setProfile(userData);

        // Set form data for editing
        setFormData({
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          bio: userData.bio || "",
          location: userData.address?.city || "",
          website: userData.website || "",
          phone: userData.phone || "",
          preferences: userData.preferences || {
            emailNotifications: true,
            pushNotifications: true,
            marketingEmails: false,
            publicProfile: true,
          },
        });

        // Fetch user's products
        console.log("aa rai userid:",userId);
        const productsResponse = await productsAPI.getUserProducts(userId, {
          limit: 12,
          sortBy: "createdAt",
          sortOrder: "desc",
        });
        setUserProducts(productsResponse.products || []);

        // Fetch user stats
        if (isOwnProfile) {
          // For own profile, calculate stats from products
          const totalProducts = productsResponse.products?.length || 0;
          const activeProducts =
            productsResponse.products?.filter((p) => p.status === "active")
              ?.length || 0;
          const totalViews =
            productsResponse.products?.reduce(
              (sum, p) => sum + (p.views || 0),
              0,
            ) || 0;

          setUserStats({
            totalProducts,
            activeProducts,
            totalViews,
            joinDate: userData.createdAt,
            rating: userData.rating || 5.0,
            totalReviews: userData.totalRatings || 0,
            responseRate: 95,
          });
        } else {
          // Calculate basic stats for public profile
          const totalProducts = productsResponse.products?.length || 0;
          const activeProducts =
            productsResponse.products?.filter((p) => p.status === "active")
              ?.length || 0;
          const totalViews =
            productsResponse.products?.reduce(
              (sum, p) => sum + (p.views || 0),
              0,
            ) || 0;

          setUserStats({
            totalProducts,
            activeProducts,
            totalViews,
            joinDate: userData.createdAt,
            rating: userData.rating || 5.0,
            totalReviews: userData.totalRatings || 0,
            responseRate: userData.responseRate || 95,
          });
        }
      } catch (err) {
        console.error("UserProfile fetch error:", err);
        const errors = handleApiError(err);
        toast.error(errors[0]?.msg || "Failed to load profile");

        // Set default values to prevent blank page
        setProfile({
          username: "User",
          firstName: "Demo",
          lastName: "User",
          email: "demo@ecofinds.com",
          profileImage: "",
          bio: "",
          rating: 5.0,
          totalRatings: 0,
          createdAt: new Date(),
        });

        setUserStats({
          totalProducts: 0,
          activeProducts: 0,
          totalViews: 0,
          joinDate: new Date(),
          rating: 5.0,
          totalReviews: 0,
          responseRate: 95,
        });

        setUserProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [id, currentUser, isOwnProfile]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePreferenceChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [key]: value,
      },
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    try {
      setImageUploading(true);
      // For now, just use a placeholder - you'll need to implement actual image upload
      const imageUrl = "https://via.placeholder.com/150";

      const response = await authAPI.updateProfile({ profileImage: imageUrl });

      setProfile((prev) => ({
        ...prev,
        profileImage: imageUrl,
      }));

      toast.success("Profile image updated!");
    } catch (err) {
      const errors = handleApiError(err);
      toast.error(errors[0].msg);
    } finally {
      setImageUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      const response = await authAPI.updateProfile(formData);
      const updatedProfile = response.data.user;

      setProfile(updatedProfile);
      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      const errors = handleApiError(err);
      toast.error(errors[0].msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivateAccount = async () => {
    if (
      !window.confirm(
        "Are you sure you want to deactivate your account? This action cannot be undone.",
      )
    ) {
      return;
    }

    try {
      await authAPI.deleteAccount();
      toast.success("Account deactivated successfully");
      // Redirect to sign out or home
      navigate("/");
    } catch (err) {
      const errors = handleApiError(err);
      toast.error(errors[0].msg);
    }
  };

  const renderProfileTab = () => (
    <div className="space-y-8">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-8">
            {/* Profile Picture */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                {profile?.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={`${profile.firstName} ${profile.lastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-16 h-16 text-gray-400" />
                )}
              </div>
              {isOwnProfile && (
                <label className="absolute bottom-0 right-0 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full p-2 cursor-pointer shadow-lg transition-colors">
                  <Camera className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={imageUploading}
                  />
                </label>
              )}
              {imageUploading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {profile?.firstName} {profile?.lastName}
              </h1>
              {profile?.bio && (
                <p className="text-gray-600 mb-4 max-w-2xl">{profile.bio}</p>
              )}

              <div className="flex flex-wrap justify-center sm:justify-start items-center space-x-6 text-sm text-gray-600 mb-4">
                {profile?.address?.city && (
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {profile.address.city}, {profile.address.state}
                  </div>
                )}
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  Joined{" "}
                  {new Date(
                    userStats?.joinDate || profile?.createdAt || new Date(),
                  ).toLocaleDateString()}
                </div>
                <div className="flex items-center">
                  <Star className="w-4 h-4 mr-1 text-yellow-500 fill-current" />
                  {(userStats?.rating || 5.0).toFixed(1)} (
                  {userStats?.totalReviews || 0} reviews)
                </div>
              </div>

              <div className="flex flex-wrap justify-center sm:justify-start gap-4">
                {profile?.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-emerald-600 hover:text-emerald-700"
                  >
                    <Globe className="w-4 h-4 mr-1" />
                    Website
                  </a>
                )}
                {isOwnProfile && (
                  <Button
                    onClick={() => setEditing(!editing)}
                    variant="outline"
                    size="sm"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    {editing ? "Cancel" : "Edit Profile"}
                  </Button>
                )}
                {!isOwnProfile && (
                  <Button variant="outline" size="sm">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Form */}
      {editing && isOwnProfile && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="bio">Bio</Label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                rows={3}
                placeholder="Tell people about yourself..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="City, State"
                />
              </div>
              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  name="website"
                  value={formData.website}
                  onChange={handleInputChange}
                  placeholder="https://yourwebsite.com"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="flex space-x-4">
              <Button
                onClick={handleSaveProfile}
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                onClick={() => setEditing(false)}
                variant="outline"
                disabled={saving}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-emerald-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Products Listed
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {userStats?.totalProducts || 0}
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
                <p className="text-sm font-medium text-gray-600">Items Sold</p>
                <p className="text-2xl font-bold text-gray-900">
                  {userStats?.totalSales || 0}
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
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">
                  {userStats?.totalViews || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Award className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Response Rate
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {userStats?.responseRate || 95}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Products */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {isOwnProfile ? "Your Recent Listings" : "Recent Listings"}
            </CardTitle>
            {userProducts.length > 0 && (
              <Link
                to={
                  isOwnProfile
                    ? "/my-listings"
                    : `/user/${profile?._id}/products`
                }
                className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
              >
                View All
              </Link>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {userProducts.length === 0 ? (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">
                {isOwnProfile
                  ? "You haven't listed any products yet"
                  : "No products listed yet"}
              </p>
              {isOwnProfile && (
                <Button
                  onClick={() => navigate("/add-product")}
                  className="mt-4 bg-emerald-600 hover:bg-emerald-700"
                >
                  List Your First Product
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {userProducts.slice(0, 6).map((product) => (
                <Link
                  key={product._id}
                  to={`/products/${product._id}`}
                  className="group"
                >
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                    <img
                      src={
                        product.images[0] ||
                        "https://via.placeholder.com/300x200?text=No+Image"
                      }
                      alt={product.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <h3 className="font-medium text-gray-900 mb-1 line-clamp-2 group-hover:text-emerald-600">
                        {product.title}
                      </h3>
                      <div className="flex items-center justify-between">
                        <p className="text-emerald-600 font-semibold">
                          ${product.price}
                        </p>
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            product.status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {product.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                        <span className="flex items-center">
                          <Eye className="h-3 w-3 mr-1" />
                          {product.views || 0}
                        </span>
                        <span className="flex items-center">
                          <Heart className="h-3 w-3 mr-1" />
                          {product.likeCount || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="space-y-8">
      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-sm text-gray-600">
                Receive notifications via email
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.preferences.emailNotifications}
                onChange={(e) =>
                  handlePreferenceChange("emailNotifications", e.target.checked)
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Push Notifications</p>
              <p className="text-sm text-gray-600">
                Receive push notifications
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.preferences.pushNotifications}
                onChange={(e) =>
                  handlePreferenceChange("pushNotifications", e.target.checked)
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Marketing Emails</p>
              <p className="text-sm text-gray-600">
                Receive promotional emails and newsletters
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.preferences.marketingEmails}
                onChange={(e) =>
                  handlePreferenceChange("marketingEmails", e.target.checked)
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Privacy Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Public Profile</p>
              <p className="text-sm text-gray-600">
                Allow others to view your profile
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.preferences.publicProfile}
                onChange={(e) =>
                  handlePreferenceChange("publicProfile", e.target.checked)
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Account Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-red-600">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border border-red-200 rounded-lg p-4 bg-red-50">
            <h3 className="font-medium text-red-900 mb-2">
              Deactivate Account
            </h3>
            <p className="text-sm text-red-700 mb-4">
              Once you deactivate your account, all your data will be
              permanently removed. This action cannot be undone.
            </p>
            <Button
              onClick={handleDeactivateAccount}
              variant="outline"
              className="text-red-600 border-red-600 hover:bg-red-50"
            >
              Deactivate Account
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={handleSaveProfile}
          disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading profile...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Profile Not Found
            </h2>
            <p className="text-gray-600 mb-4">Unable to load profile data.</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {isOwnProfile ? "My Profile" : `${profile?.firstName}'s Profile`}
            </h1>
            <p className="text-gray-600">
              {isOwnProfile
                ? "Manage your profile and account settings"
                : "View user profile and listings"}
            </p>
          </div>
        </div>

        {/* Tab Navigation - Only show for own profile */}
        {isOwnProfile && (
          <div className="border-b border-gray-200 mb-8">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab("profile")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "profile"
                    ? "border-emerald-500 text-emerald-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Profile
              </button>
              <button
                onClick={() => setActiveTab("settings")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "settings"
                    ? "border-emerald-500 text-emerald-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Settings
              </button>
            </nav>
          </div>
        )}

        {/* Tab Content */}
        {activeTab === "profile" ? renderProfileTab() : renderSettingsTab()}
      </div>
    </div>
  );
};

export default UserProfile;
