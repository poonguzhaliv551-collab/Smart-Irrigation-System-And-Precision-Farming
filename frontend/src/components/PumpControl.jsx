import React, { useState, useEffect } from 'react';
import { Fan, ToggleLeft, ToggleRight, Radio, RefreshCw } from 'lucide-react';

export default function PumpControl({ state, onTogglePump, onUpdateSettings, isSubmitting }) {
  const [isAuto, setIsAuto] = useState(state.isAutomaticMode);
  const [minThreshold, setMinThreshold] = useState(state.moistureThreshold);
  const [maxThreshold, setMaxThreshold] = useState(state.moistureThresholdMax);

  // Sync state with parent updates
  useEffect(() => {
    setIsAuto(state.isAutomaticMode);
    setMinThreshold(state.moistureThreshold);
    setMaxThreshold(state.moistureThresholdMax);
  }, [state]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdateSettings({
      isAutomaticMode: isAuto,
      moistureThreshold: Number(minThreshold),
      moistureThresholdMax: Number(maxThreshold)
    });
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Fan className={`pump-icon ${state.pumpStatus === 'ON' ? 'spinning' : ''}`} size={22} />
          Irrigation Pump Control
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Radio size={14} style={{ color: state.pumpStatus === 'ON' ? 'var(--color-success)' : 'var(--text-secondary)' }} />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Pump: <strong style={{ color: state.pumpStatus === 'ON' ? 'var(--color-success)' : '#fff' }}>{state.pumpStatus}</strong>
          </span>
        </div>
      </div>

      {/* Manual Override Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
        <div>
          <h4 style={{ fontSize: '0.95rem' }}>Manual Control Override</h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
            {state.isAutomaticMode 
              ? 'Disabled: System is in Automatic mode' 
              : 'Enabled: Control pump manually'}
          </p>
        </div>
        <button
          onClick={onTogglePump}
          disabled={state.isAutomaticMode || isSubmitting || state.deviceStatus === 'failure'}
          className="button-neon"
          style={{
            background: state.pumpStatus === 'ON' 
              ? 'linear-gradient(135deg, var(--color-danger) 0%, #cc0000 100%)' 
              : 'linear-gradient(135deg, var(--color-success) 0%, #009900 100%)',
            color: '#fff',
            opacity: (state.isAutomaticMode || state.deviceStatus === 'failure') ? 0.4 : 1,
            cursor: (state.isAutomaticMode || state.deviceStatus === 'failure') ? 'not-allowed' : 'pointer',
            minWidth: '120px'
          }}
        >
          {state.pumpStatus === 'ON' ? 'Turn Pump OFF' : 'Turn Pump ON'}
        </button>
      </div>

      {/* Threshold and Auto Settings Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div className="toggle-wrapper" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '0.75rem' }}>
          <div>
            <h4 style={{ fontSize: '0.95rem' }}>Automatic Irrigation Mode</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              System activates water pump automatically based on moisture rules
            </p>
          </div>
          <label className="switch">
            <input 
              type="checkbox" 
              checked={isAuto} 
              onChange={(e) => setIsAuto(e.target.checked)} 
            />
            <span className="slider"></span>
          </label>
        </div>

        {/* Sliders (Only enable or show visual focus when Auto Mode is selected) */}
        <div style={{ opacity: isAuto ? 1 : 0.5, transition: 'var(--transition)' }}>
          <div className="slider-container">
            <div className="slider-labels">
              <span>Start Irrigation Threshold (Low Moisture)</span>
              <strong style={{ color: 'var(--color-primary)' }}>{minThreshold}%</strong>
            </div>
            <input 
              type="range" 
              min="10" 
              max="60" 
              value={minThreshold}
              disabled={!isAuto}
              onChange={(e) => setMinThreshold(Number(e.target.value))} 
            />
          </div>

          <div className="slider-container" style={{ marginTop: '1rem' }}>
            <div className="slider-labels">
              <span>Stop Irrigation Threshold (Target Moisture)</span>
              <strong style={{ color: 'var(--color-success)' }}>{maxThreshold}%</strong>
            </div>
            <input 
              type="range" 
              min="50" 
              max="90" 
              value={maxThreshold}
              disabled={!isAuto}
              onChange={(e) => setMaxThreshold(Number(e.target.value))} 
            />
          </div>
        </div>

        <button
          type="submit"
          className="button-outline"
          disabled={isSubmitting}
          style={{ width: '100%', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
        >
          <RefreshCw size={16} />
          Apply Control Configuration
        </button>
      </form>
    </div>
  );
}
