const AppError = require("../utils/AppError")
const catchAsync = require("../utils/catchAsync")
const mongoose = require("mongoose")
const {
    validateProduct,
    validateProductUpdate,
    validateProductImages
} = require("../utils/validation")
const { toResponse } = require("../utils/mapper")
const Product = require("../models/Product")
const Tag = require("../models/Tag")

function isValidId(id) {
    return mongoose.Types.ObjectId.isValid(id)
}

function getProductPayload(body, includeRequired = false) {
    const payload = {}

    if (includeRequired || body.name !== undefined) payload.name = body.name
    if (includeRequired || body.description !== undefined) {
        payload.description = body.description || ""
    }
    if (includeRequired || body.price !== undefined) {
        payload.price = Number(body.price)
    }
    if (includeRequired || body.quantity !== undefined) {
        payload.quantity = Number(body.quantity)
    }
    if (
        includeRequired ||
        body.image !== undefined
    ) {
        payload.image = {
            key: body.image?.key || "",
            url: body.image?.url || ""
        }
    }
    if (body.images !== undefined) {
        payload.images = Array.isArray(body.images)
            ? body.images
                  .filter((img) => img && img.url)
                  .map((img) => ({
                      key: img.key || "",
                      url: img.url
                  }))
            : []
    }
    if (includeRequired || body.category !== undefined) {
        payload.category = body.category || "other"
    }
    if (includeRequired || body.color !== undefined) {
        payload.color = body.color || ""
    }

    const specs = {}
    if (body.option !== undefined) specs.option = body.option
    if (body.corpus !== undefined) specs.corpus = body.corpus
    if (body.size !== undefined) specs.size = body.size
    if (body.battery !== undefined) specs.battery = body.battery
    if (body.tips !== undefined) specs.tips = body.tips

    if (Object.keys(specs).length > 0) {
        payload.specs = specs
    }

    return payload
}

function slugify(value) {
    return String(value)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9а-яё]+/gi, "-")
        .replace(/^-+|-+$/g, "")
}

function normalizeTagInput(tags) {
    if (tags === undefined) return undefined
    if (!Array.isArray(tags)) return []

    const unique = new Map()

    for (const tag of tags) {
        const rawValue =
            typeof tag === "object" && tag !== null
                ? tag.id || tag._id || tag.name
                : tag
        const value = String(rawValue || "").trim()

        if (value) {
            unique.set(value.toLowerCase(), value)
        }
    }

    return [...unique.values()]
}

