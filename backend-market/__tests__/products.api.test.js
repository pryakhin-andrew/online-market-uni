jest.mock("../src/models/Product", () => ({
    countDocuments: jest.fn(),
    find: jest.fn()
}))

const request = require("supertest")
const Product = require("../src/models/Product")
const app = require("../src/app")

function makeFindChain(products) {
    return {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(products)
    }
}

describe("products API integration", () => {
    test("GET /api/v1/products returns normalized product list", async () => {
        const product = {
            _id: "65f000000000000000000001",
            name: "iPhone",
            description: "Phone",
            price: 450000,
            image: { key: "", url: "https://example.com/phone.png" },
            category: "phones",
            quantity: 3,
            seller: {
                id: "65f000000000000000000002",
                email: "admin@test.com"
            },
            tags: [],
            toObject() {
                return this
            }
        }

        Product.countDocuments.mockResolvedValue(1)
        Product.find.mockReturnValue(makeFindChain([product]))

        const response = await request(app)
            .get("/api/v1/products?category=phones&search=iphone")
            .expect(200)

        expect(response.body.success).toBe(true)
        expect(response.body.data[0]).toMatchObject({
            id: "65f000000000000000000001",
            name: "iPhone",
            category: "phones"
        })
        expect(Product.find).toHaveBeenCalledWith(
            expect.objectContaining({
                category: "phones",
                $text: { $search: "iphone" }
            })
        )
    })
})
