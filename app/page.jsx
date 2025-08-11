"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Clock, DollarSign, Star, Users, CheckCircle, ArrowRight, Briefcase, Shield, Zap } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [category, setCategory] = useState("")
  const [location, setLocation] = useState("")

  const featuredTasks = [
    {
      id: 1,
      title: "Build a Modern E-commerce Website",
      description:
        "Looking for a skilled web developer to create a responsive e-commerce platform with payment integration.",
      budget: { min: 50000, max: 100000 },
      category: "Web Development",
      location: "Remote",
      postedBy: "Ahmed Khan",
      rating: 4.8,
      offers: 12,
      deadline: "2024-02-15",
    },
    {
      id: 2,
      title: "Logo Design for Tech Startup",
      description: "Need a creative logo designer to create a modern, professional logo for our technology startup.",
      budget: { min: 15000, max: 30000 },
      category: "Graphic Design",
      location: "Karachi",
      postedBy: "Sarah Ahmed",
      rating: 4.9,
      offers: 8,
      deadline: "2024-02-10",
    },
    {
      id: 3,
      title: "Content Writing for Blog",
      description: "Seeking an experienced content writer to create engaging blog posts about technology and business.",
      budget: { min: 20000, max: 40000 },
      category: "Content Writing",
      location: "Remote",
      postedBy: "Hassan Ali",
      rating: 4.7,
      offers: 15,
      deadline: "2024-02-20",
    },
  ]

  const categories = [
    { name: "Web Development", count: 245, icon: "💻" },
    { name: "Graphic Design", count: 189, icon: "🎨" },
    { name: "Content Writing", count: 156, icon: "✍️" },
    { name: "Digital Marketing", count: 134, icon: "📱" },
    { name: "Home Services", count: 298, icon: "🏠" },
    { name: "Photography", count: 87, icon: "📸" },
  ]

  const stats = [
    { label: "Active Tasks", value: "1,200+", icon: Briefcase },
    { label: "Skilled Taskers", value: "5,000+", icon: Users },
    { label: "Completed Projects", value: "10,000+", icon: CheckCircle },
    { label: "Customer Satisfaction", value: "98%", icon: Star },
  ]

  const formatBudget = (budget) => {
    return `PKR ${budget.min.toLocaleString()} - ${budget.max.toLocaleString()}`
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/">
                <h1 className="text-2xl font-bold text-green-600">Task Karo</h1>
              </Link>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/browse" className="text-gray-600 hover:text-green-600">
                Browse Tasks
              </Link>
              <Link href="/how-it-works" className="text-gray-600 hover:text-green-600">
                How It Works
              </Link>
              <Link href="/about" className="text-gray-600 hover:text-green-600">
                About
              </Link>
            </nav>
            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button variant="outline">Sign In</Button>
              </Link>
              <Link href="/auth/register">
                <Button className="bg-green-600 hover:bg-green-700">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-green-50 to-blue-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Get Things Done with <span className="text-green-600">Task Karo</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Pakistan's leading marketplace to hire skilled professionals or offer your services. From web development
              to home services, find the perfect match for your needs.
            </p>

            
            

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register?type=customer">
                <Button size="lg" className="bg-green-600 hover:bg-green-700">
                  <Briefcase className="mr-2 h-5 w-5" />
                  Hire Professionals
                </Button>
              </Link>
              <Link href="/auth/register?type=tasker">
                <Button size="lg" variant="outline">
                  <Zap className="mr-2 h-5 w-5" />
                  Start Earning
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
                  <stat.icon className="h-6 w-6 text-green-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Tasks */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Tasks</h2>
            <p className="text-xl text-gray-600">Discover high-quality projects from verified clients</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredTasks.map((task) => (
              <Card key={task.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline">{task.category}</Badge>
                    <Badge variant={task.location === "Remote" ? "secondary" : "default"}>{task.location}</Badge>
                  </div>
                  <CardTitle className="text-lg">{task.title}</CardTitle>
                  <CardDescription className="text-sm">{task.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-green-600 font-semibold">
                        <DollarSign className="h-4 w-4 mr-1" />
                        {formatBudget(task.budget)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        Due {formatDate(task.deadline)}
                      </div>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {task.offers} offers
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                          <span className="text-xs font-medium text-blue-600">{task.postedBy.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium">{task.postedBy}</p>
                          <div className="flex items-center">
                            <Star className="h-3 w-3 text-yellow-500 mr-1" />
                            <span className="text-xs text-gray-600">{task.rating}</span>
                          </div>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/browse">
              <Button size="lg" variant="outline">
                View All Tasks
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Popular Categories</h2>
            <p className="text-xl text-gray-600">Find the perfect service for your needs</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((cat, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="text-3xl mb-3">{cat.icon}</div>
                  <h3 className="font-semibold text-gray-900 mb-1">{cat.name}</h3>
                  <p className="text-sm text-gray-600">{cat.count} tasks</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How Task Karo Works</h2>
            <p className="text-xl text-gray-600">Get started in three simple steps</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-green-600">1</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Post Your Task</h3>
              <p className="text-gray-600">Describe what you need done and set your budget. It's free to post!</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Choose Your Tasker</h3>
              <p className="text-gray-600">
                Review offers from skilled professionals and select the best fit for your project.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-green-600">3</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Get It Done</h3>
              <p className="text-gray-600">
                Work together through our platform and pay securely when you're satisfied.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-green-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-green-100 mb-8">
            Join thousands of satisfied customers and skilled professionals on Task Karo
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register?type=customer">
              <Button size="lg" className="bg-white text-green-600 hover:bg-gray-100">
                Post a Task
              </Button>
            </Link>
            <Link href="/auth/register?type=tasker">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-green-600 bg-transparent"
              >
                Become a Tasker
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-2xl font-bold text-green-400 mb-4">Task Karo</h3>
              <p className="text-gray-400 mb-4">Pakistan's trusted marketplace for getting things done.</p>
              <div className="flex space-x-4">
                <Shield className="h-5 w-5 text-green-400" />
                <span className="text-sm text-gray-400">Secure & Trusted</span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">For Customers</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/browse" className="hover:text-white">
                    Browse Tasks
                  </Link>
                </li>
                <li>
                  <Link href="/post-task" className="hover:text-white">
                    Post a Task
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works" className="hover:text-white">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/customer-support" className="hover:text-white">
                    Customer Support
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">For Taskers</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/become-tasker" className="hover:text-white">
                    Become a Tasker
                  </Link>
                </li>
                <li>
                  <Link href="/tasker-guide" className="hover:text-white">
                    Tasker Guide
                  </Link>
                </li>
                <li>
                  <Link href="/success-stories" className="hover:text-white">
                    Success Stories
                  </Link>
                </li>
                <li>
                  <Link href="/tasker-support" className="hover:text-white">
                    Tasker Support
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/about" className="hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="hover:text-white">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Task Karo. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
