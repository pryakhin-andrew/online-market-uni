jest.mock("../src/models/Product", () => ({
    findById: jest.fn()
}))

const Product = require("../src/models/Product")
const productsController = require("../src/controllers/products.controller")

describe("products route handler with mocked model", () => {
    test("getOne passes 404 to next when product is missing", async () => {
        Product.findById.mockReturnValue({
            populate: jest.fn().mockResolvedValue(null)
        })

        const req = { params: { id: "65f000000000000000000001" } }
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        }
        const next = jest.fn()

        await productsController.getOne(req, res, next)

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: "Product not found",
                statusCode: 404
            })
        )
    })
})
