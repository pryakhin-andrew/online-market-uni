const { hashPassword, isPasswordMatch } = require("../src/utils/passwordBcrypt")
const { validateReview, validateOrder } = require("../src/utils/validation")

describe("utility functions", () => {
    test("hashPassword stores a bcrypt hash and isPasswordMatch verifies it", async () => {
        const hash = await hashPassword("secret123")

        expect(hash).not.toBe("secret123")
        await expect(isPasswordMatch("secret123", hash)).resolves.toBe(true)
    })

    test("validateReview rejects invalid rating", () => {
        expect(() => validateReview({ rating: 8, text: "Too much" })).toThrow(
            "Rating must be a number between 1 and 5"
        )
    })

    test("validateReview rejects empty text", () => {
        expect(() => validateReview({ rating: 5, text: " " })).toThrow(
            "Review text cannot be empty"
        )
    })

    test("validateOrder rejects an empty item list", () => {
        expect(() =>
            validateOrder({
                contact: { phone: "+77000000000", email: "user@test.com" },
                items: []
            })
        ).toThrow("Order items are required")
    })

    test("validateOrder rejects invalid contact email", () => {
        expect(() =>
            validateOrder({
                contact: { phone: "+77000000000", email: "bad-email" },
                items: [{ productId: "p1", quantity: 1 }]
            })
        ).toThrow("Valid contact email is required")
    })
})
