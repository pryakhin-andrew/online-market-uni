const { hasRole } = require("../src/middleware/authorize")

describe("role permissions", () => {
    test("moderator inherits user permission", () => {
        expect(hasRole({ role: "moderator" }, "user")).toBe(true)
    })

    test("regular user cannot act as moderator", () => {
        expect(hasRole({ role: "user" }, "moderator")).toBe(false)
    })
})
