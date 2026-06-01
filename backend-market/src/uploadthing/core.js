const { UploadThingError } = require("uploadthing/server")
const { createUploadthing } = require("uploadthing/express")
const jwt = require("jsonwebtoken")
const config = require("../config")
const { hasRole } = require("../middleware/authorize")
const User = require("../models/User")

const f = createUploadthing()

function requireRole(user, ...roles) {
    if (!hasRole(user, ...roles)) {
        throw new UploadThingError({
            code: "FORBIDDEN",
            message: "You do not have permission to upload this file"
        })
    }
}

async function getUploadUser(req) {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new UploadThingError({
            code: "FORBIDDEN",
            message: "Authentication is required"
        })
    }

    let decoded
    try {
        decoded = jwt.verify(authHeader.split(" ")[1], config.JWT_SECRET)
    } catch {
        throw new UploadThingError({
            code: "FORBIDDEN",
            message: "Invalid or expired token"
        })
    }

    if (decoded.type === "refresh") {
        throw new UploadThingError({
            code: "FORBIDDEN",
            message: "Refresh tokens cannot be used for uploads"
        })
    }

    const userDoc = await User.findById(decoded.userId).select("_id role")
    if (!userDoc) {
        throw new UploadThingError({
            code: "FORBIDDEN",
            message: "User no longer exists"
        })
    }

    return {
        userId: userDoc._id.toString(),
        role: userDoc.role
    }
}

function toUploadResponse(file, metadata) {
    return {
        uploadedBy: metadata.userId,
        url: file.ufsUrl || file.url,
        key: file.key,
        name: file.name,
        size: file.size
    }
}

const uploadRouter = {
    avatarUploader: f({
        image: {
            maxFileSize: "2MB",
            maxFileCount: 1
        }
    })
        .middleware(async ({ req }) => {
            const user = await getUploadUser(req)

            return {
                userId: user.userId,
                uploadType: "avatar"
            }
        })
        .onUploadComplete(async ({ file, metadata }) =>
            toUploadResponse(file, metadata)
        ),

    productImageUploader: f({
        image: {
            maxFileSize: "4MB",
            maxFileCount: 5
        }
    })
        .middleware(async ({ req }) => {
            const user = await getUploadUser(req)
            requireRole(user, "admin", "moderator")

            return {
                userId: user.userId,
                uploadType: "product-image"
            }
        })
        .onUploadComplete(async ({ file, metadata }) =>
            toUploadResponse(file, metadata)
        )
}

module.exports = { uploadRouter }
