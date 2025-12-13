/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import MessageBubble from "@/app/components/MessageBubble";
import { API } from "@/app/lib/api";
import { getSocket } from "@/app/lib/socket";

export default function PrivateChatPage() {
  const { userId: otherId } = useParams();
  const router = useRouter();

  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const socketRef = useRef<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("access-token");
    if (!token) return router.push("/login");

    socketRef.current = getSocket();

    socketRef.current.on("message_received", (msg) => {
      if (msg.sender === otherId || msg.receiver === otherId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    fetchHistory();

    return () => socketRef.current.disconnect();
  }, [otherId]);

  const fetchHistory = async () => {
    const res = await API.get(`/chat/private/${otherId}`);
    setMessages(res.data.data.reverse());
  };

  const sendMessage = () => {
    if (!input.trim()) return;

    socketRef.current.emit("send_message", {
      content: input,
      receiverId: otherId,
    });

    setInput("");
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white shadow rounded-xl p-5">
      <h1 className="text-xl text-black font-bold mb-3">Private Chat</h1>

      <div className="h-[400px] overflow-y-auto border p-3 mb-3 space-y-2 bg-gray-50">
        {messages.map((m, i) => (
          <MessageBubble
            key={i}
            own={m.receiver === otherId}
            content={m.content}
          />
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 text-stone-800 p-2 border rounded"
          placeholder="Type a private message..."
        />
        <button
          onClick={sendMessage}
          className="px-4 bg-green-500 text-white rounded"
        >
          Send
        </button>
      </div>
    </div>
  );
}
