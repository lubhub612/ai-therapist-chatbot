import React from 'react';
import './MoodTracker.css';

const MoodTracker = ({ currentMood, moodOptions, onMoodSelect, moodHistory }) => {
  // Mood history chart component
  const MoodHistoryChart = () => {
    if (moodHistory.length === 0) {
      return <div className="no-data">No mood data yet. Select a mood to start tracking!</div>;
    }

    return (
      <div className="mood-chart">
        <h3>Your Mood History</h3>
        <div className="chart-bars">
          {moodHistory.slice(-7).map((entry, index) => (
            <div key={index} className="chart-bar">
              <div 
                className="bar" 
                style={{ 
                  height: `${(entry.mood + 1) * 20}px`,
                  backgroundColor: moodOptions[entry.mood].color
                }}
              ></div>
              <div className="bar-label">{entry.date}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="mood-tracker">
      <div className="section-title">How are you feeling today?</div>
      <div className="mood-options">
        {moodOptions.map((mood, index) => (
          <div 
            key={index}
            className={`mood-option mood-${index+1}`}
            onClick={() => onMoodSelect(index)}
            title={mood.label}
            style={{ backgroundColor: mood.color }}
          ></div>
        ))}
      </div>
      {currentMood !== null && (
        <div className="selected-mood">
          Selected: {moodOptions[currentMood].label}
        </div>
      )}
      
      <div className="mood-history">
        <MoodHistoryChart />
      </div>
    </div>
  );
};

export default MoodTracker;