const mongoose = require("mongoose")

const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
            index: true
        },
        authorName: { type: String, required: true },
        authorEmail: { type: String, required: true },
        rating: { type: Number, min: 1, max: 5, required: true },
        text: { type: String, required: true, trim: true }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
)

reviewSchema.index({ user: 1, product: 1 }, { unique: true })

module.exports = mongoose.model("Review", reviewSchema)
