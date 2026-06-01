const User = require("../src/models/User")
const Product = require("../src/models/Product")
const Review = require("../src/models/Review")
const Order = require("../src/models/Order")

describe("Mongoose model validation", () => {
    test("User rejects invalid email", () => {
        const user = new User({
            name: "Al",
            surname: "Smith",
            email: "bad-email",
            password: "hashed-password"
        })

        const error = user.validateSync()

        expect(error.errors.email).toBeDefined()
    })

    test("Product rejects non-positive price", () => {
        const product = new Product({
            name: "Phone",
            price: 0,
            quantity: 5,
            seller: {
                id: "65f000000000000000000001",
                email: "seller@test.com"
            }
        })

        const error = product.validateSync()

        expect(error.errors.price).toBeDefined()
    })

    test("Product rejects negative quantity", () => {
        const product = new Product({
            name: "Phone",
            price: 1000,
            quantity: -1,
            seller: {
                id: "65f000000000000000000001",
                email: "seller@test.com"
            }
        })

        const error = product.validateSync()

        expect(error.errors.quantity).toBeDefined()
    })

    test("Review rejects rating higher than five", () => {
        const review = new Review({
            user: "65f000000000000000000001",
            product: "65f000000000000000000002",
            authorName: "User",
            authorEmail: "user@test.com",
            rating: 6,
            text: "Great"
        })

        const error = review.validateSync()

        expect(error.errors.rating).toBeDefined()
    })

    test("Order requires at least one item", () => {
        const order = new Order({
            user: "65f000000000000000000001",
            items: [],
            total: 0,
            contact: {
                phone: "+77000000000",
                email: "user@test.com"
            }
        })

        const error = order.validateSync()

        expect(error.errors.items).toBeDefined()
    })
})
