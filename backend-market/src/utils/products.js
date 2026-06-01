function getAverageRating(ratings) {
    if (!ratings.length) return 0

    const sum = ratings.reduce((temp, rating) => temp + rating, 0)
    return Number((sum / ratings.length).toFixed(2))
}

module.exports = { getAverageRating }
