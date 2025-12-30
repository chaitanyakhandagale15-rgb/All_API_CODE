const jwt = require("jsonwebtoken")
const config = require("./config")
const result = require("./result")

function authUser(req, res, next) {
  const publicUrls = ["/signup", "/login"]
  
  // Check if the request is for a public URL (auth routes)
  if (publicUrls.includes(req.path) || publicUrls.includes(req.url)) {
    return next()
  }

  // Check if the request is for public endpoints that don't require authentication
  const fullPath = req.originalUrl || req.url || req.path
  
  // Allow public access to courses listing
  if (fullPath.includes("/all-active_courses")) {
    return next()
  }
  
  // Allow public access to course registration (users can register without login)
  if (fullPath.includes("/register-to-course")) {
    return next()
  }

  const token = req.headers.token
  if (!token) {
    return res.send(result.createResult("Token is missing"))
  }

  try {
    const payload = jwt.verify(token, config.SECRET)
    req.headers.email = payload.email
    req.headers.role = payload.role   // ✅ fixed
    next()
  } catch {
    return res.send(result.createResult("Token is invalid"))
  }
}

function checkAuthorization(req, res, next) {
  if (req.headers.role === "admin") {
    return next()
  }
  return res.send(result.createResult("Unauthorized access"))
}

module.exports = { authUser, checkAuthorization }
