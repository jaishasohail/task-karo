"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Plus,
  Clock,
  DollarSign,
  MessageCircle,
  Eye,
  CheckCircle,
  AlertCircle,
  CreditCard,
  Star,
  User,
  Calendar,
  MapPin,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import { taskAPI, offerAPI, userAPI } from "@/lib/api"

export default function CustomerDashboard() {
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedTask, setSelectedTask] = useState(null)
  const [showTaskModal, setShowTaskModal] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      setUser(JSON.parse(userData))
    }
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const response = await taskAPI.getMyTasks()
      setTasks(response.tasks || [])
    } catch (error) {
      console.error("Error fetching tasks:", error)
      setError("Failed to load tasks")
    } finally {
      setLoading(false)
    }
  }

  const handleConnectPayment = async () => {
    try {
      await userAPI.updatePaymentConnection(true)
      const updatedUser = { ...user, paymentConnected: true }
      setUser(updatedUser)
      localStorage.setItem("user", JSON.stringify(updatedUser))
    } catch (error) {
      console.error("Error connecting payment:", error)
      setError("Failed to connect payment method")
    }
  }

  const handleAcceptOffer = async (taskId, offerId) => {
    try {
      await offerAPI.acceptOffer(offerId)

      // Refresh tasks to get updated data
      await fetchTasks()

      alert("Offer accepted successfully! Payment has been secured in escrow.")
    } catch (error) {
      console.error("Error accepting offer:", error)
      alert("Failed to accept offer. Please try again.")
    }
  }

  const handleMarkComplete = async (taskId) => {
    try {
      await taskAPI.updateTask(taskId, { status: "completed" })

      // Refresh tasks to get updated data
      await fetchTasks()

      alert("Task marked as complete! Payment has been released to the tasker.")
    } catch (error) {
      console.error("Error marking task complete:", error)
      alert("Failed to mark task as complete. Please try again.")
    }
  }

  const handleViewDetails = (task) => {
    setSelectedTask(task)
    setShowTaskModal(true)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "in_progress":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "active":
        return <AlertCircle className="h-4 w-4" />
      case "in_progress":
        return <Clock className="h-4 w-4" />
      case "completed":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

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
      active: tasks.filter((t) => t.status === "active").length,
      inProgress: tasks.filter((t) => t.status === "in_progress").length,
      completed: tasks.filter((t) => t.status === "completed").length,
      totalOffers: tasks.reduce((acc, task) => acc + (task.offerCount || 0), 0),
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
              <span className="ml-4 text-sm text-gray-500">Customer Dashboard</span>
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
                      Connect your bank account, EasyPaisa, or JazzCash to post tasks and accept offers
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

        {/* Error Message */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <p className="text-red-600">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Plus className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Tasks</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MessageCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Offers</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalOffers}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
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
                  <p className="text-sm font-medium text-gray-600">Total Spent</p>
                  <p className="text-2xl font-bold text-gray-900">PKR {user?.totalSpent?.toLocaleString() || "0"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">My Tasks</h2>
          <Link href="/customer/post-task">
            <Button className="bg-green-600 hover:bg-green-700" disabled={!user?.paymentConnected}>
              <Plus className="h-4 w-4 mr-2" />
              Post New Task
            </Button>
          </Link>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">All Tasks</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="in_progress">In Progress</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {tasks.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Plus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks yet</h3>
                  <p className="text-gray-600 mb-4">Post your first task to get started</p>
                  <Link href="/customer/post-task">
                    <Button className="bg-green-600 hover:bg-green-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Post Your First Task
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              tasks.map((task) => (
                <Card key={task._id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{task.title}</CardTitle>
                        <CardDescription className="mt-1">Posted {formatDate(task.createdAt)}</CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={task.taskType === "remote" ? "secondary" : "default"}>{task.taskType}</Badge>
                        <Badge className={getStatusColor(task.status)}>
                          {getStatusIcon(task.status)}
                          <span className="ml-1 capitalize">{task.status.replace("_", " ")}</span>
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <DollarSign className="h-4 w-4 mr-2" />
                        {formatBudget(task.budget)}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="h-4 w-4 mr-2" />
                        {formatDate(task.deadline)}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        {task.offerCount || 0} offers
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Eye className="h-4 w-4 mr-2" />
                        {task.views || 0} views
                      </div>
                    </div>

                    {task.assignedTaskerId && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>Assigned to:</strong> {task.assignedTaskerId?.fullName || "Tasker"}
                        </p>
                      </div>
                    )}

                    {/* Show offers for active tasks */}
                    {task.status === "active" && task.offers && task.offers.length > 0 && (
                      <div className="mb-4 space-y-3">
                        <h4 className="font-medium text-gray-900">Offers Received:</h4>
                        {task.offers.slice(0, 2).map((offer) => (
                          <div key={offer._id} className="border rounded-lg p-4 bg-gray-50">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-medium">{offer.taskerId?.fullName}</p>
                                <p className="text-sm text-gray-600">Rating: {offer.taskerId?.rating || 0}/5</p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-green-600">PKR {offer.amount?.toLocaleString()}</p>
                                <p className="text-sm text-gray-600">{offer.deliveryTime}</p>
                              </div>
                            </div>
                            <p className="text-sm text-gray-700 mb-3">{offer.proposal}</p>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleAcceptOffer(task._id, offer._id)}
                              disabled={!user?.paymentConnected}
                            >
                              Accept Offer
                            </Button>
                          </div>
                        ))}
                        {task.offers.length > 2 && (
                          <p className="text-sm text-gray-600">+{task.offers.length - 2} more offers</p>
                        )}
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleViewDetails(task)}>
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      {task.status === "active" && task.offers && task.offers.length > 0 && (
                        <Button variant="outline" size="sm">
                          View All Offers ({task.offerCount || 0})
                        </Button>
                      )}
                      {task.status === "in_progress" && (
                        <>
                          <Link href={`/chat/${task._id}`}>
                            <Button variant="outline" size="sm">
                              <MessageCircle className="h-4 w-4 mr-2" />
                              Chat with Tasker
                            </Button>
                          </Link>
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleMarkComplete(task._id)}
                          >
                            Mark as Complete
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="active">
            {tasks
              .filter((task) => task.status === "active")
              .map((task) => (
                <Card key={task._id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle>{task.title}</CardTitle>
                    <CardDescription>Posted {formatDate(task.createdAt)}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-green-600 font-medium">{task.offerCount || 0} offers received</p>
                    <Button className="mt-2" size="sm" onClick={() => handleViewDetails(task)}>
                      View Offers
                    </Button>
                  </CardContent>
                </Card>
              ))}
          </TabsContent>

          <TabsContent value="in_progress">
            {tasks
              .filter((task) => task.status === "in_progress")
              .map((task) => (
                <Card key={task._id}>
                  <CardHeader>
                    <CardTitle>{task.title}</CardTitle>
                    <CardDescription>Working with {task.assignedTaskerId?.fullName || "Tasker"}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex space-x-2">
                      <Link href={`/chat/${task._id}`}>
                        <Button size="sm">
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Chat
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleMarkComplete(task._id)}
                      >
                        Mark Complete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </TabsContent>

          <TabsContent value="completed">
            {tasks
              .filter((task) => task.status === "completed")
              .map((task) => (
                <Card key={task._id}>
                  <CardHeader>
                    <CardTitle>{task.title}</CardTitle>
                    <CardDescription>Completed by {task.assignedTaskerId?.fullName || "Tasker"}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Completed
                    </Badge>
                  </CardContent>
                </Card>
              ))}
          </TabsContent>
        </Tabs>
      </div>

      {/* Task Details Modal */}
      {showTaskModal && selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="border-b">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl">{selectedTask.title}</CardTitle>
                  <CardDescription className="mt-2">Posted {formatDate(selectedTask.createdAt)}</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTaskModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Task Details */}
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Task Description</h3>
                    <p className="text-gray-700 leading-relaxed">{selectedTask.description}</p>
                  </div>

                  {selectedTask.requirements && selectedTask.requirements.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Requirements</h3>
                      <ul className="list-disc list-inside text-gray-700 space-y-1">
                        {selectedTask.requirements.map((req, index) => (
                          <li key={index}>{req}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedTask.offers && selectedTask.offers.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Offers Received ({selectedTask.offers.length})</h3>
                      <div className="space-y-4">
                        {selectedTask.offers.map((offer) => (
                          <div key={offer._id} className="border rounded-lg p-4 bg-gray-50">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                  <User className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                  <p className="font-medium">{offer.taskerId?.fullName}</p>
                                  <div className="flex items-center text-sm text-gray-600">
                                    <Star className="h-4 w-4 text-yellow-500 mr-1" />
                                    {offer.taskerId?.rating || 0}/5 rating
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-green-600 text-lg">
                                  PKR {offer.amount?.toLocaleString()}
                                </p>
                                <p className="text-sm text-gray-600">{offer.deliveryTime}</p>
                              </div>
                            </div>
                            <p className="text-gray-700 mb-3">{offer.proposal}</p>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => {
                                  handleAcceptOffer(selectedTask._id, offer._id)
                                  setShowTaskModal(false)
                                }}
                                disabled={!user?.paymentConnected}
                              >
                                Accept Offer
                              </Button>
                              <Button variant="outline" size="sm">
                                View Profile
                              </Button>
                              <Button variant="outline" size="sm">
                                <MessageCircle className="h-4 w-4 mr-2" />
                                Message
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Task Info Sidebar */}
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Task Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Status</p>
                        <Badge className={getStatusColor(selectedTask.status)}>
                          {getStatusIcon(selectedTask.status)}
                          <span className="ml-1 capitalize">{selectedTask.status.replace("_", " ")}</span>
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Budget</p>
                        <p className="text-lg font-semibold text-green-600">{formatBudget(selectedTask.budget)}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Category</p>
                        <Badge variant="outline">{selectedTask.category}</Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Type</p>
                        <Badge variant={selectedTask.taskType === "remote" ? "secondary" : "default"}>
                          {selectedTask.taskType}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Deadline</p>
                        <div className="flex items-center text-sm">
                          <Calendar className="h-4 w-4 mr-2" />
                          {formatDate(selectedTask.deadline)}
                        </div>
                      </div>
                      {selectedTask.location && (
                        <div>
                          <p className="text-sm font-medium text-gray-600">Location</p>
                          <div className="flex items-center text-sm">
                            <MapPin className="h-4 w-4 mr-2" />
                            {selectedTask.location.city}, {selectedTask.location.address}
                          </div>
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-600">Views</p>
                        <div className="flex items-center text-sm">
                          <Eye className="h-4 w-4 mr-2" />
                          {selectedTask.views || 0} views
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {selectedTask.assignedTaskerId && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Assigned Tasker</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center mb-3">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <User className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">{selectedTask.assignedTaskerId.fullName}</p>
                            <div className="flex items-center text-sm text-gray-600">
                              <Star className="h-4 w-4 text-yellow-500 mr-1" />
                              {selectedTask.assignedTaskerId.rating || 0}/5 rating
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Link href={`/chat/${selectedTask._id}`}>
                            <Button size="sm" className="w-full">
                              <MessageCircle className="h-4 w-4 mr-2" />
                              Chat with Tasker
                            </Button>
                          </Link>
                          {selectedTask.status === "in_progress" && (
                            <Button
                              size="sm"
                              className="w-full bg-green-600 hover:bg-green-700"
                              onClick={() => {
                                handleMarkComplete(selectedTask._id)
                                setShowTaskModal(false)
                              }}
                            >
                              Mark as Complete
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
