const bcrypt = require("bcryptjs")

const SALT_ROUNDS = 10

async function isPasswordMatch(password, passwordToCompare) {
    return await bcrypt.compare(password, passwordToCompare)
}

async function hashPassword(password) {
    return await bcrypt.hash(password, SALT_ROUNDS)
}

module.exports = { isPasswordMatch, hashPassword }
