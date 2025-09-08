

import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import MoodTracker from './components/MoodTracker';
import JournalSection from './components/JournalSection';
import ReflectionSection from './components/ReflectionSection';
import MoodTimeline from './components/MoodTimeline';
import MoodTriggers from './components/MoodTriggers';
import MoodPatterns from './components/MoodPatterns';
import JournalTagging from './components/JournalTagging';
import JournalSearch from './components/JournalSearch';
import RichTextJournal from './components/RichTextJournal';
import JournalTemplates from './components/JournalTemplates';
import SentimentAnalysis from './components/SentimentAnalysis';
import PersonalizedRecommendations from './components/PersonalizedRecommendations';
import NLPChatbot from './components/NLPChatbot';
import ProgressTracking from './components/ProgressTracking';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    {
      text: "Hello! I'm your AI therapist. How are you feeling today?",
      sender: 'bot',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [currentMood, setCurrentMood] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);

  // Load mood history from localStorage on component mount
  useEffect(() => {
    const savedMoodHistory = localStorage.getItem('moodHistory');
    if (savedMoodHistory) {
      setMoodHistory(JSON.parse(savedMoodHistory));
    }
  }, []);

  // Save mood history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('moodHistory', JSON.stringify(moodHistory));
  }, [moodHistory]);

  const handleMoodSelect = (moodIndex) => {
    setCurrentMood(moodIndex);
    
    // Add mood to history
    const newMoodEntry = {
      mood: moodIndex,
      label: moodOptions[moodIndex].label,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMoodHistory(prevHistory => [...prevHistory, newMoodEntry]);
    
    // Add a message about the mood selection
    const moodMessage = {
      text: `I'm feeling ${moodOptions[moodIndex].label.toLowerCase()} today.`,
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prevMessages => [...prevMessages, moodMessage]);
    
    // Bot response to mood selection
    setTimeout(() => {
      let response;
      if (moodIndex <= 1) {
        response = "I'm sorry to hear you're feeling down. Would you like to talk about what's bothering you?";
      } else if (moodIndex <= 3) {
        response = "Thanks for sharing your mood. Is there anything specific contributing to how you're feeling?";
      } else {
        response = "It's wonderful that you're feeling good! Would you like to explore what's contributing to this positive mood?";
      }
      
      const botMessage = {
        text: response,
        sender: 'bot',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prevMessages => [...prevMessages, botMessage]);
    }, 1000);
  };

  // Mood options with labels
  const moodOptions = [
    { color: '#ff5252', label: 'Very Sad' },
    { color: '#ffb74d', label: 'Sad' },
    { color: '#fff176', label: 'Neutral' },
    { color: '#aed581', label: 'Good' },
    { color: '#4caf50', label: 'Very Good' }
  ];

  return (
    <div className="ai-therapist-app">
      <div className="app-header">
        <div className="app-title">MindfulAI Therapist</div>
        <div className="app-subtitle">Daily reflections, emotional tracking, and guided journaling</div>
      </div>
      
      <div className="main-container">
        <div className="sidebar">
          <MoodTracker 
            currentMood={currentMood}
            moodOptions={moodOptions}
            onMoodSelect={handleMoodSelect}
            moodHistory={moodHistory}
          />
          
          <JournalSection 
            messages={messages}
            setMessages={setMessages}
          />
          <MoodTimeline />
          <MoodPatterns />
          <MoodTriggers />
          <JournalTagging />
        </div>

        
        
        <div className="chat-container">
          <ChatInterface 
            messages={messages}
            setMessages={setMessages}
          />
          <ProgressTracking />
          <ReflectionSection />
          <NLPChatbot />
          <PersonalizedRecommendations />
          <SentimentAnalysis />
          <JournalTemplates />
          <RichTextJournal />
          <JournalSearch />
          
        </div>
      </div>
    </div>
  );
}

export default App; 