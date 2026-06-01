function errorHandler(err, req, res, _next) {
    if (err.name === "ValidationError") {
        const errors = {}

        for (const field in err.errors) {
            errors[field] = err.errors[field].message
        }

        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        })
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        })
    }

    if (err.name === "JsonWebTokenError") {
        return res.status(401).json({
            success: false,
            message: "Invalid token"
        })
    }

    if (err.name === "TokenExpiredError") {
        return res.status(401).json({
            success: false,
            message: "Token expired"
        })
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || "field"

        return res.status(409).json({
            success: false,
            message: `${field} already exists`,
            field
        })
    }

    const statusCode = err.statusCode || 500
    const message = err.isOperational ? err.message : "Something went wrong"

    if (!err.isOperational) {
        console.error("[UNEXPECTED ERROR]", err)
    }

    return res.status(statusCode).json({
        success: false,
        message
    })
}

module.exports = errorHandler
