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
import './ProgressTracking.css';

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

const ProgressTracking = () => {
  const [journalEntries, setJournalEntries] = useState([]);
  const [moodData, setMoodData] = useState([]);
  const [userStats, setUserStats] = useState({});
  const [achievements, setAchievements] = useState([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [timeRange, setTimeRange] = useState('month'); // 'week', 'month', 'year'

  // Sample journal entries
  const generateSampleEntries = () => {
    const entries = [];
    const today = new Date();
    
    // Generate entries for the last 60 days
    for (let i = 60; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Skip some days to simulate real usage patterns
      if (Math.random() > 0.3) {
        // Base mood with weekly pattern
        const dayOfWeek = date.getDay();
        let baseMood = 3;
        if (dayOfWeek === 0 || dayOfWeek === 6) baseMood += 0.5;
        
        // Add some randomness
        const mood = Math.max(1, Math.min(5, baseMood + (Math.random() * 2 - 1)));
        
        entries.push({
          id: i,
          date: date.toISOString().split('T')[0],
          mood: Math.round(mood),
          wordCount: Math.floor(Math.random() * 200) + 50,
          hasImage: Math.random() > 0.8,
          tags: ['general'],
          category: 'Daily Reflection'
        });
      }
    }
    
    return entries;
  };

  // Achievement definitions
  const achievementDefinitions = [
    {
      id: 1,
      name: 'First Entry',
      description: 'Write your first journal entry',
      icon: '📝',
      category: 'journaling',
      criteria: (stats) => stats.totalEntries >= 1,
      tier: 'bronze'
    },
    {
      id: 2,
      name: 'Consistent Writer',
      description: 'Journal for 7 consecutive days',
      icon: '🔥',
      category: 'consistency',
      criteria: (stats) => stats.longestStreak >= 7,
      tier: 'silver'
    },
    {
      id: 3,
      name: 'Dedicated Journaler',
      description: 'Journal for 30 consecutive days',
      icon: '⭐',
      category: 'consistency',
      criteria: (stats) => stats.longestStreak >= 30,
      tier: 'gold'
    },
    {
      id: 4,
      name: 'Reflection Master',
      description: 'Write 100 journal entries',
      icon: '📚',
      category: 'volume',
      criteria: (stats) => stats.totalEntries >= 100,
      tier: 'gold'
    },
    {
      id: 5,
      name: 'Mood Tracker',
      description: 'Log your mood for 14 days',
      icon: '😊',
      category: 'mood',
      criteria: (stats) => stats.moodEntries >= 14,
      tier: 'silver'
    },
    {
      id: 6,
      name: 'Weekend Writer',
      description: 'Journal on a weekend',
      icon: '🎉',
      category: 'consistency',
      criteria: (stats) => stats.weekendEntries > 0,
      tier: 'bronze'
    },
    {
      id: 7,
      name: 'Morning Person',
      description: 'Write 5 morning entries',
      icon: '🌅',
      category: 'patterns',
      criteria: (stats) => stats.morningEntries >= 5,
      tier: 'bronze'
    },
    {
      id: 8,
      name: 'Word Smith',
      description: 'Write over 10,000 words total',
      icon: '✍️',
      category: 'volume',
      criteria: (stats) => stats.totalWords >= 10000,
      tier: 'silver'
    },
    {
      id: 9,
      name: 'Visual Storyteller',
      description: 'Add images to 5 entries',
      icon: '🖼️',
      category: 'creativity',
      criteria: (stats) => stats.entriesWithImages >= 5,
      tier: 'silver'
    },
    {
      id: 10,
      name: 'Emotional Explorer',
      description: 'Experience all 5 mood levels',
      icon: '🧠',
      category: 'mood',
      criteria: (stats) => stats.uniqueMoods >= 5,
      tier: 'bronze'
    },
    {
      id: 11,
      name: 'Positive Streak',
      description: 'Have 5 consecutive days with positive mood',
      icon: '✨',
      category: 'mood',
      criteria: (stats) => stats.positiveMoodStreak >= 5,
      tier: 'gold'
    },
    {
      id: 12,
      name: 'Year in Review',
      description: 'Journal for a full year',
      icon: '🎆',
      category: 'consistency',
      criteria: (stats) => stats.daysSinceFirstEntry >= 365,
      tier: 'platinum'
    }
  ];

  // Load data on component mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('progressJournalEntries');
    const savedMoodData = localStorage.getItem('progressMoodData');
    const savedAchievements = localStorage.getItem('unlockedAchievements');
    
    if (savedEntries && savedMoodData) {
      const entries = JSON.parse(savedEntries);
      const moodData = JSON.parse(savedMoodData);
      
      setJournalEntries(entries);
      setMoodData(moodData);
      
      // Calculate stats
      const stats = calculateUserStats(entries, moodData);
      setUserStats(stats);
      
      // Check achievements
      checkAchievements(stats);
    } else {
      const sampleEntries = generateSampleEntries();
      const sampleMoodData = generateMoodDataFromEntries(sampleEntries);
      
      setJournalEntries(sampleEntries);
      setMoodData(sampleMoodData);
      
      // Calculate stats
      const stats = calculateUserStats(sampleEntries, sampleMoodData);
      setUserStats(stats);
      
      // Check achievements
      checkAchievements(stats);
      
      // Save to localStorage
      localStorage.setItem('progressJournalEntries', JSON.stringify(sampleEntries));
      localStorage.setItem('progressMoodData', JSON.stringify(sampleMoodData));
    }
    
    // Load unlocked achievements
    if (savedAchievements) {
      setUnlockedAchievements(JSON.parse(savedAchievements));
    }
  }, []);

  // Generate mood data from entries
  const generateMoodDataFromEntries = (entries) => {
    return entries.map(entry => ({
      date: entry.date,
      mood: entry.mood,
      dayOfWeek: new Date(entry.date).getDay()
    }));
  };

  // Calculate user statistics
  const calculateUserStats = (entries, moodData) => {
    const stats = {
      totalEntries: entries.length,
      totalWords: entries.reduce((sum, entry) => sum + entry.wordCount, 0),
      averageWords: 0,
      moodEntries: moodData.length,
      entriesWithImages: entries.filter(entry => entry.hasImage).length,
      morningEntries: entries.filter(entry => {
        // Simulate some morning entries (approx 30%)
        return Math.random() > 0.7;
      }).length,
      weekendEntries: entries.filter(entry => {
        const dayOfWeek = new Date(entry.date).getDay();
        return dayOfWeek === 0 || dayOfWeek === 6;
      }).length,
      uniqueMoods: new Set(entries.map(entry => entry.mood)).size,
      longestStreak: calculateLongestStreak(entries),
      currentStreak: calculateCurrentStreak(entries),
      positiveMoodStreak: calculatePositiveMoodStreak(moodData),
      daysSinceFirstEntry: entries.length > 0 ? 
        Math.floor((new Date() - new Date(entries[entries.length - 1].date)) / (1000 * 60 * 60 * 24)) : 0,
      averageMood: moodData.length > 0 ? 
        moodData.reduce((sum, data) => sum + data.mood, 0) / moodData.length : 0
    };
    
    stats.averageWords = stats.totalEntries > 0 ? stats.totalWords / stats.totalEntries : 0;
    
    return stats;
  };

  // Calculate longest journaling streak
  const calculateLongestStreak = (entries) => {
    if (entries.length === 0) return 0;
    
    // Sort entries by date
    const sortedEntries = [...entries].sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );
    
    let longestStreak = 1;
    let currentStreak = 1;
    
    for (let i = 1; i < sortedEntries.length; i++) {
      const prevDate = new Date(sortedEntries[i - 1].date);
      const currDate = new Date(sortedEntries[i].date);
      const diffTime = Math.abs(currDate - prevDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        currentStreak++;
        longestStreak = Math.max(longestStreak, currentStreak);
      } else if (diffDays > 1) {
        currentStreak = 1;
      }
    }
    
    return longestStreak;
  };

  // Calculate current journaling streak
  const calculateCurrentStreak = (entries) => {
    if (entries.length === 0) return 0;
    
    // Sort entries by date (newest first)
    const sortedEntries = [...entries].sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    );
    
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < sortedEntries.length; i++) {
      const entryDate = new Date(sortedEntries[i].date);
      entryDate.setHours(0, 0, 0, 0);
      
      const diffTime = Math.abs(today - entryDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (i === 0 && diffDays === 0) {
        // Journaled today
        currentStreak = 1;
      } else if (i === 0 && diffDays === 1) {
        // Journaled yesterday
        currentStreak = 1;
      } else if (i > 0) {
        const prevEntryDate = new Date(sortedEntries[i - 1].date);
        prevEntryDate.setHours(0, 0, 0, 0);
        
        const dayDiff = Math.abs(entryDate - prevEntryDate);
        const daysBetween = Math.ceil(dayDiff / (1000 * 60 * 60 * 24));
        
        if (daysBetween === 1) {
          currentStreak++;
        } else {
          break;
        }
      }
    }
    
    return currentStreak;
  };

  // Calculate positive mood streak
  const calculatePositiveMoodStreak = (moodData) => {
    if (moodData.length === 0) return 0;
    
    // Sort mood data by date (newest first)
    const sortedMoodData = [...moodData].sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    );
    
    let positiveStreak = 0;
    
    for (let i = 0; i < sortedMoodData.length; i++) {
      if (sortedMoodData[i].mood >= 4) {
        positiveStreak++;
      } else {
        break;
      }
    }
    
    return positiveStreak;
  };

  // Check and unlock achievements
  const checkAchievements = (stats) => {
    const newlyUnlocked = [];
    
    achievementDefinitions.forEach(achievement => {
      if (achievement.criteria(stats) && 
          !unlockedAchievements.some(a => a.id === achievement.id)) {
        newlyUnlocked.push(achievement);
      }
    });
    
    if (newlyUnlocked.length > 0) {
      const updatedAchievements = [...unlockedAchievements, ...newlyUnlocked];
      setUnlockedAchievements(updatedAchievements);
      localStorage.setItem('unlockedAchievements', JSON.stringify(updatedAchievements));
      
      // For a real app, you might show a notification here
      console.log('New achievements unlocked:', newlyUnlocked);
    }
  };

  // Filter data based on selected time range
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
    } else if (timeRange === 'year') {
      const oneYearAgo = new Date(now);
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      return entryDate >= oneYearAgo;
    }
    return true; // 'all'
  });

  // Prepare data for progress charts
  const entriesChartData = {
    labels: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    datasets: [
      {
        label: 'Entries by Day',
        data: [5, 8, 6, 7, 9, 4, 3], // Sample data
        backgroundColor: 'rgba(54, 162, 235, 0.7)',
        borderColor: 'rgb(54, 162, 235)',
        borderWidth: 1
      }
    ]
  };

  const entriesChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Journaling Pattern by Day',
      },
    }
  };

  const moodTrendData = {
    labels: filteredEntries.slice(-14).map(entry => 
      new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Mood Trend',
        data: filteredEntries.slice(-14).map(entry => entry.mood),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const moodTrendOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Mood Trend (Last 14 Days)',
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

  const achievementProgressData = {
    labels: ['Unlocked', 'Locked'],
    datasets: [
      {
        label: 'Achievement Progress',
        data: [
          unlockedAchievements.length,
          achievementDefinitions.length - unlockedAchievements.length
        ],
        backgroundColor: [
          'rgba(75, 192, 192, 0.7)',
          'rgba(255, 99, 132, 0.7)'
        ],
        borderColor: [
          'rgb(75, 192, 192)',
          'rgb(255, 99, 132)'
        ],
        borderWidth: 1
      }
    ]
  };

  const achievementProgressOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Achievement Progress',
      },
    }
  };

  // Get tier color
  const getTierColor = (tier) => {
    switch (tier) {
      case 'bronze': return '#cd7f32';
      case 'silver': return '#c0c0c0';
      case 'gold': return '#ffd700';
      case 'platinum': return '#e5e4e2';
      default: return '#9e9e9e';
    }
  };

  // Filter achievements by category
  const [activeAchievementCategory, setActiveAchievementCategory] = useState('all');
  
  const filteredAchievements = activeAchievementCategory === 'all' 
    ? achievementDefinitions 
    : achievementDefinitions.filter(a => a.category === activeAchievementCategory);

  return (
    <div className="progress-tracking">
      <div className="progress-header">
        <h2>Progress Tracking & Achievements</h2>
        <p>Track your journaling journey and unlock achievements along the way.</p>
      </div>
      
      <div className="time-range-selector">
        <button 
          className={timeRange === 'week' ? 'active' : ''}
          onClick={() => setTimeRange('week')}
        >
          This Week
        </button>
        <button 
          className={timeRange === 'month' ? 'active' : ''}
          onClick={() => setTimeRange('month')}
        >
          This Month
        </button>
        <button 
          className={timeRange === 'year' ? 'active' : ''}
          onClick={() => setTimeRange('year')}
        >
          This Year
        </button>
        <button 
          className={timeRange === 'all' ? 'active' : ''}
          onClick={() => setTimeRange('all')}
        >
          All Time
        </button>
      </div>
      
      <div className="stats-overview">
        <h3>Your Journaling Statistics</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-value">{userStats.totalEntries || 0}</div>
            <div className="stat-label">Total Entries</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🔥</div>
            <div className="stat-value">{userStats.currentStreak || 0}</div>
            <div className="stat-label">Current Streak</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{userStats.longestStreak || 0}</div>
            <div className="stat-label">Longest Streak</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">✍️</div>
            <div className="stat-value">{userStats.totalWords || 0}</div>
            <div className="stat-label">Total Words</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">😊</div>
            <div className="stat-value">{userStats.averageMood ? userStats.averageMood.toFixed(1) : '0.0'}</div>
            <div className="stat-label">Avg Mood</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-value">{unlockedAchievements.length}</div>
            <div className="stat-label">Achievements</div>
          </div>
        </div>
      </div>
      
      <div className="progress-charts">
        <div className="chart-container">
          <Bar data={entriesChartData} options={entriesChartOptions} />
        </div>
        
        <div className="chart-container">
          <Line data={moodTrendData} options={moodTrendOptions} />
        </div>
        
        <div className="chart-container">
          <Doughnut data={achievementProgressData} options={achievementProgressOptions} />
        </div>
      </div>
      
      <div className="achievements-section">
        <div className="section-header">
          <h3>Achievements</h3>
          <div className="category-filter">
            <button 
              className={activeAchievementCategory === 'all' ? 'active' : ''}
              onClick={() => setActiveAchievementCategory('all')}
            >
              All
            </button>
            <button 
              className={activeAchievementCategory === 'journaling' ? 'active' : ''}
              onClick={() => setActiveAchievementCategory('journaling')}
            >
              Journaling
            </button>
            <button 
              className={activeAchievementCategory === 'consistency' ? 'active' : ''}
              onClick={() => setActiveAchievementCategory('consistency')}
            >
              Consistency
            </button>
            <button 
              className={activeAchievementCategory === 'mood' ? 'active' : ''}
              onClick={() => setActiveAchievementCategory('mood')}
            >
              Mood
            </button>
            <button 
              className={activeAchievementCategory === 'volume' ? 'active' : ''}
              onClick={() => setActiveAchievementCategory('volume')}
            >
              Volume
            </button>
          </div>
        </div>
        
        <div className="achievements-grid">
          {filteredAchievements.map(achievement => {
            const isUnlocked = unlockedAchievements.some(a => a.id === achievement.id);
            
            return (
              <div 
                key={achievement.id} 
                className={`achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`}
                style={{ borderColor: getTierColor(achievement.tier) }}
              >
                <div className="achievement-icon">
                  {achievement.icon}
                  {isUnlocked && <span className="unlocked-badge">✓</span>}
                </div>
                
                <div className="achievement-content">
                  <h4>{achievement.name}</h4>
                  <p>{achievement.description}</p>
                  
                  <div className="achievement-tier">
                    <span 
                      className="tier-badge"
                      style={{ backgroundColor: getTierColor(achievement.tier) }}
                    >
                      {achievement.tier}
                    </span>
                  </div>
                </div>
                
                {!isUnlocked && (
                  <div className="achievement-lock">
                    <span className="lock-icon">🔒</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="milestones-section">
        <h3>Upcoming Milestones</h3>
        <div className="milestones-list">
          <div className="milestone-item">
            <div className="milestone-icon">📅</div>
            <div className="milestone-info">
              <h4>7-Day Streak</h4>
              <p>Journal for 7 consecutive days</p>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${Math.min(100, (userStats.currentStreak / 7) * 100)}%` }}
                ></div>
              </div>
              <div className="progress-text">
                {userStats.currentStreak} of 7 days
              </div>
            </div>
          </div>
          
          <div className="milestone-item">
            <div className="milestone-icon">📚</div>
            <div className="milestone-info">
              <h4>50 Entries</h4>
              <p>Write 50 journal entries</p>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${Math.min(100, (userStats.totalEntries / 50) * 100)}%` }}
                ></div>
              </div>
              <div className="progress-text">
                {userStats.totalEntries} of 50 entries
              </div>
            </div>
          </div>
          
          <div className="milestone-item">
            <div className="milestone-icon">😊</div>
            <div className="milestone-info">
              <h4>Positive Week</h4>
              <p>Maintain positive mood for 7 days</p>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${Math.min(100, (userStats.positiveMoodStreak / 7) * 100)}%` }}
                ></div>
              </div>
              <div className="progress-text">
                {userStats.positiveMoodStreak} of 7 days
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressTracking;