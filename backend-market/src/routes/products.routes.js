const express = require("express")

const controller = require("../controllers/products.controller")
const reviewsController = require("../controllers/reviews.controller")
const authenticateToken = require("../middleware/auth")
const { authorizeRoles } = require("../middleware/authorize")

const router = express.Router()

router
    .route("/")
    .get(controller.getAll)
    .post(authenticateToken, authorizeRoles("admin"), controller.create)

router
    .route("/:id")
    .get(controller.getOne)
    .put(authenticateToken, authorizeRoles("admin"), controller.update)
    .patch(authenticateToken, authorizeRoles("admin"), controller.update)
    .delete(authenticateToken, authorizeRoles("admin"), controller.remove)

router
    .route("/:id/images")
    .patch(authenticateToken, authorizeRoles("admin", "moderator"), controller.updateImages)

router
    .route("/:productId/reviews")
    .get(reviewsController.getByProduct)
    .post(authenticateToken, reviewsController.create)

module.exports = router
