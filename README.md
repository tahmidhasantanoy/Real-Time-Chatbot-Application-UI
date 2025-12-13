# 💬 Chat Bot – Frontend (Next.js)

A modern **Next.js + React** frontend for a real-time chat application. This client connects to a Socket.IO + JWT-based backend and supports private messaging with a clean UI.

---

## ✨ Features

* ⚡ Next.js 16 (App Router ready)
* 🔐 JWT-based authentication
* 💬 Real-time messaging via Socket.IO
* 🧾 Form handling with React Hook Form
* 🔔 Toast notifications
* 🎨 Tailwind CSS v4
* 🧠 Fully typed with TypeScript

---

## 🛠 Tech Stack

* **Framework**: Next.js 16
* **UI**: React 19
* **Styling**: Tailwind CSS 4
* **Realtime**: socket.io-client
* **HTTP**: Axios
* **Forms**: react-hook-form
* **Language**: TypeScript

---

## 📦 Installation (Run Locally)

### 1️⃣ Clone the repository

```bash
git clone <your-frontend-repo-url>
cd chat-bot
```

---

### 2️⃣ Install dependencies

```bash
npm install
```

or

```bash
yarn install
```

---

## 🔐 Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

> Make sure your backend server is running before starting the frontend.

---

## ▶️ Run the Project

### Development mode

```bash
npm run dev
```

The app will be available at:

```
http://localhost:3000
```

---

### Production build (optional)

```bash
npm run build
npm run start
```

---

## 🔑 Test User (Backend)

Use this test account to log in and try private chat:

```txt
Email    : hamia@gmail.com
Password : Asdf11!
```

You can open the app in **two browsers** or **incognito tabs** to test real-time private messaging.

---

## 🔌 Socket.IO Flow (Frontend)

* Connect socket after login
* Emit userId to join personal room
* Listen for private message events
* Update UI instantly without refresh

---

## 📁 Available Scripts

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint"
}
```

---
