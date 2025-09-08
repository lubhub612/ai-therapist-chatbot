import React, { useState } from 'react';
import './JournalSection.css';

const JournalSection = ({ messages, setMessages }) => {
  const [journalEntry, setJournalEntry] = useState('');
  const [currentPrompt, setCurrentPrompt] = useState(0);

  // Predefined journal prompts
  const journalPrompts = [
    "What are three things you're grateful for today?",
    "What was the most challenging part of your day and how did you handle it?",
    "Describe a moment today when you felt truly peaceful or happy.",
    "What's something you learned about yourself recently?",
    "What would you like to let go of before tomorrow?",
    "How have you shown kindness to yourself or others today?"
  ];

  const handleSaveJournal = () => {
    if (journalEntry.trim() === '') return;
    
    // Add journal entry as a user message
    const journalMessage = {
      text: `Journal: ${journalEntry}`,
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prevMessages => [...prevMessages, journalMessage]);
    setJournalEntry('');
    
    // Change to a new prompt
    setCurrentPrompt((currentPrompt + 1) % journalPrompts.length);
    
    // Bot response to journal entry
    setTimeout(() => {
      const botMessage = {
        text: "Thank you for journaling. Reflection is an important part of self-care. Would you like to explore any of these thoughts further?",
        sender: 'bot',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prevMessages => [...prevMessages, botMessage]);
    }, 1000);
  };

  const handleNewPrompt = () => {
    setCurrentPrompt((currentPrompt + 1) % journalPrompts.length);
  };

  return (
    <div className="journal-section">
      <div className="section-title">Guided Journaling</div>
      <div className="journal-prompt">
        <div className="prompt-title">Today's Prompt:</div>
        <div className="prompt-text">{journalPrompts[currentPrompt]}</div>
        <textarea
          className="prompt-input"
          value={journalEntry}
          onChange={(e) => setJournalEntry(e.target.value)}
          placeholder="Write your thoughts here..."
        ></textarea>
        <div className="journal-buttons">
          <button className="btn" onClick={handleSaveJournal}>
            Save Entry
          </button>
          <button className="btn new-prompt-btn" onClick={handleNewPrompt}>
            New Prompt
          </button>
        </div>
      </div>
    </div>
  );
};

export default JournalSection;