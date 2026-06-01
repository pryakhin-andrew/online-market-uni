const mongoose = require("mongoose")

const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        productName: { type: String, required: true },
        image: {
            key: { type: String, default: "" },
            url: { type: String, default: "" }
        },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true, min: 0 }
    },
    { _id: false }
)

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        items: {
            type: [orderItemSchema],
            validate: {
                validator(items) {
                    return items.length > 0
                },
                message: "Order must contain at least one item"
            }
        },
        total: { type: Number, required: true, min: 0 },
        status: {
            type: String,
            enum: ["new", "processing", "completed", "cancelled"],
            default: "new"
        },
        contact: {
            phone: { type: String, required: true, trim: true },
            email: {
                type: String,
                required: true,
                lowercase: true,
                trim: true,
                match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"]
            }
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
)

module.exports = mongoose.model("Order", orderSchema)