async function resolveTags(tags, userId) {
    const values = normalizeTagInput(tags)
    if (values === undefined) return undefined
    if (values.length === 0) return []

    const resolvedTagIds = []

    for (const value of values) {
        if (isValidId(value)) {
            const tag = await Tag.findById(value)
            if (tag) resolvedTagIds.push(tag._id)
            continue
        }

        const name = value.trim()
        const slug = slugify(name)

        if (!slug) continue

        const tag = await Tag.findOneAndUpdate(
            { slug },
            {
                $setOnInsert: {
                    name,
                    slug,
                    createdBy: userId
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        )

        resolvedTagIds.push(tag._id)
    }

    return [...new Set(resolvedTagIds.map((id) => id.toString()))]
}

async function syncProductTags(productId, previousTagIds = [], nextTagIds = []) {
    const productObjectId = new mongoose.Types.ObjectId(productId)
    const previous = previousTagIds.map((id) => id.toString())
    const next = nextTagIds.map((id) => id.toString())
    const removed = previous.filter((id) => !next.includes(id))
    const added = next.filter((id) => !previous.includes(id))

    if (removed.length > 0) {
        await Tag.updateMany(
            { _id: { $in: removed } },
            { $pull: { products: productObjectId } }
        )
    }

    if (added.length > 0) {
        await Tag.updateMany(
            { _id: { $in: added } },
            { $addToSet: { products: productObjectId } }
        )
    }
}

exports.getOne = catchAsync(async (req, res, next) => {
    const id = req.params.id

    if (!isValidId(id)) {
        return next(new AppError("Invalid product id", 400))
    }

    const product = await Product.findById(id).populate("tags")

    if (!product) {
        return next(new AppError("Product not found", 404))
    }

    return res.status(200).json({
        success: true,
        data: toResponse(product)
    })
})

exports.getAll = catchAsync(async (req, res) => {
    const {
        category,
        minPrice,
        maxPrice,
        sellerId,
        search,
        sortBy = "createdAt",
        order = "desc",
        page = "1",
        limit = "10"
    } = req.query

    const filter = {}

    if (category) {
        filter.category = category
    }

    if (sellerId) {
        filter["seller.id"] = sellerId
    }

    if (minPrice || maxPrice) {
        filter.price = {}

        if (minPrice) {
            filter.price.$gte = Number(minPrice)
        }

        if (maxPrice) {
            filter.price.$lte = Number(maxPrice)
        }
    }

    if (search) {
        filter.$text = { $search: search }
    }

    const allowedSortFields = ["price", "createdAt", "averageRating", "name"]
    const finalSortBy = allowedSortFields.includes(sortBy)
        ? sortBy
        : "createdAt"
    const sortOrder = order === "asc" ? 1 : -1

    let pageNumber = parseInt(page, 10)
    let limitNumber = parseInt(limit, 10)

    if (isNaN(pageNumber) || pageNumber < 1) {
        pageNumber = 1
    }

    if (isNaN(limitNumber) || limitNumber < 1) {
        limitNumber = 10
    }

    if (limitNumber > 50) {
        limitNumber = 50
    }

    const skip = (pageNumber - 1) * limitNumber

    const total = await Product.countDocuments(filter)

    const products = await Product.find(filter)
        .populate("tags")
        .sort({ [finalSortBy]: sortOrder })
        .skip(skip)
        .limit(limitNumber)

    return res.status(200).json({
        success: true,
        data: products.map(toResponse),
        page: pageNumber,
        limit: limitNumber,
        total,
        totalPages: Math.ceil(total / limitNumber)
    })
})

exports.create = catchAsync(async (req, res) => {
    const body = req.body

    validateProduct(body)
    const tags = await resolveTags(body.tags, req.decoded.userId)

    const product = await Product.create({
        ...getProductPayload(body, true),
        seller: {
            id: req.decoded.userId,
            email: req.decoded.email
        },
        tags: tags || []
    })
    await syncProductTags(product._id, [], product.tags)
    await product.populate("tags")

    return res.status(201).json({
        success: true,
        data: toResponse(product)
    })
})

exports.update = catchAsync(async (req, res, next) => {
    const id = req.params.id
    const body = req.body

    if (!isValidId(id)) {
        return next(new AppError("Invalid product id", 400))
    }

    const product = await Product.findById(id)

    if (!product) {
        return next(new AppError("Product not found", 404))
    }

    validateProductUpdate(body)

    const nextTagIds = await resolveTags(body.tags, req.decoded.userId)
    const updateData = getProductPayload(body)

    if (nextTagIds !== undefined) {
        updateData.tags = nextTagIds
    }

    const updatedProduct = await Product.findByIdAndUpdate(
        id,
        updateData,
        { returnDocument: "after", runValidators: true }
    ).populate("tags")

    if (nextTagIds !== undefined) {
        await syncProductTags(id, product.tags || [], nextTagIds)
    }

    return res.status(200).json({
        success: true,
        data: toResponse(updatedProduct)
    })
})

exports.remove = catchAsync(async (req, res, next) => {
    const id = req.params.id

    if (!isValidId(id)) {
        return next(new AppError("Invalid product id", 400))
    }

    const product = await Product.findById(id)

    if (!product) {
        return next(new AppError("Product not found", 404))
    }

    await syncProductTags(id, product.tags || [], [])
    await product.deleteOne()

    return res.status(200).json({
        success: true,
        message: "Product deleted"
    })
})

exports.updateImages = catchAsync(async (req, res, next) => {
    const id = req.params.id

    if (!isValidId(id)) {
        return next(new AppError("Invalid product id", 400))
    }

    validateProductImages(req.body)

    const updateData = {}

    if (req.body.image !== undefined) {
        updateData.image = {
            key: req.body.image.key || "",
            url: req.body.image.url || ""
        }
    }

    if (req.body.images !== undefined) {
        updateData.images = req.body.images.map((image) =>
            ({ key: image.key || "", url: image.url })
        )
    }

    const product = await Product.findByIdAndUpdate(id, updateData, {
        returnDocument: "after",
        runValidators: true
    })

    if (!product) {
        return next(new AppError("Product not found", 404))
    }

    return res.status(200).json({
        success: true,
        data: toResponse(product)
    })
})
