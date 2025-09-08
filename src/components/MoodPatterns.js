import React, { useState, useEffect } from 'react';
import { Line, Bar, Radar } from 'react-chartjs-2';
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
  RadialLinearScale,
  Filler
} from 'chart.js';
import './MoodPatterns.css';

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
  RadialLinearScale,
  Filler
);

const MoodPatterns = () => {
  const [moodData, setMoodData] = useState([]);
  const [triggersData, setTriggersData] = useState([]);
  const [insights, setInsights] = useState([]);
  const [timeRange, setTimeRange] = useState('month'); // 'week', 'month', or 'all'
  const [selectedPattern, setSelectedPattern] = useState(null);

  // Sample data - in a real app, this would come from your database
  const generateSampleData = () => {
    const moodEntries = [];
    const triggerEntries = [];
    const today = new Date();
    
    // Generate data for the last 90 days
    for (let i = 90; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Skip some days to simulate incomplete data
      if (Math.random() > 0.2) {
        // Base mood with weekly pattern (better on weekends)
        const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
        let baseMood = 3;
        if (dayOfWeek === 0 || dayOfWeek === 6) baseMood += 0.5; // Better on weekends
        
        // Monthly pattern (better in middle of month)
        const dayOfMonth = date.getDate();
        if (dayOfMonth > 7 && dayOfMonth < 23) baseMood += 0.3;
        
        // Add some randomness and clamp between 1-5
        const mood = Math.max(1, Math.min(5, baseMood + (Math.random() * 2 - 1)));
        
        moodEntries.push({
          date: date.toISOString().split('T')[0],
          mood: Math.round(mood),
          dayOfWeek: dayOfWeek,
          timeOfDay: Math.random() > 0.5 ? 'morning' : 'evening'
        });
        
        // Add triggers on some days
        if (Math.random() > 0.6) {
          const triggers = [];
          if (Math.random() > 0.5) triggers.push('Work stress');
          if (Math.random() > 0.7) triggers.push('Sleep quality');
          if (Math.random() > 0.6) triggers.push('Exercise');
          if (Math.random() > 0.8) triggers.push('Social interaction');
          
          if (triggers.length > 0) {
            triggerEntries.push({
              date: date.toISOString().split('T')[0],
              triggers: triggers,
              mood: Math.round(mood)
            });
          }
        }
      }
    }
    
    return { moodEntries, triggerEntries };
  };

  // Load data on component mount
  useEffect(() => {
    // In a real app, you would fetch this from an API or localStorage
    const savedMoodData = localStorage.getItem('moodPatternsData');
    const savedTriggerData = localStorage.getItem('triggerPatternsData');
    
    if (savedMoodData && savedTriggerData) {
      setMoodData(JSON.parse(savedMoodData));
      setTriggersData(JSON.parse(savedTriggerData));
    } else {
      const sampleData = generateSampleData();
      setMoodData(sampleData.moodEntries);
      setTriggersData(sampleData.triggerEntries);
      
      // Save to localStorage for demo purposes
      localStorage.setItem('moodPatternsData', JSON.stringify(sampleData.moodEntries));
      localStorage.setItem('triggerPatternsData', JSON.stringify(sampleData.triggerEntries));
    }
  }, []);

  // Generate insights from data
  useEffect(() => {
    if (moodData.length === 0) return;
    
    const newInsights = [];
    
    // Analyze weekly patterns
    const weeklyAverages = [0, 0, 0, 0, 0, 0, 0];
    const weeklyCounts = [0, 0, 0, 0, 0, 0, 0];
    
    moodData.forEach(entry => {
      const dayIndex = new Date(entry.date).getDay();
      weeklyAverages[dayIndex] += entry.mood;
      weeklyCounts[dayIndex] += 1;
    });
    
    for (let i = 0; i < 7; i++) {
      if (weeklyCounts[i] > 0) {
        weeklyAverages[i] = weeklyAverages[i] / weeklyCounts[i];
      }
    }
    
    // Find best and worst days
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let bestDayIndex = 0;
    let worstDayIndex = 0;
    
    for (let i = 1; i < 7; i++) {
      if (weeklyAverages[i] > weeklyAverages[bestDayIndex]) bestDayIndex = i;
      if (weeklyAverages[i] < weeklyAverages[worstDayIndex]) worstDayIndex = i;
    }
    
    newInsights.push({
      id: 1,
      type: 'weekly_pattern',
      title: 'Weekly Mood Pattern',
      description: `Your mood tends to be highest on ${dayNames[bestDayIndex]}s and lowest on ${dayNames[worstDayIndex]}s.`,
      impact: 'medium',
      suggestion: 'Plan enjoyable activities for your tougher days to help boost your mood.',
      data: weeklyAverages.map((avg, idx) => ({ day: dayNames[idx], average: avg }))
    });
    
    // Analyze time of day patterns if available
    const timeData = moodData.filter(entry => entry.timeOfDay);
    if (timeData.length > 5) {
      const morningMoods = timeData.filter(entry => entry.timeOfDay === 'morning').map(entry => entry.mood);
      const eveningMoods = timeData.filter(entry => entry.timeOfDay === 'evening').map(entry => entry.mood);
      
      if (morningMoods.length > 2 && eveningMoods.length > 2) {
        const morningAvg = morningMoods.reduce((a, b) => a + b, 0) / morningMoods.length;
        const eveningAvg = eveningMoods.reduce((a, b) => a + b, 0) / eveningMoods.length;
        
        if (Math.abs(morningAvg - eveningAvg) > 0.5) {
          newInsights.push({
            id: 2,
            type: 'daily_pattern',
            title: 'Time of Day Pattern',
            description: `Your mood is ${morningAvg > eveningAvg ? 'better in the mornings' : 'better in the evenings'}.`,
            impact: 'low',
            suggestion: 'Schedule important activities during your better times of day.',
            data: { morning: morningAvg, evening: eveningAvg }
          });
        }
      }
    }
    
    // Analyze trigger patterns
    if (triggersData.length > 0) {
      const triggerStats = {};
      
      triggersData.forEach(entry => {
        entry.triggers.forEach(trigger => {
          if (!triggerStats[trigger]) {
            triggerStats[trigger] = { total: 0, count: 0, moods: [] };
          }
          triggerStats[trigger].total += entry.mood;
          triggerStats[trigger].count += 1;
          triggerStats[trigger].moods.push(entry.mood);
        });
      });
      
      Object.keys(triggerStats).forEach(trigger => {
        const avg = triggerStats[trigger].total / triggerStats[trigger].count;
        const impact = (5 - avg).toFixed(1);
        
        if (triggerStats[trigger].count > 3) {
          newInsights.push({
            id: `trigger_${trigger}`,
            type: 'trigger_pattern',
            title: `${trigger} Impact`,
            description: `When ${trigger} is present, your average mood is ${avg.toFixed(1)}/5.`,
            impact: avg < 2.5 ? 'high' : (avg < 3.5 ? 'medium' : 'low'),
            suggestion: avg < 3 ? `Consider strategies to manage ${trigger} when it occurs.` : `${trigger} seems to have a positive or neutral effect on your mood.`,
            data: { trigger, average: avg, count: triggerStats[trigger].count }
          });
        }
      });
    }
    
    // Trend analysis
    if (moodData.length > 14) {
      const recentMoods = moodData.slice(-14).map(entry => entry.mood);
      const previousMoods = moodData.slice(-28, -14).map(entry => entry.mood);
      
      if (recentMoods.length > 5 && previousMoods.length > 5) {
        const recentAvg = recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length;
        const previousAvg = previousMoods.reduce((a, b) => a + b, 0) / previousMoods.length;
        
        const trend = recentAvg - previousAvg;
        
        if (Math.abs(trend) > 0.3) {
          newInsights.push({
            id: 3,
            type: 'trend',
            title: 'Mood Trend',
            description: `Your mood has been ${trend > 0 ? 'improving' : 'declining'} recently.`,
            impact: trend > 0 ? 'positive' : 'negative',
            suggestion: trend > 0 ? 'Whatever you\'re doing seems to be working! Keep it up.' : 'Consider what might be contributing to this trend and what support you might need.',
            data: { trend, recentAvg, previousAvg }
          });
        }
      }
    }
    
    setInsights(newInsights);
  }, [moodData, triggersData]);

  // Filter data based on selected time range
  const filteredData = moodData.filter(entry => {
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

  // Prepare data for the trend chart
  const trendChartData = {
    labels: filteredData.map(entry => {
      const date = new Date(entry.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }),
    datasets: [
      {
        label: 'Mood Level',
        data: filteredData.map(entry => entry.mood),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: filteredData.map(entry => {
          // Different colors based on mood level
          const colors = ['#ff5252', '#ffb74d', '#fff176', '#aed581', '#4caf50'];
          return colors[entry.mood - 1];
        }),
        pointBorderColor: '#fff',
        pointRadius: 5,
        pointHoverRadius: 7
      }
    ]
  };

  const trendChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Mood Trend - ${timeRange === 'week' ? 'Last 7 Days' : (timeRange === 'month' ? 'Last 30 Days' : 'All Time')}`,
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.raw;
            const moodLabels = ['Very Sad', 'Sad', 'Neutral', 'Good', 'Very Good'];
            return `Mood: ${moodLabels[value - 1]} (${value}/5)`;
          }
        }
      }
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

  // Prepare data for weekly pattern radar chart
  const weeklyPatternData = {
    labels: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    datasets: [
      {
        label: 'Average Mood',
        data: [3.2, 2.8, 3.1, 3.0, 3.3, 3.8, 4.2], // Sample data - would be calculated from real data
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgb(75, 192, 192)',
        pointBackgroundColor: 'rgb(75, 192, 192)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(75, 192, 192)'
      }
    ]
  };

  const radarOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Weekly Mood Patterns',
      },
    },
    scales: {
      r: {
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

  // Get insight by type
  const getInsightsByType = (type) => {
    return insights.filter(insight => insight.type === type);
  };

  return (
    <div className="mood-patterns">
      <div className="patterns-header">
        <h2>Mood Patterns & Insights</h2>
        <div className="time-range-selector">
          <button 
            className={timeRange === 'week' ? 'active' : ''}
            onClick={() => setTimeRange('week')}
          >
            Week
          </button>
          <button 
            className={timeRange === 'month' ? 'active' : ''}
            onClick={() => setTimeRange('month')}
          >
            Month
          </button>
          <button 
            className={timeRange === 'all' ? 'active' : ''}
            onClick={() => setTimeRange('all')}
          >
            All Time
          </button>
        </div>
      </div>
      
      <p className="patterns-description">
        Discover patterns in your mood data and receive personalized insights to better understand
        your emotional well-being.
      </p>
      
      <div className="charts-container">
        <div className="chart-wrapper">
          <Line data={trendChartData} options={trendChartOptions} />
        </div>
        
        <div className="chart-wrapper">
          <Radar data={weeklyPatternData} options={radarOptions} />
        </div>
      </div>
      
      <div className="insights-section">
        <h3>Your Personal Insights</h3>
        
        {insights.length === 0 ? (
          <div className="no-insights">
            <p>We're still gathering data to generate insights for you.</p>
            <p>Check back after you've logged more mood entries!</p>
          </div>
        ) : (
          <div className="insights-grid">
            {insights.map(insight => (
              <div 
                key={insight.id} 
                className={`insight-card ${selectedPattern === insight.id ? 'expanded' : ''}`}
                onClick={() => setSelectedPattern(selectedPattern === insight.id ? null : insight.id)}
              >
                <div className="insight-header">
                  <div className="insight-title">{insight.title}</div>
                  <div className={`impact-badge ${insight.impact}`}>
                    {insight.impact.charAt(0).toUpperCase() + insight.impact.slice(1)}
                  </div>
                </div>
                
                <div className="insight-description">
                  {insight.description}
                </div>
                
                {selectedPattern === insight.id && (
                  <div className="insight-details">
                    <div className="suggestion">
                      <strong>Suggestion:</strong> {insight.suggestion}
                    </div>
                    
                    {insight.type === 'weekly_pattern' && (
                      <div className="pattern-details">
                        <div className="pattern-bars">
                          {insight.data.map((dayData, index) => (
                            <div key={index} className="pattern-bar">
                              <div className="day-label">{dayData.day.substring(0, 3)}</div>
                              <div className="bar-container">
                                <div 
                                  className="bar-fill"
                                  style={{ 
                                    height: `${(dayData.average - 1) * 25}%`,
                                    backgroundColor: dayData.average < 2.5 ? '#ff5252' : 
                                                     dayData.average < 3.5 ? '#ffb74d' : 
                                                     dayData.average < 4.5 ? '#aed581' : '#4caf50'
                                  }}
                                ></div>
                              </div>
                              <div className="value-label">{dayData.average.toFixed(1)}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="insight-arrow">
                  {selectedPattern === insight.id ? '▲' : '▼'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="patterns-actions">
        <button className="btn btn-primary">
          Export Insights Report
        </button>
        <button className="btn btn-secondary">
          Set Reminder for Patterns Check
        </button>
      </div>
    </div>
  );
};

export default MoodPatterns;