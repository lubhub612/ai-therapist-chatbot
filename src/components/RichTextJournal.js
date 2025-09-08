import React, { useState, useRef, useEffect } from 'react';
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
import './RichTextJournal.css';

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

const RichTextJournal = () => {
  const [journalEntries, setJournalEntries] = useState([]);
  const [currentEntry, setCurrentEntry] = useState({
    id: null,
    date: new Date().toISOString().split('T')[0],
    content: '',
    mood: 3,
    tags: [],
    category: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const editorRef = useRef(null);

  // Sample emojis for the picker
  const emojis = [
    '😀', '😊', '😍', '😂', '🥰', '😎', '🙂', '🤩', '😇', '🥳',
    '😢', '😭', '😤', '😡', '😰', '😨', '😓', '😩', '😞', '😖',
    '❤️', '👍', '👎', '🔥', '💯', '✨', '🎉', '🙏', '🤔', '💪',
    '🌞', '🌧️', '⛄', '🌈', '🎈', '🎂', '📚', '🎵', '🎨', '⚽'
  ];

  // Sample journal entries
  const generateSampleEntries = () => {
    return [
      {
        id: 1,
        date: '2023-06-15',
        content: '<h2>Gratitude Day</h2><p>Today I felt <strong>grateful</strong> for the support of my friends. We had a great time at the park enjoying the sunny weather. ☀️</p><ul><li>Good conversation</li><li>Beautiful scenery</li><li>Laughter and joy</li></ul>',
        mood: 4,
        tags: ['gratitude', 'relationships', 'outdoors'],
        category: 'Personal Growth'
      },
      {
        id: 2,
        date: '2023-06-16',
        content: '<h2>Work Challenges</h2><p>Struggled with <em>anxiety</em> about the upcoming presentation at work. Need to practice more and prepare better. 😰</p><ol><li>Review slides</li><li>Practice speech</li><li>Prepare Q&A</li></ol>',
        mood: 2,
        tags: ['anxiety', 'work', 'stress'],
        category: 'Challenges'
      }
    ];
  };

  // Load data on component mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('richTextJournalEntries');
    
    if (savedEntries) {
      setJournalEntries(JSON.parse(savedEntries));
    } else {
      const sampleEntries = generateSampleEntries();
      setJournalEntries(sampleEntries);
      localStorage.setItem('richTextJournalEntries', JSON.stringify(sampleEntries));
    }
  }, []);

  // Formatting functions
  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current.focus();
    updateContent();
  };

  const insertEmoji = (emoji) => {
    formatText('insertText', emoji);
    setShowEmojiPicker(false);
  };

  const updateContent = () => {
    setCurrentEntry({
      ...currentEntry,
      content: editorRef.current.innerHTML
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        formatText('insertImage', event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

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
    localStorage.setItem('richTextJournalEntries', JSON.stringify(updatedEntries));
    
    // Reset editor
    setCurrentEntry({
      id: null,
      date: new Date().toISOString().split('T')[0],
      content: '',
      mood: 3,
      tags: [],
      category: ''
    });
    editorRef.current.innerHTML = '';
    setIsEditing(false);
  };

  const handleEditEntry = (entry) => {
    setCurrentEntry(entry);
    editorRef.current.innerHTML = entry.content;
    setIsEditing(true);
  };

  const handleDeleteEntry = (id) => {
    const updatedEntries = journalEntries.filter(entry => entry.id !== id);
    setJournalEntries(updatedEntries);
    localStorage.setItem('richTextJournalEntries', JSON.stringify(updatedEntries));
  };

  const handleTagChange = (e) => {
    const options = e.target.options;
    const selectedTags = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selectedTags.push(options[i].value);
      }
    }
    setCurrentEntry({ ...currentEntry, tags: selectedTags });
  };

  // Get mood label
  const getMoodLabel = (moodValue) => {
    const moodLabels = ['Very Sad', 'Sad', 'Neutral', 'Good', 'Very Good'];
    return moodLabels[moodValue - 1] || 'Unknown';
  };

  // Prepare data for journal stats chart
  const journalStatsData = {
    labels: ['Entries', 'This Week', 'This Month', 'With Images'],
    datasets: [
      {
        label: 'Journal Stats',
        data: [journalEntries.length, 2, 5, 3], // Sample data
        backgroundColor: [
          'rgba(75, 192, 192, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(153, 102, 255, 0.7)',
          'rgba(255, 159, 64, 0.7)'
        ],
        borderColor: [
          'rgb(75, 192, 192)',
          'rgb(54, 162, 235)',
          'rgb(153, 102, 255)',
          'rgb(255, 159, 64)'
        ],
        borderWidth: 1
      }
    ]
  };

  const statsChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Journal Statistics',
      },
    }
  };

  return (
    <div className="rich-text-journal">
      <div className="journal-header">
        <h2>Rich Text Journal</h2>
        <p>Express yourself with formatted text, images, and emojis.</p>
      </div>
      
      <div className="journal-container">
        <div className="editor-container">
          <div className="formatting-toolbar">
            <div className="toolbar-group">
              <button onClick={() => formatText('bold')} title="Bold">
                <strong>B</strong>
              </button>
              <button onClick={() => formatText('italic')} title="Italic">
                <em>I</em>
              </button>
              <button onClick={() => formatText('underline')} title="Underline">
                <u>U</u>
              </button>
            </div>
            
            <div className="toolbar-group">
              <button onClick={() => formatText('formatBlock', '<h1>')} title="Heading 1">
                H1
              </button>
              <button onClick={() => formatText('formatBlock', '<h2>')} title="Heading 2">
                H2
              </button>
              <button onClick={() => formatText('formatBlock', '<h3>')} title="Heading 3">
                H3
              </button>
            </div>
            
            <div className="toolbar-group">
              <button onClick={() => formatText('insertUnorderedList')} title="Bullet List">
                • List
              </button>
              <button onClick={() => formatText('insertOrderedList')} title="Numbered List">
                1. List
              </button>
            </div>
            
            <div className="toolbar-group">
              <button onClick={() => formatText('justifyLeft')} title="Align Left">
                ←
              </button>
              <button onClick={() => formatText('justifyCenter')} title="Align Center">
                ↔
              </button>
              <button onClick={() => formatText('justifyRight')} title="Align Right">
                →
              </button>
            </div>
            
            <div className="toolbar-group">
              <button 
                onClick={() => setShowEmojiPicker(!showEmojiPicker)} 
                title="Insert Emoji"
                className={showEmojiPicker ? 'active' : ''}
              >
                😊
              </button>
              
              <label htmlFor="image-upload" title="Insert Image" className="image-upload-btn">
                📷
                <input
                  type="file"
                  id="image-upload"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            
            <div className="toolbar-group">
              <select 
                onChange={(e) => formatText('fontName', e.target.value)}
                title="Font Family"
              >
                <option value="Arial">Arial</option>
                <option value="Helvetica">Helvetica</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Georgia">Georgia</option>
                <option value="Verdana">Verdana</option>
              </select>
              
              <select 
                onChange={(e) => formatText('fontSize', e.target.value)}
                title="Font Size"
              >
                <option value="1">Small</option>
                <option value="3">Normal</option>
                <option value="5">Large</option>
                <option value="7">X-Large</option>
              </select>
              
              <input 
                type="color" 
                onChange={(e) => formatText('foreColor', e.target.value)}
                title="Text Color"
              />
            </div>
          </div>
          
          {showEmojiPicker && (
            <div className="emoji-picker">
              {emojis.map((emoji, index) => (
                <button
                  key={index}
                  onClick={() => insertEmoji(emoji)}
                  className="emoji-btn"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
          
          <div
            ref={editorRef}
            className="rich-text-editor"
            contentEditable
            onInput={updateContent}
            placeholder="Write your journal entry here..."
          ></div>
          
          <div className="editor-metadata">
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
              <select
                multiple
                value={currentEntry.tags}
                onChange={handleTagChange}
                size="3"
              >
                <option value="gratitude">Gratitude</option>
                <option value="work">Work</option>
                <option value="relationships">Relationships</option>
                <option value="health">Health</option>
                <option value="hobbies">Hobbies</option>
                <option value="challenges">Challenges</option>
              </select>
            </div>
            
            <div className="metadata-group">
              <label>Category:</label>
              <select
                value={currentEntry.category}
                onChange={(e) => setCurrentEntry({ ...currentEntry, category: e.target.value })}
              >
                <option value="">Select a category</option>
                <option value="Personal Growth">Personal Growth</option>
                <option value="Challenges">Challenges</option>
                <option value="Celebrations">Celebrations</option>
                <option value="Relationships">Relationships</option>
                <option value="Career">Career</option>
                <option value="Health & Wellness">Health & Wellness</option>
              </select>
            </div>
          </div>
          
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
                    content: '',
                    mood: 3,
                    tags: [],
                    category: ''
                  });
                  editorRef.current.innerHTML = '';
                  setIsEditing(false);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
        
        <div className="entries-container">
          <div className="entries-header">
            <h3>Your Journal Entries</h3>
            <div className="entries-stats">
              <Bar data={journalStatsData} options={statsChartOptions} />
            </div>
          </div>
          
          {journalEntries.length === 0 ? (
            <div className="no-entries">
              <p>You haven't created any journal entries yet.</p>
              <p>Start by writing your first entry using the editor!</p>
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
                    <div className={`entry-mood mood-${entry.mood}`}>
                      {getMoodLabel(entry.mood)}
                    </div>
                  </div>
                  
                  <div 
                    className="entry-content"
                    dangerouslySetInnerHTML={{ __html: entry.content }}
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
    </div>
  );
};

export default RichTextJournal;