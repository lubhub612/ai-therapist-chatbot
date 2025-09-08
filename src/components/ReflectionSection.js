import React from 'react';
import './ReflectionSection.css';

const ReflectionSection = () => {
  return (
    <div className="reflection-section">
      <div className="section-title">Daily Reflection</div>
      <div className="reflection-text">
        Take a moment to reflect on your day. What went well? What could have been better?
        Remember that every day is a new opportunity for growth and self-care.
      </div>
      <div className="reflection-prompts">
        <h4>Reflection Prompts:</h4>
        <ul>
          <li>What was the most meaningful part of my day?</li>
          <li>How did I practice self-care today?</li>
          <li>What would I like to do differently tomorrow?</li>
          <li>What am I looking forward to?</li>
        </ul>
      </div>
    </div>
  );
};

export default ReflectionSection;