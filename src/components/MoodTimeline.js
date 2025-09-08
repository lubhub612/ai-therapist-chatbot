import React, { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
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
  TimeScale,
  Filler
} from 'chart.js';
import 'chartjs-adapter-date-fns';
import './MoodTimeline.css';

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
  TimeScale,
  Filler
);

const MoodTimeline = () => {
  const [timeRange, setTimeRange] = useState('week'); // 'week' or 'month'
  const [moodData, setMoodData] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Sample mood data - in a real app, this would come from your database
  const generateSampleData = () => {
    const data = [];
    const today = new Date();
    
    // Generate data for the last 30 days
    for (let i = 30; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Skip some days to simulate incomplete data
      if (Math.random() > 0.2) {
        data.push({
          date: date.toISOString().split('T')[0],
          mood: Math.floor(Math.random() * 5) + 1, // 1-5 mood scale
          note: Math.random() > 0.7 ? 'Felt good today' : null
        });
      }
    }
    
    return data;
  };

  // Load mood data on component mount
  useEffect(() => {
    // In a real app, you would fetch this from an API or localStorage
    const savedData = localStorage.getItem('moodData');
    
    if (savedData) {
      setMoodData(JSON.parse(savedData));
    } else {
      const sampleData = generateSampleData();
      setMoodData(sampleData);
      localStorage.setItem('moodData', JSON.stringify(sampleData));
    }
  }, []);

  // Filter data based on selected time range
  const filteredData = moodData.filter(entry => {
    const entryDate = new Date(entry.date);
    const now = new Date();
    
    if (timeRange === 'week') {
      const oneWeekAgo = new Date(now);
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return entryDate >= oneWeekAgo;
    } else {
      const oneMonthAgo = new Date(now);
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      return entryDate >= oneMonthAgo;
    }
  });

  // Prepare data for the chart
  const chartData = {
    labels: filteredData.map(entry => {
      const date = new Date(entry.date);
      return timeRange === 'week' 
        ? date.toLocaleDateString('en-US', { weekday: 'short' })
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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
        pointRadius: 6,
        pointHoverRadius: 8
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Mood Timeline - ${timeRange === 'week' ? 'Last 7 Days' : 'Last 30 Days'}`,
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.raw;
            const moodLabels = ['Very Sad', 'Sad', 'Neutral', 'Good', 'Very Good'];
            return `Mood: ${moodLabels[value - 1]} (${value}/5)`;
          },
          afterLabel: (context) => {
            const index = context.dataIndex;
            const note = filteredData[index].note;
            return note ? `Note: ${note}` : null;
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

  // Calendar view for mood
  const renderCalendar = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    
    // Get first day of month and number of days in month
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    // Create calendar grid
    const calendar = [];
    const startDay = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startDay; i++) {
      calendar.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }
    
    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const moodEntry = moodData.find(entry => entry.date === dateStr);
      
      let moodClass = '';
      if (moodEntry) {
        moodClass = `mood-${moodEntry.mood}`;
      }
      
      const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
      
      calendar.push(
        <div 
          key={`day-${day}`} 
          className={`calendar-day ${moodClass} ${isToday ? 'today' : ''}`}
          onClick={() => setSelectedDate(new Date(year, month, day))}
        >
          {day}
          {moodEntry && <div className="mood-dot"></div>}
        </div>
      );
    }
    
    return calendar;
  };

  // Get selected date details
  const selectedDateStr = selectedDate.toISOString().split('T')[0];
  const selectedMood = moodData.find(entry => entry.date === selectedDateStr);

  return (
    <div className="mood-timeline">
      <div className="timeline-header">
        <h2>Mood Timeline</h2>
        <div className="time-range-selector">
          <button 
            className={timeRange === 'week' ? 'active' : ''}
            onClick={() => setTimeRange('week')}
          >
            Weekly
          </button>
          <button 
            className={timeRange === 'month' ? 'active' : ''}
            onClick={() => setTimeRange('month')}
          >
            Monthly
          </button>
        </div>
      </div>
      
      <div className="chart-container">
        <Line data={chartData} options={chartOptions} />
      </div>
      
      <div className="mood-calendar">
        <h3>Mood Calendar - {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
        <div className="calendar-weekdays">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>
        <div className="calendar-grid">
          {renderCalendar()}
        </div>
        
        <div className="mood-legend">
          <div className="legend-item">
            <span className="color-dot mood-1"></span>
            <span>Very Sad</span>
          </div>
          <div className="legend-item">
            <span className="color-dot mood-2"></span>
            <span>Sad</span>
          </div>
          <div className="legend-item">
            <span className="color-dot mood-3"></span>
            <span>Neutral</span>
          </div>
          <div className="legend-item">
            <span className="color-dot mood-4"></span>
            <span>Good</span>
          </div>
          <div className="legend-item">
            <span className="color-dot mood-5"></span>
            <span>Very Good</span>
          </div>
        </div>
      </div>
      
      {selectedMood && (
        <div className="selected-date-details">
          <h3>Mood on {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
          <div className="mood-detail">
            <div className={`mood-level mood-${selectedMood.mood}`}>
              {['Very Sad', 'Sad', 'Neutral', 'Good', 'Very Good'][selectedMood.mood - 1]}
            </div>
            {selectedMood.note && (
              <div className="mood-note">
                <p>{selectedMood.note}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MoodTimeline;