import React, { useState, useEffect } from 'react';
import { Bar, Scatter } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import './MoodTriggers.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const MoodTriggers = () => {
  const [triggers, setTriggers] = useState([]);
  const [moodData, setMoodData] = useState([]);
  const [selectedTrigger, setSelectedTrigger] = useState('');
  const [showAddTrigger, setShowAddTrigger] = useState(false);
  const [newTrigger, setNewTrigger] = useState({
    name: '',
    type: 'event',
    impact: 3,
    description: ''
  });

  // Common mood triggers
  const defaultTriggers = [
    { id: 1, name: 'Work stress', type: 'event', impact: 4, count: 12 },
    { id: 2, name: 'Sleep quality', type: 'factor', impact: 5, count: 18 },
    { id: 3, name: 'Exercise', type: 'factor', impact: 4, count: 15 },
    { id: 4, name: 'Social interaction', type: 'event', impact: 4, count: 10 },
    { id: 5, name: 'Weather', type: 'factor', impact: 3, count: 8 },
    { id: 6, name: 'Conflict', type: 'event', impact: 5, count: 6 },
    { id: 7, name: 'Achievement', type: 'event', impact: 5, count: 9 },
    { id: 8, name: 'Diet', type: 'factor', impact: 4, count: 14 }
  ];

  // Sample mood data with triggers
  const generateSampleMoodData = () => {
    const data = [];
    const today = new Date();
    const triggerList = ['Work stress', 'Sleep quality', 'Exercise', 'Social interaction', 'Weather', 'Conflict', 'Achievement', 'Diet'];
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Skip some days to simulate incomplete data
      if (Math.random() > 0.2) {
        const hasTrigger = Math.random() > 0.5;
        const dayTriggers = hasTrigger ? [triggerList[Math.floor(Math.random() * triggerList.length)]] : [];
        
        // Base mood with some randomness
        let baseMood = 3;
        if (dayTriggers.includes('Work stress') || dayTriggers.includes('Conflict')) baseMood -= 1;
        if (dayTriggers.includes('Sleep quality') && Math.random() > 0.5) baseMood -= 1;
        if (dayTriggers.includes('Exercise') || dayTriggers.includes('Achievement')) baseMood += 1;
        if (dayTriggers.includes('Social interaction') && Math.random() > 0.7) baseMood += 1;
        
        // Add some randomness and clamp between 1-5
        const mood = Math.max(1, Math.min(5, baseMood + Math.floor(Math.random() * 3) - 1));
        
        data.push({
          date: date.toISOString().split('T')[0],
          mood: mood,
          triggers: dayTriggers,
          note: dayTriggers.length > 0 ? `Felt influenced by ${dayTriggers.join(', ')}` : null
        });
      }
    }
    
    return data;
  };

  // Load data on component mount
  useEffect(() => {
    // In a real app, you would fetch this from an API or localStorage
    const savedTriggers = localStorage.getItem('moodTriggers');
    const savedMoodData = localStorage.getItem('moodDataWithTriggers');
    
    if (savedTriggers && savedMoodData) {
      setTriggers(JSON.parse(savedTriggers));
      setMoodData(JSON.parse(savedMoodData));
    } else {
      setTriggers(defaultTriggers);
      const sampleData = generateSampleMoodData();
      setMoodData(sampleData);
      
      // Save to localStorage for demo purposes
      localStorage.setItem('moodTriggers', JSON.stringify(defaultTriggers));
      localStorage.setItem('moodDataWithTriggers', JSON.stringify(sampleData));
    }
  }, []);

  // Calculate trigger impact statistics
  const calculateTriggerImpact = () => {
    const impactData = {};
    
    triggers.forEach(trigger => {
      const daysWithTrigger = moodData.filter(entry => 
        entry.triggers && entry.triggers.includes(trigger.name)
      );
      
      if (daysWithTrigger.length > 0) {
        const avgMood = daysWithTrigger.reduce((sum, entry) => sum + entry.mood, 0) / daysWithTrigger.length;
        impactData[trigger.name] = {
          avgMood: avgMood,
          frequency: daysWithTrigger.length,
          impact: (5 - avgMood).toFixed(1) // Higher impact means more negative effect
        };
      }
    });
    
    return impactData;
  };

  const triggerImpact = calculateTriggerImpact();

  // Prepare data for the impact chart
  const impactChartData = {
    labels: Object.keys(triggerImpact),
    datasets: [
      {
        label: 'Average Mood Score',
        data: Object.values(triggerImpact).map(data => data.avgMood),
        backgroundColor: Object.values(triggerImpact).map(data => {
          // Color based on impact (red for negative, green for positive)
          const impact = data.avgMood;
          if (impact <= 2) return 'rgba(255, 82, 82, 0.7)';
          if (impact <= 3) return 'rgba(255, 183, 77, 0.7)';
          if (impact <= 4) return 'rgba(174, 213, 129, 0.7)';
          return 'rgba(76, 175, 80, 0.7)';
        }),
        borderColor: 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1
      }
    ]
  };

  const impactChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Average Mood by Trigger',
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const triggerName = context.label;
            const impact = triggerImpact[triggerName];
            return [
              `Avg Mood: ${impact.avgMood.toFixed(1)}/5`,
              `Frequency: ${impact.frequency} days`,
              `Impact Score: ${impact.impact}`
            ];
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

  // Prepare data for scatter plot (mood vs frequency)
  const scatterData = {
    datasets: [
      {
        label: 'Trigger Impact',
        data: Object.keys(triggerImpact).map(trigger => ({
          x: triggerImpact[trigger].frequency,
          y: triggerImpact[trigger].avgMood,
          trigger: trigger,
          impact: triggerImpact[trigger].impact
        })),
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        pointRadius: 8,
        pointHoverRadius: 10
      }
    ]
  };

  const scatterOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Mood vs Trigger Frequency',
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const point = context.raw;
            return [
              `Trigger: ${point.trigger}`,
              `Avg Mood: ${point.y.toFixed(1)}/5`,
              `Frequency: ${point.x} days`,
              `Impact: ${point.impact}`
            ];
          }
        }
      }
    },
    scales: {
      y: {
        title: {
          display: true,
          text: 'Average Mood'
        },
        min: 1,
        max: 5
      },
      x: {
        title: {
          display: true,
          text: 'Frequency (days)'
        }
      }
    }
  };

  // Add new trigger
  const handleAddTrigger = () => {
    if (newTrigger.name.trim() === '') return;
    
    const newTriggerObj = {
      id: triggers.length + 1,
      name: newTrigger.name,
      type: newTrigger.type,
      impact: newTrigger.impact,
      count: 0
    };
    
    setTriggers([...triggers, newTriggerObj]);
    setShowAddTrigger(false);
    setNewTrigger({
      name: '',
      type: 'event',
      impact: 3,
      description: ''
    });
    
    // Save to localStorage
    localStorage.setItem('moodTriggers', JSON.stringify([...triggers, newTriggerObj]));
  };

  // Get days affected by selected trigger
  const getDaysWithTrigger = () => {
    if (!selectedTrigger) return [];
    
    return moodData.filter(entry => 
      entry.triggers && entry.triggers.includes(selectedTrigger)
    );
  };

  return (
    <div className="mood-triggers">
      <div className="triggers-header">
        <h2>Mood Triggers Tracking</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddTrigger(true)}
        >
          + Add New Trigger
        </button>
      </div>
      
      <p className="triggers-description">
        Track what events, situations, or factors influence your mood. Identifying patterns can help you
        better manage your emotional well-being.
      </p>
      
      <div className="charts-container">
        <div className="chart-wrapper">
          <Bar data={impactChartData} options={impactChartOptions} />
        </div>
        
        <div className="chart-wrapper">
          <Scatter data={scatterData} options={scatterOptions} />
        </div>
      </div>
      
      <div className="triggers-list">
        <h3>Your Mood Triggers</h3>
        <div className="trigger-cards">
          {triggers.map(trigger => (
            <div 
              key={trigger.id} 
              className={`trigger-card ${selectedTrigger === trigger.name ? 'selected' : ''}`}
              onClick={() => setSelectedTrigger(trigger.name)}
            >
              <div className="trigger-name">{trigger.name}</div>
              <div className="trigger-type">{trigger.type}</div>
              <div className="trigger-stats">
                <span className="frequency">{trigger.count || 0} occurrences</span>
                {triggerImpact[trigger.name] && (
                  <span className="impact">Avg mood: {triggerImpact[trigger.name].avgMood.toFixed(1)}/5</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {selectedTrigger && (
        <div className="trigger-details">
          <h3>Details for: {selectedTrigger}</h3>
          <div className="days-list">
            {getDaysWithTrigger().map((day, index) => (
              <div key={index} className="day-item">
                <div className="day-date">{new Date(day.date).toLocaleDateString()}</div>
                <div className={`day-mood mood-${day.mood}`}>
                  {['Very Sad', 'Sad', 'Neutral', 'Good', 'Very Good'][day.mood - 1]}
                </div>
                {day.note && <div className="day-note">{day.note}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {showAddTrigger && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Add New Mood Trigger</h3>
            
            <div className="form-group">
              <label>Trigger Name</label>
              <input
                type="text"
                value={newTrigger.name}
                onChange={(e) => setNewTrigger({...newTrigger, name: e.target.value})}
                placeholder="e.g., Work deadline, Argument, Good news"
              />
            </div>
            
            <div className="form-group">
              <label>Trigger Type</label>
              <select
                value={newTrigger.type}
                onChange={(e) => setNewTrigger({...newTrigger, type: e.target.value})}
              >
                <option value="event">Event/Situation</option>
                <option value="factor">Lifestyle Factor</option>
                <option value="person">Person</option>
                <option value="thought">Thought Pattern</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Typical Impact on Mood (1 = Very Negative, 5 = Very Positive)</label>
              <div className="impact-slider">
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={newTrigger.impact}
                  onChange={(e) => setNewTrigger({...newTrigger, impact: parseInt(e.target.value)})}
                />
                <div className="impact-labels">
                  <span>Very Negative</span>
                  <span>Neutral</span>
                  <span>Very Positive</span>
                </div>
                <div className="impact-value">{newTrigger.impact}/5</div>
              </div>
            </div>
            
            <div className="form-group">
              <label>Description (Optional)</label>
              <textarea
                value={newTrigger.description}
                onChange={(e) => setNewTrigger({...newTrigger, description: e.target.value})}
                placeholder="Describe this trigger in more detail..."
                rows="3"
              />
            </div>
            
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowAddTrigger(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleAddTrigger}>
                Add Trigger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MoodTriggers;