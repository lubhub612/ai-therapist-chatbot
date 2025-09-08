import React, { useState, useEffect } from 'react';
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
import './JournalSearch.css';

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

const JournalSearch = () => {
  const [journalEntries, setJournalEntries] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilters, setSearchFilters] = useState({
    tags: [],
    categories: [],
    dateRange: { start: '', end: '' },
    mood: null
  });
  const [searchResults, setSearchResults] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [searchStats, setSearchStats] = useState({});

  // Sample journal entries
  const generateSampleEntries = () => {
    return [
      {
        id: 1,
        date: '2023-06-15',
        content: 'Today I felt grateful for the support of my friends. We had a great time at the park enjoying the sunny weather.',
        mood: 4,
        tags: ['gratitude', 'relationships', 'outdoors'],
        category: 'Personal Growth'
      },
      {
        id: 2,
        date: '2023-06-16',
        content: 'Struggled with anxiety about the upcoming presentation at work. Need to practice more and prepare better.',
        mood: 2,
        tags: ['anxiety', 'work', 'stress'],
        category: 'Challenges'
      },
      {
        id: 3,
        date: '2023-06-17',
        content: 'Completed my project successfully! Received positive feedback from my manager and the entire team.',
        mood: 5,
        tags: ['achievement', 'work', 'success'],
        category: 'Celebrations'
      },
      {
        id: 4,
        date: '2023-06-18',
        content: 'Had a difficult conversation with my partner but we worked through it together. Communication is key.',
        mood: 3,
        tags: ['relationships', 'communication'],
        category: 'Relationships'
      },
      {
        id: 5,
        date: '2023-06-19',
        content: 'Started a new exercise routine. Feeling good about taking care of my health and wellbeing.',
        mood: 4,
        tags: ['health', 'exercise', 'wellbeing'],
        category: 'Health & Wellness'
      },
      {
        id: 6,
        date: '2023-06-20',
        content: 'Feeling overwhelmed with all the tasks I need to complete. Need to prioritize and focus on one thing at a time.',
        mood: 2,
        tags: ['stress', 'work', 'overwhelm'],
        category: 'Challenges'
      },
      {
        id: 7,
        date: '2023-06-21',
        content: 'Beautiful day spent hiking in the mountains. The fresh air and nature helped clear my mind.',
        mood: 5,
        tags: ['outdoors', 'nature', 'mindfulness'],
        category: 'Personal Growth'
      },
      {
        id: 8,
        date: '2023-06-22',
        content: 'Productive day at work. Finished all my tasks ahead of schedule and helped a colleague with their project.',
        mood: 4,
        tags: ['work', 'productivity', 'achievement'],
        category: 'Career'
      }
    ];
  };

  // Extract all unique tags and categories from entries
  const extractMetadata = (entries) => {
    const tags = new Set();
    const categories = new Set();
    
    entries.forEach(entry => {
      if (entry.tags) {
        entry.tags.forEach(tag => tags.add(tag));
      }
      if (entry.category) {
        categories.add(entry.category);
      }
    });
    
    return {
      tags: Array.from(tags).sort(),
      categories: Array.from(categories).sort()
    };
  };

  // Load data on component mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('journalEntriesSearch');
    
    if (savedEntries) {
      const entries = JSON.parse(savedEntries);
      setJournalEntries(entries);
    } else {
      const sampleEntries = generateSampleEntries();
      setJournalEntries(sampleEntries);
      localStorage.setItem('journalEntriesSearch', JSON.stringify(sampleEntries));
    }
  }, []);

  // Perform search when query or filters change
  useEffect(() => {
    if (!searchQuery && 
        searchFilters.tags.length === 0 && 
        searchFilters.categories.length === 0 && 
        !searchFilters.dateRange.start && 
        !searchFilters.dateRange.end && 
        !searchFilters.mood) {
      setSearchResults([]);
      setSearchStats({});
      return;
    }

    const results = journalEntries.filter(entry => {
      // Text search
      let matchesText = true;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        matchesText = entry.content.toLowerCase().includes(query) || 
                     (entry.tags && entry.tags.some(tag => tag.toLowerCase().includes(query))) ||
                     (entry.category && entry.category.toLowerCase().includes(query));
      }

      // Tag filter
      let matchesTags = true;
      if (searchFilters.tags.length > 0) {
        matchesTags = searchFilters.tags.some(filterTag => 
          entry.tags && entry.tags.includes(filterTag)
        );
      }

      // Category filter
      let matchesCategories = true;
      if (searchFilters.categories.length > 0) {
        matchesCategories = searchFilters.categories.includes(entry.category);
      }

      // Date range filter
      let matchesDate = true;
      if (searchFilters.dateRange.start) {
        matchesDate = matchesDate && entry.date >= searchFilters.dateRange.start;
      }
      if (searchFilters.dateRange.end) {
        matchesDate = matchesDate && entry.date <= searchFilters.dateRange.end;
      }

      // Mood filter
      let matchesMood = true;
      if (searchFilters.mood) {
        matchesMood = entry.mood === parseInt(searchFilters.mood);
      }

      return matchesText && matchesTags && matchesCategories && matchesDate && matchesMood;
    });

    setSearchResults(results);
    
    // Calculate search statistics
    const stats = {
      totalEntries: journalEntries.length,
      resultsCount: results.length,
      moodDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      categoryDistribution: {},
      tagDistribution: {}
    };
    
    results.forEach(entry => {
      // Mood distribution
      stats.moodDistribution[entry.mood]++;
      
      // Category distribution
      if (entry.category) {
        stats.categoryDistribution[entry.category] = (stats.categoryDistribution[entry.category] || 0) + 1;
      }
      
      // Tag distribution
      if (entry.tags) {
        entry.tags.forEach(tag => {
          stats.tagDistribution[tag] = (stats.tagDistribution[tag] || 0) + 1;
        });
      }
    });
    
    setSearchStats(stats);
  }, [searchQuery, searchFilters, journalEntries]);

  // Handle tag filter change
  const handleTagFilter = (tag) => {
    setSearchFilters(prev => {
      const newTags = prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag];
      
      return { ...prev, tags: newTags };
    });
  };

  // Handle category filter change
  const handleCategoryFilter = (category) => {
    setSearchFilters(prev => {
      const newCategories = prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category];
      
      return { ...prev, categories: newCategories };
    });
  };

  // Handle date range change
  const handleDateRangeChange = (type, value) => {
    setSearchFilters(prev => ({
      ...prev,
      dateRange: { ...prev.dateRange, [type]: value }
    }));
  };

  // Handle mood filter change
  const handleMoodFilter = (mood) => {
    setSearchFilters(prev => ({
      ...prev,
      mood: prev.mood === mood ? null : mood
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setSearchFilters({
      tags: [],
      categories: [],
      dateRange: { start: '', end: '' },
      mood: null
    });
  };

  // Get mood label
  const getMoodLabel = (moodValue) => {
    const moodLabels = ['Very Sad', 'Sad', 'Neutral', 'Good', 'Very Good'];
    return moodLabels[moodValue - 1] || 'Unknown';
  };

  // Prepare data for search results chart
  const resultsChartData = {
    labels: ['Mood 1', 'Mood 2', 'Mood 3', 'Mood 4', 'Mood 5'],
    datasets: [
      {
        label: 'Mood Distribution in Results',
        data: [
          searchStats.moodDistribution?.[1] || 0,
          searchStats.moodDistribution?.[2] || 0,
          searchStats.moodDistribution?.[3] || 0,
          searchStats.moodDistribution?.[4] || 0,
          searchStats.moodDistribution?.[5] || 0
        ],
        backgroundColor: [
          'rgba(255, 82, 82, 0.7)',
          'rgba(255, 183, 77, 0.7)',
          'rgba(255, 241, 118, 0.7)',
          'rgba(174, 213, 129, 0.7)',
          'rgba(76, 175, 80, 0.7)'
        ],
        borderColor: [
          'rgb(255, 82, 82)',
          'rgb(255, 183, 77)',
          'rgb(255, 241, 118)',
          'rgb(174, 213, 129)',
          'rgb(76, 175, 80)'
        ],
        borderWidth: 1
      }
    ]
  };

  const resultsChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Mood Distribution in Search Results',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  const metadata = extractMetadata(journalEntries);

  return (
    <div className="journal-search">
      <div className="search-header">
        <h2>Journal Search</h2>
        <p>Search through your past journal entries by content, tags, categories, and dates.</p>
      </div>
      
      <div className="search-container">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search journal entries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button 
            className="btn btn-primary"
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
          <button 
            className="btn btn-secondary"
            onClick={clearFilters}
            disabled={!searchQuery && 
                     searchFilters.tags.length === 0 && 
                     searchFilters.categories.length === 0 && 
                     !searchFilters.dateRange.start && 
                     !searchFilters.dateRange.end && 
                     !searchFilters.mood}
          >
            Clear All
          </button>
        </div>
        
        {showFilters && (
          <div className="search-filters">
            <div className="filter-group">
              <h4>Tags</h4>
              <div className="filter-items">
                {metadata.tags.map(tag => (
                  <button
                    key={tag}
                    className={`filter-item ${searchFilters.tags.includes(tag) ? 'active' : ''}`}
                    onClick={() => handleTagFilter(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="filter-group">
              <h4>Categories</h4>
              <div className="filter-items">
                {metadata.categories.map(category => (
                  <button
                    key={category}
                    className={`filter-item ${searchFilters.categories.includes(category) ? 'active' : ''}`}
                    onClick={() => handleCategoryFilter(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="filter-group">
              <h4>Date Range</h4>
              <div className="date-range">
                <input
                  type="date"
                  value={searchFilters.dateRange.start}
                  onChange={(e) => handleDateRangeChange('start', e.target.value)}
                  placeholder="Start date"
                />
                <span>to</span>
                <input
                  type="date"
                  value={searchFilters.dateRange.end}
                  onChange={(e) => handleDateRangeChange('end', e.target.value)}
                  placeholder="End date"
                />
              </div>
            </div>
            
            <div className="filter-group">
              <h4>Mood</h4>
              <div className="mood-filters">
                {[1, 2, 3, 4, 5].map(mood => (
                  <button
                    key={mood}
                    className={`mood-filter mood-${mood} ${searchFilters.mood === mood ? 'active' : ''}`}
                    onClick={() => handleMoodFilter(mood)}
                    title={getMoodLabel(mood)}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {searchStats.resultsCount > 0 && (
        <div className="search-results-info">
          <h3>Found {searchStats.resultsCount} result{searchStats.resultsCount !== 1 ? 's' : ''}</h3>
          
          <div className="search-stats">
            <div className="stat">
              <span className="stat-value">{searchStats.resultsCount}</span>
              <span className="stat-label">Matches</span>
            </div>
            <div className="stat">
              <span className="stat-value">{searchStats.totalEntries}</span>
              <span className="stat-label">Total Entries</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {Math.round((searchStats.resultsCount / searchStats.totalEntries) * 100)}%
              </span>
              <span className="stat-label">Of Journal</span>
            </div>
          </div>
          
          {searchStats.resultsCount > 1 && (
            <div className="results-chart">
              <Bar data={resultsChartData} options={resultsChartOptions} />
            </div>
          )}
        </div>
      )}
      
      <div className="search-results">
        {searchResults.length === 0 && (searchQuery || searchFilters.tags.length > 0 || 
          searchFilters.categories.length > 0 || searchFilters.dateRange.start || 
          searchFilters.dateRange.end || searchFilters.mood) ? (
          <div className="no-results">
            <p>No journal entries match your search criteria.</p>
            <button className="btn btn-primary" onClick={clearFilters}>
              Clear Search
            </button>
          </div>
        ) : searchResults.length > 0 ? (
          <div className="results-list">
            {searchResults.map(entry => (
              <div key={entry.id} className="search-result">
                <div className="result-header">
                  <div className="result-date">
                    {new Date(entry.date).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className={`result-mood mood-${entry.mood}`}>
                    {getMoodLabel(entry.mood)}
                  </div>
                </div>
                
                <div className="result-content">
                  {searchQuery ? (
                    <div>
                      {entry.content.split(new RegExp(`(${searchQuery})`, 'gi')).map((part, i) => 
                        part.toLowerCase() === searchQuery.toLowerCase() ? 
                          <mark key={i}>{part}</mark> : part
                      )}
                    </div>
                  ) : (
                    <div>{entry.content}</div>
                  )}
                </div>
                
                <div className="result-metadata">
                  {entry.category && (
                    <div className="result-category">
                      <span className="category-badge">{entry.category}</span>
                    </div>
                  )}
                  
                  {entry.tags && entry.tags.length > 0 && (
                    <div className="result-tags">
                      {entry.tags.map(tag => (
                        <span 
                          key={tag} 
                          className={`tag-badge ${searchFilters.tags.includes(tag) ? 'highlighted' : ''}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="search-placeholder">
            <h3>Start searching your journal</h3>
            <p>Enter keywords in the search bar or use filters to find specific entries.</p>
            <div className="search-tips">
              <h4>Search Tips:</h4>
              <ul>
                <li>Search for specific words or phrases in your journal content</li>
                <li>Filter by tags to find entries about specific topics</li>
                <li>Use categories to explore entries by theme</li>
                <li>Set a date range to find entries from a specific period</li>
                <li>Filter by mood to find entries from when you felt a certain way</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JournalSearch;