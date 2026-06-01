require("dotenv").config()

const mongoose = require("mongoose")
const { connectToDB, closeDB } = require("../src/db/connection")
const { hashPassword } = require("../src/utils/passwordBcrypt")
const User = require("../src/models/User")
const Product = require("../src/models/Product")
const Tag = require("../src/models/Tag")
const seed = require("../data/catalog.seed.json")

const replaceCatalog = process.argv.includes("--replace")

function slugify(value) {
    return String(value)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9а-яё]+/gi, "-")
        .replace(/^-+|-+$/g, "")
}

function unique(values) {
    return [...new Set(values)]
}

async function getSeedSeller() {
    const existingAdmin = await User.findOne({ role: "admin" }).sort({
        createdAt: 1
    })

    if (existingAdmin) {
        return existingAdmin
    }

    const email = process.env.SEED_ADMIN_EMAIL || "catalog-admin@gadgetarium.local"
    const password = process.env.SEED_ADMIN_PASSWORD || "admin123"

    return User.findOneAndUpdate(
        { email },
        {
            $setOnInsert: {
                name: "Catalog",
                surname: "Admin",
                email,
                password: await hashPassword(password),
                role: "admin"
            }
        },
        {
            new: true,
            upsert: true,
            runValidators: true
        }
    )
}

async function upsertTags(productRows, sellerId) {
    const tagNames = unique(productRows.flatMap((product) => product.tags || []))
    const tagsByName = new Map()

    for (const name of tagNames) {
        const tag = await Tag.findOneAndUpdate(
            { slug: slugify(name) },
            {
                $set: {
                    name,
                    color:
                        name === "Apple"
                            ? "#111827"
                            : name === "Google"
                              ? "#4285f4"
                              : name === "DJI"
                                ? "#111827"
                                : name === "Garmin"
                                  ? "#007cc3"
                                  : "#eb2d66"
                },
                $setOnInsert: {
                    createdBy: sellerId
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        )

        tagsByName.set(name, tag)
    }

    return tagsByName
}

function toProductPayload(product, seller, tagsByName) {
    const tagIds = (product.tags || [])
        .map((tagName) => tagsByName.get(tagName)?._id)
        .filter(Boolean)

    return {
        name: product.name,
        description: product.description,
        price: product.price,
        quantity: product.quantity,
        category: product.category,
        color: product.color,
        image: {
            key: "",
            url: product.image
        },
        images: [
            {
                key: "",
                url: product.image
            }
        ],
        specs: {
            option: product.option || [],
            corpus: product.corpus || "",
            size: product.size || "",
            battery: product.battery || "",
            tips: product.tips || ""
        },
        seller: {
            id: seller._id,
            email: seller.email
        },
        tags: tagIds,
        averageRating: product.averageRating || 0,
        reviewCount: product.reviewCount || 0
    }
}

async function replaceExistingCatalog() {
    const names = seed.products.map((product) => product.name)
    const categories = unique(seed.products.map((product) => product.category))

    await Product.deleteMany({
        $or: [{ name: { $in: names } }, { category: { $in: categories } }]
    })
    await Tag.updateMany({}, { $set: { products: [] } })
}

async function syncTagProducts() {
    const tags = await Tag.find({})

    for (const tag of tags) {
        const products = await Product.find({ tags: tag._id }).select("_id")
        tag.products = products.map((product) => product._id)
        await tag.save()
    }
}

async function main() {
    await connectToDB()

    try {
        const seller = await getSeedSeller()

        if (replaceCatalog) {
            await replaceExistingCatalog()
        }

        const tagsByName = await upsertTags(seed.products, seller._id)

        for (const product of seed.products) {
            await Product.findOneAndUpdate(
                { name: product.name },
                {
                    $set: toProductPayload(product, seller, tagsByName)
                },
                {
                    new: true,
                    upsert: true,
                    runValidators: true
                }
            )
        }

        await syncTagProducts()

        const counts = await Product.aggregate([
            {
                $match: {
                    category: {
                        $in: ["phones", "drones", "ipads", "watches"]
                    }
                }
            },
            {
                $group: {
                    _id: "$category",
                    total: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ])

        console.log("Catalog seed completed.")
        console.table(counts.map(({ _id, total }) => ({ category: _id, total })))
        console.log(
            `Seed seller: ${seller.email}${seller.role === "admin" ? " (admin)" : ""}`
        )
    } finally {
        await closeDB()
    }
}

main().catch(async (error) => {
    console.error("Catalog seed failed:", error.message)
    if (mongoose.connection.readyState !== 0) {
        await closeDB()
    }
    process.exitCode = 1
})
