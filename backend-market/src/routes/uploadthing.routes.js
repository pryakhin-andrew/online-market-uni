const express = require("express")
const { createRouteHandler } = require("uploadthing/express")
const { uploadRouter } = require("../uploadthing/core")

const router = express.Router()

router.use(
    createRouteHandler({
        router: uploadRouter
    })
)

module.exports = router
