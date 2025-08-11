const validator = require("validator")

const validateEmail = (email) => {
  return validator.isEmail(email)
}

const validatePassword = (password) => {
  // At least 6 characters, contains at least one letter and one number
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/
  return passwordRegex.test(password)
}

const validatePhone = (phone) => {
  // Pakistani phone number format
  const phoneRegex = /^(\+92|0)?[0-9]{10}$/
  return phoneRegex.test(phone.replace(/\s+/g, ""))
}

const sanitizeInput = (input) => {
  if (typeof input !== "string") return input
  return input.trim().replace(/[<>]/g, "")
}

module.exports = {
  validateEmail,
  validatePassword,
  validatePhone,
  sanitizeInput,
}
