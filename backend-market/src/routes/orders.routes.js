const express = require("express")

const controller = require("../controllers/orders.controller")
const authenticateToken = require("../middleware/auth")
const { authorizeRoles } = require("../middleware/authorize")

const router = express.Router()

router
    .route("/")
    .post(authenticateToken, controller.create)
    .get(authenticateToken, authorizeRoles("admin"), controller.getAll)
router.route("/my").get(authenticateToken, controller.getMine)
router
    .route("/:id")
    .get(authenticateToken, controller.getOne)
    .patch(authenticateToken, authorizeRoles("admin"), controller.updateStatus)

module.exports = router
