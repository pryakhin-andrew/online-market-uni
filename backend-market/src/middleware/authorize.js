const AppError = require("../utils/AppError")

const rolePermissions = {
    user: ["user"],
    moderator: ["user", "moderator"],
    admin: ["user", "moderator", "admin"]
}

function hasRole(user, ...roles) {
    const permissions = rolePermissions[user?.role] || []
    return roles.some((role) => permissions.includes(role))
}

function authorizeRoles(...roles) {
    return (req, res, next) => {
        if (!req.decoded) {
            return next(new AppError("Authentication is required", 401))
        }

        if (!hasRole(req.decoded, ...roles)) {
            return next(new AppError("You do not have permission", 403))
        }

        return next()
    }
}

module.exports = { authorizeRoles, hasRole }
