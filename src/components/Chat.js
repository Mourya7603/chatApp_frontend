import React, { useState, useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import MessageList from "./MessageList";
import EmojiPicker from "./EmojiPicker";
import "./chat.css";

const socket = io("https://chat-app-backend-five-sage.vercel.app");

export const Chat = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [typingUsers, setTypingUsers] = useState({});
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mark as read function with useCallback to prevent recreation
  const markAsRead = useCallback(async (message) => {
    // Only mark as read if we're the receiver and message isn't already read
    if (message.receiver === user.username && !message.read) {
      try {
        // Update local state immediately for better UX
        setMessages(prev => prev.map(msg => {
          const msgId = msg._id || msg.tempId;
          const messageId = message._id || message.tempId;
          return msgId === messageId ? { ...msg, read: true } : msg;
        }));
        
        // Only make API call for messages that have a real _id (not temp messages)
        if (message._id && !message._id.startsWith('temp-')) {
          await axios.put(`https://chat-app-backend-five-sage.vercel.app/messages/${message._id}/read`);
          
          // Notify other user via socket
          socket.emit("message_read", {
            messageId: message._id,
            sender: message.sender,
            receiver: message.receiver
          });
        }
      } catch (error) {
        console.error("Error marking message as read", error);
        // Revert the read status if there was an error
        setMessages(prev => prev.map(msg => {
          const msgId = msg._id || msg.tempId;
          const messageId = message._id || message.tempId;
          return msgId === messageId ? { ...msg, read: false } : msg;
        }));
      }
    }
  }, [user.username]);

  // Mark all as read function with useCallback
  const markAllAsRead = useCallback(async (sender) => {
    try {
      await axios.put(`https://chat-app-backend-five-sage.vercel.app/messages/read`, {
        sender,
        receiver: user.username
      });
      
      // Update local state for all messages from this sender
      setMessages(prev => prev.map(msg => 
        msg.sender === sender && msg.receiver === user.username 
          ? { ...msg, read: true } 
          : msg
      ));
      
      // Notify the sender
      socket.emit("all_messages_read", {
        sender: user.username,
        receiver: sender
      });
    } catch (error) {
      console.error("Error marking messages as read", error);
    }
  }, [user.username]);

  useEffect(() => {
    // Join user's personal room
    socket.emit("join_user", user.username);

    // Fetch all users excluding the current user
    const fetchUsers = async () => {
      try {
        const { data } = await axios.get("https://chat-app-backend-five-sage.vercel.app/users", {
          params: { currentUser: user.username },
        });
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users", error);
      }
    };

    fetchUsers();

    // Listen for incoming messages
    const handleReceiveMessage = (data) => {
      if (data.sender === currentChat || data.receiver === currentChat) {
        setMessages((prev) => {
          // Check if message already exists to avoid duplicates
          const messageExists = prev.some(msg => {
            const msgId = msg._id || msg.tempId;
            const dataId = data._id || data.tempId;
            return msgId === dataId;
          });
          
          if (!messageExists) {
            const newMessage = { 
              ...data, 
              read: data.receiver === user.username ? false : data.read 
            };
            return [...prev, newMessage];
          }
          
          // If message exists, update it with the real _id from server
          return prev.map(msg => {
            const msgId = msg._id || msg.tempId;
            const dataId = data._id || data.tempId;
            if (msgId === dataId && !msg._id && data._id) {
              return { ...msg, _id: data._id, tempId: undefined };
            }
            return msg;
          });
        });

        // Only mark as read if we're the receiver and chat is open
        if (data.receiver === user.username && currentChat === data.sender) {
          markAsRead(data);
        }
      }
    };

    // Listen for message read updates from other user
    const handleMessageReadUpdate = (data) => {
      setMessages(prev => prev.map(msg => {
        if (msg._id === data.messageId && msg.sender === user.username) {
          return { ...msg, read: true };
        }
        return msg;
      }));
    };

    // Listen for typing indicators
    const handleUserTyping = (data) => {
      setTypingUsers(prev => ({
        ...prev,
        [data.sender]: data.isTyping
      }));
    };

    socket.on("receive_message", handleReceiveMessage);
    socket.on("message_read_update", handleMessageReadUpdate);
    socket.on("user_typing", handleUserTyping);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off("message_read_update", handleMessageReadUpdate);
      socket.off("user_typing", handleUserTyping);
    };
  }, [currentChat, user.username, markAsRead]); // markAsRead is now included in dependencies

  const fetchMessages = async (receiver) => {
    try {
      const { data } = await axios.get("https://chat-app-backend-five-sage.vercel.app/messages", {
        params: { sender: user.username, receiver },
      });
      
      // Mark messages as read based on current user
      const updatedMessages = data.map(msg => ({
        ...msg,
        read: msg.receiver === user.username ? true : msg.read
      }));
      
      setMessages(updatedMessages);
      setCurrentChat(receiver);
      
      // Mark all unread messages as read when opening chat
      if (receiver) {
        markAllAsRead(receiver);
      }
    } catch (error) {
      console.error("Error fetching messages", error);
    }
  };

  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
      socket.emit("typing_start", {
        sender: user.username,
        receiver: currentChat
      });
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit("typing_stop", {
        sender: user.username,
        receiver: currentChat
      });
    }, 1000);
  };

  const sendMessage = async () => {
    if (!currentMessage.trim() || !currentChat) return;

    // Create a temporary ID for the message until we get the real one from server
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const messageData = {
      sender: user.username,
      receiver: currentChat,
      message: currentMessage,
      timestamp: new Date().toISOString(),
      read: false,
      tempId: tempId // Add temporary ID
    };
    
    try {
      // Add message to local state immediately with temp ID
      setMessages((prev) => [...prev, messageData]);
      setCurrentMessage("");
      
      // Send message via socket
      socket.emit("send_message", messageData);
      
      // Stop typing indicator
      setIsTyping(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      socket.emit("typing_stop", {
        sender: user.username,
        receiver: currentChat
      });
    } catch (error) {
      console.error("Error sending message", error);
    }
  };

  const addEmoji = (emoji) => {
    setCurrentMessage(prev => prev + emoji);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div className="chat-container">
      <h2>Welcome, {user.username}</h2>
      <div className="chat-list">
        <h3>Chats</h3>
        {users.map((u) => (
          <div
            key={u._id}
            className={`chat-user ${currentChat === u.username ? "active" : ""}`}
            onClick={() => fetchMessages(u.username)}
          >
            <div className="user-info">
              <span>{u.username}</span>
              {typingUsers[u.username] && (
                <span className="typing-indicator">typing...</span>
              )}
            </div>
          </div>
        ))}
      </div>
      {currentChat && (
        <div className="chat-window">
          <h5>You are chatting with {currentChat}</h5>
          <MessageList 
            messages={messages} 
            user={user}
            currentChat={currentChat}
            onMessageRead={markAsRead}
          />
          
          {/* Typing indicator for current chat */}
          {typingUsers[currentChat] && (
            <div className="typing-indicator-bubble">
              {currentChat} is typing...
            </div>
          )}
          
          <div ref={messagesEndRef} />
          
          <div className="message-field">
            <EmojiPicker onEmojiSelect={addEmoji} />
            <input
              type="text"
              placeholder="Type a message..."
              value={currentMessage}
              style={{ minWidth: "400px" }}
              onChange={(e) => {
                setCurrentMessage(e.target.value);
                handleTyping();
              }}
              onKeyPress={handleKeyPress}
            />
            <button className="btn-prime" onClick={sendMessage}>
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};