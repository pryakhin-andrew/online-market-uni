const express = require("express")
const cors = require("cors")
const errorHandler = require("./middleware/errorHandler")
const authenticateToken = require("./middleware/auth")
const AppError = require("./utils/AppError")

const productsRouter = require("./routes/products.routes")
const authRouter = require("./routes/auth.routes")
const usersRouter = require("./routes/users.routes")
const ordersRouter = require("./routes/orders.routes")
const reviewsRouter = require("./routes/reviews.routes")
const uploadThingRouter = require("./routes/uploadthing.routes")
const tagsRouter = require("./routes/tags.routes")

const app = express()

app.use(cors())

app.use(express.json())

app.use("/api/v1/products", productsRouter)

app.use("/api/v1/users", authenticateToken, usersRouter)

app.use("/api/v1/orders", ordersRouter)

app.use("/api/v1/reviews", reviewsRouter)

app.use("/api/v1/uploadthing", uploadThingRouter)

app.use("/api/v1/tags", tagsRouter)

app.use("/api/v1/auth", authRouter)

app.use((req, res, next) => {
    next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404))
})

app.use(errorHandler)

module.exports = app
