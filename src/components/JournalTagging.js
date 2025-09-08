import React, { useState, useEffect } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import './JournalTagging.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const JournalTagging = () => {
  const [journalEntries, setJournalEntries] = useState([]);
  const [tags, setTags] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filterTag, setFilterTag] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showTagManager, setShowTagManager] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [newTag, setNewTag] = useState({ name: '', color: '#4fc3f7' });
  const [newCategory, setNewCategory] = useState({ name: '', color: '#4fc3f7' });

  // Default tags and categories
  const defaultTags = [
    { id: 1, name: 'gratitude', color: '#4caf50', count: 0 },
    { id: 2, name: 'anxiety', color: '#ff5252', count: 0 },
    { id: 3, name: 'achievement', color: '#ffb74d', count: 0 },
    { id: 4, name: 'relationships', color: '#ba68c8', count: 0 },
    { id: 5, name: 'work', color: '#64b5f6', count: 0 },
    { id: 6, name: 'health', color: '#4db6ac', count: 0 }
  ];

  const defaultCategories = [
    { id: 1, name: 'Personal Growth', color: '#4caf50', count: 0 },
    { id: 2, name: 'Challenges', color: '#ff5252', count: 0 },
    { id: 3, name: 'Celebrations', color: '#ffb74d', count: 0 },
    { id: 4, name: 'Relationships', color: '#ba68c8', count: 0 },
    { id: 5, name: 'Career', color: '#64b5f6', count: 0 },
    { id: 6, name: 'Health & Wellness', color: '#4db6ac', count: 0 }
  ];

  // Sample journal entries
  const generateSampleEntries = () => {
    return [
      {
        id: 1,
        date: '2023-06-15',
        content: 'Today I felt grateful for the support of my friends. We had a great time at the park.',
        mood: 4,
        tags: ['gratitude', 'relationships'],
        category: 'Personal Growth'
      },
      {
        id: 2,
        date: '2023-06-16',
        content: 'Struggled with anxiety about the upcoming presentation at work. Need to practice more.',
        mood: 2,
        tags: ['anxiety', 'work'],
        category: 'Challenges'
      },
      {
        id: 3,
        date: '2023-06-17',
        content: 'Completed my project successfully! Received positive feedback from my manager.',
        mood: 5,
        tags: ['achievement', 'work'],
        category: 'Celebrations'
      },
      {
        id: 4,
        date: '2023-06-18',
        content: 'Had a difficult conversation with my partner but we worked through it together.',
        mood: 3,
        tags: ['relationships'],
        category: 'Relationships'
      },
      {
        id: 5,
        date: '2023-06-19',
        content: 'Started a new exercise routine. Feeling good about taking care of my health.',
        mood: 4,
        tags: ['health'],
        category: 'Health & Wellness'
      }
    ];
  };

  // Load data on component mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('journalEntries');
    const savedTags = localStorage.getItem('journalTags');
    const savedCategories = localStorage.getItem('journalCategories');
    
    if (savedEntries && savedTags && savedCategories) {
      setJournalEntries(JSON.parse(savedEntries));
      setTags(JSON.parse(savedTags));
      setCategories(JSON.parse(savedCategories));
    } else {
      const sampleEntries = generateSampleEntries();
      setJournalEntries(sampleEntries);
      setTags(defaultTags);
      setCategories(defaultCategories);
      
      // Update counts
      updateTagCounts(sampleEntries, defaultTags);
      updateCategoryCounts(sampleEntries, defaultCategories);
    }
  }, []);

  // Update tag counts based on journal entries
  const updateTagCounts = (entries, tagList) => {
    const updatedTags = tagList.map(tag => {
      const count = entries.filter(entry => 
        entry.tags && entry.tags.includes(tag.name)
      ).length;
      return { ...tag, count };
    });
    setTags(updatedTags);
    localStorage.setItem('journalTags', JSON.stringify(updatedTags));
  };

  // Update category counts based on journal entries
  const updateCategoryCounts = (entries, categoryList) => {
    const updatedCategories = categoryList.map(category => {
      const count = entries.filter(entry => 
        entry.category === category.name
      ).length;
      return { ...category, count };
    });
    setCategories(updatedCategories);
    localStorage.setItem('journalCategories', JSON.stringify(updatedCategories));
  };

  // Add new tag
  const handleAddTag = () => {
    if (newTag.name.trim() === '') return;
    
    const newTagObj = {
      id: tags.length + 1,
      name: newTag.name.toLowerCase(),
      color: newTag.color,
      count: 0
    };
    
    const updatedTags = [...tags, newTagObj];
    setTags(updatedTags);
    setNewTag({ name: '', color: '#4fc3f7' });
    localStorage.setItem('journalTags', JSON.stringify(updatedTags));
  };

  // Add new category
  const handleAddCategory = () => {
    if (newCategory.name.trim() === '') return;
    
    const newCategoryObj = {
      id: categories.length + 1,
      name: newCategory.name,
      color: newCategory.color,
      count: 0
    };
    
    const updatedCategories = [...categories, newCategoryObj];
    setCategories(updatedCategories);
    setNewCategory({ name: '', color: '#4fc3f7' });
    localStorage.setItem('journalCategories', JSON.stringify(updatedCategories));
  };

  // Filtered journal entries
  const filteredEntries = journalEntries.filter(entry => {
    const matchesTag = !filterTag || (entry.tags && entry.tags.includes(filterTag));
    const matchesCategory = !filterCategory || entry.category === filterCategory;
    return matchesTag && matchesCategory;
  });

  // Prepare data for tag usage chart
  const tagChartData = {
    labels: tags.map(tag => tag.name),
    datasets: [
      {
        label: 'Tag Usage',
        data: tags.map(tag => tag.count),
        backgroundColor: tags.map(tag => tag.color),
        borderColor: tags.map(tag => tag.color),
        borderWidth: 1
      }
    ]
  };

  const tagChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Journal Tags Usage',
      },
    }
  };

  // Prepare data for category distribution chart
  const categoryChartData = {
    labels: categories.map(cat => cat.name),
    datasets: [
      {
        label: 'Entries by Category',
        data: categories.map(cat => cat.count),
        backgroundColor: categories.map(cat => cat.color),
        borderColor: categories.map(cat => cat.color),
        borderWidth: 1
      }
    ]
  };

  const categoryChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Journal Entries by Category',
      },
    }
  };

  // Get mood label
  const getMoodLabel = (moodValue) => {
    const moodLabels = ['Very Sad', 'Sad', 'Neutral', 'Good', 'Very Good'];
    return moodLabels[moodValue - 1] || 'Unknown';
  };

  return (
    <div className="journal-tagging">
      <div className="tagging-header">
        <h2>Journal Tagging & Categorization</h2>
        <p>Organize your journal entries with tags and categories for better reflection and analysis.</p>
      </div>
      
      <div className="tagging-controls">
        <div className="filter-section">
          <div className="filter-group">
            <label>Filter by Tag:</label>
            <select 
              value={filterTag} 
              onChange={(e) => setFilterTag(e.target.value)}
            >
              <option value="">All Tags</option>
              {tags.map(tag => (
                <option key={tag.id} value={tag.name}>{tag.name}</option>
              ))}
            </select>
          </div>
          
          <div className="filter-group">
            <label>Filter by Category:</label>
            <select 
              value={filterCategory} 
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          
          <button 
            className="btn btn-secondary"
            onClick={() => { setFilterTag(''); setFilterCategory(''); }}
          >
            Clear Filters
          </button>
        </div>
        
        <div className="management-buttons">
          <button 
            className="btn btn-primary"
            onClick={() => setShowTagManager(true)}
          >
            Manage Tags
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => setShowCategoryManager(true)}
          >
            Manage Categories
          </button>
        </div>
      </div>
      
      <div className="charts-container">
        <div className="chart-wrapper">
          <Bar data={tagChartData} options={tagChartOptions} />
        </div>
        
        <div className="chart-wrapper">
          <Doughnut data={categoryChartData} options={categoryChartOptions} />
        </div>
      </div>
      
      <div className="journal-entries">
        <h3>
          {filterTag || filterCategory ? 'Filtered Journal Entries' : 'All Journal Entries'}
          {filterTag && `: Tagged with "${filterTag}"`}
          {filterCategory && `: Category "${filterCategory}"`}
        </h3>
        
        {filteredEntries.length === 0 ? (
          <div className="no-entries">
            <p>No journal entries match your filters.</p>
          </div>
        ) : (
          <div className="entries-list">
            {filteredEntries.map(entry => (
              <div key={entry.id} className="journal-entry">
                <div className="entry-header">
                  <div className="entry-date">
                    {new Date(entry.date).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className={`entry-mood mood-${entry.mood}`}>
                    {getMoodLabel(entry.mood)}
                  </div>
                </div>
                
                <div className="entry-content">
                  {entry.content}
                </div>
                
                <div className="entry-metadata">
                  {entry.category && (
                    <div className="entry-category">
                      <span 
                        className="category-badge"
                        style={{ 
                          backgroundColor: categories.find(c => c.name === entry.category)?.color || '#ccc',
                          color: 'white'
                        }}
                      >
                        {entry.category}
                      </span>
                    </div>
                  )}
                  
                  {entry.tags && entry.tags.length > 0 && (
                    <div className="entry-tags">
                      {entry.tags.map(tag => (
                        <span 
                          key={tag} 
                          className="tag-badge"
                          style={{ 
                            backgroundColor: tags.find(t => t.name === tag)?.color || '#ccc',
                            color: 'white'
                          }}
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
        )}
      </div>
      
      {/* Tag Manager Modal */}
      {showTagManager && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Manage Tags</h3>
            
            <div className="tag-list">
              {tags.map(tag => (
                <div key={tag.id} className="tag-item">
                  <span 
                    className="tag-color"
                    style={{ backgroundColor: tag.color }}
                  ></span>
                  <span className="tag-name">{tag.name}</span>
                  <span className="tag-count">{tag.count} entries</span>
                </div>
              ))}
            </div>
            
            <div className="add-tag-form">
              <h4>Add New Tag</h4>
              <div className="form-group">
                <input
                  type="text"
                  value={newTag.name}
                  onChange={(e) => setNewTag({...newTag, name: e.target.value})}
                  placeholder="Tag name"
                />
                <input
                  type="color"
                  value={newTag.color}
                  onChange={(e) => setNewTag({...newTag, color: e.target.value})}
                />
                <button className="btn btn-primary" onClick={handleAddTag}>
                  Add Tag
                </button>
              </div>
            </div>
            
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowTagManager(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Category Manager Modal */}
      {showCategoryManager && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Manage Categories</h3>
            
            <div className="category-list">
              {categories.map(category => (
                <div key={category.id} className="category-item">
                  <span 
                    className="category-color"
                    style={{ backgroundColor: category.color }}
                  ></span>
                  <span className="category-name">{category.name}</span>
                  <span className="category-count">{category.count} entries</span>
                </div>
              ))}
            </div>
            
            <div className="add-category-form">
              <h4>Add New Category</h4>
              <div className="form-group">
                <input
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                  placeholder="Category name"
                />
                <input
                  type="color"
                  value={newCategory.color}
                  onChange={(e) => setNewCategory({...newCategory, color: e.target.value})}
                />
                <button className="btn btn-primary" onClick={handleAddCategory}>
                  Add Category
                </button>
              </div>
            </div>
            
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCategoryManager(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JournalTagging;