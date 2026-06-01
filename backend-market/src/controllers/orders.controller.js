const mongoose = require("mongoose")
const AppError = require("../utils/AppError")
const catchAsync = require("../utils/catchAsync")
const { toResponse } = require("../utils/mapper")
const { validateOrder, validateOrderStatus } = require("../utils/validation")
const { hasRole } = require("../middleware/authorize")
const { broadcastRealtime } = require("../realtime/ws")
const Order = require("../models/Order")
const Product = require("../models/Product")

function isValidId(id) {
    return mongoose.Types.ObjectId.isValid(id)
}

function normalizeItems(items) {
    const map = new Map()

    for (const item of items) {
        const productId = String(item.productId)
        const quantity = Number(item.quantity)
        map.set(productId, (map.get(productId) || 0) + quantity)
    }

    return [...map.entries()].map(([productId, quantity]) => ({
        productId,
        quantity
    }))
}

exports.create = catchAsync(async (req, res, next) => {
    validateOrder(req.body)

    const requestedItems = normalizeItems(req.body.items)

    for (const item of requestedItems) {
        if (!isValidId(item.productId)) {
            return next(new AppError("Invalid product id in order", 400))
        }
    }

    const productIds = requestedItems.map((item) => item.productId)
    const products = await Product.find({ _id: { $in: productIds } })
    const productsById = new Map(
        products.map((product) => [product._id.toString(), product])
    )

    const orderItems = []

    for (const item of requestedItems) {
        const product = productsById.get(item.productId)

        if (!product) {
            return next(new AppError("Product not found in order", 404))
        }

        if (product.quantity < item.quantity) {
            return next(
                new AppError(`Not enough stock for ${product.name}`, 400)
            )
        }

        orderItems.push({
            product: product._id,
            productName: product.name,
            image: {
                key: product.image?.key || "",
                url: product.image?.url || ""
            },
            price: product.price,
            quantity: item.quantity,
            subtotal: product.price * item.quantity
        })
    }

    const total = orderItems.reduce((sum, item) => sum + item.subtotal, 0)

    await Product.bulkWrite(
        requestedItems.map((item) => ({
            updateOne: {
                filter: { _id: item.productId },
                update: { $inc: { quantity: -item.quantity } }
            }
        }))
    )

    const order = await Order.create({
        user: req.decoded.userId,
        items: orderItems,
        total,
        contact: {
            phone: req.body.contact.phone,
            email: req.body.contact.email
        }
    })

    broadcastRealtime("order-created", {
        id: order._id.toString(),
        userId: req.decoded.userId,
        total: order.total,
        status: order.status,
        itemsCount: order.items.length,
        createdAt: order.createdAt
    })

    return res.status(201).json({
        success: true,
        data: toResponse(order)
    })
})

exports.getMine = catchAsync(async (req, res) => {
    const { page = "1", limit = "10" } = req.query
    const pageNumber = Math.max(1, parseInt(page, 10) || 1)
    const limitNumber = Math.min(50, Math.max(1, parseInt(limit, 10) || 10))
    const skip = (pageNumber - 1) * limitNumber

    const total = await Order.countDocuments({ user: req.decoded.userId })
    const orders = await Order.find({ user: req.decoded.userId }).sort({
        createdAt: -1
    }).skip(skip).limit(limitNumber)

    return res.status(200).json({
        success: true,
        data: orders.map(toResponse),
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber)
    })
})

exports.getAll = catchAsync(async (req, res) => {
    const { status, page = "1", limit = "10" } = req.query
    const pageNumber = Math.max(1, parseInt(page, 10) || 1)
    const limitNumber = Math.min(50, Math.max(1, parseInt(limit, 10) || 10))
    const skip = (pageNumber - 1) * limitNumber
    const filter = {}

    if (status) {
        filter.status = status
    }

    const total = await Order.countDocuments(filter)
    const orders = await Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNumber)

    return res.status(200).json({
        success: true,
        data: orders.map(toResponse),
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber)
    })
})

exports.getOne = catchAsync(async (req, res, next) => {
    const id = req.params.id

    if (!isValidId(id)) {
        return next(new AppError("Invalid order id", 400))
    }

    const order = await Order.findById(id)

    if (!order) {
        return next(new AppError("Order not found", 404))
    }

    if (
        order.user.toString() !== req.decoded.userId &&
        !hasRole(req.decoded, "admin")
    ) {
        return next(new AppError("You can only view your own orders", 403))
    }

    return res.status(200).json({
        success: true,
        data: toResponse(order)
    })
})

exports.updateStatus = catchAsync(async (req, res, next) => {
    const id = req.params.id

    if (!isValidId(id)) {
        return next(new AppError("Invalid order id", 400))
    }

    validateOrderStatus(req.body)

    const order = await Order.findByIdAndUpdate(
        id,
        { status: req.body.status },
        { returnDocument: "after", runValidators: true }
    )

    if (!order) {
        return next(new AppError("Order not found", 404))
    }

    broadcastRealtime("order-updated", {
        id: order._id.toString(),
        userId: order.user.toString(),
        total: order.total,
        status: order.status,
        updatedAt: order.updatedAt
    })

    return res.status(200).json({
        success: true,
        data: toResponse(order)
    })
})
