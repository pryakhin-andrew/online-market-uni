const mongoose = require("mongoose")
const config = require("../config")

async function connectToDB() {
    if (mongoose.connection.readyState === 1) return mongoose.connection

    await mongoose.connect(config.MONGO_URI, {
        dbName: config.DB_NAME
    })

    console.log("Connected to MongoDB")

    return mongoose.connection
}

function getDB() {
    if (mongoose.connection.readyState !== 1) {
        throw new Error("Database not connected. Call connectToDB first.")
    }

    return mongoose.connection.db
}

async function closeDB() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect()
    }
}

module.exports = { connectToDB, getDB, closeDB }
