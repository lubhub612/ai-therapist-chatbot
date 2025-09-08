import React, { useState, useEffect, useRef } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import './NLPChatbot.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const NLPChatbot = () => {
  const [messages, setMessages] = useState([
    {
      text: "Hello! I'm your AI therapist. How are you feeling today?",
      sender: 'bot',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      intent: 'greeting'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [conversationContext, setConversationContext] = useState({
    currentTopic: '',
    userMood: '',
    mentionedIssues: [],
    conversationHistory: []
  });
  const [nlpInsights, setNlpInsights] = useState({});
  const messagesEndRef = useRef(null);

  // NLP Processing Functions
  const processUserMessage = (text) => {
    // Basic text preprocessing
    const processedText = text.toLowerCase().trim();
    
    // Analyze sentiment
    const sentiment = analyzeSentiment(processedText);
    
    // Detect intent
    const intent = detectIntent(processedText);
    
    // Extract entities (issues, people, etc.)
    const entities = extractEntities(processedText);
    
    // Update conversation context
    updateConversationContext(intent, entities, sentiment);
    
    return { processedText, sentiment, intent, entities };
  };

  // Simple sentiment analysis
  const analyzeSentiment = (text) => {
    const positiveWords = ['good', 'great', 'amazing', 'wonderful', 'happy', 'joy', 'love', 
                          'excellent', 'fantastic', 'best', 'better', 'positive', 'optimistic', 
                          'grateful', 'thankful', 'relieved', 'proud', 'excited', 'hopeful'];
    
    const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'sad', 'angry', 'hate', 
                          'worst', 'negative', 'pessimistic', 'frustrated', 'stressed', 
                          'anxious', 'worried', 'scared', 'afraid', 'tired', 'exhausted', 
                          'overwhelmed', 'depressed', 'lonely', 'guilty'];
    
    const words = text.split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;
    
    words.forEach(word => {
      if (positiveWords.includes(word)) positiveCount++;
      if (negativeWords.includes(word)) negativeCount++;
    });
    
    const totalWords = words.length;
    const score = (positiveCount - negativeCount) / Math.max(1, totalWords) * 2;
    
    let label = 'neutral';
    if (score > 0.3) label = 'positive';
    else if (score < -0.3) label = 'negative';
    
    return { score: Math.max(-1, Math.min(1, score)), label, positiveCount, negativeCount };
  };

  // Intent detection
  const detectIntent = (text) => {
    const intents = {
      greeting: ['hello', 'hi', 'hey', 'howdy', 'greetings'],
      gratitude: ['thank', 'thanks', 'appreciate', 'grateful'],
      mood: ['feel', 'feeling', 'mood', 'emotion', 'emotional'],
      stress: ['stress', 'stressed', 'pressure', 'overwhelmed', 'burnout'],
      anxiety: ['anxious', 'anxiety', 'worry', 'worried', 'nervous', 'panic'],
      depression: ['depressed', 'sad', 'unhappy', 'hopeless', 'empty'],
      relationships: ['friend', 'partner', 'family', 'parent', 'boyfriend', 'girlfriend', 'spouse'],
      work: ['work', 'job', 'career', 'boss', 'colleague', 'office', 'meeting'],
      sleep: ['sleep', 'tired', 'exhausted', 'insomnia', 'rest'],
      help: ['help', 'advice', 'suggestion', 'what should', 'what can'],
      goodbye: ['bye', 'goodbye', 'see you', 'later', 'stop']
    };
    
    let detectedIntent = 'unknown';
    let highestScore = 0;
    
    Object.entries(intents).forEach(([intent, keywords]) => {
      let score = 0;
      keywords.forEach(keyword => {
        if (text.includes(keyword)) score++;
      });
      
      if (score > highestScore) {
        highestScore = score;
        detectedIntent = intent;
      }
    });
    
    return detectedIntent;
  };

  // Entity extraction
  const extractEntities = (text) => {
    const entities = {
      people: [],
      issues: [],
      timeReferences: []
    };
    
    // Simple pattern matching for entity extraction
    const peoplePatterns = [
      /\b(my|our)\s+(mom|mother|dad|father|parents|brother|sister|son|daughter|wife|husband|partner|boyfriend|girlfriend|friend|boss|colleague)\b/gi,
      /\b([A-Z][a-z]+)\b/g // Capitalized words (proper nouns)
    ];
    
    const issuePatterns = [
      /\b(depression|anxiety|stress|panic|worry|burnout|insomnia|exhaustion|loneliness)\b/gi,
      /\b(argument|fight|conflict|disagreement|problem|issue|challenge)\b/gi
    ];
    
    const timePatterns = [
      /\b(today|yesterday|tomorrow|week|month|year|morning|afternoon|evening|night)\b/gi,
      /\b(\d+\s*(days|weeks|months|years)\s*ago)\b/gi
    ];
    
    // Extract people
    peoplePatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        entities.people = [...entities.people, ...matches];
      }
    });
    
    // Extract issues
    issuePatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        entities.issues = [...entities.issues, ...matches];
      }
    });
    
    // Extract time references
    timePatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        entities.timeReferences = [...entities.timeReferences, ...matches];
      }
    });
    
    return entities;
  };

  // Update conversation context based on new message
  const updateConversationContext = (intent, entities, sentiment) => {
    setConversationContext(prev => {
      const newContext = { ...prev };
      
      // Update current topic if a strong intent is detected
      if (intent !== 'unknown' && intent !== 'greeting') {
        newContext.currentTopic = intent;
      }
      
      // Update user mood based on sentiment
      if (sentiment.label !== 'neutral') {
        newContext.userMood = sentiment.label;
      }
      
      // Add mentioned issues
      if (entities.issues.length > 0) {
        newContext.mentionedIssues = [
          ...new Set([...newContext.mentionedIssues, ...entities.issues])
        ];
      }
      
      // Add to conversation history
      newContext.conversationHistory = [
        ...newContext.conversationHistory,
        { intent, entities, sentiment, timestamp: new Date() }
      ];
      
      return newContext;
    });
  };

  // Generate bot response based on user message analysis
  const generateBotResponse = (userMessage, analysis) => {
    const { intent, sentiment, entities } = analysis;
    
    // Response templates based on intent and sentiment
    const responseTemplates = {
      greeting: [
        "Hello! How are you feeling today?",
        "Hi there! What would you like to talk about?",
        "Hello! I'm here to listen. How are you doing?"
      ],
      gratitude: [
        "You're welcome! I'm glad I could help.",
        "I'm happy to support you anytime.",
        "Thank you for sharing that with me."
      ],
      mood: sentiment.label === 'positive' ? [
        "It's great to hear you're feeling positive! What's contributing to your good mood?",
        "I'm glad you're feeling good today. Would you like to explore what's making you feel this way?",
        "That's wonderful! Celebrating positive moments is important. Tell me more about what's making you feel good."
      ] : sentiment.label === 'negative' ? [
        "I'm sorry to hear you're feeling down. Would you like to talk more about what's bothering you?",
        "It sounds like you're having a tough time. I'm here to listen if you want to share more.",
        "Thank you for sharing how you're feeling. Would it help to talk more about what's causing these feelings?"
      ] : [
        "Thanks for sharing how you're feeling. Would you like to explore your emotions further?",
        "I appreciate you checking in with your feelings. Is there anything specific on your mind?",
        "It's helpful to acknowledge our emotional state. Is there anything you'd like to discuss about how you're feeling?"
      ],
      stress: [
        "Stress can be challenging to manage. Would you like to talk about what's causing your stress?",
        "I hear you're feeling stressed. Sometimes it helps to break down what's causing the stress into smaller parts.",
        "Thank you for sharing that you're feeling stressed. Would practicing a quick relaxation technique help right now?"
      ],
      anxiety: [
        "Anxiety can feel overwhelming. Would you like to try a grounding exercise together?",
        "I understand you're feeling anxious. Sometimes naming our anxieties can help reduce their power.",
        "It's brave of you to share your anxiety. Would you like to explore what might be triggering these feelings?"
      ],
      depression: [
        "I'm sorry you're experiencing these feelings. Would you like to talk more about what's been going on?",
        "Thank you for sharing this with me. Depression can make everything feel more difficult. I'm here to listen.",
        "I hear you're feeling depressed. Would it help to identify one small thing that might bring a moment of relief?"
      ],
      relationships: [
        "Relationships can be complex. Would you like to talk more about the relationship dynamics?",
        "I understand relationships can be challenging. What aspect of this relationship is most concerning to you?",
        "Thank you for sharing about your relationship. Would you like to explore how this relationship affects your wellbeing?"
      ],
      work: [
        "Work-related issues can be stressful. Would you like to talk about what's happening at work?",
        "I hear you're dealing with work challenges. Sometimes it helps to set boundaries between work and personal life.",
        "Work can significantly impact our mental health. Would you like to explore ways to manage work-related stress?"
      ],
      sleep: [
        "Sleep issues can affect our overall wellbeing. Would you like to discuss your sleep patterns?",
        "I understand you're having trouble with sleep. Sometimes establishing a bedtime routine can help.",
        "Sleep is so important for mental health. Would you like to explore what might be interfering with your sleep?"
      ],
      help: [
        "I'm here to help. Could you tell me a bit more about what you're struggling with?",
        "I'd be happy to offer suggestions. What area would you like support with?",
        "Let's work through this together. What specific challenge are you facing right now?"
      ],
      goodbye: [
        "Take care of yourself. I'm here whenever you need to talk.",
        "Goodbye for now. Remember to be kind to yourself today.",
        "Thank you for our conversation. I'll be here when you need me."
      ],
      unknown: [
        "I'm listening. Could you tell me more about that?",
        "Thank you for sharing. Would you like to explore this further?",
        "I hear you. How does this make you feel?"
      ]
    };
    
    // Select random response from appropriate template
    const templates = responseTemplates[intent] || responseTemplates.unknown;
    const randomResponse = templates[Math.floor(Math.random() * templates.length)];
    
    // Personalize response with entities if available
    let response = randomResponse;
    if (entities.people.length > 0) {
      response = response.replace(/(relationship|this)/, `your relationship with ${entities.people[0]}`);
    }
    
    return response;
  };

  // Handle sending a message
  const handleSendMessage = () => {
    if (inputText.trim() === '') return;

    // Add user message
    const userMessage = {
      text: inputText,
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, userMessage]);
    setInputText('');

    // Process the message with NLP
    setTimeout(() => {
      const analysis = processUserMessage(inputText);
      setNlpInsights(analysis);
      
      // Generate and add bot response
      const botResponse = generateBotResponse(inputText, analysis);
      const botMessage = {
        text: botResponse,
        sender: 'bot',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intent: analysis.intent
      };
      
      setMessages(prevMessages => [...prevMessages, botMessage]);
    }, 1000);
  };

  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  // Scroll to bottom of chat when new messages are added
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Prepare data for sentiment chart
  const sentimentChartData = {
    labels: ['Positive', 'Negative', 'Neutral'],
    datasets: [
      {
        label: 'Sentiment Analysis',
        data: [
          nlpInsights.sentiment?.positiveCount || 0,
          nlpInsights.sentiment?.negativeCount || 0,
          Math.max(0, (nlpInsights.sentiment ? 
            (nlpInsights.sentiment.positiveCount + nlpInsights.sentiment.negativeCount) : 0) / 2)
        ],
        backgroundColor: [
          'rgba(75, 192, 192, 0.7)',
          'rgba(255, 99, 132, 0.7)',
          'rgba(255, 206, 86, 0.7)'
        ],
        borderColor: [
          'rgb(75, 192, 192)',
          'rgb(255, 99, 132)',
          'rgb(255, 206, 86)'
        ],
        borderWidth: 1
      }
    ]
  };

  const sentimentChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Sentiment Analysis',
      },
    }
  };

  return (
    <div className="nlp-chatbot">
      <div className="chatbot-header">
        <h2>AI Therapist with NLP</h2>
        <p>Powered by natural language processing for more meaningful conversations</p>
      </div>
      
      <div className="chatbot-container">
        <div className="conversation-container">
          <div className="chat-messages">
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.sender}-message`}>
                <div className="message-bubble">
                  {message.text}
                </div>
                <div className="message-time">{message.time}</div>
                {message.intent && (
                  <div className="message-intent">{message.intent}</div>
                )}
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
        
        <div className="nlp-insights">
          <h3>NLP Insights</h3>
          
          {nlpInsights.sentiment && (
            <div className="insight-section">
              <h4>Sentiment Analysis</h4>
              <div className="sentiment-score">
                <div className="score-label">Overall Sentiment:</div>
                <div className={`score-value ${nlpInsights.sentiment.label}`}>
                  {nlpInsights.sentiment.label} ({nlpInsights.sentiment.score.toFixed(2)})
                </div>
              </div>
              <div className="sentiment-chart">
                <Bar data={sentimentChartData} options={sentimentChartOptions} />
              </div>
            </div>
          )}
          
          {nlpInsights.intent && (
            <div className="insight-section">
              <h4>Intent Detection</h4>
              <div className="intent-badge">{nlpInsights.intent}</div>
              <p>Detected user's primary intention based on their message</p>
            </div>
          )}
          
          {nlpInsights.entities && (
            <div className="insight-section">
              <h4>Entity Recognition</h4>
              {nlpInsights.entities.people && nlpInsights.entities.people.length > 0 && (
                <div className="entity-group">
                  <div className="entity-label">People:</div>
                  <div className="entity-list">
                    {nlpInsights.entities.people.map((person, index) => (
                      <span key={index} className="entity-tag">{person}</span>
                    ))}
                  </div>
                </div>
              )}
              
              {nlpInsights.entities.issues && nlpInsights.entities.issues.length > 0 && (
                <div className="entity-group">
                  <div className="entity-label">Issues:</div>
                  <div className="entity-list">
                    {nlpInsights.entities.issues.map((issue, index) => (
                      <span key={index} className="entity-tag">{issue}</span>
                    ))}
                  </div>
                </div>
              )}
              
              {nlpInsights.entities.timeReferences && nlpInsights.entities.timeReferences.length > 0 && (
                <div className="entity-group">
                  <div className="entity-label">Time References:</div>
                  <div className="entity-list">
                    {nlpInsights.entities.timeReferences.map((time, index) => (
                      <span key={index} className="entity-tag">{time}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <div className="insight-section">
            <h4>Conversation Context</h4>
            <div className="context-info">
              <div className="context-item">
                <span className="context-label">Current Topic:</span>
                <span className="context-value">{conversationContext.currentTopic || 'Not specified'}</span>
              </div>
              <div className="context-item">
                <span className="context-label">User Mood:</span>
                <span className="context-value">{conversationContext.userMood || 'Neutral'}</span>
              </div>
              <div className="context-item">
                <span className="context-label">Mentioned Issues:</span>
                <span className="context-value">
                  {conversationContext.mentionedIssues.length > 0 
                    ? conversationContext.mentionedIssues.join(', ')
                    : 'None yet'
                  }
                </span>
              </div>
              <div className="context-item">
                <span className="context-label">Conversation History:</span>
                <span className="context-value">{conversationContext.conversationHistory.length} exchanges</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NLPChatbot;