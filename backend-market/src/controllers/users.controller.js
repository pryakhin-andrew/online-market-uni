const catchAsync = require("../utils/catchAsync")
const { toResponse } = require("../utils/mapper")
const {
    validateProfileUpdate,
    validateAvatar,
    validatePasswordChange
} = require("../utils/validation")
const { hashPassword, isPasswordMatch } = require("../utils/passwordBcrypt")
const AppError = require("../utils/AppError")
const User = require("../models/User")

exports.getAll = catchAsync(async (req, res) => {
    const { page = "1", limit = "10" } = req.query
    const pageNumber = Math.max(1, parseInt(page, 10) || 1)
    const limitNumber = Math.min(50, Math.max(1, parseInt(limit, 10) || 10))
    const skip = (pageNumber - 1) * limitNumber

    const total = await User.countDocuments()
    const users = await User.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)

    return res.status(200).json({
        success: true,
        data: users.map(toResponse),
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber)
    })
})

exports.getMe = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.decoded.userId)

    if (!user) {
        return next(new AppError("User not found", 404))
    }

    return res.status(200).json({
        success: true,
        data: toResponse(user)
    })
})

exports.updateMe = catchAsync(async (req, res, next) => {
    validateProfileUpdate(req.body)

    const allowedFields = ["name", "surname", "phone"]
    const updateData = {}

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field]
        }
    }

    const user = await User.findByIdAndUpdate(req.decoded.userId, updateData, {
        returnDocument: "after",
        runValidators: true
    })

    if (!user) {
        return next(new AppError("User not found", 404))
    }

    return res.status(200).json({
        success: true,
        data: toResponse(user)
    })
})

exports.updateAvatar = catchAsync(async (req, res, next) => {
    validateAvatar(req.body)

    const avatar = req.body.avatar

    const user = await User.findByIdAndUpdate(
        req.decoded.userId,
        {
            avatar: {
                key: avatar.key || "",
                url: avatar.url || ""
            }
        },
        { returnDocument: "after", runValidators: true }
    )

    if (!user) {
        return next(new AppError("User not found", 404))
    }

    return res.status(200).json({
        success: true,
        data: toResponse(user)
    })
})

exports.changePassword = catchAsync(async (req, res, next) => {
    validatePasswordChange(req.body)

    const user = await User.findById(req.decoded.userId).select("+password")

    if (!user) {
        return next(new AppError("User not found", 404))
    }

    const passwordMatches = await isPasswordMatch(
        req.body.currentPassword,
        user.password
    )

    if (!passwordMatches) {
        return next(new AppError("Current password is incorrect", 401))
    }

    user.password = await hashPassword(req.body.newPassword)
    await user.save()

    return res.status(200).json({
        success: true,
        message: "Password updated"
    })
})
