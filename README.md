# Chat App - Real-Time Messaging Platform

A modern, real-time chat application that enables seamless communication between users with instant messaging, user authentication, and a responsive interface.

🌐 **Live Demo:** [chat-app-frontend-eta-jade.vercel.app](https://chat-app-frontend-eta-jade.vercel.app)

---

## ✨ Features

### Core Functionality
- **User Authentication** - Secure registration and login system
- **Real-Time Messaging** - Instant message delivery using WebSockets
- **Private Conversations** - One-on-one chat between users
- **User Presence** - See who's online and available
- **Message History** - Persistent chat history across sessions

### User Experience
- **Responsive Design** - Chat seamlessly on desktop, tablet, or mobile
- **Modern UI** - Clean, intuitive chat interface
- **Typing Indicators** - See when someone is typing
- **Read Receipts** - Know when your messages are read

---

## 🛠️ Technologies

| Category | Technologies |
|----------|-------------|
| **Frontend** | React.js, React Router |
| **Real-Time** | Socket.io-client / WebSockets |
| **Styling** | CSS3 / Tailwind CSS |
| **HTTP Client** | Axios |
| **State Management** | React Context API |

---

## 🚀 Quick Start

bash
# Clone the repository
git clone https://github.com/Mourya7603/chat-app-frontend.git
cd chat-app-frontend

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

---

## 📡 API & WebSocket Integration

### REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/users` | Fetch all users |
| GET | `/api/messages/:userId` | Fetch conversation history |

### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `connection` | Client → Server | Establish WebSocket connection |
| `private message` | Client → Server | Send private message |
| `receive_message` | Server → Client | Receive new message |
| `typing` | Client → Server | User is typing indicator |
| `user_online` | Server → Client | User online status update |

---

## 🎯 Key Features Breakdown

### Authentication
- Secure user registration with validation
- JWT token-based authentication
- Persistent login sessions
- Password encryption

### Real-Time Messaging
- Instant message delivery
- No page refresh required
- Message queuing for offline users
- Support for emojis and formatting

### User Management
- View all registered users
- See online/offline status
- Search users by name or email
- Block/unblock users

### Chat Features
- Private one-on-one conversations
- Chat history persistence
- Timestamp for each message
- Delete messages (optional)

---

## 📱 Responsive Design

| Device | Experience |
|--------|------------|
| **Desktop** | Full chat interface with sidebar and main chat area |
| **Tablet** | Collapsible user list, optimized touch targets |
| **Mobile** | Full-screen chat view, slide-out user list |

---

## 🚦 Future Enhancements

- [ ] Group chat rooms
- [ ] File and image sharing
- [ ] Voice and video calls
- [ ] Message reactions (like, love, etc.)
- [ ] End-to-end encryption
- [ ] Search messages history
- [ ] Custom themes
- [ ] Notification sounds
- [ ] Push notifications
- [ ] Message forwarding

---

## 📧 Contact

**Developer:** Mangalapalli Mourya

**Email:** magalapallimourya@gmail.com

**GitHub:** [@Mourya7603](https://github.com/Mourya7603)

---

## 🔗 Repository

- **Frontend:** [chat-app-frontend](https://github.com/Mourya7603/chat-app-frontend)
- **Backend:** [chat-app-backend](https://github.com/Mourya7603/chat-app-backend) *(if applicable)*

---

⭐ If you find this project helpful, please give it a star on GitHub!

---
