/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";
import MessageBubble from "../components/MessageBubble";
import { useRouter } from "next/navigation";
import { API } from "../lib/api";
import { getSocket } from "../lib/socket";

export default function ChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState("");
  const [privateChatId, setPrivateChatId] = useState("");

  const socketRef = useRef<any>(null);

  const fetchHistory = async () => {
    const res = await API.get("/chat/global");
    setMessages(res.data.data.reverse());
  };

  useEffect(() => {
    const token = localStorage.getItem("access-token");
    if (!token) return router.push("/login");

    socketRef.current = getSocket();
    console.log("socket created:", socketRef.current);

    if (socketRef.current && socketRef.current.connected) {
      console.log(
        "Connected socket (already connected):",
        socketRef.current.id
      );
    }

    socketRef.current.on("connect", () => {
      console.log("Connected socket", socketRef.current.id);
    });
    // This message confirm the connection.

    socketRef.current.on("connect_error", (err: any) =>
      console.error("socket connect_error:", err)
    );

    socketRef.current.onAny((event: string, ...args: any[]) => {
      console.log("socket event:", event, args);
    });

    socketRef.current.on("message_received", (msg: string) => {
      if (!msg) return;
      setMessages((prev) => [...prev, msg]);
    });

    socketRef.current.on("typing", (payload) => {
      if (payload && payload.form) {
        setTyping(payload.from + " typing...");
        setTimeout(() => setTyping(""), 1000);
      }
      // Consider using a clearTimeout for a more robust debounce
      setTimeout(() => setTyping(""), 1000);
    });

    // The function is now defined and accessible here
    fetchHistory();

    return () => socketRef.current.disconnect();
  }, [router]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const payload = { content: input, receiverId: null };

    // optimistic UI
    const tempId = "tmp-" + Date.now();
    const localMsg = {
      tempId,
      sender: "you",
      content: input,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, localMsg]);
    setInput("");

    if (!socketRef.current || !socketRef.current.connected) {
      console.warn("socket not connected, falling back to HTTP or retry");
      fetchHistory();
      return;
    }

    let acked = false;
    socketRef.current.emit("send_message", payload, (serverMsg: any) => {
      acked = true;
      if (!serverMsg) {
        fetchHistory();
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m.tempId && m.tempId === tempId ? serverMsg : m))
      );
    });

    setTimeout(() => {
      if (!acked) fetchHistory();
    }, 2000);
  };

  const handleGoToPrivateChat = () => {
    const id = privateChatId.trim();
    if (!id) return alert("Please enter a User ID.");

    router.push(`/chat/${id}`);
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white shadow rounded-xl p-5">
      <div className="flex justify-between">
        <h1 className="text-xl text-black font-bold mb-3">Global Chat</h1>
        <div className="flex gap-0.5">
          <input
            className="text-stone-700 px-2 rounded-xl"
            type="text"
            placeholder="Enter userId"
            value={privateChatId}
            onChange={(e) => setPrivateChatId(e.target.value)}
          />
          <button
            className="text-white bg-gray-800 py-1 px-2 rounded-xl"
            type="button"
            onClick={handleGoToPrivateChat}
          >
            Go{" "}
          </button>
        </div>
      </div>

      <div className="h-96 overflow-y-auto border p-3 mb-3 space-y-2 bg-gray-50">
        {messages.map((m, i) => (
          <MessageBubble key={i} own={m.sender === "you"} content={m.content} />
        ))}

        {typing && <p className="text-sm text-gray-500 italic">{typing}</p>}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            socketRef.current.emit("typing", { receiverId: null });
          }}
          className="flex-1 text-stone-800 p-2 border rounded"
          placeholder="Type..."
        />
        <button
          onClick={sendMessage}
          className="px-4 bg-blue-500 text-white rounded"
        >
          Send
        </button>
      </div>
    </div>
  );
}
