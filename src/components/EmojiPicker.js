import React, { useState } from 'react';
import './EmojiPicker.css';

const emojis = ['😀', '😂', '❤️', '👍', '🔥', '🎉', '🙏', '😊', '🤔', '😎'];

const EmojiPicker = ({ onEmojiSelect }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleEmojiClick = (emoji) => {
    onEmojiSelect(emoji);
    setIsOpen(false);
  };

  return (
    <div className="emoji-picker">
      <button 
        className="emoji-toggle"
        onClick={() => setIsOpen(!isOpen)}
        type="button"
      >
        😀
      </button>
      
      {isOpen && (
        <div className="emoji-container">
          {emojis.map((emoji, index) => (
            <button
              key={index}
              className="emoji-option"
              onClick={() => handleEmojiClick(emoji)}
              type="button"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmojiPicker;