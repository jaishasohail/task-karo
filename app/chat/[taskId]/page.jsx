"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Send, Paperclip, Phone, Video, MoreVertical, CheckCircle, Loader2 } from "lucide-react"
import Link from "next/link"
import { messageAPI, taskAPI } from "@/lib/api"

export default function ChatPage({ params }) {
  const [message, setMessage] = useState("")
  const [user, setUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const messagesEndRef = useRef(null)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      setUser(JSON.parse(userData))
    }
    fetchData()
  }, [params.taskId])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [taskResponse, messagesResponse] = await Promise.all([
        taskAPI.getTask(params.taskId),
        messageAPI.getMessages(params.taskId),
      ])

      setTask(taskResponse.task)
      setMessages(messagesResponse.messages || [])
    } catch (error) {
      console.error("Error fetching data:", error)
      setError("Failed to load chat data")
    } finally {
      setLoading(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!message.trim() || sending) return

    const messageContent = message.trim()
    setMessage("")
    setSending(true)

    try {
      // Determine receiver ID
      const receiverId =
        user?.userType === "customer"
          ? task?.assignedTaskerId?._id || task?.assignedTaskerId
          : task?.customerId?._id || task?.customerId

      if (!receiverId) {
        throw new Error("Unable to determine message recipient")
      }

      const messageData = {
        taskId: params.taskId,
        receiverId,
        content: messageContent,
        messageType: "text",
      }

      const response = await messageAPI.sendMessage(messageData)

      // Add the new message to the local state
      const newMessage = {
        _id: response.messageData._id,
        content: messageContent,
        senderId: {
          _id: user.id,
          fullName: user.fullName,
        },
        createdAt: new Date().toISOString(),
        status: "sent",
      }

      setMessages((prev) => [...prev, newMessage])
    } catch (error) {
      console.error("Error sending message:", error)
      setError("Failed to send message")
      setMessage(messageContent) // Restore message on error
    } finally {
      setSending(false)
    }
  }

  const handleMarkComplete = async () => {
    if (!confirm("Are you sure you want to mark this task as complete? This will release the payment to the tasker.")) {
      return
    }

    try {
      await taskAPI.updateTask(params.taskId, { status: "completed" })

      // Add system message
      const systemMessage = {
        _id: Date.now().toString(),
        content: "Task has been marked as complete by the customer. Payment has been released to the tasker.",
        senderId: { fullName: "System" },
        createdAt: new Date().toISOString(),
        messageType: "system",
      }

      setMessages((prev) => [...prev, systemMessage])
      setTask((prev) => ({ ...prev, status: "completed" }))
    } catch (error) {
      console.error("Error marking task complete:", error)
      setError("Failed to mark task as complete")
    }
  }

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const getOtherParticipant = () => {
    if (!task) return null
    return user?.userType === "customer" ? task.assignedTaskerId : task.customerId
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading chat...</p>
        </div>
      </div>
    )
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Task not found or you don't have access to this chat.</p>
          <Link href={user?.userType === "customer" ? "/customer/dashboard" : "/tasker/dashboard"}>
            <Button className="mt-4">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  const otherParticipant = getOtherParticipant()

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
              <div className="ml-4">
                <h1 className="text-lg font-semibold text-gray-900">{otherParticipant?.fullName || "Chat"}</h1>
                <p className="text-sm text-gray-500">{task.title}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Phone className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Task Details Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Task Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Status</p>
                  <Badge
                    className={
                      task.status === "completed"
                        ? "bg-green-100 text-green-800"
                        : task.status === "in_progress"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                    }
                  >
                    {task.status === "in_progress"
                      ? "In Progress"
                      : task.status === "completed"
                        ? "Completed"
                        : task.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Budget</p>
                  <p className="text-lg font-semibold text-green-600">
                    PKR {task.budget?.min?.toLocaleString()} - {task.budget?.max?.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Deadline</p>
                  <p className="text-sm">{new Date(task.deadline).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {user?.userType === "customer" ? "Tasker" : "Customer"}
                  </p>
                  <p className="text-sm">{otherParticipant?.fullName}</p>
                </div>

                {user?.userType === "customer" && task.status === "in_progress" && (
                  <div className="pt-4 border-t">
                    <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleMarkComplete}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark as Complete
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3">
            <Card className="h-[600px] flex flex-col">
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <CardTitle>Chat</CardTitle>
                  <Badge variant="outline" className="text-green-600">
                    {task.status === "completed" ? "Task Completed" : "Payment Secured"}
                  </Badge>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg._id}
                      className={`flex ${
                        msg.messageType === "system"
                          ? "justify-center"
                          : msg.senderId._id === user?.id
                            ? "justify-end"
                            : "justify-start"
                      }`}
                    >
                      {msg.messageType === "system" ? (
                        <div className="bg-blue-50 text-blue-800 px-4 py-2 rounded-lg text-sm max-w-md text-center">
                          {msg.content}
                        </div>
                      ) : (
                        <div
                          className={`max-w-md ${
                            msg.senderId._id === user?.id ? "bg-green-600 text-white" : "bg-gray-200 text-gray-900"
                          } rounded-lg px-4 py-2`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              msg.senderId._id === user?.id ? "text-green-100" : "text-gray-500"
                            }`}
                          >
                            {formatTime(msg.createdAt)}
                          </p>
                        </div>
                      )}
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </CardContent>

              {/* Message Input */}
              <div className="border-t p-4">
                {error && (
                  <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-600">{error}</div>
                )}
                <form onSubmit={handleSendMessage} className="flex space-x-2">
                  <Button type="button" variant="outline" size="sm">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Input
                    placeholder="Type your message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="flex-1"
                    disabled={sending || task.status === "completed"}
                  />
                  <Button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700"
                    disabled={sending || !message.trim() || task.status === "completed"}
                  >
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </form>
                {task.status === "completed" && (
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    This task has been completed. Chat is now read-only.
                  </p>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
