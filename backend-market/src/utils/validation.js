const { URL } = require("url")
const AppError = require("../utils/AppError")

function isValidUrl(value) {
    try {
        new URL(value)
        return true
    } catch {
        return false
    }
}

function isValidUploadObject(value) {
    return (
        value &&
        typeof value === "object" &&
        typeof value.key === "string" &&
        typeof value.url === "string" &&
        isValidUrl(value.url)
    )
}

function validateProduct(body) {
    if (
        !body.name ||
        typeof body.name !== "string" ||
        body.name.trim() === ""
    ) {
        throw new AppError("Name cannot be empty", 400)
    }

    const price = Number(body.price)
    const quantity = Number(body.quantity)

    if (Number.isNaN(price) || price <= 0) {
        throw new AppError("Price must be a positive number", 400)
    }

    if (Number.isNaN(quantity) || quantity < 0) {
        throw new AppError("Quantity cannot be negative", 400)
    }

    if (body.image && !isValidUploadObject(body.image)) {
        throw new AppError("Image must contain valid key and url", 400)
    }

    if (body.images !== undefined) {
        if (!Array.isArray(body.images)) {
            throw new AppError("Images must be an array", 400)
        }
        for (const image of body.images) {
            if (!isValidUploadObject(image)) {
                throw new AppError(
                    "Every gallery image must contain valid key and url",
                    400
                )
            }
        }
    }
}

function validateProductUpdate(body) {
    if ("name" in body) {
        if (typeof body.name !== "string" || body.name.trim() === "") {
            throw new AppError("Name cannot be empty", 400)
        }
    }

    if ("description" in body) {
        if (typeof body.description !== "string") {
            throw new AppError("Description must be a string", 400)
        }
    }

    if ("price" in body) {
        const price = Number(body.price)

        if (Number.isNaN(price) || price <= 0) {
            throw new AppError("Price must be a positive number", 400)
        }
    }

    if ("quantity" in body) {
        const quantity = Number(body.quantity)

        if (Number.isNaN(quantity) || quantity < 0) {
            throw new AppError("Quantity cannot be negative", 400)
        }
    }

    if (body.image && !isValidUploadObject(body.image)) {
        throw new AppError("Image must contain valid key and url", 400)
    }

    if (body.images !== undefined) {
        if (!Array.isArray(body.images)) {
            throw new AppError("Images must be an array", 400)
        }
        for (const image of body.images) {
            if (!isValidUploadObject(image)) {
                throw new AppError(
                    "Every gallery image must contain valid key and url",
                    400
                )
            }
        }
    }
}

function validateReview(body) {
    const rating = Number(body.rating)

    if (Number.isNaN(rating) || rating < 1 || rating > 5) {
        throw new AppError("Rating must be a number between 1 and 5", 400)
    }

    if (
        !body.text ||
        typeof body.text !== "string" ||
        body.text.trim() === ""
    ) {
        throw new AppError("Review text cannot be empty", 400)
    }
}

function validateOrder(body) {
    if (!body.contact || typeof body.contact !== "object") {
        throw new AppError("Contact data is required", 400)
    }

    if (!body.contact.phone || typeof body.contact.phone !== "string") {
        throw new AppError("Contact phone is required", 400)
    }

    if (
        !body.contact.email ||
        !/^\S+@\S+\.\S+$/.test(body.contact.email)
    ) {
        throw new AppError("Valid contact email is required", 400)
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
        throw new AppError("Order items are required", 400)
    }

    for (const item of body.items) {
        if (!item.productId) {
            throw new AppError("Product id is required for each order item", 400)
        }

        const quantity = Number(item.quantity)

        if (Number.isNaN(quantity) || quantity < 1) {
            throw new AppError("Item quantity must be greater than 0", 400)
        }
    }
}

function validateProfileUpdate(body) {
    if ("name" in body) {
        if (typeof body.name !== "string" || body.name.trim() === "") {
            throw new AppError("Name cannot be empty", 400)
        }
    }

    if ("surname" in body) {
        if (typeof body.surname !== "string" || body.surname.trim() === "") {
            throw new AppError("Surname cannot be empty", 400)
        }
    }

    if ("phone" in body && typeof body.phone !== "string") {
        throw new AppError("Phone must be a string", 400)
    }
}

function validateAvatar(body) {
    if (body.avatar && isValidUploadObject(body.avatar)) {
        return
    }

    throw new AppError("Valid avatar key and url are required", 400)
}

function validatePasswordChange(body) {
    if (!body.currentPassword || !body.newPassword) {
        throw new AppError("Current and new password are required", 400)
    }

    if (body.newPassword.length < 6) {
        throw new AppError("New password must be at least 6 characters", 400)
    }
}

function validateProductImages(body) {
    if ("image" in body && body.image && !isValidUploadObject(body.image)) {
        throw new AppError("Image must contain valid key and url", 400)
    }

    if ("images" in body) {
        if (!Array.isArray(body.images)) {
            throw new AppError("Images must be an array", 400)
        }

        for (const image of body.images) {
            if (!isValidUploadObject(image)) {
                throw new AppError(
                    "Every image must contain valid key and url",
                    400
                )
            }
        }
    }
}

function validateOrderStatus(body) {
    const statuses = ["new", "processing", "completed", "cancelled"]

    if (!statuses.includes(body.status)) {
        throw new AppError("Invalid order status", 400)
    }
}

module.exports = {
    validateProduct,
    validateProductUpdate,
    validateReview,
    validateOrder,
    validateProfileUpdate,
    validateAvatar,
    validatePasswordChange,
    validateProductImages,
    validateOrderStatus
}
