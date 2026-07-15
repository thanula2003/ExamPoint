//auth.js 

const jwt = require("jsonwebtoken");

/**
 * Reads the "Authorization: Bearer <token>" header, verifies it, and
 * attaches the decoded payload ({ id, role, email }) to req.user.
 */
function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided." });
  }

  const token = header.split(" ")[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired session. Please log in again." });
  }
}

/**
 * Use after verifyToken. Restricts a route to specific roles.
 * Example: router.get('/teachers', verifyToken, requireRole('admin'), handler)
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You don't have permission to do that." });
    }
    next();
  };
}

module.exports = { verifyToken, requireRole };
