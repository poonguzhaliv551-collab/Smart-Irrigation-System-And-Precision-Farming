import React from 'react';
import { ShieldAlert, RefreshCw, Droplet, AlertTriangle, Cpu } from 'lucide-react';

export default function SimulatorPanel({ deviceStatus, onTriggerEvent, isSubmitting }) {
  return (
    <div className="glass-card simulator-floating" style={{ borderStyle: 'dashed' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
        <ShieldAlert size={20} style={{ color: 'var(--color-warning)' }} />
        <h3>IoT Hardware Simulator Sandbox</h3>
      </div>
      
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
        Since you might not have real ESP32 sensors hooked up, use this control panel to inject virtual anomalies and test automatic rules and real-time dashboard notifications.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <button
          onClick={() => onTriggerEvent('low_moisture')}
          disabled={isSubmitting || deviceStatus === 'failure'}
          className="button-outline"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', justifyContent: 'flex-start', padding: '0.6rem 1rem' }}
        >
          <Droplet size={18} style={{ color: '#ff5252' }} />
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600' }}>Inject Low Moisture (15%)</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Triggers auto pump start if Auto Mode is ON</div>
          </div>
        </button>

        <button
          onClick={() => onTriggerEvent('low_water')}
          disabled={isSubmitting || deviceStatus === 'failure'}
          className="button-outline"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', justifyContent: 'flex-start', padding: '0.6rem 1rem' }}
        >
          <AlertTriangle size={18} style={{ color: 'var(--color-warning)' }} />
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600' }}>Inject Low Water Level (8%)</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Blocks automatic pump to protect hardware</div>
          </div>
        </button>

        <button
          onClick={() => onTriggerEvent('device_failure')}
          disabled={isSubmitting || deviceStatus === 'failure'}
          className="button-outline"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', justifyContent: 'flex-start', padding: '0.6rem 1rem' }}
        >
          <Cpu size={18} style={{ color: 'var(--color-danger)' }} />
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600' }}>Trigger Device Failure State</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Simulates device connection loss / hardware fault</div>
          </div>
        </button>

        <button
          onClick={() => onTriggerEvent('reset')}
          disabled={isSubmitting}
          className="button-neon"
          style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
        >
          <RefreshCw size={16} />
          Reset Simulator to Normal
        </button>
      </div>
    </div>
  );
}
