function toResponse(entity) {
    const source =
        typeof entity.toObject === "function"
            ? entity.toObject({ virtuals: true })
            : entity

    const { _id, ...rest } = source
    delete rest.__v
    delete rest.passwordHash
    delete rest.password

    return {
        id: _id.toString(),
        ...rest
    }
}

module.exports = { toResponse }
