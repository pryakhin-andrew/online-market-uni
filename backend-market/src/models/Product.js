const mongoose = require("mongoose")

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, default: "", trim: true },
        price: { type: Number, required: true, min: 1 },
        image: {
            key: { type: String, default: "" },
            url: { type: String, default: "" }
        },
        images: [
            {
                key: { type: String, default: "" },
                url: { type: String, required: true }
            }
        ],
        category: {
            type: String,
            enum: ["phones", "drones", "ipads", "watches", "other"],
            default: "other",
            index: true
        },
        color: { type: String, default: "", trim: true },
        specs: {
            option: [{ type: String }],
            corpus: { type: String, default: "" },
            size: { type: String, default: "" },
            battery: { type: String, default: "" },
            tips: { type: String, default: "" }
        },
        quantity: { type: Number, required: true, min: 0, default: 0 },
        seller: {
            id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
            email: { type: String, required: true }
        },
        tags: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Tag"
            }
        ],
        averageRating: { type: Number, default: 0 },
        reviewCount: { type: Number, default: 0 }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
)

productSchema.index({ name: "text", description: "text" })
productSchema.index({ "seller.id": 1 })

module.exports = mongoose.model("Product", productSchema)
