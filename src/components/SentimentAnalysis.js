import React, { useState, useEffect } from 'react';
import { Bar, Pie, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale
} from 'chart.js';
import './SentimentAnalysis.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale
);

const SentimentAnalysis = () => {
  const [journalEntries, setJournalEntries] = useState([]);
  const [sentimentData, setSentimentData] = useState({});
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [overallSentiment, setOverallSentiment] = useState({});
  const [timeRange, setTimeRange] = useState('month'); // 'week', 'month', or 'all'

  // Sample journal entries with sentiment data
  const generateSampleEntries = () => {
    return [
      {
        id: 1,
        date: '2023-06-15',
        content: 'Today was an amazing day! I had a great meeting with my team and we made significant progress on our project. I feel optimistic about the future.',
        mood: 5,
        tags: ['work', 'achievement', 'optimism'],
        category: 'Career',
        sentiment: {
          score: 0.8,
          magnitude: 0.9,
          emotions: {
            joy: 0.7,
            optimism: 0.8,
            confidence: 0.6,
            sadness: 0.1,
            anger: 0.05
          }
        }
      },
      {
        id: 2,
        date: '2023-06-16',
        content: 'Feeling frustrated today. Had an argument with my partner and I\'m worried about our relationship. Not sure how to resolve this conflict.',
        mood: 2,
        tags: ['relationships', 'conflict', 'worry'],
        category: 'Relationships',
        sentiment: {
          score: -0.6,
          magnitude: 0.8,
          emotions: {
            joy: 0.1,
            optimism: 0.2,
            confidence: 0.3,
            sadness: 0.7,
            anger: 0.6,
            fear: 0.5
          }
        }
      },
      {
        id: 3,
        date: '2023-06-17',
        content: 'Pretty neutral day. Nothing特别 good or bad happened. Just went through my usual routine without any major events.',
        mood: 3,
        tags: ['routine', 'neutral'],
        category: 'Daily Life',
        sentiment: {
          score: 0.1,
          magnitude: 0.3,
          emotions: {
            joy: 0.3,
            optimism: 0.3,
            confidence: 0.4,
            sadness: 0.2,
            anger: 0.1,
            fear: 0.1
          }
        }
      },
      {
        id: 4,
        date: '2023-06-18',
        content: 'Feeling grateful for my friends and family. They always support me when I need it. We had a wonderful dinner together and shared many laughs.',
        mood: 4,
        tags: ['gratitude', 'relationships', 'joy'],
        category: 'Relationships',
        sentiment: {
          score: 0.7,
          magnitude: 0.7,
          emotions: {
            joy: 0.8,
            optimism: 0.6,
            confidence: 0.5,
            gratitude: 0.9,
            sadness: 0.1,
            anger: 0.05
          }
        }
      },
      {
        id: 5,
        date: '2023-06-19',
        content: 'Extremely stressed about the upcoming deadline. I have so much work to do and not enough time. Feeling overwhelmed and anxious.',
        mood: 2,
        tags: ['work', 'stress', 'anxiety'],
        category: 'Career',
        sentiment: {
          score: -0.7,
          magnitude: 0.9,
          emotions: {
            joy: 0.1,
            optimism: 0.2,
            confidence: 0.2,
            sadness: 0.3,
            anger: 0.4,
            fear: 0.8,
            stress: 0.9
          }
        }
      }
    ];
  };

  // Analyze text sentiment (simplified version - in a real app, you'd use an API)
  const analyzeSentiment = (text) => {
    // Simple keyword-based sentiment analysis
    const positiveWords = ['good', 'great', 'amazing', 'wonderful', 'happy', 'joy', 'love', 'excellent', 'fantastic', 'best', 'beautiful', 'positive', 'optimistic', 'grateful', 'thankful'];
    const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'sad', 'angry', 'hate', 'worst', 'ugly', 'negative', 'pessimistic', 'frustrated', 'stressed', 'anxious', 'worried'];
    
    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;
    
    words.forEach(word => {
      if (positiveWords.includes(word)) positiveCount++;
      if (negativeWords.includes(word)) negativeCount++;
    });
    
    const totalWords = words.length;
    const score = (positiveCount - negativeCount) / Math.max(1, totalWords) * 2; // Scale to -1 to 1
    
    // Generate emotion scores based on keywords
    const emotions = {
      joy: Math.min(1, (words.filter(w => ['happy', 'joy', 'love', 'laugh'].includes(w)).length / totalWords) * 5),
      sadness: Math.min(1, (words.filter(w => ['sad', 'unhappy', 'cry', 'tears'].includes(w)).length / totalWords) * 5),
      anger: Math.min(1, (words.filter(w => ['angry', 'mad', 'hate', 'frustrated'].includes(w)).length / totalWords) * 5),
      fear: Math.min(1, (words.filter(w => ['scared', 'afraid', 'anxious', 'worried'].includes(w)).length / totalWords) * 5),
      surprise: Math.min(1, (words.filter(w => ['surprised', 'shocked', 'amazed'].includes(w)).length / totalWords) * 5),
      optimism: Math.min(1, (words.filter(w => ['optimistic', 'hopeful', 'positive'].includes(w)).length / totalWords) * 5),
      gratitude: Math.min(1, (words.filter(w => ['grateful', 'thankful', 'appreciate'].includes(w)).length / totalWords) * 5),
      stress: Math.min(1, (words.filter(w => ['stressed', 'overwhelmed', 'pressure'].includes(w)).length / totalWords) * 5)
    };
    
    return {
      score: Math.max(-1, Math.min(1, score)), // Clamp between -1 and 1
      magnitude: Math.min(1, (positiveCount + negativeCount) / totalWords * 2),
      emotions
    };
  };

  // Load data on component mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('journalEntriesWithSentiment');
    
    if (savedEntries) {
      const entries = JSON.parse(savedEntries);
      setJournalEntries(entries);
      calculateOverallSentiment(entries);
    } else {
      const sampleEntries = generateSampleEntries();
      setJournalEntries(sampleEntries);
      calculateOverallSentiment(sampleEntries);
      localStorage.setItem('journalEntriesWithSentiment', JSON.stringify(sampleEntries));
    }
  }, []);

  // Calculate overall sentiment from all entries
  const calculateOverallSentiment = (entries) => {
    if (entries.length === 0) return;
    
    const emotionSums = {
      joy: 0,
      sadness: 0,
      anger: 0,
      fear: 0,
      surprise: 0,
      optimism: 0,
      gratitude: 0,
      stress: 0
    };
    
    let totalScore = 0;
    let totalMagnitude = 0;
    
    entries.forEach(entry => {
      totalScore += entry.sentiment.score;
      totalMagnitude += entry.sentiment.magnitude;
      
      Object.keys(emotionSums).forEach(emotion => {
        emotionSums[emotion] += entry.sentiment.emotions[emotion] || 0;
      });
    });
    
    const emotionAverages = {};
    Object.keys(emotionSums).forEach(emotion => {
      emotionAverages[emotion] = emotionSums[emotion] / entries.length;
    });
    
    setOverallSentiment({
      score: totalScore / entries.length,
      magnitude: totalMagnitude / entries.length,
      emotions: emotionAverages
    });
  };

  // Analyze new text
  const handleAnalyzeText = (text) => {
    const sentiment = analyzeSentiment(text);
    setSentimentData(sentiment);
  };

  // Get sentiment label from score
  const getSentimentLabel = (score) => {
    if (score >= 0.6) return 'Very Positive';
    if (score >= 0.2) return 'Positive';
    if (score > -0.2) return 'Neutral';
    if (score > -0.6) return 'Negative';
    return 'Very Negative';
  };

  // Get sentiment color from score
  const getSentimentColor = (score) => {
    if (score >= 0.6) return '#4caf50';
    if (score >= 0.2) return '#8bc34a';
    if (score > -0.2) return '#ffc107';
    if (score > -0.6) return '#ff9800';
    return '#f44336';
  };

  // Prepare data for sentiment trend chart
  const sentimentTrendData = {
    labels: journalEntries.map(entry => 
      new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Sentiment Score',
        data: journalEntries.map(entry => entry.sentiment.score),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: journalEntries.map(entry => getSentimentColor(entry.sentiment.score)),
        pointBorderColor: '#fff',
        pointRadius: 5,
        pointHoverRadius: 7
      }
    ]
  };

  const sentimentTrendOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Sentiment Trend Over Time',
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const entry = journalEntries[context.dataIndex];
            return `Sentiment: ${getSentimentLabel(entry.sentiment.score)} (${entry.sentiment.score.toFixed(2)})`;
          }
        }
      }
    },
    scales: {
      y: {
        min: -1,
        max: 1,
        ticks: {
          callback: function(value) {
            return getSentimentLabel(value);
          }
        }
      }
    }
  };

  // Prepare data for emotion radar chart
  const emotionRadarData = {
    labels: Object.keys(overallSentiment.emotions || {}),
    datasets: [
      {
        label: 'Emotional Intensity',
        data: Object.values(overallSentiment.emotions || {}),
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgb(255, 99, 132)',
        pointBackgroundColor: 'rgb(255, 99, 132)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(255, 99, 132)'
      }
    ]
  };

  const emotionRadarOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Emotional Profile',
      },
    },
    scales: {
      r: {
        min: 0,
        max: 1,
        ticks: {
          stepSize: 0.2
        }
      }
    }
  };

  // Prepare data for sentiment distribution chart
  const sentimentDistributionData = {
    labels: ['Very Positive', 'Positive', 'Neutral', 'Negative', 'Very Negative'],
    datasets: [
      {
        label: 'Entries by Sentiment',
        data: [
          journalEntries.filter(entry => entry.sentiment.score >= 0.6).length,
          journalEntries.filter(entry => entry.sentiment.score >= 0.2 && entry.sentiment.score < 0.6).length,
          journalEntries.filter(entry => entry.sentiment.score > -0.2 && entry.sentiment.score < 0.2).length,
          journalEntries.filter(entry => entry.sentiment.score > -0.6 && entry.sentiment.score <= -0.2).length,
          journalEntries.filter(entry => entry.sentiment.score <= -0.6).length
        ],
        backgroundColor: [
          '#4caf50',
          '#8bc34a',
          '#ffc107',
          '#ff9800',
          '#f44336'
        ],
        borderColor: [
          '#4caf50',
          '#8bc34a',
          '#ffc107',
          '#ff9800',
          '#f44336'
        ],
        borderWidth: 1
      }
    ]
  };

  const sentimentDistributionOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Sentiment Distribution',
      },
    }
  };

  // Filter entries based on time range
  const filteredEntries = journalEntries.filter(entry => {
    const entryDate = new Date(entry.date);
    const now = new Date();
    
    if (timeRange === 'week') {
      const oneWeekAgo = new Date(now);
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return entryDate >= oneWeekAgo;
    } else if (timeRange === 'month') {
      const oneMonthAgo = new Date(now);
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      return entryDate >= oneMonthAgo;
    }
    return true; // 'all'
  });

  return (
    <div className="sentiment-analysis">
      <div className="sentiment-header">
        <h2>Sentiment Analysis</h2>
        <p>Discover emotional patterns and insights from your journal entries.</p>
      </div>
      
      <div className="time-range-selector">
        <button 
          className={timeRange === 'week' ? 'active' : ''}
          onClick={() => setTimeRange('week')}
        >
          Last Week
        </button>
        <button 
          className={timeRange === 'month' ? 'active' : ''}
          onClick={() => setTimeRange('month')}
        >
          Last Month
        </button>
        <button 
          className={timeRange === 'all' ? 'active' : ''}
          onClick={() => setTimeRange('all')}
        >
          All Time
        </button>
      </div>
      
      <div className="sentiment-overview">
        <h3>Sentiment Overview</h3>
        <div className="overview-cards">
          <div className="overview-card">
            <div className="card-value">{journalEntries.length}</div>
            <div className="card-label">Total Entries</div>
          </div>
          <div className="overview-card">
            <div 
              className="card-value"
              style={{ color: getSentimentColor(overallSentiment.score || 0) }}
            >
              {overallSentiment.score ? overallSentiment.score.toFixed(2) : '0.00'}
            </div>
            <div className="card-label">Average Sentiment</div>
          </div>
          <div className="overview-card">
            <div className="card-value">
              {overallSentiment.score ? getSentimentLabel(overallSentiment.score) : 'Neutral'}
            </div>
            <div className="card-label">Overall Tone</div>
          </div>
          <div className="overview-card">
            <div className="card-value">
              {journalEntries.filter(entry => entry.sentiment.score > 0).length}
            </div>
            <div className="card-label">Positive Entries</div>
          </div>
        </div>
      </div>
      
      <div className="charts-container">
        <div className="chart-wrapper">
          <Bar data={sentimentTrendData} options={sentimentTrendOptions} />
        </div>
        
        <div className="chart-wrapper">
          <Radar data={emotionRadarData} options={emotionRadarOptions} />
        </div>
        
        <div className="chart-wrapper">
          <Pie data={sentimentDistributionData} options={sentimentDistributionOptions} />
        </div>
      </div>
      
      <div className="text-analysis-section">
        <h3>Analyze Text Sentiment</h3>
        <div className="text-analysis">
          <textarea
            placeholder="Paste or type text here to analyze its sentiment..."
            rows="4"
            onChange={(e) => handleAnalyzeText(e.target.value)}
          ></textarea>
          
          {sentimentData.score !== undefined && (
            <div className="analysis-results">
              <h4>Analysis Results</h4>
              <div className="sentiment-score">
                <div className="score-label">Sentiment:</div>
                <div 
                  className="score-value"
                  style={{ color: getSentimentColor(sentimentData.score) }}
                >
                  {getSentimentLabel(sentimentData.score)} ({sentimentData.score.toFixed(2)})
                </div>
              </div>
              
              <div className="emotion-breakdown">
                <h5>Emotional Breakdown:</h5>
                <div className="emotion-bars">
                  {Object.entries(sentimentData.emotions || {}).map(([emotion, value]) => (
                    <div key={emotion} className="emotion-bar">
                      <div className="emotion-label">{emotion}</div>
                      <div className="bar-container">
                        <div 
                          className="bar-fill"
                          style={{ 
                            width: `${value * 100}%`,
                            backgroundColor: value > 0.6 ? '#4caf50' : 
                                            value > 0.3 ? '#ffc107' : '#f44336'
                          }}
                        ></div>
                      </div>
                      <div className="emotion-value">{(value * 100).toFixed(0)}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="journal-entries">
        <h3>Journal Entries with Sentiment Analysis</h3>
        
        {filteredEntries.length === 0 ? (
          <div className="no-entries">
            <p>No journal entries found for the selected time range.</p>
          </div>
        ) : (
          <div className="entries-list">
            {filteredEntries.map(entry => (
              <div 
                key={entry.id} 
                className="journal-entry"
                onClick={() => setSelectedEntry(selectedEntry?.id === entry.id ? null : entry)}
              >
                <div className="entry-header">
                  <div className="entry-date">
                    {new Date(entry.date).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div 
                    className="sentiment-badge"
                    style={{ backgroundColor: getSentimentColor(entry.sentiment.score) }}
                  >
                    {getSentimentLabel(entry.sentiment.score)}
                  </div>
                </div>
                
                <div className="entry-content">
                  {entry.content}
                </div>
                
                {selectedEntry?.id === entry.id && (
                  <div className="sentiment-details">
                    <h4>Sentiment Analysis</h4>
                    <div className="sentiment-metrics">
                      <div className="metric">
                        <span className="metric-label">Score:</span>
                        <span className="metric-value">{entry.sentiment.score.toFixed(2)}</span>
                      </div>
                      <div className="metric">
                        <span className="metric-label">Magnitude:</span>
                        <span className="metric-value">{entry.sentiment.magnitude.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <div className="emotion-details">
                      <h5>Emotional Content:</h5>
                      <div className="emotion-chips">
                        {Object.entries(entry.sentiment.emotions)
                          .filter(([_, value]) => value > 0.2)
                          .sort((a, b) => b[1] - a[1])
                          .map(([emotion, value]) => (
                            <div 
                              key={emotion} 
                              className="emotion-chip"
                              style={{ 
                                backgroundColor: value > 0.6 ? '#4caf50' : 
                                                value > 0.4 ? '#ffc107' : '#ff9800',
                                color: 'white'
                              }}
                            >
                              {emotion}: {(value * 100).toFixed(0)}%
                            </div>
                          ))}
                      </div>
                    </div>
                    
                    <div className="key-phrases">
                      <h5>Key Phrases:</h5>
                      <ul>
                        {entry.content.split('. ').map((phrase, index) => (
                          <li key={index}>{phrase.trim()}.</li>
                        )).slice(0, 3)}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SentimentAnalysis;