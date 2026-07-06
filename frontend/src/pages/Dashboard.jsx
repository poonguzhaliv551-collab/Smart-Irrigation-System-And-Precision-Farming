import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { getSocket } from '../services/socket';
import DashboardCard from '../components/DashboardCard';
import PumpControl from '../components/PumpControl';
import SimulatorPanel from '../components/SimulatorPanel';
import { Droplet, Thermometer, CloudRain, ShieldCheck, Waves, Info, Bell, AlertTriangle } from 'lucide-react';

export default function Dashboard({ user }) {
  const [sensorState, setSensorState] = useState({
    moisture: 0,
    temperature: 0,
    humidity: 0,
    waterLevel: 0,
    pumpStatus: 'OFF',
    isAutomaticMode: true,
    moistureThreshold: 35,
    moistureThresholdMax: 70,
    deviceStatus: 'active',
    waterUsageToday: 0
  });

  const [alerts, setAlerts] = useState([
    { id: '1', type: 'info', message: 'Smart Irrigation monitoring service started.', timestamp: new Date().toISOString() }
  ]);
  
  const [submitting, setSubmitting] = useState(false);
  const [healthStatus, setHealthStatus] = useState({ status: 'online', isMockDatabase: false });

  // Load initial sensor details and health check
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.get('/device/sensors');
        setSensorState(data);

        const health = await api.get('/health');
        setHealthStatus(health);
      } catch (err) {
        console.error('Failed to load initial sensor readings:', err);
      }
    };

    fetchData();

    // Hook up socket listeners
    const socket = getSocket();
    if (socket) {
      // Listen for real-time sensor updates
      socket.on('sensor-update', (latestState) => {
        setSensorState(latestState);
      });

      // Listen for new alerts
      socket.on('alert-notification', (newAlert) => {
        setAlerts((prev) => [newAlert, ...prev].slice(0, 30)); // limit to 30 history
      });
    }

    return () => {
      const socket = getSocket();
      if (socket) {
        socket.off('sensor-update');
        socket.off('alert-notification');
      }
    };
  }, []);

  // 1. Manual Pump Control Toggle
  const handleTogglePump = async () => {
    setSubmitting(true);
    try {
      const endpoint = sensorState.pumpStatus === 'ON' ? '/device/pump/off' : '/device/pump/on';
      const data = await api.post(endpoint, {});
      setSensorState(data.state);
    } catch (err) {
      alert(err.message || 'Failed to toggle pump');
    } finally {
      setSubmitting(false);
    }
  };

  // 2. Settings Thresholds Update
  const handleUpdateSettings = async (updates) => {
    setSubmitting(true);
    try {
      const data = await api.post('/device/settings', updates);
      setSensorState(data.state);
      // Append a local notice
      setAlerts((prev) => [
        {
          id: 'setting-' + Date.now(),
          type: 'success',
          message: 'Irrigation control thresholds updated successfully.',
          timestamp: new Date().toISOString()
        },
        ...prev
      ]);
    } catch (err) {
      alert(err.message || 'Failed to update settings');
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Inject Simulator Event
  const handleTriggerEvent = async (eventType) => {
    setSubmitting(true);
    try {
      const data = await api.post('/device/simulate-event', { eventType });
      setSensorState(data.state);
    } catch (err) {
      alert(err.message || 'Failed to simulate event');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper values for metric status indicators
  const getMoistureStatus = () => {
    if (sensorState.deviceStatus === 'failure') return { text: 'Faulty', color: 'danger' };
    if (sensorState.moisture < sensorState.moistureThreshold) return { text: 'Dry (Watering Needed)', color: 'danger' };
    if (sensorState.moisture > sensorState.moistureThresholdMax) return { text: 'Wet (Saturated)', color: 'success' };
    return { text: 'Optimal moisture', color: 'success' };
  };

  const getTemperatureStatus = () => {
    if (sensorState.deviceStatus === 'failure') return { text: 'Faulty', color: 'danger' };
    if (sensorState.temperature > 38) return { text: 'Extreme Heat', color: 'warning' };
    if (sensorState.temperature < 15) return { text: 'Cold stress', color: 'warning' };
    return { text: 'Normal climate', color: 'success' };
  };

  const getWaterLevelStatus = () => {
    if (sensorState.deviceStatus === 'failure') return { text: 'Faulty', color: 'danger' };
    if (sensorState.waterLevel < 15) return { text: 'Critical Empty', color: 'danger' };
    if (sensorState.waterLevel < 40) return { text: 'Low level', color: 'warning' };
    return { text: 'Sufficient supply', color: 'success' };
  };

  const moistureInfo = getMoistureStatus();
  const tempInfo = getTemperatureStatus();
  const waterInfo = getWaterLevelStatus();

  return (
    <div className="flex-column">
      {/* Page Header */}
      <div className="flex-row-spaced" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="title-glow" style={{ fontSize: '2.25rem' }}>Precision Farm Monitor</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Real-time IoT sensors and automatic irrigation dashboard.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="glass-card" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="status-dot active"></span>
            <span style={{ fontSize: '0.85rem' }}>
              System Status: <strong>{healthStatus.status === 'online' ? 'Online' : 'Offline'}</strong>
            </span>
          </div>
          {healthStatus.isMockDatabase && (
            <div className="glass-card" style={{ padding: '0.5rem 1rem', borderStyle: 'dashed', borderColor: 'var(--color-warning)', color: 'var(--color-warning)' }}>
              <span style={{ fontSize: '0.85rem' }}>Using Mock Persistent DB</span>
            </div>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="dashboard-grid">
        <DashboardCard 
          title="Soil Moisture"
          value={sensorState.deviceStatus === 'failure' ? undefined : sensorState.moisture}
          unit="%"
          icon={Droplet}
          color={moistureInfo.color}
          statusText={moistureInfo.text}
          progressValue={sensorState.deviceStatus === 'failure' ? 0 : sensorState.moisture}
        />

        <DashboardCard 
          title="Field Temperature"
          value={sensorState.deviceStatus === 'failure' ? undefined : sensorState.temperature}
          unit="°C"
          icon={Thermometer}
          color={tempInfo.color}
          statusText={tempInfo.text}
          progressValue={sensorState.deviceStatus === 'failure' ? 0 : ((sensorState.temperature - 10) / 40) * 100}
        />

        <DashboardCard 
          title="Humidity"
          value={sensorState.deviceStatus === 'failure' ? undefined : sensorState.humidity}
          unit="%"
          icon={CloudRain}
          color="primary"
          statusText="Stable"
          progressValue={sensorState.deviceStatus === 'failure' ? 0 : sensorState.humidity}
        />

        <DashboardCard 
          title="Water Tank Level"
          value={sensorState.deviceStatus === 'failure' ? undefined : sensorState.waterLevel}
          unit="%"
          icon={Waves}
          color={waterInfo.color}
          statusText={waterInfo.text}
          progressValue={sensorState.deviceStatus === 'failure' ? 0 : sensorState.waterLevel}
        />
      </div>

      {/* Controls and Alerts Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }} className="responsive-split">
        {/* Left Column: Pump Controls and alert feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <PumpControl 
            state={sensorState}
            onTogglePump={handleTogglePump}
            onUpdateSettings={handleUpdateSettings}
            isSubmitting={submitting}
          />

          {/* Real-time alerts feed */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bell size={20} style={{ color: 'var(--color-primary)' }} />
                Real-time System Logs & Alerts
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Showing last 30 entries
              </span>
            </div>

            <div className="alerts-panel">
              {alerts.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <ShieldCheck size={36} style={{ color: 'var(--color-success)', marginBottom: '0.5rem' }} />
                  <div>No alerts reported. Field conditions are normal.</div>
                </div>
              ) : (
                alerts.map((alert) => (
                  <div key={alert.id} className={`alert-item ${alert.type}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {alert.type === 'danger' && <AlertTriangle size={16} />}
                        {alert.type === 'warning' && <AlertTriangle size={16} />}
                        {alert.type === 'info' && <Info size={16} />}
                        <span>{alert.message}</span>
                      </div>
                      <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Simulator panel and total usage statistics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h4>Irrigation Performance Today</h4>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-success)', marginTop: '0.5rem' }}>
              {sensorState.waterUsageToday} <span style={{ fontSize: '1rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Liters</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Accrued water consumption since midnight. Managed under automatic dry-out thresholds.
            </p>
          </div>

          <SimulatorPanel 
            deviceStatus={sensorState.deviceStatus}
            onTriggerEvent={handleTriggerEvent}
            isSubmitting={submitting}
          />
        </div>
      </div>
      
      {/* CSS layout adjustment for mobile dashboard */}
      <style>{`
        @media (max-width: 992px) {
          .responsive-split {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
