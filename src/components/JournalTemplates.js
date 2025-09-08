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
import './JournalTemplates.css';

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

const JournalTemplates = () => {
  const [journalEntries, setJournalEntries] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [currentEntry, setCurrentEntry] = useState({
    id: null,
    date: new Date().toISOString().split('T')[0],
    title: '',
    content: '',
    mood: 3,
    tags: [],
    category: '',
    template: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Journal templates for different needs
  const defaultTemplates = [
    {
      id: 1,
      name: 'Daily Reflection',
      category: 'General',
      description: 'Reflect on your day with guided prompts',
      icon: '📅',
      color: '#4fc3f7',
      prompts: [
        'What was the highlight of your day?',
        'What challenged you today?',
        'What are you grateful for today?',
        'What did you learn today?',
        'How will you make tomorrow better?'
      ],
      structure: `<h2>Daily Reflection</h2>
      <p><strong>Today's Highlight:</strong> [Write about the best part of your day]</p>
      <p><strong>Challenges Faced:</strong> [What difficulties did you encounter?]</p>
      <p><strong>Gratitude:</strong> [What are you thankful for today?]</p>
      <p><strong>Lesson Learned:</strong> [What did you discover about yourself or the world?]</p>
      <p><strong>Tomorrow's Focus:</strong> [What will you prioritize tomorrow?]</p>`
    },
    {
      id: 2,
      name: 'Gratitude Journal',
      category: 'Wellness',
      description: 'Focus on the positive aspects of your life',
      icon: '🙏',
      color: '#4caf50',
      prompts: [
        'List three things you are grateful for',
        'Who made a positive impact on your day?',
        'What simple pleasure did you enjoy today?',
        'What personal strength are you thankful for?'
      ],
      structure: `<h2>Gratitude Journal</h2>
      <p><strong>Three Things I'm Grateful For:</strong></p>
      <ol>
        <li>[First thing]</li>
        <li>[Second thing]</li>
        <li>[Third thing]</li>
      </ol>
      <p><strong>Person Who Made a Difference:</strong> [Who helped you or made you smile?]</p>
      <p><strong>Simple Pleasure:</strong> [What small thing brought you joy today?]</p>
      <p><strong>Personal Strength:</strong> [What quality of yours are you thankful for?]</p>`
    },
    {
      id: 3,
      name: 'Problem Solving',
      category: 'Productivity',
      description: 'Work through challenges methodically',
      icon: '🧩',
      color: '#ff9800',
      prompts: [
        'What problem are you facing?',
        'What have you tried so far?',
        'What are possible solutions?',
        'What is your action plan?'
      ],
      structure: `<h2>Problem Solving</h2>
      <p><strong>The Problem:</strong> [Clearly define the issue you're facing]</p>
      <p><strong>Attempted Solutions:</strong> [What have you tried already?]</p>
      <p><strong>Possible Approaches:</strong></p>
      <ul>
        <li>[Option 1]</li>
        <li>[Option 2]</li>
        <li>[Option 3]</li>
      </ul>
      <p><strong>Action Plan:</strong> [What specific steps will you take?]</p>
      <p><strong>Potential Obstacles:</strong> [What might get in your way?]</p>`
    },
    {
      id: 4,
      name: 'Mindfulness Check-in',
      category: 'Wellness',
      description: 'Connect with your present moment experience',
      icon: '🧘',
      color: '#9c27b0',
      prompts: [
        'What are you feeling in your body right now?',
        'What thoughts are present in your mind?',
        'What emotions are you experiencing?',
        'What do you notice in your environment?'
      ],
      structure: `<h2>Mindfulness Check-in</h2>
      <p><strong>Body Scan:</strong> [What physical sensations do you notice?]</p>
      <p><strong>Thoughts:</strong> [What thoughts are passing through your mind?]</p>
      <p><strong>Emotions:</strong> [What feelings are present?]</p>
      <p><strong>Environment:</strong> [What do you see, hear, smell, or feel around you?]</p>
      <p><strong>Breath Awareness:</strong> [Notice your breathing for a few moments]</p>`
    },
    {
      id: 5,
      name: 'Goal Setting',
      category: 'Productivity',
      description: 'Plan and track your personal goals',
      icon: '🎯',
      color: '#f44336',
      prompts: [
        'What goal do you want to achieve?',
        'Why is this goal important to you?',
        'What steps will you take?',
        'How will you measure progress?'
      ],
      structure: `<h2>Goal Setting</h2>
      <p><strong>Goal:</strong> [What do you want to accomplish?]</p>
      <p><strong>Why It Matters:</strong> [Why is this goal important to you?]</p>
      <p><strong>Action Steps:</strong></p>
      <ol>
        <li>[Step 1]</li>
        <li>[Step 2]</li>
        <li>[Step 3]</li>
      </ol>
      <p><strong>Timeline:</strong> [When will you complete each step?]</p>
      <p><strong>Success Metrics:</strong> [How will you know you've succeeded?]</p>`
    },
    {
      id: 6,
      name: 'Relationship Reflection',
      category: 'Relationships',
      description: 'Explore your connections with others',
      icon: '💞',
      color: '#e91e63',
      prompts: [
        'Which relationship needs attention?',
        'What do you appreciate about this person?',
        'How can you improve this relationship?',
        'What boundaries need to be set?'
      ],
      structure: `<h2>Relationship Reflection</h2>
      <p><strong>Relationship Focus:</strong> [Which relationship are you reflecting on?]</p>
      <p><strong>Appreciation:</strong> [What do you value about this person?]</p>
      <p><strong>Challenges:</strong> [What difficulties exist in this relationship?]</p>
      <p><strong>Improvement Ideas:</strong> [How can you strengthen this connection?]</p>
      <p><strong>Boundaries:</strong> [What boundaries would be healthy to set?]</p>`
    }
  ];

  // Sample journal entries
  const generateSampleEntries = () => {
    return [
      {
        id: 1,
        date: '2023-06-15',
        title: 'Daily Reflection',
        content: '<h2>Daily Reflection</h2><p><strong>Today\'s Highlight:</strong> Had a great meeting with my team where we solved a challenging problem together.</p><p><strong>Challenges Faced:</strong> Felt overwhelmed with my workload in the afternoon.</p><p><strong>Gratitude:</strong> Grateful for my colleague who brought me coffee when I was stressed.</p><p><strong>Lesson Learned:</strong> I work better after taking short breaks throughout the day.</p><p><strong>Tomorrow\'s Focus:</strong> I will use the Pomodoro technique to manage my time better.</p>',
        mood: 4,
        tags: ['work', 'gratitude', 'learning'],
        category: 'General',
        template: 'Daily Reflection'
      },
      {
        id: 2,
        date: '2023-06-14',
        title: 'Gratitude Practice',
        content: '<h2>Gratitude Journal</h2><p><strong>Three Things I\'m Grateful For:</strong></p><ol><li>My health and ability to exercise</li><li>The support of my friends</li><li>Having a job that challenges me</li></ol><p><strong>Person Who Made a Difference:</strong> My partner made me breakfast this morning.</p><p><strong>Simple Pleasure:</strong> Enjoying the sunshine during my walk.</p><p><strong>Personal Strength:</strong> I\'m thankful for my perseverance when facing difficulties.</p>',
        mood: 5,
        tags: ['gratitude', 'relationships', 'wellbeing'],
        category: 'Wellness',
        template: 'Gratitude Journal'
      }
    ];
  };

  // Load data on component mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('journalEntriesWithTemplates');
    const savedTemplates = localStorage.getItem('journalTemplates');
    
    if (savedEntries && savedTemplates) {
      setJournalEntries(JSON.parse(savedEntries));
      setTemplates(JSON.parse(savedTemplates));
    } else {
      const sampleEntries = generateSampleEntries();
      setJournalEntries(sampleEntries);
      setTemplates(defaultTemplates);
      
      localStorage.setItem('journalEntriesWithTemplates', JSON.stringify(sampleEntries));
      localStorage.setItem('journalTemplates', JSON.stringify(defaultTemplates));
    }
  }, []);

  // Apply template to editor
  const applyTemplate = (template) => {
    setSelectedTemplate(template);
    setCurrentEntry({
      ...currentEntry,
      title: template.name,
      content: template.structure,
      category: template.category,
      template: template.name
    });
  };

  // Save journal entry
  const handleSaveEntry = () => {
    if (!currentEntry.content.trim()) return;

    let updatedEntries;
    if (isEditing) {
      updatedEntries = journalEntries.map(entry => 
        entry.id === currentEntry.id ? currentEntry : entry
      );
    } else {
      const newEntry = {
        ...currentEntry,
        id: Date.now(),
        date: new Date().toISOString().split('T')[0]
      };
      updatedEntries = [...journalEntries, newEntry];
    }

    setJournalEntries(updatedEntries);
    localStorage.setItem('journalEntriesWithTemplates', JSON.stringify(updatedEntries));
    
    // Reset editor
    setCurrentEntry({
      id: null,
      date: new Date().toISOString().split('T')[0],
      title: '',
      content: '',
      mood: 3,
      tags: [],
      category: '',
      template: ''
    });
    setSelectedTemplate(null);
    setIsEditing(false);
  };

  // Handle editing an existing entry
  const handleEditEntry = (entry) => {
    setCurrentEntry(entry);
    setSelectedTemplate(templates.find(t => t.name === entry.template) || null);
    setIsEditing(true);
  };

  // Handle deleting an entry
  const handleDeleteEntry = (id) => {
    const updatedEntries = journalEntries.filter(entry => entry.id !== id);
    setJournalEntries(updatedEntries);
    localStorage.setItem('journalEntriesWithTemplates', JSON.stringify(updatedEntries));
  };

  // Update content field
  const handleContentChange = (e) => {
    setCurrentEntry({ ...currentEntry, content: e.target.value });
  };

  // Get mood label
  const getMoodLabel = (moodValue) => {
    const moodLabels = ['Very Sad', 'Sad', 'Neutral', 'Good', 'Very Good'];
    return moodLabels[moodValue - 1] || 'Unknown';
  };

  // Prepare data for template usage chart
  const templateUsageData = {
    labels: templates.map(t => t.name),
    datasets: [
      {
        label: 'Template Usage',
        data: templates.map(template => 
          journalEntries.filter(entry => entry.template === template.name).length
        ),
        backgroundColor: templates.map(t => t.color),
        borderColor: templates.map(t => t.color),
        borderWidth: 1
      }
    ]
  };

  const templateUsageOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Template Usage',
      },
    }
  };

  // Prepare data for category distribution chart
  const categoryData = {
    labels: Array.from(new Set(templates.map(t => t.category))),
    datasets: [
      {
        label: 'Entries by Category',
        data: Array.from(new Set(templates.map(t => t.category))).map(category => 
          journalEntries.filter(entry => entry.category === category).length
        ),
        backgroundColor: ['#4fc3f7', '#4caf50', '#ff9800', '#9c27b0', '#f44336', '#e91e63'],
        borderColor: ['#4fc3f7', '#4caf50', '#ff9800', '#9c27b0', '#f44336', '#e91e63'],
        borderWidth: 1
      }
    ]
  };

  const categoryOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Entries by Category',
      },
    }
  };

  return (
    <div className="journal-templates">
      <div className="templates-header">
        <h2>Journal Templates</h2>
        <p>Choose from specialized templates to guide your journaling practice.</p>
      </div>
      
      <div className="templates-container">
        <div className="templates-sidebar">
          <h3>Available Templates</h3>
          <div className="template-categories">
            {Array.from(new Set(templates.map(t => t.category))).map(category => (
              <div key={category} className="category-group">
                <h4>{category}</h4>
                <div className="templates-list">
                  {templates
                    .filter(t => t.category === category)
                    .map(template => (
                      <div
                        key={template.id}
                        className={`template-card ${selectedTemplate?.id === template.id ? 'selected' : ''}`}
                        onClick={() => applyTemplate(template)}
                        style={{ borderLeft: `4px solid ${template.color}` }}
                      >
                        <div className="template-icon">{template.icon}</div>
                        <div className="template-info">
                          <div className="template-name">{template.name}</div>
                          <div className="template-desc">{template.description}</div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
          
          <div className="template-stats">
            <h4>Your Journaling Stats</h4>
            <div className="stats-grid">
              <div className="stat">
                <span className="stat-value">{journalEntries.length}</span>
                <span className="stat-label">Total Entries</span>
              </div>
              <div className="stat">
                <span className="stat-value">
                  {templates.filter(t => journalEntries.some(e => e.template === t.name)).length}
                </span>
                <span className="stat-label">Templates Used</span>
              </div>
              <div className="stat">
                <span className="stat-value">
                  {new Set(journalEntries.map(e => e.date)).size}
                </span>
                <span className="stat-label">Days Journaled</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="templates-editor">
          {selectedTemplate ? (
            <>
              <div className="editor-header">
                <h3>{selectedTemplate.name}</h3>
                <div className="editor-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={() => setShowPreview(!showPreview)}
                  >
                    {showPreview ? 'Hide Preview' : 'Show Preview'}
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => {
                      setSelectedTemplate(null);
                      setCurrentEntry({
                        id: null,
                        date: new Date().toISOString().split('T')[0],
                        title: '',
                        content: '',
                        mood: 3,
                        tags: [],
                        category: '',
                        template: ''
                      });
                    }}
                  >
                    Change Template
                  </button>
                </div>
              </div>
              
              <div className="template-prompts">
                <h4>Guiding Prompts</h4>
                <ul>
                  {selectedTemplate.prompts.map((prompt, index) => (
                    <li key={index}>{prompt}</li>
                  ))}
                </ul>
              </div>
              
              <div className="editor-metadata">
                <div className="metadata-group">
                  <label>Title:</label>
                  <input
                    type="text"
                    value={currentEntry.title}
                    onChange={(e) => setCurrentEntry({ ...currentEntry, title: e.target.value })}
                    placeholder="Entry title"
                  />
                </div>
                
                <div className="metadata-group">
                  <label>Mood:</label>
                  <select
                    value={currentEntry.mood}
                    onChange={(e) => setCurrentEntry({ ...currentEntry, mood: parseInt(e.target.value) })}
                  >
                    <option value={1}>Very Sad</option>
                    <option value={2}>Sad</option>
                    <option value={3}>Neutral</option>
                    <option value={4}>Good</option>
                    <option value={5}>Very Good</option>
                  </select>
                </div>
                
                <div className="metadata-group">
                  <label>Tags:</label>
                  <input
                    type="text"
                    value={currentEntry.tags.join(', ')}
                    onChange={(e) => setCurrentEntry({ 
                      ...currentEntry, 
                      tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag) 
                    })}
                    placeholder="Enter tags separated by commas"
                  />
                </div>
              </div>
              
              {showPreview ? (
                <div className="preview-container">
                  <h4>Preview</h4>
                  <div 
                    className="preview-content"
                    dangerouslySetInnerHTML={{ __html: currentEntry.content }}
                  ></div>
                </div>
              ) : (
                <div className="editor-container">
                  <label>Your Journal Entry:</label>
                  <textarea
                    value={currentEntry.content}
                    onChange={handleContentChange}
                    placeholder="Write your journal entry here..."
                    rows="15"
                  ></textarea>
                </div>
              )}
              
              <div className="editor-actions">
                <button 
                  className="btn btn-primary" 
                  onClick={handleSaveEntry}
                  disabled={!currentEntry.content.trim()}
                >
                  {isEditing ? 'Update Entry' : 'Save Entry'}
                </button>
                
                {isEditing && (
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => {
                      setCurrentEntry({
                        id: null,
                        date: new Date().toISOString().split('T')[0],
                        title: '',
                        content: '',
                        mood: 3,
                        tags: [],
                        category: '',
                        template: ''
                      });
                      setSelectedTemplate(null);
                      setIsEditing(false);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="template-selection-prompt">
              <div className="prompt-icon">📝</div>
              <h3>Select a Template to Begin</h3>
              <p>Choose from the templates on the left to start a guided journaling session.</p>
              <p>Templates provide structure and prompts to help you explore different aspects of your life.</p>
            </div>
          )}
        </div>
      </div>
      
      <div className="templates-history">
        <h3>Your Journal Entries</h3>
        
        <div className="charts-container">
          <div className="chart-wrapper">
            <Bar data={templateUsageData} options={templateUsageOptions} />
          </div>
          
          <div className="chart-wrapper">
            <Doughnut data={categoryData} options={categoryOptions} />
          </div>
        </div>
        
        {journalEntries.length === 0 ? (
          <div className="no-entries">
            <p>You haven't created any journal entries yet.</p>
            <p>Select a template to get started!</p>
          </div>
        ) : (
          <div className="entries-list">
            {journalEntries.map(entry => (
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
                  <div className="entry-template">
                    <span className="template-badge">{entry.template}</span>
                  </div>
                  <div className={`entry-mood mood-${entry.mood}`}>
                    {getMoodLabel(entry.mood)}
                  </div>
                </div>
                
                <div className="entry-title">{entry.title}</div>
                
                <div 
                  className="entry-content-preview"
                  dangerouslySetInnerHTML={{ __html: entry.content.substring(0, 150) + '...' }}
                ></div>
                
                <div className="entry-metadata">
                  {entry.category && (
                    <div className="entry-category">
                      <span className="category-badge">{entry.category}</span>
                    </div>
                  )}
                  
                  {entry.tags && entry.tags.length > 0 && (
                    <div className="entry-tags">
                      {entry.tags.map(tag => (
                        <span key={tag} className="tag-badge">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="entry-actions">
                  <button 
                    className="btn btn-sm btn-primary"
                    onClick={() => handleEditEntry(entry)}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn btn-sm btn-secondary"
                    onClick={() => handleDeleteEntry(entry.id)}
                  >
                    Delete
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

export default JournalTemplates;