const app = require("./src/app")
const config = require("./src/config")
const { connectToDB, closeDB } = require("./src/db/connection")
const { setupRealtime } = require("./src/realtime/ws")

let server

async function shutdown(exitCode = 0) {
    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((err) => {
                    if (err) return reject(err)
                    return resolve()
                })
            })
        }

        await closeDB()
        console.log("Disconnected")
    } catch (err) {
        console.error("Error while shutting down:", err.message)
        exitCode = 1
    } finally {
        process.exit(exitCode)
    }
}

async function startServer() {
    try {
        await connectToDB()

        server = app.listen(config.PORT, () => {
            console.log(`Server running in ${config.NODE_ENV} mode`)
            console.log(`API available at http://localhost:${config.PORT}`)
            console.log(`WebSocket is open at ws://localhost:${config.PORT}/ws`)
        })
        setupRealtime(server)

        server.on("error", async (err) => {
            if (err.code === "EADDRINUSE") {
                console.error(
                    `Port ${config.PORT} is already in use. Change PORT in .env`
                )
            } else {
                console.error("Server error:", err.message)
            }

            await shutdown(1)
        })
    } catch (err) {
        console.error("Failed to start server:", err.message)
        process.exit(1)
    }
}

startServer()

process.on("SIGINT", async () => {
    console.log("\nStopping app...")
    await shutdown(0)
})

process.on("SIGTERM", async () => {
    console.log("\nStopping app...")
    await shutdown(0)
})
