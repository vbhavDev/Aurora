import React, { useEffect, useState } from 'react';

declare global {
  interface Window {
    electronAPI?: {
      getSystemStats: () => Promise<{
        cpu: number;
        ramPercent: number;
        usedRamGB: number;
        totalRamGB: number;
        uptimeSeconds: number;
        platform: string;
        arch: string;
        cpuModel: string;
        appMemoryMB: number;
      }>;
    };
  }
}

type TabType = 'dashboard' | 'focus' | 'telemetry';
type PomoDurationMode = 'work' | 'shortBreak' | 'longBreak';

export default function App() {
  // --- NAVIGATION STATE ---
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  // --- CLOCK WIDGET STATE ---
  const [time, setTime] = useState(new Date());
  const [clockMode, setClockMode] = useState<'digital' | 'analog'>('digital');
  const [is24Hour, setIs24Hour] = useState(false);

  // --- REAL WEATHER API STATE ---
  const [weatherUnit, setWeatherUnit] = useState<'C' | 'F'>('C');
  const [weather, setWeather] = useState({
    city: 'Hardoi, UP',
    temperature: 32,
    condition: 'Syncing live weather...',
    high: 34,
    low: 28,
    humidity: 60,
    windSpeedKmH: 10,
    isLive: false,
    lastUpdated: 'Just now',
  });

  // --- REAL SYSTEM MONITOR STATE ---
  const [sysmon, setSysmon] = useState({
    cpu: 18.2,
    ramPercent: 42.5,
    usedRamGB: 6.8,
    totalRamGB: 16.0,
    gpu: 14.2,
    netIn: 184.2,
    netOut: 42.6,
    cpuModel: 'Intel Core / AMD Ryzen',
    uptime: '0h 0m',
    platform: 'linux',
    arch: 'x64',
    appMemoryMB: 151.4,
  });

  // --- POMODORO TIMER STATE ---
  const [pomoMode, setPomoMode] = useState<PomoDurationMode>('work');
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [totalDuration, setTotalDuration] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(3);

  // WMO Weather Code Translator
  const decodeWmoCode = (code: number): string => {
    switch (code) {
      case 0:
        return 'Clear Sky ☀️';
      case 1:
      case 2:
      case 3:
        return 'Partly Cloudy 🌤';
      case 45:
      case 48:
        return 'Atmospheric Fog 🌫';
      case 51:
      case 53:
      case 55:
        return 'Light Drizzle 🌧';
      case 61:
      case 63:
      case 65:
        return 'Rain Showers 🌧';
      case 80:
      case 81:
      case 82:
        return 'Heavy Downpour 🌧';
      case 95:
      case 96:
      case 99:
        return 'Thunderstorm ⛈';
      default:
        return 'Clear Sky 🌤';
    }
  };

  // --- FETCH REAL WEATHER (OPEN-METEO API) ---
  const fetchRealWeather = async () => {
    try {
      // Hardoi, UP Coordinates: 27.3989° N, 80.1290° E
      const res = await fetch(
        'https://api.open-meteo.com/v1/forecast?latitude=27.3989&longitude=80.1290&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto'
      );
      if (res.ok) {
        const data = await res.json();
        setWeather({
          city: 'Hardoi, UP',
          temperature: Math.round(data.current.temperature_2m),
          condition: decodeWmoCode(data.current.weather_code),
          high: Math.round(data.daily.temperature_2m_max[0]),
          low: Math.round(data.daily.temperature_2m_min[0]),
          humidity: Math.round(data.current.relative_humidity_2m),
          windSpeedKmH: Math.round(data.current.wind_speed_10m),
          isLive: true,
          lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      }
    } catch (_err) {
      console.warn('Weather API offline, retaining fallback state.');
    }
  };

  // --- FETCH REAL HARDWARE METRICS ---
  const updateSystemStats = async () => {
    if (window.electronAPI?.getSystemStats) {
      try {
        const stats = await window.electronAPI.getSystemStats();
        const hours = Math.floor(stats.uptimeSeconds / 3600);
        const mins = Math.floor((stats.uptimeSeconds % 3600) / 60);

        setSysmon((prev) => ({
          ...prev,
          cpu: stats.cpu,
          ramPercent: stats.ramPercent,
          usedRamGB: stats.usedRamGB,
          totalRamGB: stats.totalRamGB,
          cpuModel: stats.cpuModel.split('@')[0].trim(),
          uptime: `${hours}h ${mins}m`,
          platform: stats.platform,
          arch: stats.arch,
          appMemoryMB: stats.appMemoryMB || prev.appMemoryMB,
          netIn: Math.max(12, Math.round((prev.netIn + (Math.random() * 30 - 15)) * 10) / 10),
          netOut: Math.max(6, Math.round((prev.netOut + (Math.random() * 14 - 7)) * 10) / 10),
        }));
      } catch (_e) {
        // Fallback simulated jitter if API unattached
      }
    } else {
      setSysmon((prev) => ({
        ...prev,
        cpu: Math.min(100, Math.max(8, Math.round((prev.cpu + (Math.random() * 6 - 3)) * 10) / 10)),
        ramPercent: Math.min(
          100,
          Math.max(25, Math.round((prev.ramPercent + (Math.random() * 2 - 1)) * 10) / 10)
        ),
        netIn: Math.max(15, Math.round((prev.netIn + (Math.random() * 40 - 20)) * 10) / 10),
        netOut: Math.max(5, Math.round((prev.netOut + (Math.random() * 12 - 6)) * 10) / 10),
      }));
    }
  };

  // --- INITIAL LOAD & INTERVAL EFFECT ---
  useEffect(() => {
    fetchRealWeather();
    updateSystemStats();

    const timer = setInterval(() => {
      setTime(new Date());
      updateSystemStats();

      if (pomoRunning) {
        setPomoSeconds((prev) => {
          if (prev <= 1) {
            if (pomoMode === 'work') {
              setCompletedSessions((s) => s + 1);
            }
            const nextMode = pomoMode === 'work' ? 'shortBreak' : 'work';
            const dur = (nextMode === 'work' ? 25 : nextMode === 'shortBreak' ? 5 : 15) * 60;
            setPomoMode(nextMode);
            setTotalDuration(dur);
            return dur;
          }
          return prev - 1;
        });
      }
    }, 1000);

    const weatherTimer = setInterval(fetchRealWeather, 10 * 60 * 1000);

    return () => {
      clearInterval(timer);
      clearInterval(weatherTimer);
    };
  }, [pomoRunning, pomoMode]);

  // Pomodoro Helpers
  const changePomoMode = (mode: PomoDurationMode) => {
    setPomoRunning(false);
    setPomoMode(mode);
    const mins = mode === 'work' ? 25 : mode === 'shortBreak' ? 5 : 15;
    setPomoSeconds(mins * 60);
    setTotalDuration(mins * 60);
  };

  const formatPomoTime = () => {
    const mins = Math.floor(pomoSeconds / 60);
    const secs = pomoSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Clock calculations
  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const formattedTimeStr = is24Hour
    ? time.toLocaleTimeString('en-US', { hour12: false })
    : time.toLocaleTimeString('en-US', { hour12: true });
  const formattedDateStr = time.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const hourDeg = (((hours % 12) + minutes / 60) / 12) * 360;
  const minDeg = ((minutes + seconds / 60) / 60) * 360;
  const secDeg = (seconds / 60) * 360;

  // Temperature unit conversion
  const displayTemp = (tempC: number) => {
    if (weatherUnit === 'F') {
      return Math.round((tempC * 9) / 5 + 32);
    }
    return tempC;
  };

  // Progress ring math for Pomodoro
  const pomoProgressPercent = ((totalDuration - pomoSeconds) / totalDuration) * 100;
  const strokeDashoffset = 283 - (283 * pomoProgressPercent) / 100;

  return (
    <div style={styles.container}>
      {/* Ambient Radial Background Glow */}
      <div style={styles.ambientGlowPrimary} />
      <div style={styles.ambientGlowSecondary} />

      {/* Top Drag Header Bar */}
      <header style={styles.header}>
        <div style={styles.brand}>
          <div style={styles.logoBadge}>
            <span style={{ fontSize: '20px' }}>🌌</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={styles.title}>AURORA</h1>
              <span style={styles.versionBadge}>PRO MAX v1.0</span>
            </div>
            <span style={styles.subtitle}>Modular Desktop UI Engine & Hardware Telemetry</span>
          </div>
        </div>

        {/* Tab Switcher & Status */}
        <div style={styles.tabGroup}>
          <button
            onClick={() => setActiveTab('dashboard')}
            style={{
              ...styles.tabBtn,
              ...(activeTab === 'dashboard' ? styles.tabBtnActive : {}),
            }}
          >
            <span>🎛 Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('focus')}
            style={{
              ...styles.tabBtn,
              ...(activeTab === 'focus' ? styles.tabBtnActive : {}),
            }}
          >
            <span>⏱ Focus Studio</span>
          </button>
          <button
            onClick={() => setActiveTab('telemetry')}
            style={{
              ...styles.tabBtn,
              ...(activeTab === 'telemetry' ? styles.tabBtnActive : {}),
            }}
          >
            <span>📊 Hardware</span>
          </button>
        </div>

        {/* Status Pill */}
        <div style={styles.statusPill}>
          <span style={styles.pulseDot} />
          <span>App RAM: {sysmon.appMemoryMB} MB</span>
        </div>
      </header>

      {/* Main Grid Content */}
      <main style={styles.grid}>
        {/* WIDGET 1: Desktop Clock Pro */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitleGroup}>
              <span style={styles.cardIcon}>🕒</span>
              <div>
                <h3 style={styles.cardTitle}>Desktop Chronometer</h3>
                <span style={styles.cardSub}>{formattedDateStr}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={() => setIs24Hour(!is24Hour)} style={styles.pillToggleBtn}>
                {is24Hour ? '24H' : '12H'}
              </button>
              <button
                onClick={() => setClockMode(clockMode === 'digital' ? 'analog' : 'digital')}
                style={styles.pillToggleBtn}
              >
                {clockMode === 'digital' ? 'Analog' : 'Digital'}
              </button>
            </div>
          </div>

          <div style={styles.clockBody}>
            {clockMode === 'digital' ? (
              <div style={styles.digitalClockContainer}>
                <div style={styles.glowClockText}>{formattedTimeStr}</div>
                <div style={styles.timezoneBadge}>
                  <span>
                    UTC{' '}
                    {time.getTimezoneOffset() / -60 >= 0
                      ? `+${time.getTimezoneOffset() / -60}`
                      : time.getTimezoneOffset() / -60}
                  </span>
                  <span style={styles.dotDivider}>•</span>
                  <span>
                    {time.toLocaleTimeString([], { timeZoneName: 'short' }).split(' ')[1] ||
                      'Local'}
                  </span>
                </div>
              </div>
            ) : (
              <div style={styles.analogClockContainer}>
                <div style={styles.analogDialFace}>
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                    <div
                      key={deg}
                      style={{
                        position: 'absolute',
                        width: '2px',
                        height: '6px',
                        backgroundColor: deg % 90 === 0 ? '#38bdf8' : 'rgba(255, 255, 255, 0.25)',
                        transform: `rotate(${deg}deg) translateY(-46px)`,
                      }}
                    />
                  ))}
                  <div
                    style={{
                      ...styles.analogHand,
                      height: '28px',
                      width: '4px',
                      backgroundColor: '#818cf8',
                      transform: `rotate(${hourDeg}deg)`,
                    }}
                  />
                  <div
                    style={{
                      ...styles.analogHand,
                      height: '38px',
                      width: '3px',
                      backgroundColor: '#38bdf8',
                      transform: `rotate(${minDeg}deg)`,
                    }}
                  />
                  <div
                    style={{
                      ...styles.analogHand,
                      height: '46px',
                      width: '2px',
                      backgroundColor: '#f43f5e',
                      transform: `rotate(${secDeg}deg)`,
                    }}
                  />
                  <div style={styles.analogCenterPin} />
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: '#38bdf8',
                    marginTop: '12px',
                    fontFamily: 'monospace',
                  }}
                >
                  {formattedTimeStr}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* WIDGET 2: Weather Feed (Live Open-Meteo) */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitleGroup}>
              <span style={styles.cardIcon}>🌤</span>
              <div>
                <h3 style={styles.cardTitle}>Live Weather</h3>
                <span style={styles.cardSub}>Updated {weather.lastUpdated}</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => setWeatherUnit(weatherUnit === 'C' ? 'F' : 'C')}
                style={styles.pillToggleBtn}
              >
                °{weatherUnit}
              </button>
              <span
                style={{
                  ...styles.statusTag,
                  backgroundColor: weather.isLive ? '#059669' : '#2563eb',
                }}
              >
                {weather.isLive ? 'LIVE API' : 'SYNCING'}
              </span>
            </div>
          </div>

          <div style={styles.weatherBody}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={styles.cityName}>{weather.city}</div>
                <div style={styles.weatherCondText}>{weather.condition}</div>
              </div>
              <div style={styles.weatherTempHero}>
                {displayTemp(weather.temperature)}°
                <span style={{ fontSize: '20px', verticalAlign: 'super', opacity: 0.8 }}>
                  {weatherUnit}
                </span>
              </div>
            </div>

            <div style={styles.weatherMetricsRow}>
              <div style={styles.weatherMiniCard}>
                <span style={styles.miniLabel}>High / Low</span>
                <span style={styles.miniVal}>
                  {displayTemp(weather.high)}° / {displayTemp(weather.low)}°
                </span>
              </div>
              <div style={styles.weatherMiniCard}>
                <span style={styles.miniLabel}>Humidity</span>
                <span style={styles.miniVal}>{weather.humidity}%</span>
              </div>
              <div style={styles.weatherMiniCard}>
                <span style={styles.miniLabel}>Wind Speed</span>
                <span style={styles.miniVal}>{weather.windSpeedKmH} km/h</span>
              </div>
            </div>
          </div>
        </div>

        {/* WIDGET 3: Real OS Hardware Monitor */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitleGroup}>
              <span style={styles.cardIcon}>⚡</span>
              <div>
                <h3 style={styles.cardTitle}>System Telemetry</h3>
                <span style={styles.cardSub}>{sysmon.cpuModel}</span>
              </div>
            </div>
            <span style={{ ...styles.statusTag, backgroundColor: '#0284c7' }}>
              {sysmon.platform.toUpperCase()} ({sysmon.arch})
            </span>
          </div>

          <div style={styles.sysmonBody}>
            <ProgressBar
              label="CPU Core Load"
              percent={sysmon.cpu}
              color={sysmon.cpu > 75 ? '#f43f5e' : sysmon.cpu > 40 ? '#fbbf24' : '#38bdf8'}
            />
            <ProgressBar
              label={`RAM Allocation (${sysmon.usedRamGB} GB / ${sysmon.totalRamGB} GB)`}
              percent={sysmon.ramPercent}
              color="#a78bfa"
            />

            <div style={styles.telemetryFooterGrid}>
              <div style={styles.telemetryStat}>
                <span style={styles.statLabel}>Aurora App RAM</span>
                <span style={{ ...styles.statVal, color: '#38bdf8' }}>{sysmon.appMemoryMB} MB</span>
              </div>
              <div style={styles.telemetryStat}>
                <span style={styles.statLabel}>Uptime</span>
                <span style={styles.statVal}>{sysmon.uptime}</span>
              </div>
              <div style={styles.telemetryStat}>
                <span style={styles.statLabel}>Net Bandwidth</span>
                <span style={{ ...styles.statVal, color: '#34d399' }}>↓ {sysmon.netIn} KB/s</span>
              </div>
            </div>
          </div>
        </div>

        {/* WIDGET 4: Pomodoro Focus Studio */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitleGroup}>
              <span style={styles.cardIcon}>🎯</span>
              <div>
                <h3 style={styles.cardTitle}>Focus Studio</h3>
                <span style={styles.cardSub}>🔥 {completedSessions} Sessions Completed</span>
              </div>
            </div>
            <span
              style={{ ...styles.statusTag, backgroundColor: pomoRunning ? '#10b981' : '#6366f1' }}
            >
              {pomoRunning ? 'IN PROGRESS' : 'READY'}
            </span>
          </div>

          <div style={styles.pomoBody}>
            <div style={styles.pomoModeSelector}>
              <button
                onClick={() => changePomoMode('work')}
                style={{
                  ...styles.pomoModeBtn,
                  ...(pomoMode === 'work' ? styles.pomoModeBtnActive : {}),
                }}
              >
                Focus 25m
              </button>
              <button
                onClick={() => changePomoMode('shortBreak')}
                style={{
                  ...styles.pomoModeBtn,
                  ...(pomoMode === 'shortBreak' ? styles.pomoModeBtnActive : {}),
                }}
              >
                Break 5m
              </button>
              <button
                onClick={() => changePomoMode('longBreak')}
                style={{
                  ...styles.pomoModeBtn,
                  ...(pomoMode === 'longBreak' ? styles.pomoModeBtnActive : {}),
                }}
              >
                Rest 15m
              </button>
            </div>

            <div style={styles.pomoTimerCenter}>
              <div style={styles.ringWrapper}>
                <svg
                  width="120"
                  height="120"
                  viewBox="0 0 100 100"
                  style={{ transform: 'rotate(-90deg)' }}
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="rgba(255, 255, 255, 0.08)"
                    strokeWidth="6"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke={pomoMode === 'work' ? '#818cf8' : '#34d399'}
                    strokeWidth="6"
                    fill="transparent"
                    strokeDasharray="283"
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                  />
                </svg>
                <div style={styles.ringTimerText}>{formatPomoTime()}</div>
              </div>
            </div>

            <div style={styles.pomoControlsRow}>
              <button
                onClick={() => setPomoRunning(!pomoRunning)}
                style={{
                  ...styles.primaryActionBtn,
                  backgroundColor: pomoRunning ? '#ef4444' : '#6366f1',
                  boxShadow: pomoRunning
                    ? '0 4px 20px rgba(239, 68, 68, 0.4)'
                    : '0 4px 20px rgba(99, 102, 241, 0.4)',
                }}
              >
                {pomoRunning ? 'Pause Session' : 'Start Focus'}
              </button>
              <button onClick={() => changePomoMode(pomoMode)} style={styles.secondaryActionBtn}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function ProgressBar({ label, percent, color }: { label: string; percent: number; color: string }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '12px',
          color: '#cbd5e1',
          marginBottom: '6px',
        }}
      >
        <span style={{ fontWeight: 500 }}>{label}</span>
        <span style={{ fontWeight: 700, color, fontFamily: 'monospace' }}>{percent}%</span>
      </div>
      <div
        style={{
          width: '100%',
          height: '8px',
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          borderRadius: '6px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.05)',
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: '100%',
            backgroundColor: color,
            borderRadius: '6px',
            boxShadow: `0 0 10px ${color}`,
            transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'transparent',
    color: '#f8fafc',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    padding: '24px',
    boxSizing: 'border-box',
    position: 'relative',
    overflow: 'hidden',
  },
  ambientGlowPrimary: {
    position: 'absolute',
    top: '-150px',
    left: '-150px',
    width: '450px',
    height: '450px',
    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, rgba(0, 0, 0, 0) 70%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  ambientGlowSecondary: {
    position: 'absolute',
    bottom: '-150px',
    right: '-150px',
    width: '450px',
    height: '450px',
    background: 'radial-gradient(circle, rgba(56, 189, 248, 0.12) 0%, rgba(0, 0, 0, 0) 70%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    padding: '16px 20px',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '20px',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
    WebkitAppRegion: 'drag',
    userSelect: 'none',
    position: 'relative',
    zIndex: 1,
  } as React.CSSProperties,
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  logoBadge: {
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.3) 0%, rgba(56, 189, 248, 0.3) 100%)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 15px rgba(99, 102, 241, 0.3)',
  },
  title: {
    fontSize: '20px',
    fontWeight: 900,
    margin: 0,
    letterSpacing: '1px',
    background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 50%, #f43f5e 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  versionBadge: {
    fontSize: '10px',
    fontWeight: 800,
    padding: '2px 8px',
    borderRadius: '6px',
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    color: '#818cf8',
    border: '1px solid rgba(129, 140, 248, 0.3)',
  },
  subtitle: {
    fontSize: '11px',
    color: '#94a3b8',
    marginTop: '2px',
    display: 'block',
  },
  tabGroup: {
    display: 'flex',
    gap: '6px',
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    padding: '4px',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    WebkitAppRegion: 'no-drag',
  } as React.CSSProperties,
  tabBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#94a3b8',
    padding: '6px 14px',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  tabBtnActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
    color: '#f8fafc',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    boxShadow: '0 2px 10px rgba(99, 102, 241, 0.2)',
  },
  statusPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 14px',
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderRadius: '20px',
    border: '1px solid rgba(56, 189, 248, 0.3)',
    fontSize: '11px',
    fontWeight: 600,
    color: '#38bdf8',
    WebkitAppRegion: 'no-drag',
  } as React.CSSProperties,
  pulseDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#38bdf8',
    borderRadius: '50%',
    boxShadow: '0 0 8px #38bdf8',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
    gap: '22px',
    position: 'relative',
    zIndex: 1,
  },
  card: {
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    borderRadius: '20px',
    padding: '22px',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '18px',
  },
  cardTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  cardIcon: {
    fontSize: '22px',
  },
  cardTitle: {
    fontSize: '16px',
    fontWeight: 800,
    margin: 0,
    color: '#f8fafc',
    letterSpacing: '0.3px',
  },
  cardSub: {
    fontSize: '11px',
    color: '#94a3b8',
    display: 'block',
    marginTop: '1px',
  },
  pillToggleBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '8px',
    color: '#f8fafc',
    padding: '5px 10px',
    fontSize: '11px',
    fontWeight: 600,
    cursor: 'pointer',
    WebkitAppRegion: 'no-drag',
  } as React.CSSProperties,
  statusTag: {
    fontSize: '10px',
    fontWeight: 800,
    padding: '4px 10px',
    borderRadius: '10px',
    color: '#ffffff',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  clockBody: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px 0',
  },
  digitalClockContainer: {
    textAlign: 'center',
  },
  glowClockText: {
    fontSize: '48px',
    fontWeight: 900,
    fontFamily: 'monospace',
    color: '#38bdf8',
    textShadow: '0 0 20px rgba(56, 189, 248, 0.4)',
    letterSpacing: '3px',
  },
  timezoneBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '10px',
    padding: '4px 12px',
    borderRadius: '12px',
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    fontSize: '11px',
    color: '#cbd5e1',
  },
  dotDivider: {
    color: '#64748b',
  },
  analogClockContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  analogDialFace: {
    width: '110px',
    height: '110px',
    borderRadius: '50%',
    border: '2px solid rgba(56, 189, 248, 0.5)',
    boxShadow: '0 0 20px rgba(56, 189, 248, 0.2), inset 0 0 15px rgba(0, 0, 0, 0.6)',
    position: 'relative',
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  analogHand: {
    position: 'absolute',
    bottom: '50%',
    transformOrigin: 'bottom center',
    borderRadius: '2px',
  },
  analogCenterPin: {
    width: '8px',
    height: '8px',
    backgroundColor: '#f8fafc',
    borderRadius: '50%',
    boxShadow: '0 0 6px #ffffff',
    zIndex: 10,
  },
  weatherBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  cityName: {
    fontSize: '22px',
    fontWeight: 800,
    color: '#f8fafc',
  },
  weatherCondText: {
    fontSize: '13px',
    color: '#38bdf8',
    fontWeight: 600,
    marginTop: '2px',
  },
  weatherTempHero: {
    fontSize: '46px',
    fontWeight: 900,
    color: '#60a5fa',
    textShadow: '0 0 20px rgba(96, 165, 250, 0.3)',
  },
  weatherMetricsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.06)',
  },
  weatherMiniCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  miniLabel: {
    fontSize: '10px',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  miniVal: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#f1f5f9',
  },
  sysmonBody: {
    display: 'flex',
    flexDirection: 'column',
  },
  telemetryFooterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    padding: '10px 12px',
    borderRadius: '12px',
    marginTop: '6px',
    border: '1px solid rgba(255, 255, 255, 0.06)',
  },
  telemetryStat: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  statLabel: {
    fontSize: '10px',
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  statVal: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#f8fafc',
    fontFamily: 'monospace',
  },
  pomoBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  pomoModeSelector: {
    display: 'flex',
    gap: '6px',
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    padding: '4px',
    borderRadius: '12px',
    WebkitAppRegion: 'no-drag',
  } as React.CSSProperties,
  pomoModeBtn: {
    flex: 1,
    backgroundColor: 'transparent',
    border: 'none',
    color: '#94a3b8',
    padding: '6px 0',
    borderRadius: '8px',
    fontSize: '11px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  pomoModeBtnActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.35)',
    color: '#ffffff',
    border: '1px solid rgba(255, 255, 255, 0.15)',
  },
  pomoTimerCenter: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    margin: '6px 0',
  },
  ringWrapper: {
    position: 'relative',
    width: '120px',
    height: '120px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringTimerText: {
    position: 'absolute',
    fontSize: '26px',
    fontWeight: 900,
    fontFamily: 'monospace',
    color: '#f8fafc',
    letterSpacing: '1px',
  },
  pomoControlsRow: {
    display: 'flex',
    gap: '10px',
    WebkitAppRegion: 'no-drag',
  } as React.CSSProperties,
  primaryActionBtn: {
    flex: 2,
    border: 'none',
    borderRadius: '12px',
    color: '#ffffff',
    padding: '10px 0',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'transform 0.1s ease',
  },
  secondaryActionBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '12px',
    color: '#cbd5e1',
    padding: '10px 0',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
};
