import React, { useState, useRef, useEffect } from 'react';
import '/workspaces/dnavisualizer/dnavisualizer/src/SaveModal.css';

const SaveRunModal = ({ isOpen, onClose, onSave, runCount }) => {
  const [runName, setRunName] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSave = () => {
    const finalName = runName.trim().toLowerCase() === 'none' || runName.trim() === '' 
      ? `Run ${runCount + 1}`
      : runName.trim();
    onSave(finalName);
    setRunName('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Save Simulation Run</h3>
        <input
          ref={inputRef}
          type="text"
          value={runName}
          onChange={(e) => setRunName(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Enter run name (or type 'none' for auto-name)"
          className="modal-input"
        />
        <div className="modal-buttons">
          <button onClick={handleSave} className="modal-btn save-btn">Save</button>
          <button onClick={onClose} className="modal-btn cancel-btn">Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default SaveRunModal;