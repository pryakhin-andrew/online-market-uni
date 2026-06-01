const catchAsync = require("../utils/catchAsync")
const { toResponse } = require("../utils/mapper")
const Tag = require("../models/Tag")

exports.getAll = catchAsync(async (req, res) => {
    const { search = "", page = "1", limit = "50" } = req.query
    const pageNumber = Math.max(1, parseInt(page, 10) || 1)
    const limitNumber = Math.min(100, Math.max(1, parseInt(limit, 10) || 50))
    const skip = (pageNumber - 1) * limitNumber
    const filter = {}

    if (search.trim()) {
        filter.name = { $regex: search.trim(), $options: "i" }
    }

    const total = await Tag.countDocuments(filter)
    const tags = await Tag.find(filter)
        .populate("products", "name price category image")
        .sort({ name: 1 })
        .skip(skip)
        .limit(limitNumber)

    return res.status(200).json({
        success: true,
        data: tags.map(toResponse),
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber)
    })
})
