const { WebSocketServer } = require("ws")
const jwt = require("jsonwebtoken")
const config = require("../config")

let wss
const clients = new Map()
const staffRoles = new Set(["admin", "moderator"])
const orderEventTypes = new Set(["order-created", "order-updated"])
const adminEventTypes = new Set([
    "review-created",
    "review-updated",
    "review-deleted"
])

function send(socket, message) {
    if (socket.readyState === socket.OPEN) {
        socket.send(JSON.stringify(message))
    }
}

function getOnlineUsers() {
    const usersById = new Map()

    for (const client of clients.values()) {
        usersById.set(client.user.userId, {
            id: client.user.userId,
            name: client.user.name || client.user.email,
            email: client.user.email,
            role: client.user.role
        })
    }

    return [...usersById.values()]
}

function canReceiveRealtimeEvent(type, role) {
    if (orderEventTypes.has(type)) {
        return staffRoles.has(role)
    }

    if (adminEventTypes.has(type)) {
        return role === "admin"
    }

    return false
}

function broadcast(message, canReceive = () => true) {
    for (const [socket, client] of clients.entries()) {
        if (canReceive(client.user)) {
            send(socket, message)
        }
    }
}

function broadcastOnlineUsers() {
    broadcast(
        {
            type: "online-users",
            payload: {
                users: getOnlineUsers()
            }
        },
        (user) => staffRoles.has(user.role)
    )
}

function sendRoleCapabilities(socket, role) {
    send(socket, {
        type: "capabilities",
        payload: {
            onlineUsers: staffRoles.has(role),
            orderNotifications: staffRoles.has(role),
            reviewNotifications: role === "admin"
        }
    })
}

function getTokenFromRequest(req) {
    const url = new URL(req.url, "http://localhost")
    const queryToken = url.searchParams.get("token")

    if (queryToken) return queryToken

    const authHeader = req.headers.authorization || ""
    if (authHeader.startsWith("Bearer ")) return authHeader.split(" ")[1]

    return ""
}

function setupRealtime(server) {
    wss = new WebSocketServer({ server, path: "/ws" })

    wss.on("connection", (socket, req) => {
        const token = getTokenFromRequest(req)

        try {
            const user = jwt.verify(token, config.JWT_SECRET)
            clients.set(socket, { user })

            send(socket, {
                type: "connected",
                payload: {
                    userId: user.userId
                }
            })
            sendRoleCapabilities(socket, user.role)
            broadcastOnlineUsers()

            socket.on("message", (rawMessage) => {
                try {
                    const message = JSON.parse(rawMessage.toString())
                    if (message.type === "ping") {
                        send(socket, { type: "pong", payload: { at: Date.now() } })
                    }
                } catch {
                    send(socket, {
                        type: "error",
                        payload: { message: "Invalid realtime message" }
                    })
                }
            })

            socket.on("close", () => {
                clients.delete(socket)
                broadcastOnlineUsers()
            })
        } catch {
            socket.close(1008, "Authentication is required")
        }
    })

    return wss
}

function broadcastRealtime(type, payload) {
    if (!wss) return
    broadcast({ type, payload }, (user) =>
        canReceiveRealtimeEvent(type, user.role)
    )
}

function getRealtimeState() {
    return {
        onlineUsers: getOnlineUsers(),
        clientsCount: clients.size
    }
}

module.exports = {
    setupRealtime,
    broadcastRealtime,
    getRealtimeState
}
