const config = require("../config")
const AppError = require("../utils/AppError")
const jwt = require("jsonwebtoken")

function authenticateToken(req, res, next) {
    const authHeader = req.headers["authorization"]

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next(new AppError("Access denied. No token provided.", 401))
    }

    const token = authHeader.split(" ")[1]

    try {
        const decoded = jwt.verify(token, config.JWT_SECRET)
        if (decoded.type === "refresh") {
            return next(new AppError("Refresh tokens cannot access this resource.", 401))
        }
        req.decoded = decoded
        return next()
    } catch {
        return next(new AppError("Invalid or expired token.", 401))
    }
}

module.exports = authenticateToken
