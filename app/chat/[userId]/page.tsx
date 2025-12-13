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

  const fetchHistory = async () => {
    try {
      const res = await API.get(`/chat/private/${otherId}`);
      setMessages(res.data.data.reverse());
    } catch (err: any) {
      console.error(err?.response?.data || err.message || err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("access-token");
    if (!token) return router.push("/login");

    socketRef.current = getSocket();

    socketRef.current.onAny((event: string, ...args: any[]) => {
      console.log("socket event:", event, args);
    });
    socketRef.current.on("connect", () =>
      console.log("socket connected:", socketRef.current.id)
    );
    socketRef.current.on("connect_error", (err: any) =>
      console.error("socket connect_error:", err)
    );
    socketRef.current.on("disconnect", (reason: any) =>
      console.warn("socket disconnected:", reason)
    );

    socketRef.current.on("message_received", (msg: any) => {
      if (!msg) return;
      if (msg.sender === otherId || msg.receiver === otherId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    fetchHistory();

    return () => socketRef.current.disconnect();
  }, [otherId]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const payload = { content: input, receiverId: otherId };

    // optimistic UI (optional)
    const tempId = "tmp-" + Date.now();
    const localMsg = {
      tempId,
      sender: /* your current user id or "you" */ "you",
      receiver: otherId,
      content: input,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, localMsg]);
    setInput("");

    if (!socketRef.current || !socketRef.current.connected) {
      // fallback if socket disconnected
      fetchHistory();
      return;
    }

    // emit with ack: server returns saved message -> replace optimistic item
    let acked = false;
    // console.log(otherId, "Private msg"); // got it
    socketRef.current.emit("send_message", payload, (serverMsg: any) => {
      acked = true;
      if (!serverMsg) {
        // server errored: refresh
        fetchHistory();
        return;
      }

      // replace optimistic temporary message with the serverMsg (or append if not found)
      setMessages((prev) =>
        prev.map((m) => (m.tempId && m.tempId === tempId ? serverMsg : m))
      );
    });

    // setInput("");
    // safety: if no ack within 3s request fresh history
    setTimeout(() => {
      if (!acked) fetchHistory();
    }, 3000);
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
