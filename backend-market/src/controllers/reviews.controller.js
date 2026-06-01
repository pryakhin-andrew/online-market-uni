const mongoose = require("mongoose")
const AppError = require("../utils/AppError")
const catchAsync = require("../utils/catchAsync")
const { toResponse } = require("../utils/mapper")
const { validateReview } = require("../utils/validation")
const { hasRole } = require("../middleware/authorize")
const { broadcastRealtime } = require("../realtime/ws")
const Product = require("../models/Product")
const Review = require("../models/Review")

function isValidId(id) {
    return mongoose.Types.ObjectId.isValid(id)
}

async function updateProductRating(productId) {
    const [stats] = await Review.aggregate([
        { $match: { product: new mongoose.Types.ObjectId(productId) } },
        {
            $group: {
                _id: "$product",
                averageRating: { $avg: "$rating" },
                reviewCount: { $sum: 1 }
            }
        }
    ])

    const averageRating = stats ? Number(stats.averageRating.toFixed(2)) : 0
    const reviewCount = stats?.reviewCount || 0

    await Product.findByIdAndUpdate(productId, {
        averageRating,
        reviewCount
    })

    return { averageRating, reviewCount }
}

exports.getByProduct = catchAsync(async (req, res, next) => {
    const productId = req.params.productId
    const { page = "1", limit = "10" } = req.query
    const pageNumber = Math.max(1, parseInt(page, 10) || 1)
    const limitNumber = Math.min(50, Math.max(1, parseInt(limit, 10) || 10))
    const skip = (pageNumber - 1) * limitNumber

    if (!isValidId(productId)) {
        return next(new AppError("Invalid product id", 400))
    }

    const productExists = await Product.exists({ _id: productId })

    if (!productExists) {
        return next(new AppError("Product not found", 404))
    }

    const total = await Review.countDocuments({ product: productId })
    const reviews = await Review.find({ product: productId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)

    return res.status(200).json({
        success: true,
        data: reviews.map(toResponse),
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber)
    })
})

exports.getAll = catchAsync(async (req, res) => {
    const { page = "1", limit = "10" } = req.query
    const pageNumber = Math.max(1, parseInt(page, 10) || 1)
    const limitNumber = Math.min(50, Math.max(1, parseInt(limit, 10) || 10))
    const skip = (pageNumber - 1) * limitNumber

    const total = await Review.countDocuments()
    const reviews = await Review.find()
        .populate("product", "name category image")
        .populate("user", "name surname email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)

    return res.status(200).json({
        success: true,
        data: reviews.map(toResponse),
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber)
    })
})

exports.create = catchAsync(async (req, res, next) => {
    const productId = req.params.productId

    if (!isValidId(productId)) {
        return next(new AppError("Invalid product id", 400))
    }

    validateReview(req.body)

    const productExists = await Product.exists({ _id: productId })

    if (!productExists) {
        return next(new AppError("Product not found", 404))
    }

    const existingReview = await Review.findOne({
        product: productId,
        user: req.decoded.userId
    })

    if (existingReview) {
        return next(new AppError("You have already reviewed this product", 409))
    }

    const review = await Review.create({
        product: productId,
        user: req.decoded.userId,
        authorName: req.decoded.name || req.decoded.email,
        authorEmail: req.decoded.email,
        rating: Number(req.body.rating),
        text: req.body.text
    })

    const ratingStats = await updateProductRating(productId)

    broadcastRealtime("review-created", {
        id: review._id.toString(),
        productId,
        userId: req.decoded.userId,
        authorName: review.authorName,
        rating: review.rating,
        text: review.text,
        product: ratingStats,
        createdAt: review.createdAt
    })

    return res.status(201).json({
        success: true,
        data: {
            review: toResponse(review),
            product: ratingStats
        }
    })
})

exports.update = catchAsync(async (req, res, next) => {
    const id = req.params.id

    if (!isValidId(id)) {
        return next(new AppError("Invalid review id", 400))
    }

    validateReview(req.body)

    const review = await Review.findById(id)

    if (!review) {
        return next(new AppError("Review not found", 404))
    }

    if (review.user.toString() !== req.decoded.userId) {
        return next(new AppError("You can only edit your own review", 403))
    }

    review.rating = Number(req.body.rating)
    review.text = req.body.text
    await review.save()

    const ratingStats = await updateProductRating(review.product)

    broadcastRealtime("review-updated", {
        id: review._id.toString(),
        productId: review.product.toString(),
        userId: review.user.toString(),
        rating: review.rating,
        text: review.text,
        product: ratingStats,
        updatedAt: review.updatedAt
    })

    return res.status(200).json({
        success: true,
        data: {
            review: toResponse(review),
            product: ratingStats
        }
    })
})

exports.remove = catchAsync(async (req, res, next) => {
    const id = req.params.id

    if (!isValidId(id)) {
        return next(new AppError("Invalid review id", 400))
    }

    const review = await Review.findById(id)

    if (!review) {
        return next(new AppError("Review not found", 404))
    }

    const canModerate = hasRole(req.decoded, "moderator")

    if (review.user.toString() !== req.decoded.userId && !canModerate) {
        return next(new AppError("You can only delete your own review", 403))
    }

    const productId = review.product
    await review.deleteOne()
    const ratingStats = await updateProductRating(productId)

    broadcastRealtime("review-deleted", {
        id: review._id.toString(),
        productId: productId.toString(),
        userId: review.user.toString(),
        product: ratingStats
    })

    return res.status(200).json({
        success: true,
        data: ratingStats,
        message: "Review deleted"
    })
})
