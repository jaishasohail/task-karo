"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  User,
  Phone,
  MapPin,
  Calendar,
  Star,
  CreditCard,
  Plus,
  X,
  ArrowLeft,
  Camera,
  Shield,
  Key,
  Trash2,
  CheckCircle,
  AlertCircle,
  Loader2,
  BanknoteIcon as Bank,
  Smartphone,
} from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { userAPI } from "@/lib/api"

export default function ProfilePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeTab = searchParams.get("tab") || "profile"

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  // Profile form data
  const [profileData, setProfileData] = useState({
    fullName: "",
    phone: "",
    bio: "",
    skills: [],
    location: {
      city: "",
      address: "",
    },
  })

  // Payment form data
  const [paymentData, setPaymentData] = useState({
    type: "",
    accountTitle: "",
    accountNumber: "",
    bankName: "",
  })

  // Skills management
  const [newSkill, setNewSkill] = useState("")
  const [showAddPayment, setShowAddPayment] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      setProfileData({
        fullName: parsedUser.fullName || "",
        phone: parsedUser.phone || "",
        bio: parsedUser.bio || "",
        skills: parsedUser.skills || [],
        location: {
          city: parsedUser.location?.city || "",
          address: parsedUser.location?.address || "",
        },
      })
    }
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await userAPI.getProfile()
      setUser(response)

      // Update localStorage with fresh data
      const updatedUser = {
        id: response._id,
        fullName: response.fullName,
        email: response.email,
        phone: response.phone,
        userType: response.userType,
        paymentConnected: response.paymentConnected,
        rating: response.rating,
        verified: response.verified,
        memberSince: response.memberSince,
        totalEarned: response.totalEarned,
        totalSpent: response.totalSpent,
        completedTasks: response.completedTasks,
        bio: response.bio,
        skills: response.skills,
        location: response.location,
        paymentMethods: response.paymentMethods,
      }
      localStorage.setItem("user", JSON.stringify(updatedUser))

      setProfileData({
        fullName: response.fullName || "",
        phone: response.phone || "",
        bio: response.bio || "",
        skills: response.skills || [],
        location: {
          city: response.location?.city || "",
          address: response.location?.address || "",
        },
      })
    } catch (error) {
      console.error("Error fetching profile:", error)
      setError("Failed to load profile")
    } finally {
      setLoading(false)
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    setSuccess("")

    try {
      const response = await userAPI.updateProfile(profileData)
      setUser(response.user)

      // Update localStorage
      const updatedUser = {
        ...JSON.parse(localStorage.getItem("user")),
        ...response.user,
      }
      localStorage.setItem("user", JSON.stringify(updatedUser))

      setSuccess("Profile updated successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (error) {
      console.error("Error updating profile:", error)
      setError(error.message || "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  const handleAddSkill = () => {
    if (newSkill.trim() && !profileData.skills.includes(newSkill.trim())) {
      setProfileData({
        ...profileData,
        skills: [...profileData.skills, newSkill.trim()],
      })
      setNewSkill("")
    }
  }

  const handleRemoveSkill = (skillToRemove) => {
    setProfileData({
      ...profileData,
      skills: profileData.skills.filter((skill) => skill !== skillToRemove),
    })
  }

  const handleAddPaymentMethod = async (e) => {
    e.preventDefault()

    if (!paymentData.type || !paymentData.accountTitle || !paymentData.accountNumber) {
      setError("Please fill in all required fields")
      return
    }

    if (paymentData.type === "bank" && !paymentData.bankName) {
      setError("Bank name is required for bank transfers")
      return
    }

    setSaving(true)
    setError("")
    setSuccess("")

    try {
      const response = await userAPI.addPaymentMethod(paymentData)

      // Update user state and localStorage
      const updatedUser = {
        ...user,
        paymentMethods: response.paymentMethods,
        paymentConnected: true,
      }
      setUser(updatedUser)

      const localStorageUser = JSON.parse(localStorage.getItem("user"))
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...localStorageUser,
          paymentConnected: true,
          paymentMethods: response.paymentMethods,
        }),
      )

      setPaymentData({
        type: "",
        accountTitle: "",
        accountNumber: "",
        bankName: "",
      })
      setShowAddPayment(false)
      setSuccess("Payment method added successfully! You can now send offers and receive payments.")
      setTimeout(() => setSuccess(""), 5000)
    } catch (error) {
      console.error("Error adding payment method:", error)
      setError(error.message || "Failed to add payment method")
    } finally {
      setSaving(false)
    }
  }

  const handleRemovePaymentMethod = async (methodId) => {
    if (!confirm("Are you sure you want to remove this payment method?")) return

    setSaving(true)
    setError("")
    setSuccess("")

    try {
      const response = await userAPI.removePaymentMethod(methodId)

      // Update user state and localStorage
      const updatedUser = {
        ...user,
        paymentMethods: response.paymentMethods,
        paymentConnected: response.paymentMethods.length > 0,
      }
      setUser(updatedUser)

      const localStorageUser = JSON.parse(localStorage.getItem("user"))
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...localStorageUser,
          paymentConnected: response.paymentMethods.length > 0,
          paymentMethods: response.paymentMethods,
        }),
      )

      setSuccess("Payment method removed successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (error) {
      console.error("Error removing payment method:", error)
      setError(error.message || "Failed to remove payment method")
    } finally {
      setSaving(false)
    }
  }

  const getPaymentIcon = (type) => {
    switch (type) {
      case "bank":
        return <Bank className="h-5 w-5 text-blue-600" />
      case "jazzcash":
        return <Smartphone className="h-5 w-5 text-red-600" />
      case "easypaisa":
        return <Smartphone className="h-5 w-5 text-green-600" />
      default:
        return <CreditCard className="h-5 w-5 text-gray-600" />
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href={user?.userType === "customer" ? "/customer/dashboard" : "/tasker/dashboard"}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <h1 className="ml-4 text-xl font-semibold text-gray-900">Profile Settings</h1>
            </div>
            <Link href="/">
              <h1 className="text-2xl font-bold text-green-600">Task Karo</h1>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                </div>
                <Button
                  size="sm"
                  className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0 bg-transparent"
                  variant="outline"
                >
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900">{user?.fullName}</h2>
                <p className="text-gray-600">{user?.email}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-1" />
                    Member since {formatDate(user?.memberSince)}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Star className="h-4 w-4 mr-1 text-yellow-500" />
                    {user?.rating || 0}/5 rating
                  </div>
                  {user?.verified && (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
              </div>
              <div className="text-right">
                <Badge variant={user?.userType === "customer" ? "default" : "secondary"} className="mb-2">
                  {user?.userType === "customer" ? "Customer" : "Tasker"}
                </Badge>
                <div className="text-sm text-gray-600">
                  {user?.userType === "customer" ? (
                    <div>
                      <p>Tasks Posted: {user?.completedTasks || 0}</p>
                      <p>Total Spent: PKR {user?.totalSpent?.toLocaleString() || "0"}</p>
                    </div>
                  ) : (
                    <div>
                      <p>Tasks Completed: {user?.completedTasks || 0}</p>
                      <p>Total Earned: PKR {user?.totalEarned?.toLocaleString() || "0"}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Success/Error Messages */}
        {success && (
          <Card className="mb-6 border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                <p className="text-green-800">{success}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                <p className="text-red-800">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Profile Tabs */}
        <Tabs value={activeTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">Profile Info</TabsTrigger>
            <TabsTrigger value="payment">Payment Methods</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          {/* Profile Information Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal information and skills</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="fullName"
                          placeholder="Enter your full name"
                          className="pl-10"
                          value={profileData.fullName}
                          onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="phone"
                          placeholder="Enter your phone number"
                          className="pl-10"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      placeholder="Tell us about yourself..."
                      rows={4}
                      value={profileData.bio}
                      onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="city"
                          placeholder="Enter your city"
                          className="pl-10"
                          value={profileData.location.city}
                          onChange={(e) =>
                            setProfileData({
                              ...profileData,
                              location: { ...profileData.location, city: e.target.value },
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        placeholder="Enter your address"
                        value={profileData.location.address}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            location: { ...profileData.location, address: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Skills Section */}
                  <div className="space-y-4">
                    <Label>Skills</Label>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {profileData.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                          {skill}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-4 w-4 p-0 hover:bg-transparent"
                            onClick={() => handleRemoveSkill(skill)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a skill"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSkill())}
                      />
                      <Button type="button" onClick={handleAddSkill} variant="outline">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Methods Tab */}
          <TabsContent value="payment">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>Payment Methods</CardTitle>
                      <CardDescription>Manage your payment methods for receiving or making payments</CardDescription>
                    </div>
                    <Button onClick={() => setShowAddPayment(true)} className="bg-green-600 hover:bg-green-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Payment Method
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {user?.paymentMethods && user.paymentMethods.length > 0 ? (
                    <div className="space-y-4">
                      {user.paymentMethods.map((method) => (
                        <div key={method._id} className="border rounded-lg p-4 flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="p-2 bg-gray-100 rounded-lg">{getPaymentIcon(method.type)}</div>
                            <div>
                              <p className="font-medium capitalize">
                                {method.type === "bank" ? `${method.bankName} Bank` : method.type}
                              </p>
                              <p className="text-sm text-gray-600">{method.accountTitle}</p>
                              <p className="text-sm text-gray-500">****{method.accountNumber.slice(-4)}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {method.isDefault && (
                              <Badge variant="outline" className="text-green-600 border-green-600">
                                Default
                              </Badge>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemovePaymentMethod(method._id)}
                              disabled={saving}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No payment methods</h3>
                      <p className="text-gray-600 mb-4">Add a payment method to start receiving or making payments</p>
                      <Button onClick={() => setShowAddPayment(true)} className="bg-green-600 hover:bg-green-700">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Your First Payment Method
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Add Payment Method Form */}
              {showAddPayment && (
                <Card>
                  <CardHeader>
                    <CardTitle>Add Payment Method</CardTitle>
                    <CardDescription>Add a new payment method to your account</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleAddPaymentMethod} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="paymentType">Payment Type *</Label>
                        <Select
                          value={paymentData.type}
                          onValueChange={(value) => setPaymentData({ ...paymentData, type: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="bank">Bank Transfer</SelectItem>
                            <SelectItem value="jazzcash">JazzCash</SelectItem>
                            <SelectItem value="easypaisa">EasyPaisa</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="accountTitle">Account Title *</Label>
                        <Input
                          id="accountTitle"
                          placeholder="Enter account holder name"
                          value={paymentData.accountTitle}
                          onChange={(e) => setPaymentData({ ...paymentData, accountTitle: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="accountNumber">
                          {paymentData.type === "bank" ? "Account Number *" : "Mobile Number *"}
                        </Label>
                        <Input
                          id="accountNumber"
                          placeholder={paymentData.type === "bank" ? "Enter account number" : "Enter mobile number"}
                          value={paymentData.accountNumber}
                          onChange={(e) => setPaymentData({ ...paymentData, accountNumber: e.target.value })}
                          required
                        />
                      </div>

                      {paymentData.type === "bank" && (
                        <div className="space-y-2">
                          <Label htmlFor="bankName">Bank Name *</Label>
                          <Input
                            id="bankName"
                            placeholder="Enter bank name"
                            value={paymentData.bankName}
                            onChange={(e) => setPaymentData({ ...paymentData, bankName: e.target.value })}
                            required
                          />
                        </div>
                      )}

                      <div className="flex space-x-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setShowAddPayment(false)
                            setPaymentData({ type: "", accountTitle: "", accountNumber: "", bankName: "" })
                            setError("")
                          }}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={saving}>
                          {saving ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Adding...
                            </>
                          ) : (
                            "Add Payment Method"
                          )}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Password & Security</CardTitle>
                  <CardDescription>Manage your account security settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Key className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium">Password</p>
                        <p className="text-sm text-gray-600">Last changed 30 days ago</p>
                      </div>
                    </div>
                    <Button variant="outline">Change Password</Button>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Shield className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium">Two-Factor Authentication</p>
                        <p className="text-sm text-gray-600">Add an extra layer of security</p>
                      </div>
                    </div>
                    <Button variant="outline">Enable 2FA</Button>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="font-medium">Account Verification</p>
                        <p className="text-sm text-gray-600">
                          {user?.verified ? "Your account is verified" : "Verify your account for better trust"}
                        </p>
                      </div>
                    </div>
                    {!user?.verified && <Button variant="outline">Verify Account</Button>}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-red-600">Danger Zone</CardTitle>
                  <CardDescription>Irreversible and destructive actions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                    <div>
                      <p className="font-medium text-red-600">Delete Account</p>
                      <p className="text-sm text-gray-600">Permanently delete your account and all data</p>
                    </div>
                    <Button variant="destructive">Delete Account</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
