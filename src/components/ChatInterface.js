import React, { useState, useRef, useEffect } from 'react';
import './ChatInterface.css';

const ChatInterface = ({ messages, setMessages }) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  // Predefined bot responses
  const botResponses = [
    "I appreciate you sharing that with me. How did that make you feel?",
    "Thank you for being open about your experiences. Would you like to explore this further?",
    "I understand. It's important to acknowledge these feelings. What do you think triggered this emotion?",
    "That sounds challenging. Remember that it's okay to feel this way. What do you need most right now?",
    "I hear you. Let's take a moment to breathe together. Inhale slowly for 4 counts, hold for 2, and exhale for 6.",
    "Your self-awareness is commendable. How would you like to move forward with this insight?"
  ];

  // Scroll to bottom of chat when new messages are added
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = () => {
    if (inputText.trim() === '') return;

    // Add user message
    const newMessage = {
      text: inputText,
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, newMessage]);
    setInputText('');

    // Simulate bot response after a short delay
    setTimeout(() => {
      const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
      const botMessage = {
        text: randomResponse,
        sender: 'bot',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prevMessages => [...prevMessages, botMessage]);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="chat-interface">
      <div className="chat-messages">
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.sender}-message`}>
            <div className="message-bubble">
              {message.text}
            </div>
            <div className="message-time">{message.time}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="chat-input">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message here..."
        />
        <button className="send-btn" onClick={handleSendMessage}>
          ➤
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;