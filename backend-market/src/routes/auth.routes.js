const express = require("express")

const controller = require("../controllers/auth.controller")
const authenticateToken = require("../middleware/auth")

const router = express.Router()

router.route("/login").post(controller.login)
router.route("/register").post(controller.register)
router.route("/refresh").post(controller.refresh)
router.route("/me").get(authenticateToken, controller.me)

module.exports = router
