import { useEffect, useState, useRef } from "react"
import { Send, Wifi, WifiOff, Activity } from "lucide-react"
import { cn } from "cn"

import MainLayout from "@/components/MainLayout"
import PageHeader from "@/components/ui/PageHeader"
import EmptyState from "@/components/ui/EmptyState"
import socket from "@/services/socket"

function Workspace() {
    const [connectionStatus, setConnectionStatus] = useState("Connecting...")
    const [activities, setActivities] = useState([])
    const [messages, setMessages] = useState([])
    const [message, setMessage] = useState("")
    const messagesEndRef = useRef(null)

    useEffect(() => {
        const handleConnected = () => {
            setConnectionStatus("Connected")
        }

        const handleActivity = (activity) => {
            setActivities((previous) => [
                activity,
                ...previous
            ])
        }

        const handleMessage = (chatMessage) => {
            setMessages((previous) => [
                ...previous,
                chatMessage
            ])
        }

        const handleError = () => {
            setConnectionStatus("Connection failed")
        }

        socket.on("connected", handleConnected)
        socket.on("activity:new", handleActivity)
        socket.on("chat:message", handleMessage)
        socket.on("connect_error", handleError)

        socket.connect()

        return () => {
            socket.off("connected", handleConnected)
            socket.off("activity:new", handleActivity)
            socket.off("chat:message", handleMessage)
            socket.off("connect_error", handleError)
            socket.disconnect()
        }
    }, [])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const sendMessage = (event) => {
        event.preventDefault()

        if (!message.trim() || !socket.connected) {
            return
        }

        socket.emit("chat:send", message.trim())
        setMessage("")
    }

    const isConnected = connectionStatus === "Connected"

    return (
        <MainLayout>
            <div className="space-y-6">
                <PageHeader
                    title="Live Workspace"
                    description="Stay updated with workspace activities and chat in real time."
                    action={
                        <span className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                            isConnected
                                ? "border-[#15803D]/30 bg-[#DCFCE7] text-[#15803D]"
                                : "border-[#B91C1C]/30 bg-[#FEE2E2] text-[#B91C1C]"
                        )}>
                            {isConnected
                                ? <Wifi className="size-3" />
                                : <WifiOff className="size-3" />
                            }
                            {connectionStatus}
                        </span>
                    }
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                    {/* Activity Feed */}
                    <div className="flex flex-col rounded-xl border bg-card overflow-hidden">
                        <div className="flex items-center gap-2 border-b px-4 py-3">
                            <Activity className="size-4 text-muted-foreground" />
                            <h2 className="text-sm font-semibold">Activity Feed</h2>
                        </div>

                        <div className="flex-1 overflow-y-auto scrollbar-thin max-h-96 p-4 space-y-2">
                            {activities.length === 0 ? (
                                <EmptyState
                                    icon={Activity}
                                    title="No activities yet"
                                    description="Activities will appear here as they happen."
                                />
                            ) : (
                                activities.map((activity, index) => (
                                    <div
                                        key={index}
                                        className="flex gap-3 rounded-lg bg-muted/40 px-3 py-2.5"
                                    >
                                        <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                                        <div className="min-w-0">
                                            <p className="text-sm text-foreground leading-snug">
                                                {activity.description}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {new Date(activity.time).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Workspace Chat */}
                    <div className="flex flex-col rounded-xl border bg-card overflow-hidden">
                        <div className="flex items-center gap-2 border-b px-4 py-3">
                            <Send className="size-4 text-muted-foreground" />
                            <h2 className="text-sm font-semibold">Workspace Chat</h2>
                        </div>

                        <div className="flex-1 overflow-y-auto scrollbar-thin max-h-80 p-4 space-y-3">
                            {messages.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-8">
                                    No messages yet. Start a conversation!
                                </p>
                            ) : (
                                messages.map((chatMessage, index) => (
                                    <div key={index} className="flex flex-col gap-0.5">
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-xs font-semibold text-primary">
                                                {chatMessage.userName}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {new Date(chatMessage.time).toLocaleTimeString([], {
                                                    hour: '2-digit', minute: '2-digit'
                                                })}
                                            </span>
                                        </div>
                                        <div className="rounded-lg rounded-tl-none bg-[#0E7490] border border-[#155E75] px-3 py-2 text-sm text-white max-w-xs">
                                            {chatMessage.message}
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="border-t p-3">
                            <form onSubmit={sendMessage} className="flex gap-2">
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(event) => setMessage(event.target.value)}
                                    placeholder="Type a message…"
                                    maxLength={500}
                                    className="flex-1 min-w-0 rounded-lg border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring transition-colors"
                                />
                                <button
                                    type="submit"
                                    disabled={!socket.connected || !message.trim()}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none"
                                >
                                    <Send className="size-3.5" />
                                    Send
                                </button>
                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </MainLayout>
    )
}

export default Workspace
