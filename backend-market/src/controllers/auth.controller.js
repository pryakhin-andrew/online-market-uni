const { isPasswordMatch, hashPassword } = require("../utils/passwordBcrypt")
const AppError = require("../utils/AppError")
const catchAsync = require("../utils/catchAsync")
const config = require("../config")
const jwt = require("jsonwebtoken")
const User = require("../models/User")
const { toResponse } = require("../utils/mapper")

const ACCESS_TOKEN_TTL = "15m"
const REFRESH_TOKEN_TTL = "7d"

function signAccessToken(user) {
    return jwt.sign(
        {
            type: "access",
            userId: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role
        },
        config.JWT_SECRET,
        { expiresIn: ACCESS_TOKEN_TTL }
    )
}

function signRefreshToken(user) {
    return jwt.sign(
        { type: "refresh", userId: user._id.toString() },
        config.JWT_SECRET,
        { expiresIn: REFRESH_TOKEN_TTL }
    )
}

function buildAuthPayload(user) {
    return {
        accessToken: signAccessToken(user),
        refreshToken: signRefreshToken(user),
        user: toResponse(user)
    }
}

exports.login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body

    if (!email || !password) {
        return next(new AppError("Email and password are required.", 400))
    }

    const existingUser = await User.findOne({ email }).select("+password")

    if (!existingUser) {
        return next(new AppError("Invalid email or password.", 401))
    }

    const passwordMatches = await isPasswordMatch(
        password,
        existingUser.password
    )

    if (!passwordMatches) {
        return next(new AppError("Invalid email or password.", 401))
    }

    return res.status(200).json({
        success: true,
        ...buildAuthPayload(existingUser)
    })
})

exports.refresh = catchAsync(async (req, res, next) => {
    const { refreshToken } = req.body

    if (!refreshToken) {
        return next(new AppError("Refresh token is required.", 400))
    }

    let decoded
    try {
        decoded = jwt.verify(refreshToken, config.JWT_SECRET)
    } catch {
        return next(new AppError("Invalid or expired refresh token.", 401))
    }

    if (decoded.type !== "refresh") {
        return next(new AppError("Invalid refresh token.", 401))
    }

    const user = await User.findById(decoded.userId)

    if (!user) {
        return next(new AppError("User no longer exists.", 401))
    }

    return res.status(200).json({
        success: true,
        ...buildAuthPayload(user)
    })
})

exports.register = catchAsync(async (req, res, next) => {
    const { name, surname, email, password } = req.body

    if (!name || !surname || !email || !password) {
        return next(
            new AppError("Name, surname, email and password are required.", 400)
        )
    }

    if (password.length < 6) {
        return next(
            new AppError("Password must be at least 6 characters.", 400)
        )
    }

    const existingUser = await User.findOne({ email })

    if (existingUser) {
        return next(
            new AppError("An account with this email already exists.", 409)
        )
    }

    const user = await User.create({
        name,
        surname,
        email,
        password: await hashPassword(password)
    })

    return res.status(201).json({
        success: true,
        message: "User created",
        data: toResponse(user)
    })
})

exports.me = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.decoded.userId)

    if (!user) {
        return next(new AppError("User not found", 404))
    }

    return res.status(200).json({
        success: true,
        data: toResponse(user)
    })
})
