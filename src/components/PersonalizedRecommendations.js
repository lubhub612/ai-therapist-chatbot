import React, { useState, useEffect } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import './PersonalizedRecommendations.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const PersonalizedRecommendations = () => {
  const [journalEntries, setJournalEntries] = useState([]);
  const [moodData, setMoodData] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [userProfile, setUserProfile] = useState({});
  const [activeCategory, setActiveCategory] = useState('all');

  // Sample journal entries with sentiment and tags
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

  // Sample mood data
  const generateSampleMoodData = () => {
    const data = [];
    const today = new Date();
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Base mood with weekly pattern (better on weekends)
      const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
      let baseMood = 3;
      if (dayOfWeek === 0 || dayOfWeek === 6) baseMood += 0.8; // Better on weekends
      
      // Add some randomness and clamp between 1-5
      const mood = Math.max(1, Math.min(5, baseMood + (Math.random() * 2 - 1)));
      
      data.push({
        date: date.toISOString().split('T')[0],
        mood: Math.round(mood),
        dayOfWeek: dayOfWeek
      });
    }
    
    return data;
  };

  // Load data on component mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('journalEntriesForRecommendations');
    const savedMoodData = localStorage.getItem('moodDataForRecommendations');
    
    if (savedEntries && savedMoodData) {
      setJournalEntries(JSON.parse(savedEntries));
      setMoodData(JSON.parse(savedMoodData));
    } else {
      const sampleEntries = generateSampleEntries();
      const sampleMoodData = generateSampleMoodData();
      
      setJournalEntries(sampleEntries);
      setMoodData(sampleMoodData);
      
      localStorage.setItem('journalEntriesForRecommendations', JSON.stringify(sampleEntries));
      localStorage.setItem('moodDataForRecommendations', JSON.stringify(sampleMoodData));
    }
  }, []);

  // Analyze user patterns and generate recommendations
  useEffect(() => {
    if (journalEntries.length === 0 || moodData.length === 0) return;
    
    // Analyze mood patterns
    const moodPatterns = analyzeMoodPatterns(moodData);
    
    // Analyze journal content patterns
    const contentPatterns = analyzeContentPatterns(journalEntries);
    
    // Create user profile
    const profile = createUserProfile(moodPatterns, contentPatterns);
    setUserProfile(profile);
    
    // Generate recommendations based on patterns
    const recs = generateRecommendations(profile, moodPatterns, contentPatterns);
    setRecommendations(recs);
  }, [journalEntries, moodData]);

  // Analyze mood patterns from mood data
  const analyzeMoodPatterns = (moodData) => {
    const patterns = {
      weeklyPattern: [0, 0, 0, 0, 0, 0, 0], // 0 = Sunday, 6 = Saturday
      averageMood: 0,
      moodConsistency: 0,
      trends: []
    };
    
    // Calculate weekly pattern
    moodData.forEach(entry => {
      patterns.weeklyPattern[entry.dayOfWeek] += entry.mood;
    });
    
    // Calculate averages for each day
    const dayCounts = [0, 0, 0, 0, 0, 0, 0];
    moodData.forEach(entry => {
      dayCounts[entry.dayOfWeek]++;
    });
    
    for (let i = 0; i < 7; i++) {
      if (dayCounts[i] > 0) {
        patterns.weeklyPattern[i] = patterns.weeklyPattern[i] / dayCounts[i];
      }
    }
    
    // Calculate average mood
    const totalMood = moodData.reduce((sum, entry) => sum + entry.mood, 0);
    patterns.averageMood = totalMood / moodData.length;
    
    // Calculate mood consistency (standard deviation)
    const squaredDiffs = moodData.map(entry => 
      Math.pow(entry.mood - patterns.averageMood, 2)
    );
    const avgSquaredDiff = squaredDiffs.reduce((sum, val) => sum + val, 0) / moodData.length;
    patterns.moodConsistency = Math.sqrt(avgSquaredDiff);
    
    // Identify trends (last 7 days vs previous 7 days)
    if (moodData.length >= 14) {
      const recentMoods = moodData.slice(-7).map(entry => entry.mood);
      const previousMoods = moodData.slice(-14, -7).map(entry => entry.mood);
      
      const recentAvg = recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length;
      const previousAvg = previousMoods.reduce((a, b) => a + b, 0) / previousMoods.length;
      
      patterns.trend = recentAvg - previousAvg;
    }
    
    return patterns;
  };

  // Analyze content patterns from journal entries
  const analyzeContentPatterns = (entries) => {
    const patterns = {
      commonTopics: {},
      emotionalPatterns: {},
      sentimentTrend: 0,
      writingFrequency: entries.length / 30 // entries per day
    };
    
    // Count common topics from tags
    entries.forEach(entry => {
      if (entry.tags) {
        entry.tags.forEach(tag => {
          patterns.commonTopics[tag] = (patterns.commonTopics[tag] || 0) + 1;
        });
      }
      
      // Analyze emotional patterns
      if (entry.sentiment && entry.sentiment.emotions) {
        Object.entries(entry.sentiment.emotions).forEach(([emotion, value]) => {
          if (value > 0.3) { // Only count significant emotions
            patterns.emotionalPatterns[emotion] = (patterns.emotionalPatterns[emotion] || 0) + 1;
          }
        });
      }
    });
    
    // Calculate sentiment trend
    if (entries.length >= 2) {
      const recentEntries = entries.slice(-5);
      const sentimentSum = recentEntries.reduce((sum, entry) => sum + entry.sentiment.score, 0);
      patterns.sentimentTrend = sentimentSum / recentEntries.length;
    }
    
    return patterns;
  };

  // Create user profile from patterns
  const createUserProfile = (moodPatterns, contentPatterns) => {
    const profile = {
      moodStability: moodPatterns.moodConsistency < 1 ? 'stable' : 
                    moodPatterns.moodConsistency < 1.5 ? 'moderate' : 'volatile',
      bestDays: [],
      worstDays: [],
      commonTopics: [],
      dominantEmotions: [],
      needsImprovement: []
    };
    
    // Find best and worst days of the week
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weeklyPattern = moodPatterns.weeklyPattern;
    
    let bestDayValue = 0;
    let worstDayValue = 5;
    
    weeklyPattern.forEach((value, index) => {
      if (value > bestDayValue) {
        bestDayValue = value;
        profile.bestDays = [days[index]];
      } else if (value === bestDayValue) {
        profile.bestDays.push(days[index]);
      }
      
      if (value < worstDayValue) {
        worstDayValue = value;
        profile.worstDays = [days[index]];
      } else if (value === worstDayValue) {
        profile.worstDays.push(days[index]);
      }
    });
    
    // Find common topics (top 3)
    profile.commonTopics = Object.entries(contentPatterns.commonTopics)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topic]) => topic);
    
    // Find dominant emotions (top 3)
    profile.dominantEmotions = Object.entries(contentPatterns.emotionalPatterns)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([emotion]) => emotion);
    
    // Identify areas needing improvement
    if (moodPatterns.averageMood < 3) {
      profile.needsImprovement.push('overall mood');
    }
    
    if (contentPatterns.sentimentTrend < 0) {
      profile.needsImprovement.push('recent sentiment trend');
    }
    
    if (contentPatterns.writingFrequency < 0.3) {
      profile.needsImprovement.push('journaling consistency');
    }
    
    if (Object.keys(contentPatterns.emotionalPatterns).includes('stress') || 
        Object.keys(contentPatterns.emotionalPatterns).includes('anxiety')) {
      profile.needsImprovement.push('stress management');
    }
    
    return profile;
  };

  // Generate recommendations based on patterns
  const generateRecommendations = (profile, moodPatterns, contentPatterns) => {
    const recs = [];
    
    // Mood-based recommendations
    if (profile.moodStability === 'volatile') {
      recs.push({
        id: 1,
        category: 'mood',
        title: 'Practice Mood Regulation',
        description: 'Your mood tends to fluctuate significantly. Try mindfulness exercises or breathing techniques when you notice mood shifts.',
        priority: 'high',
        action: 'Try a 5-minute breathing exercise when you feel mood changes',
        icon: '🧘'
      });
    }
    
    if (moodPatterns.averageMood < 3) {
      recs.push({
        id: 2,
        category: 'mood',
        title: 'Boost Your Mood',
        description: 'Your average mood is lower than ideal. Consider incorporating more activities you enjoy into your routine.',
        priority: 'high',
        action: 'Schedule at least one enjoyable activity for tomorrow',
        icon: '🌞'
      });
    }
    
    // Day-based recommendations
    if (profile.worstDays.length > 0) {
      recs.push({
        id: 3,
        category: 'routine',
        title: 'Plan for Challenging Days',
        description: `You tend to feel worse on ${profile.worstDays.join(' and ')}. Plan self-care activities for these days.`,
        priority: 'medium',
        action: `Add a self-care reminder for next ${profile.worstDays[0]}`,
        icon: '📅'
      });
    }
    
    // Topic-based recommendations
    if (profile.commonTopics.includes('work') || profile.commonTopics.includes('stress')) {
      recs.push({
        id: 4,
        category: 'work',
        title: 'Work-Life Balance',
        description: 'You frequently journal about work-related topics. Consider setting boundaries between work and personal time.',
        priority: 'medium',
        action: 'Try disconnecting from work emails after 6 PM',
        icon: '⚖️'
      });
    }
    
    if (profile.commonTopics.includes('relationships')) {
      recs.push({
        id: 5,
        category: 'relationships',
        title: 'Relationship Reflection',
        description: 'Relationships are a significant theme in your journal. Consider what patterns you notice in your relationships.',
        priority: 'low',
        action: 'Reflect on one relationship you\'d like to improve',
        icon: '💞'
      });
    }
    
    // Emotion-based recommendations
    if (profile.dominantEmotions.includes('stress') || profile.dominantEmotions.includes('anxiety')) {
      recs.push({
        id: 6,
        category: 'wellness',
        title: 'Stress Management',
        description: 'You frequently experience stress or anxiety. Developing coping strategies could be beneficial.',
        priority: 'high',
        action: 'Try a 10-minute meditation when feeling stressed',
        icon: '😌'
      });
    }
    
    if (profile.dominantEmotions.includes('sadness')) {
      recs.push({
        id: 7,
        category: 'wellness',
        title: 'Emotional Support',
        description: 'Sadness appears frequently in your entries. Consider reaching out to friends or a professional for support.',
        priority: 'medium',
        action: 'Share your feelings with someone you trust',
        icon: '🤗'
      });
    }
    
    // Consistency recommendations
    if (contentPatterns.writingFrequency < 0.5) {
      recs.push({
        id: 8,
        category: 'journaling',
        title: 'Journaling Consistency',
        description: 'You journal irregularly. Consistent journaling can provide better insights into your patterns.',
        priority: 'medium',
        action: 'Set a daily reminder to journal for 5 minutes',
        icon: '📝'
      });
    }
    
    // Sentiment trend recommendations
    if (contentPatterns.sentimentTrend < 0) {
      recs.push({
        id: 9,
        category: 'mindset',
        title: 'Positive Focus',
        description: 'Your recent entries have been more negative. Try focusing on positive aspects each day.',
        priority: 'medium',
        action: 'Write down three good things that happened today',
        icon: '✨'
      });
    }
    
    // Add some general recommendations
    recs.push({
      id: 10,
      category: 'wellness',
      title: 'Gratitude Practice',
      description: 'Cultivating gratitude can improve overall well-being and life satisfaction.',
      priority: 'low',
      action: 'Add one thing you\'re grateful for to your journal today',
      icon: '🙏'
    });
    
    recs.push({
      id: 11,
      category: 'routine',
      title: 'Morning Routine',
      description: 'A consistent morning routine can set a positive tone for your entire day.',
      priority: 'low',
      action: 'Plan a 15-minute morning routine for tomorrow',
      icon: '☀️'
    });
    
    return recs;
  };

  // Filter recommendations by category
  const filteredRecommendations = activeCategory === 'all' 
    ? recommendations 
    : recommendations.filter(rec => rec.category === activeCategory);

  // Prepare data for mood pattern chart
  const moodPatternData = {
    labels: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    datasets: [
      {
        label: 'Average Mood by Day',
        data: userProfile.weeklyPattern || [3, 3, 3, 3, 3, 3, 3],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const moodPatternOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Weekly Mood Pattern',
      },
    },
    scales: {
      y: {
        min: 1,
        max: 5,
        ticks: {
          stepSize: 1,
          callback: function(value) {
            const moodLabels = ['Very Sad', 'Sad', 'Neutral', 'Good', 'Very Good'];
            return moodLabels[value - 1];
          }
        }
      }
    }
  };

  // Prepare data for topic distribution chart
  const topicDistributionData = {
    labels: userProfile.commonTopics || ['work', 'relationships', 'stress'],
    datasets: [
      {
        label: 'Topic Frequency',
        data: userProfile.commonTopics ? userProfile.commonTopics.map(topic => 
          journalEntries.filter(entry => entry.tags && entry.tags.includes(topic)).length
        ) : [5, 3, 2],
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(153, 102, 255, 0.7)'
        ],
        borderColor: [
          'rgb(255, 99, 132)',
          'rgb(54, 162, 235)',
          'rgb(255, 206, 86)',
          'rgb(75, 192, 192)',
          'rgb(153, 102, 255)'
        ],
        borderWidth: 1
      }
    ]
  };

  const topicDistributionOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Frequent Journal Topics',
      },
    }
  };

  // Get priority badge color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#f44336';
      case 'medium': return '#ff9800';
      case 'low': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'mood': return '😊';
      case 'routine': return '📅';
      case 'work': return '💼';
      case 'relationships': return '💞';
      case 'wellness': return '🌿';
      case 'journaling': return '📝';
      case 'mindset': return '🧠';
      default: return '💡';
    }
  };

  return (
    <div className="personalized-recommendations">
      <div className="recommendations-header">
        <h2>Personalized Recommendations</h2>
        <p>Based on your journaling patterns and mood trends</p>
      </div>
      
      <div className="user-profile">
        <h3>Your Profile Summary</h3>
        <div className="profile-cards">
          <div className="profile-card">
            <div className="card-icon">😊</div>
            <div className="card-content">
              <div className="card-title">Mood Stability</div>
              <div className="card-value">{userProfile.moodStability || 'Moderate'}</div>
            </div>
          </div>
          
          <div className="profile-card">
            <div className="card-icon">📅</div>
            <div className="card-content">
              <div className="card-title">Best Days</div>
              <div className="card-value">
                {userProfile.bestDays ? userProfile.bestDays.join(', ') : 'Not enough data'}
              </div>
            </div>
          </div>
          
          <div className="profile-card">
            <div className="card-icon">📝</div>
            <div className="card-content">
              <div className="card-title">Journaling Frequency</div>
              <div className="card-value">
                {journalEntries.length} entries in 30 days
              </div>
            </div>
          </div>
          
          <div className="profile-card">
            <div className="card-icon">💡</div>
            <div className="card-content">
              <div className="card-title">Focus Areas</div>
              <div className="card-value">
                {userProfile.needsImprovement ? userProfile.needsImprovement.length : 0} areas to work on
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="patterns-analysis">
        <h3>Your Patterns</h3>
        <div className="patterns-charts">
          <div className="chart-container">
            <Line data={moodPatternData} options={moodPatternOptions} />
          </div>
          <div className="chart-container">
            <Doughnut data={topicDistributionData} options={topicDistributionOptions} />
          </div>
        </div>
      </div>
      
      <div className="recommendations-section">
        <div className="section-header">
          <h3>Personalized Recommendations</h3>
          <div className="category-filter">
            <button 
              className={activeCategory === 'all' ? 'active' : ''}
              onClick={() => setActiveCategory('all')}
            >
              All
            </button>
            <button 
              className={activeCategory === 'mood' ? 'active' : ''}
              onClick={() => setActiveCategory('mood')}
            >
              Mood 😊
            </button>
            <button 
              className={activeCategory === 'wellness' ? 'active' : ''}
              onClick={() => setActiveCategory('wellness')}
            >
              Wellness 🌿
            </button>
            <button 
              className={activeCategory === 'routine' ? 'active' : ''}
              onClick={() => setActiveCategory('routine')}
            >
              Routine 📅
            </button>
            <button 
              className={activeCategory === 'work' ? 'active' : ''}
              onClick={() => setActiveCategory('work')}
            >
              Work 💼
            </button>
          </div>
        </div>
        
        {filteredRecommendations.length === 0 ? (
          <div className="no-recommendations">
            <p>We need more data to generate personalized recommendations.</p>
            <p>Keep journaling for a few more days to get tailored suggestions.</p>
          </div>
        ) : (
          <div className="recommendations-grid">
            {filteredRecommendations.map(rec => (
              <div key={rec.id} className="recommendation-card">
                <div className="card-header">
                  <div className="category-icon">{getCategoryIcon(rec.category)}</div>
                  <div 
                    className="priority-badge"
                    style={{ backgroundColor: getPriorityColor(rec.priority) }}
                  >
                    {rec.priority}
                  </div>
                </div>
                
                <div className="card-content">
                  <h4>{rec.title}</h4>
                  <p>{rec.description}</p>
                  
                  <div className="action-section">
                    <div className="action-label">Try this:</div>
                    <div className="action-text">{rec.action}</div>
                  </div>
                </div>
                
                <div className="card-footer">
                  <button className="btn btn-primary">
                    Mark as Done
                  </button>
                  <button className="btn btn-secondary">
                    Remind Later
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonalizedRecommendations;