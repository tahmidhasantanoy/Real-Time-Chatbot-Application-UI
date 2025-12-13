import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket() {
  if (socket) return socket;

  const token =
    localStorage.getItem("access-token")

  const url = "http://localhost:5000";

  socket = io(url, {
    auth: { token },
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 5,
    timeout: 20000,
    upgrade: true,
    forceNew: true,
  });

  return socket;
}
