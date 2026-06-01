const mongoose = require("mongoose")

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"]
        },
        surname: {
            type: String,
            required: [true, "Surname is required"],
            trim: true,
            minlength: [2, "Surname must be at least 2 characters"]
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"]
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        phone: { type: String, default: "", trim: true },
        avatar: {
            key: { type: String, default: "" },
            url: { type: String, default: "" }
        },
        role: {
            type: String,
            enum: ["user", "admin", "moderator"],
            default: "user"
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
)

module.exports = mongoose.model("User", userSchema)
