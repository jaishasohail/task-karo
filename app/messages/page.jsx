"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, MessageCircle, ArrowLeft, Phone, Video, Loader2 } from "lucide-react"
import Link from "next/link"
import { messageAPI } from "@/lib/api"

export default function MessagesPage() {
  const [user, setUser] = useState(null)
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      setUser(JSON.parse(userData))
    }
    fetchConversations()
  }, [])

  const fetchConversations = async () => {
    try {
      setLoading(true)
      const response = await messageAPI.getConversations()
      setConversations(response.conversations || [])
    } catch (error) {
      console.error("Error fetching conversations:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredConversations = conversations.filter(
    (conv) =>
      conv.task?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.participantDetails?.some((p) => p.fullName?.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = (now - date) / (1000 * 60 * 60)

    if (diffInHours < 1) {
      return "Just now"
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  const getOtherParticipant = (conv) => {
    return conv.participantDetails?.find((p) => p._id !== user?.id)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading conversations...</p>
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
              <h1 className="ml-4 text-xl font-semibold text-gray-900">Messages</h1>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Phone className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="flex items-center justify-between">
              <span>Your Conversations</span>
              <Badge variant="secondary">{conversations.length} total</Badge>
            </CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search conversations..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filteredConversations.length === 0 ? (
              <div className="text-center py-12">
                <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {conversations.length === 0 ? "No conversations yet" : "No matching conversations"}
                </h3>
                <p className="text-gray-600">
                  {conversations.length === 0
                    ? "Start working on tasks to begin conversations with clients or taskers"
                    : "Try adjusting your search terms"}
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredConversations.map((conv) => {
                  const otherParticipant = getOtherParticipant(conv)

                  return (
                    <Link
                      key={conv._id}
                      href={`/chat/${conv._id}`}
                      className="block hover:bg-gray-50 transition-colors"
                    >
                      <div className="p-4">
                        <div className="flex items-start space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-medium text-white">
                              {otherParticipant?.fullName?.charAt(0)?.toUpperCase() || "?"}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {otherParticipant?.fullName || "Unknown User"}
                              </p>
                              <span className="text-xs text-gray-500">{formatTime(conv.lastMessageTime)}</span>
                            </div>
                            <p className="text-xs text-gray-600 truncate mb-2">{conv.task?.title || "Task"}</p>
                            <p className="text-sm text-gray-600 truncate">{conv.lastMessage}</p>
                            <div className="flex items-center mt-2 space-x-2">
                              <Badge
                                variant="outline"
                                className={
                                  conv.task?.status === "completed"
                                    ? "text-green-600 border-green-600"
                                    : conv.task?.status === "in_progress"
                                      ? "text-blue-600 border-blue-600"
                                      : "text-gray-600 border-gray-600"
                                }
                              >
                                {conv.task?.status === "in_progress"
                                  ? "In Progress"
                                  : conv.task?.status === "completed"
                                    ? "Completed"
                                    : conv.task?.status || "Active"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
