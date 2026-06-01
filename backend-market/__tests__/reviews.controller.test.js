jest.mock("../src/models/Review", () => ({
    findById: jest.fn(),
    aggregate: jest.fn()
}))
jest.mock("../src/models/Product", () => ({
    findByIdAndUpdate: jest.fn()
}))
jest.mock("../src/realtime/ws", () => ({
    broadcastRealtime: jest.fn()
}))

const Review = require("../src/models/Review")
const Product = require("../src/models/Product")
const { broadcastRealtime } = require("../src/realtime/ws")
const reviewsController = require("../src/controllers/reviews.controller")

describe("reviews controller", () => {
    test("moderator can delete another user's review", async () => {
        const deleteOne = jest.fn().mockResolvedValue()
        Review.findById.mockResolvedValue({
            _id: "65f000000000000000000010",
            user: "65f000000000000000000001",
            product: "65f000000000000000000002",
            deleteOne
        })
        Review.aggregate.mockResolvedValue([])
        Product.findByIdAndUpdate.mockResolvedValue({})

        const req = {
            params: { id: "65f000000000000000000010" },
            decoded: {
                userId: "65f000000000000000000099",
                role: "moderator"
            }
        }
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        }
        const next = jest.fn()

        reviewsController.remove(req, res, next)
        await new Promise((resolve) => setImmediate(resolve))

        expect(next).not.toHaveBeenCalled()
        expect(deleteOne).toHaveBeenCalled()
        expect(res.status).toHaveBeenCalledWith(200)
        expect(broadcastRealtime).toHaveBeenCalledWith(
            "review-deleted",
            expect.objectContaining({
                id: "65f000000000000000000010",
                userId: "65f000000000000000000001"
            })
        )
    })
})
