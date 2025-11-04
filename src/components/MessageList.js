import React, { useEffect, useRef } from "react";

const MessageList = ({ messages, user, currentChat, onMessageRead }) => {
  const messagesEndRef = useRef(null);
  const messageRefs = useRef({});

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mark messages as read when they become visible
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const messageId = entry.target.getAttribute('data-message-id');
            const message = messages.find(msg => msg._id === messageId || msg.tempId === messageId);
            
            // Mark as read if this is a received message that's unread
            if (message && 
                message.receiver === user.username && 
                !message.read && 
                onMessageRead) {
              onMessageRead(message);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    // Observe all message elements
    Object.values(messageRefs.current).forEach(el => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [messages, user.username, onMessageRead]);

  const setMessageRef = (el, message) => {
    const id = message._id || message.tempId;
    if (el) {
      messageRefs.current[id] = el;
    } else {
      delete messageRefs.current[id];
    }
  };

  return (
    <div className="message-list">
      {messages.map((msg, index) => {
        const isSent = msg.sender === user.username;
        const messageId = msg._id || msg.tempId;
        
        return (
          <div
            key={messageId || index}
            ref={(el) => setMessageRef(el, msg)}
            data-message-id={messageId}
            className={`message ${isSent ? "sent" : "received"}`}
          >
            <div className="message-content">
              {!isSent && <strong>{msg.sender}: </strong>}
              {msg.message}
            </div>
            <div className="message-meta">
              <span className="timestamp">
                {formatTime(msg.createdAt || msg.timestamp || msg.date)}
              </span>
              {isSent && (
                <span className={`read-receipt ${msg.read ? 'read' : 'unread'}`}>
                  {msg.read ? '✓✓' : '✓'}
                </span>
              )}
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;