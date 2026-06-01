const express = require("express")

const controller = require("../controllers/users.controller")
const { authorizeRoles } = require("../middleware/authorize")

const router = express.Router()

router.route("/me").get(controller.getMe).patch(controller.updateMe)
router.route("/me/avatar").patch(controller.updateAvatar)
router.route("/me/password").patch(controller.changePassword)
router.route("/").get(authorizeRoles("admin"), controller.getAll)

module.exports = router
