"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
  Search,
  MapPin,
  Clock,
  DollarSign,
  MessageCircle,
  Send,
  Star,
  AlertCircle,
  CreditCard,
  Loader2,
  User,
  X,
} from "lucide-react"
import Link from "next/link"
import { taskAPI, offerAPI } from "@/lib/api"

export default function TaskerDashboard() {
  const [user, setUser] = useState(null)
  const [availableTasks, setAvailableTasks] = useState([])
  const [myOffers, setMyOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("all")
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [offerData, setOfferData] = useState({
    amount: "",
    proposal: "",
    deliveryTime: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      setUser(JSON.parse(userData))
    }
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [tasksResponse, offersResponse] = await Promise.all([taskAPI.getAllTasks(), offerAPI.getMyOffers()])

      setAvailableTasks(tasksResponse.tasks || [])
      setMyOffers(offersResponse.offers || [])
    } catch (error) {
      console.error("Error fetching data:", error)
      setError("Failed to load dashboard data")
    } finally {
      setLoading(false)
    }
  }

  const handleSendOffer = (task) => {
    if (!user?.paymentConnected) {
      setError("Please connect a payment method before sending offers")
      return
    }
    setSelectedTask(task)
    setShowOfferModal(true)
    setError("")
    setSuccess("")
  }

  const handleSubmitOffer = async (e) => {
    e.preventDefault()

    if (!offerData.amount || !offerData.proposal || !offerData.deliveryTime) {
      setError("Please fill in all fields")
      return
    }

    if (Number(offerData.amount) <= 0) {
      setError("Please enter a valid amount")
      return
    }

    try {
      setSubmitting(true)
      setError("")

      const offerPayload = {
        taskId: selectedTask._id,
        amount: Number(offerData.amount),
        proposal: offerData.proposal,
        deliveryTime: offerData.deliveryTime,
      }

      await offerAPI.createOffer(offerPayload)

      // Refresh data
      await fetchData()

      setShowOfferModal(false)
      setOfferData({ amount: "", proposal: "", deliveryTime: "" })
      setSelectedTask(null)
      setSuccess("Offer sent successfully! The customer will review your proposal.")

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000)
    } catch (error) {
      console.error("Error submitting offer:", error)
      setError(error.message || "Failed to send offer. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleWithdrawOffer = async (offerId) => {
    if (!confirm("Are you sure you want to withdraw this offer?")) return

    try {
      setSubmitting(true)
      await offerAPI.withdrawOffer(offerId)
      await fetchData()
      setSuccess("Offer withdrawn successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (error) {
      console.error("Error withdrawing offer:", error)
      setError(error.message || "Failed to withdraw offer")
    } finally {
      setSubmitting(false)
    }
  }

  const getOfferStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "accepted":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "withdrawn":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const filteredTasks = availableTasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === "all" || task.category === categoryFilter
    const matchesLocation =
      locationFilter === "all" ||
      (locationFilter === "remote" && task.taskType === "remote") ||
      (locationFilter === "onsite" && task.taskType === "onsite")

    return matchesSearch && matchesCategory && matchesLocation
  })

  const formatBudget = (budget) => {
    if (budget?.min && budget?.max) {
      return `PKR ${budget.min.toLocaleString()} - ${budget.max.toLocaleString()}`
    }
    return "Budget not specified"
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const getTaskStats = () => {
    return {
      activeOffers: myOffers.filter((o) => o.status === "pending").length,
      acceptedOffers: myOffers.filter((o) => o.status === "accepted").length,
      totalOffers: myOffers.length,
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const stats = getTaskStats()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/">
                <h1 className="text-2xl font-bold text-green-600">Task Karo</h1>
              </Link>
              <span className="ml-4 text-sm text-gray-500">Tasker Dashboard</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/messages">
                <Button variant="outline" size="sm">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Messages
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="outline" size="sm">
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Payment Warning */}
        {!user?.paymentConnected && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-orange-600 mr-3" />
                  <div>
                    <p className="font-medium text-orange-800">Payment Method Required</p>
                    <p className="text-sm text-orange-600">
                      Connect your bank account, EasyPaisa, or JazzCash to receive payments and send offers
                    </p>
                  </div>
                </div>
                <Link href="/profile?tab=payment">
                  <Button className="bg-orange-600 hover:bg-orange-700">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Connect Payment
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Success/Error Messages */}
        {success && (
          <Card className="mb-6 border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-green-600 mr-2" />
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

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Send className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Offers</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.activeOffers}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <MessageCircle className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Tasks</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.acceptedOffers}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Star className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Rating</p>
                  <p className="text-2xl font-bold text-gray-900">{user?.rating || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Earned</p>
                  <p className="text-2xl font-bold text-gray-900">PKR {user?.totalEarned?.toLocaleString() || "0"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList>
            <TabsTrigger value="browse">Browse Tasks</TabsTrigger>
            <TabsTrigger value="offers">My Offers</TabsTrigger>
            <TabsTrigger value="active">Active Tasks</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            {/* Search and Filters */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search tasks..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-full md:w-48">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="Web Development">Web Development</SelectItem>
                      <SelectItem value="Graphic Design">Graphic Design</SelectItem>
                      <SelectItem value="Content Writing">Content Writing</SelectItem>
                      <SelectItem value="Home Services">Home Services</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={locationFilter} onValueChange={setLocationFilter}>
                    <SelectTrigger className="w-full md:w-32">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="remote">Remote</SelectItem>
                      <SelectItem value="onsite">On-site</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Available Tasks */}
            <div className="space-y-4">
              {filteredTasks.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
                    <p className="text-gray-600">Try adjusting your search filters</p>
                  </CardContent>
                </Card>
              ) : (
                filteredTasks.map((task) => {
                  const userHasOffer = myOffers.some(
                    (offer) => offer.taskId?._id === task._id && offer.status !== "withdrawn",
                  )

                  return (
                    <Card key={task._id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{task.title}</CardTitle>
                            <CardDescription className="mt-1">
                              Posted by {task.customerId?.fullName} • {formatDate(task.createdAt)}
                            </CardDescription>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant={task.taskType === "remote" ? "secondary" : "default"}>
                              {task.taskType}
                            </Badge>
                            <Badge variant="outline">{task.category}</Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 mb-4 line-clamp-2">{task.description}</p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div className="flex items-center text-sm text-gray-600">
                            <DollarSign className="h-4 w-4 mr-2" />
                            {formatBudget(task.budget)}
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <Clock className="h-4 w-4 mr-2" />
                            {formatDate(task.deadline)}
                          </div>
                          {task.location && (
                            <div className="flex items-center text-sm text-gray-600">
                              <MapPin className="h-4 w-4 mr-2" />
                              {task.location.city}
                            </div>
                          )}
                          <div className="flex items-center text-sm text-gray-600">
                            <MessageCircle className="h-4 w-4 mr-2" />
                            {task.offerCount || 0} offers
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-500 mr-1" />
                            <span className="text-sm text-gray-600">{task.customerId?.rating || 0}/5 rating</span>
                          </div>
                          <div className="flex space-x-2">
                            <Link href={`/ask/${task._id}`}>
                              <Button variant="outline" size="sm">
                                View Details
                              </Button>
                            </Link>
                            {userHasOffer ? (
                              <Badge variant="secondary">Offer Sent</Badge>
                            ) : (
                              <Button
                                className="bg-green-600 hover:bg-green-700"
                                size="sm"
                                onClick={() => handleSendOffer(task)}
                                disabled={submitting}
                              >
                                <Send className="h-4 w-4 mr-2" />
                                Send Offer
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="offers" className="space-y-4">
            {myOffers.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Send className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No offers yet</h3>
                  <p className="text-gray-600">Start browsing tasks and send your first offer</p>
                </CardContent>
              </Card>
            ) : (
              myOffers.map((offer) => (
                <Card key={offer._id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{offer.taskId?.title}</CardTitle>
                        <CardDescription>
                          Offer to {offer.taskId?.customerId?.fullName} • {formatDate(offer.createdAt)}
                        </CardDescription>
                      </div>
                      <Badge className={getOfferStatusColor(offer.status)}>
                        {offer.status.charAt(0).toUpperCase() + offer.status.slice(1)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">Your Proposal:</p>
                      <p className="text-sm bg-gray-50 p-3 rounded">{offer.proposal}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 text-green-600 mr-1" />
                          <span className="font-medium">PKR {offer.amount?.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 text-blue-600 mr-1" />
                          <span className="text-sm">{offer.deliveryTime}</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {offer.status === "accepted" && (
                          <Link href={`/chat/${offer.taskId._id}`}>
                            <Button size="sm" className="bg-green-600 hover:bg-green-700">
                              <MessageCircle className="h-4 w-4 mr-2" />
                              Chat with Customer
                            </Button>
                          </Link>
                        )}
                        {offer.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleWithdrawOffer(offer._id)}
                            disabled={submitting}
                          >
                            Withdraw Offer
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="active">
            <div className="space-y-4">
              {myOffers
                .filter((offer) => offer.status === "accepted")
                .map((offer) => (
                  <Card key={offer._id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{offer.taskId?.title}</CardTitle>
                      <CardDescription>Working with {offer.taskId?.customerId?.fullName}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center">
                            <DollarSign className="h-4 w-4 text-green-600 mr-1" />
                            <span className="font-medium">PKR {offer.amount?.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 text-blue-600 mr-1" />
                            <span className="text-sm">{offer.deliveryTime}</span>
                          </div>
                        </div>
                        <Link href={`/chat/${offer.taskId._id}`}>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Chat with Customer
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              {myOffers.filter((offer) => offer.status === "accepted").length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Tasks</h3>
                    <p className="text-gray-600">Once your offers are accepted, you'll see your active tasks here.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Offer Modal */}
      {showOfferModal && selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <CardHeader className="border-b">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Send Offer</CardTitle>
                  <CardDescription className="mt-1">{selectedTask.title}</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowOfferModal(false)
                    setOfferData({ amount: "", proposal: "", deliveryTime: "" })
                    setSelectedTask(null)
                    setError("")
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmitOffer} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Your Offer Amount (PKR) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={offerData.amount}
                    onChange={(e) => setOfferData({ ...offerData, amount: e.target.value })}
                    required
                    min="1"
                  />
                  <p className="text-xs text-gray-500">Budget: {formatBudget(selectedTask.budget)}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deliveryTime">Delivery Time *</Label>
                  <Input
                    id="deliveryTime"
                    placeholder="e.g., 7 days, 2 weeks, 1 month"
                    value={offerData.deliveryTime}
                    onChange={(e) => setOfferData({ ...offerData, deliveryTime: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="proposal">Your Proposal *</Label>
                  <Textarea
                    id="proposal"
                    placeholder="Explain why you're the best fit for this task. Include your experience, approach, and what makes your offer unique..."
                    rows={4}
                    value={offerData.proposal}
                    onChange={(e) => setOfferData({ ...offerData, proposal: e.target.value })}
                    required
                    maxLength={1000}
                  />
                  <p className="text-xs text-gray-500">{offerData.proposal.length}/1000 characters</p>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <div className="flex space-x-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => {
                      setShowOfferModal(false)
                      setOfferData({ amount: "", proposal: "", deliveryTime: "" })
                      setSelectedTask(null)
                      setError("")
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Offer
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
