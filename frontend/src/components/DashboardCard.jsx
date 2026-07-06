import React from 'react';

export default function DashboardCard({ title, value, unit, icon: Icon, color, statusText, progressValue }) {
  // Determine color theme class or style
  const getProgressColor = () => {
    switch (color) {
      case 'success': return 'var(--color-success)';
      case 'warning': return 'var(--color-warning)';
      case 'danger': return 'var(--color-danger)';
      default: return 'var(--color-primary)';
    }
  };

  const getGlowStyle = () => {
    return {
      boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.3), 0 0 10px ${getProgressColor()}15`,
      borderColor: `${getProgressColor()}25`
    };
  };

  return (
    <div className="glass-card metric-card" style={getGlowStyle()}>
      <div className="metric-header">
        <span>{title}</span>
        {Icon && <Icon size={20} style={{ color: getProgressColor() }} />}
      </div>
      
      <div className="metric-body">
        <span className="metric-value">{value !== undefined ? value : '--'}</span>
        <span className="metric-unit">{unit}</span>
      </div>

      {progressValue !== undefined && (
        <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden', margin: '0.75rem 0' }}>
          <div style={{ width: `${progressValue}%`, height: '100%', background: getProgressColor(), transition: 'width 1s ease-out' }}></div>
        </div>
      )}

      <div className="metric-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status</span>
        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: getProgressColor() }}>{statusText || 'Normal'}</span>
      </div>
    </div>
  );
}
