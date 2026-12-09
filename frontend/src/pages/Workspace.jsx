
import { useEffect, useState } from "react";
import MainLayout from "@/components/MainLayout";
import socket from "@/services/socket";

function Workspace() {
    const [connectionStatus, setConnectionStatus] = useState("Connecting...");
    const [activities, setActivities] = useState([]);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const handleConnected = () => {
            setConnectionStatus("Connected");
        };

        const handleActivity = (activity) => {
            setActivities((previous) => [
                activity,
                ...previous
            ]);
        };

        const handleMessage = (chatMessage) => {
            setMessages((previous) => [
                ...previous,
                chatMessage
            ]);
        };

        const handleError = () => {
            setConnectionStatus("Connection failed");
        };

        socket.on("connected", handleConnected);
        socket.on("activity:new", handleActivity);
        socket.on("chat:message", handleMessage);
        socket.on("connect_error", handleError);

        socket.connect();

        return () => {
            socket.off("connected", handleConnected);
            socket.off("activity:new", handleActivity);
            socket.off("chat:message", handleMessage);
            socket.off("connect_error", handleError);
            socket.disconnect();
        };
    }, []);

    const sendMessage = (event) => {
        event.preventDefault();

        if (!message.trim() || !socket.connected) {
            return;
        }

        socket.emit("chat:send", message.trim());
        setMessage("");
    };

    return (
        <MainLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">
                        Live Workspace
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Stay updated with workspace activities and chat.
                    </p>

                    <p className={`mt-3 text-sm font-semibold ${
                        connectionStatus === "Connected"
                            ? "text-green-600"
                            : "text-red-500"
                    }`}>
                        ● {connectionStatus}
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Activity Feed */}
                    <div className="bg-white rounded-xl shadow p-5">
                        <h2 className="text-xl font-semibold mb-4">
                            Activity Feed
                        </h2>

                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {activities.length === 0 ? (
                                <p className="text-slate-500">
                                    No activities yet.
                                </p>
                            ) : (
                                activities.map((activity, index) => (
                                    <div
                                        key={index}
                                        className="border-b pb-3"
                                    >
                                        <p className="font-medium">
                                            {activity.description}
                                        </p>

                                        <p className="text-xs text-slate-400 mt-1">
                                            {new Date(activity.time).toLocaleString()}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Workspace Chat */}
                    <div className="bg-white rounded-xl shadow p-5">
                        <h2 className="text-xl font-semibold mb-4">
                            Workspace Chat
                        </h2>

                        <div className="h-72 overflow-y-auto space-y-3 mb-4">
                            {messages.length === 0 ? (
                                <p className="text-slate-500">
                                    No messages yet. Start a conversation!
                                </p>
                            ) : (
                                messages.map((chatMessage, index) => (
                                    <div
                                        key={index}
                                        className="bg-slate-100 rounded-lg p-3"
                                    >
                                        <p className="font-semibold text-sm">
                                            {chatMessage.userName}
                                        </p>

                                        <p className="mt-1">
                                            {chatMessage.message}
                                        </p>

                                        <p className="text-xs text-slate-400 mt-1">
                                            {new Date(chatMessage.time).toLocaleTimeString()}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>

                        <form
                            onSubmit={sendMessage}
                            className="flex gap-2"
                        >
                            <input
                                type="text"
                                value={message}
                                onChange={(event) => setMessage(event.target.value)}
                                placeholder="Type a message..."
                                maxLength={500}
                                className="flex-1 border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <button
                                type="submit"
                                disabled={!socket.connected || !message.trim()}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                            >
                                Send
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}

export default Workspace;
