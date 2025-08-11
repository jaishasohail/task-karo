"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, MapPin, DollarSign, Clock, FileText, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { taskAPI } from "@/lib/api"

export default function PostTaskPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    taskType: "remote",
    location: {
      city: "",
      address: "",
    },
    budget: {
      min: "",
      max: "",
    },
    deadline: "",
    hasDeadline: true,
    skills: [],
    requirements: [],
  })

  const categories = [
    "Web Development",
    "Mobile App Development",
    "Graphic Design",
    "Content Writing",
    "Digital Marketing",
    "Data Entry",
    "Translation",
    "Video Editing",
    "Photography",
    "Home Cleaning",
    "Plumbing",
    "Electrical Work",
    "Tutoring",
    "Event Planning",
    "Other",
  ]

  const cities = [
    "Karachi",
    "Lahore",
    "Islamabad",
    "Rawalpindi",
    "Faisalabad",
    "Multan",
    "Peshawar",
    "Quetta",
    "Sialkot",
    "Gujranwala",
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Validation
    if (!formData.title || !formData.description || !formData.category) {
      setError("Please fill in all required fields")
      setLoading(false)
      return
    }

    if (formData.taskType === "onsite" && (!formData.location.city || !formData.location.address)) {
      setError("Please provide location details for onsite tasks")
      setLoading(false)
      return
    }

    if (
      formData.budget.min &&
      formData.budget.max &&
      Number.parseInt(formData.budget.min) > Number.parseInt(formData.budget.max)
    ) {
      setError("Minimum budget cannot be greater than maximum budget")
      setLoading(false)
      return
    }

    try {
      const taskData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        taskType: formData.taskType,
        budget: {
          min: Number.parseInt(formData.budget.min) || 0,
          max: Number.parseInt(formData.budget.max) || 0,
        },
        deadline: formData.hasDeadline ? new Date(formData.deadline) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now if no deadline
        ...(formData.taskType === "onsite" && {
          location: {
            city: formData.location.city,
            address: formData.location.address,
          },
        }),
        skills: formData.skills.filter((skill) => skill.trim() !== ""),
        requirements: formData.requirements.filter((req) => req.trim() !== ""),
      }

      const response = await taskAPI.createTask(taskData)

      alert("Task posted successfully! Taskers will start sending offers soon.")
      router.push("/customer/dashboard")
    } catch (error) {
      console.error("Error posting task:", error)
      setError(error.message || "Failed to post task. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const addSkill = () => {
    setFormData({
      ...formData,
      skills: [...formData.skills, ""],
    })
  }

  const updateSkill = (index, value) => {
    const newSkills = [...formData.skills]
    newSkills[index] = value
    setFormData({
      ...formData,
      skills: newSkills,
    })
  }

  const removeSkill = (index) => {
    const newSkills = formData.skills.filter((_, i) => i !== index)
    setFormData({
      ...formData,
      skills: newSkills,
    })
  }

  const addRequirement = () => {
    setFormData({
      ...formData,
      requirements: [...formData.requirements, ""],
    })
  }

  const updateRequirement = (index, value) => {
    const newRequirements = [...formData.requirements]
    newRequirements[index] = value
    setFormData({
      ...formData,
      requirements: newRequirements,
    })
  }

  const removeRequirement = (index) => {
    const newRequirements = formData.requirements.filter((_, i) => i !== index)
    setFormData({
      ...formData,
      requirements: newRequirements,
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/customer/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
            <h1 className="text-xl font-semibold text-gray-900">Post a New Task</h1>
            <div></div>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Tell us what you need done</CardTitle>
            <CardDescription>Provide clear details about your task to attract the right taskers</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Task Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Task Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Build a website for my restaurant"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  disabled={loading}
                />
              </div>

              {/* Task Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Task Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe what you need done, include any specific requirements..."
                  rows={5}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  disabled={loading}
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Task Type */}
              <div className="space-y-3">
                <Label>Task Type *</Label>
                <RadioGroup
                  value={formData.taskType}
                  onValueChange={(value) => setFormData({ ...formData, taskType: value })}
                  disabled={loading}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="remote" id="remote" />
                    <Label htmlFor="remote">Remote - Can be done online</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="onsite" id="onsite" />
                    <Label htmlFor="onsite">On-site - Requires physical presence</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Location (only for onsite tasks) */}
              {formData.taskType === "onsite" && (
                <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-blue-600 mr-2" />
                    <Label className="text-blue-800 font-medium">Location Details</Label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City *</Label>
                      <Select
                        value={formData.location.city}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            location: { ...formData.location, city: value },
                          })
                        }
                        disabled={loading}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select city" />
                        </SelectTrigger>
                        <SelectContent>
                          {cities.map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Specific Location *</Label>
                      <Input
                        id="address"
                        placeholder="e.g., DHA Phase 5, Block A"
                        value={formData.location.address}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            location: { ...formData.location, address: e.target.value },
                          })
                        }
                        disabled={loading}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Budget */}
              <div className="space-y-4 p-4 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <DollarSign className="h-5 w-5 text-green-600 mr-2" />
                  <Label className="text-green-800 font-medium">Budget Range</Label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="budgetMin">Minimum Budget (PKR)</Label>
                    <Input
                      id="budgetMin"
                      type="number"
                      placeholder="5000"
                      value={formData.budget.min}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          budget: { ...formData.budget, min: e.target.value },
                        })
                      }
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="budgetMax">Maximum Budget (PKR)</Label>
                    <Input
                      id="budgetMax"
                      type="number"
                      placeholder="15000"
                      value={formData.budget.max}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          budget: { ...formData.budget, max: e.target.value },
                        })
                      }
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              {/* Deadline */}
              <div className="space-y-4 p-4 bg-orange-50 rounded-lg">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-orange-600 mr-2" />
                  <Label className="text-orange-800 font-medium">Deadline</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hasDeadline"
                    checked={formData.hasDeadline}
                    onCheckedChange={(checked) => setFormData({ ...formData, hasDeadline: checked })}
                    disabled={loading}
                  />
                  <Label htmlFor="hasDeadline">I have a specific deadline</Label>
                </div>

                {formData.hasDeadline && (
                  <div className="space-y-2">
                    <Label htmlFor="deadline">When do you need this completed?</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                      min={new Date().toISOString().split("T")[0]}
                      disabled={loading}
                    />
                  </div>
                )}

                {!formData.hasDeadline && (
                  <p className="text-sm text-orange-600">
                    Deadline will be set to 30 days from now - taskers can complete this at their own pace
                  </p>
                )}
              </div>

              {/* Skills Required */}
              <div className="space-y-4">
                <Label>Skills Required (Optional)</Label>
                {formData.skills.map((skill, index) => (
                  <div key={index} className="flex space-x-2">
                    <Input
                      placeholder="e.g., React.js, Graphic Design"
                      value={skill}
                      onChange={(e) => updateSkill(index, e.target.value)}
                      disabled={loading}
                    />
                    <Button type="button" variant="outline" onClick={() => removeSkill(index)} disabled={loading}>
                      Remove
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={addSkill} disabled={loading}>
                  Add Skill
                </Button>
              </div>

              {/* Requirements */}
              <div className="space-y-4">
                <Label>Specific Requirements (Optional)</Label>
                {formData.requirements.map((requirement, index) => (
                  <div key={index} className="flex space-x-2">
                    <Input
                      placeholder="e.g., Must have portfolio, Experience with payment gateways"
                      value={requirement}
                      onChange={(e) => updateRequirement(index, e.target.value)}
                      disabled={loading}
                    />
                    <Button type="button" variant="outline" onClick={() => removeRequirement(index)} disabled={loading}>
                      Remove
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={addRequirement} disabled={loading}>
                  Add Requirement
                </Button>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-4 pt-6">
                <Link href="/customer/dashboard">
                  <Button variant="outline" disabled={loading}>
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Posting Task...
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4 mr-2" />
                      Post Task
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
