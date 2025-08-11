"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  ArrowLeft,
  Send,
  MessageCircle,
  User,
  Star,
  Calendar,
  MapPin,
  Eye,
  CheckCircle,
  AlertCircle,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function AskPage({ params }) {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [showQuestionModal, setShowQuestionModal] = useState(false)
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [question, setQuestion] = useState("")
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
  }, [])

  // Mock task data - in real app, this would be fetched based on taskId
  const task = {
    id: params.taskId,
    title: "Website Development for Restaurant",
    description:
      "Need a professional website for my restaurant business with online ordering system. The website should be mobile responsive, include payment integration with local Pakistani payment methods (EasyPaisa, JazzCash), and have an admin panel for managing orders and menu items. I'm looking for someone with experience in restaurant websites and e-commerce solutions.",
    category: "Web Development",
    taskType: "remote",
    budget: "PKR 25,000 - 50,000",
    deadline: "2 weeks",
    location: null,
    postedBy: "Ahmad Restaurant Owner",
    postedDate: "2 hours ago",
    offers: 12,
    views: 45,
    rating: 4.8,
    requirements: [
      "Mobile responsive design",
      "Online ordering system",
      "Payment gateway integration (EasyPaisa, JazzCash)",
      "Admin panel for order management",
      "Menu management system",
      "Customer registration and login",
      "Order tracking system",
      "SEO optimization",
    ],
    skills: ["React.js", "Node.js", "MongoDB", "Payment Integration", "Responsive Design"],
    clientInfo: {
      name: "Ahmad Restaurant Owner",
      rating: 4.8,
      tasksPosted: 12,
      verified: true,
      memberSince: "2023",
      description:
        "Owner of a growing restaurant chain in Lahore. Looking to expand online presence with a professional website and ordering system.",
    },
    questions: [
      {
        id: 1,
        asker: "Sarah Web Developer",
        question: "Do you have any existing branding guidelines or color preferences for the website?",
        answer: "Yes, we use green and white as our primary colors. I can share our logo and brand guidelines.",
        timestamp: "1 hour ago",
      },
      {
        id: 2,
        asker: "Ali Developer",
        question: "What payment methods do you want to integrate besides EasyPaisa and JazzCash?",
        answer: "We also want to add bank transfer and credit card payments through local gateways.",
        timestamp: "3 hours ago",
      },
    ],
  }

  const handleAskQuestion = (e) => {
    e.preventDefault()
    if (!question.trim()) return

    // In real app, this would send the question to the backend
    console.log("Question asked:", question)
    alert("Your question has been sent to the client. They will respond soon!")
    setQuestion("")
    setShowQuestionModal(false)
  }

  const handleSendOffer = (e) => {
    e.preventDefault()
    if (!offerData.amount || !offerData.proposal || !offerData.deliveryTime) {
      alert("Please fill in all fields")
      return
    }

    // In real app, this would send the offer to the backend
    console.log("Offer sent:", offerData)
    alert("Your offer has been sent successfully! The client will review your proposal.")
    setOfferData({ amount: "", proposal: "", deliveryTime: "" })
    setShowOfferModal(false)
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
                  Back
                </Button>
              </Link>
              <h1 className="ml-4 text-xl font-semibold text-gray-900">Task Details</h1>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                Save Task
              </Button>
              <Button variant="outline" size="sm">
                Share
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Task Header */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl mb-2">{task.title}</CardTitle>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>Posted by {task.postedBy}</span>
                      <span>•</span>
                      <span>{task.postedDate}</span>
                      <span>•</span>
                      <div className="flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        {task.views} views
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={task.taskType === "remote" ? "secondary" : "default"}>{task.taskType}</Badge>
                    <Badge variant="outline">{task.category}</Badge>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Task Description */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Task Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed mb-4">{task.description}</p>

                <div className="mb-4">
                  <h4 className="font-medium mb-2">Requirements:</h4>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    {task.requirements.map((req, index) => (
                      <li key={index}>{req}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Skills Required:</h4>
                  <div className="flex flex-wrap gap-2">
                    {task.skills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Client Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">About the Client</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="font-medium">{task.clientInfo.name}</h4>
                      {task.clientInfo.verified && <CheckCircle className="h-4 w-4 text-green-600" />}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-500 mr-1" />
                        {task.clientInfo.rating}/5
                      </div>
                      <span>{task.clientInfo.tasksPosted} tasks posted</span>
                      <span>Member since {task.clientInfo.memberSince}</span>
                    </div>
                    <p className="text-gray-700 text-sm">{task.clientInfo.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Questions & Answers */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Questions & Answers</CardTitle>
                  {user?.userType === "tasker" && (
                    <Button variant="outline" size="sm" onClick={() => setShowQuestionModal(true)}>
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Ask Question
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {task.questions.length > 0 ? (
                  <div className="space-y-4">
                    {task.questions.map((qa) => (
                      <div key={qa.id} className="border-l-4 border-blue-200 pl-4">
                        <div className="mb-2">
                          <p className="font-medium text-sm text-blue-800">Q: {qa.question}</p>
                          <p className="text-xs text-gray-500">
                            Asked by {qa.asker} • {qa.timestamp}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-700">A: {qa.answer}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No questions asked yet. Be the first to ask!</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Task Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Task Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Budget</p>
                  <p className="text-xl font-semibold text-green-600">{task.budget}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Deadline</p>
                  <div className="flex items-center text-sm">
                    <Calendar className="h-4 w-4 mr-2" />
                    {task.deadline}
                  </div>
                </div>
                {task.location && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Location</p>
                    <div className="flex items-center text-sm">
                      <MapPin className="h-4 w-4 mr-2" />
                      {task.location}
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-gray-600">Competition</p>
                  <div className="flex items-center text-sm">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    {task.offers} offers received
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            {user?.userType === "tasker" && (
              <Card>
                <CardContent className="p-4 space-y-3">
                  <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => setShowOfferModal(true)}>
                    <Send className="h-4 w-4 mr-2" />
                    Send Offer
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full bg-transparent"
                    onClick={() => setShowQuestionModal(true)}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Ask Question
                  </Button>
                  <Button variant="outline" className="w-full bg-transparent">
                    Save Task
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Competition Alert */}
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-orange-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-orange-800">High Competition</p>
                    <p className="text-xs text-orange-600 mt-1">
                      {task.offers} freelancers have already submitted offers. Submit yours soon!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Ask Question Modal */}
      {showQuestionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Ask a Question</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAskQuestion} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="question">Your Question</Label>
                  <Textarea
                    id="question"
                    placeholder="Ask the client about project details, requirements, or timeline..."
                    rows={4}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    required
                  />
                </div>
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => setShowQuestionModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                    Ask Question
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Send Offer Modal */}
      {showOfferModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Send Your Offer</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSendOffer} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Your Offer Amount (PKR)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={offerData.amount}
                    onChange={(e) => setOfferData({ ...offerData, amount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deliveryTime">Delivery Time</Label>
                  <Input
                    id="deliveryTime"
                    placeholder="e.g., 7 days, 2 weeks"
                    value={offerData.deliveryTime}
                    onChange={(e) => setOfferData({ ...offerData, deliveryTime: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="proposal">Your Proposal</Label>
                  <Textarea
                    id="proposal"
                    placeholder="Explain why you're the best fit for this task..."
                    rows={4}
                    value={offerData.proposal}
                    onChange={(e) => setOfferData({ ...offerData, proposal: e.target.value })}
                    required
                  />
                </div>
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => setShowOfferModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
                    Send Offer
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
