const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem("token")
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

// Helper function to handle API responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "API request failed")
  }
  return response.json()
}

// Auth API
export const authAPI = {
  register: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    })
    return handleResponse(response)
  },

  login: async (credentials) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    })
    return handleResponse(response)
  },
}

// User API
export const userAPI = {
  getProfile: async () => {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  updateProfile: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(userData),
    })
    return handleResponse(response)
  },

  updatePaymentConnection: async (paymentConnected) => {
    const response = await fetch(`${API_BASE_URL}/users/payment-connection`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ paymentConnected }),
    })
    return handleResponse(response)
  },

  addPaymentMethod: async (paymentData) => {
    const response = await fetch(`${API_BASE_URL}/users/payment-methods`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(paymentData),
    })
    return handleResponse(response)
  },

  removePaymentMethod: async (methodId) => {
    const response = await fetch(`${API_BASE_URL}/users/payment-methods/${methodId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },
}

// Task API
export const taskAPI = {
  createTask: async (taskData) => {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(taskData),
    })
    return handleResponse(response)
  },

  getAllTasks: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString()
    const response = await fetch(`${API_BASE_URL}/tasks?${queryParams}`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  getMyTasks: async () => {
    const response = await fetch(`${API_BASE_URL}/tasks/my-tasks`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  getTask: async (taskId) => {
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  updateTask: async (taskId, taskData) => {
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(taskData),
    })
    return handleResponse(response)
  },

  deleteTask: async (taskId) => {
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },
}

// Offer API
export const offerAPI = {
  createOffer: async (offerData) => {
    const response = await fetch(`${API_BASE_URL}/offers`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(offerData),
    })
    return handleResponse(response)
  },

  withdrawOffer: async (offerId) => {
    const response = await fetch(`${API_BASE_URL}/offers/${offerId}/withdraw`, {
      method: "PUT",
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  acceptOffer: async (offerId) => {
    const response = await fetch(`${API_BASE_URL}/offers/${offerId}/accept`, {
      method: "PUT",
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  getMyOffers: async () => {
    const response = await fetch(`${API_BASE_URL}/offers/my-offers`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },
}

// Message API
export const messageAPI = {
  getMessages: async (taskId) => {
    const response = await fetch(`${API_BASE_URL}/messages/${taskId}`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  sendMessage: async (messageData) => {
    const response = await fetch(`${API_BASE_URL}/messages`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(messageData),
    })
    return handleResponse(response)
  },

  getConversations: async () => {
    const response = await fetch(`${API_BASE_URL}/conversations`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },
}

// Question API
export const questionAPI = {
  askQuestion: async (questionData) => {
    const response = await fetch(`${API_BASE_URL}/questions`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(questionData),
    })
    return handleResponse(response)
  },

  answerQuestion: async (questionId, answer) => {
    const response = await fetch(`${API_BASE_URL}/questions/${questionId}/answer`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ answer }),
    })
    return handleResponse(response)
  },
}
