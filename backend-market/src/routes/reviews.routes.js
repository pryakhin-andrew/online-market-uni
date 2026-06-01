const express = require("express")

const controller = require("../controllers/reviews.controller")
const authenticateToken = require("../middleware/auth")
const { authorizeRoles } = require("../middleware/authorize")

const router = express.Router()

router
    .route("/")
    .get(authenticateToken, authorizeRoles("admin", "moderator"), controller.getAll)

router
    .route("/:id")
    .patch(authenticateToken, controller.update)
    .delete(authenticateToken, controller.remove)

module.exports = router
