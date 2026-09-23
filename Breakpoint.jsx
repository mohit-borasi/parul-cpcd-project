import React, { useState, useEffect, useRef } from 'react';

export default function BreakoutMonitor() {
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [level, setLevel] = useState('');
  const [condition, setCondition] = useState('below');
  const [monitoring, setMonitoring] = useState(false);
  const [logs, setLogs] = useState([]);

  const audioRef = useRef(null);

  // Audio object setup
  useEffect(() => {
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
  }, []);

  // Live Price Check Interval
  useEffect(() => {
    if (!monitoring) return;

    const checkBreakout = async () => {
      const cleanSymbol = symbol.trim().replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      const targetLevel = parseFloat(level);

      if (!cleanSymbol) {
        setLogs((prev) => ["⚠️ Please enter a valid symbol name.", ...prev.slice(0, 9)]);
        return;
      }

      try {
        // ✅ Updated: Binance Futures API Endpoint
        const res = await fetch(`https://fapi.binance.com/fapi/v1/ticker/price?symbol=${cleanSymbol}`);
        
        if (!res.ok) {
          throw new Error(`Futures Symbol '${cleanSymbol}' not found on Binance`);
        }

        const data = await res.json();
        const currentPrice = parseFloat(data.price);
        const timeString = new Date().toLocaleTimeString();

        const newLog = `[${timeString}] ${cleanSymbol}: $${currentPrice} | Target: $${targetLevel}`;
        setLogs((prev) => [newLog, ...prev.slice(0, 9)]);

        let isBreakout = false;
        if (condition === 'below' && currentPrice < targetLevel) isBreakout = true;
        if (condition === 'above' && currentPrice > targetLevel) isBreakout = true;

        if (isBreakout) {
          if (audioRef.current) {
            audioRef.current.loop = true;
            audioRef.current.play().catch((e) => console.log("Audio play error:", e));
          }
          setLogs((prev) => [`🔥 BREAKOUT DETECTED at $${currentPrice}! ALARM PLAYING...`, ...prev]);
          setMonitoring(false);
        }
      } catch (err) {
        console.error("Fetch Error:", err);
        setLogs((prev) => [`⚠️ Error: ${err.message}`, ...prev.slice(0, 9)]);
      }
    };

    checkBreakout(); // Immediate first fetch
    const interval = setInterval(checkBreakout, 5000); // Check every 5s

    return () => clearInterval(interval);
  }, [monitoring, symbol, level, condition]);

  const handleStart = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!level || isNaN(parseFloat(level))) {
      alert("Please enter a valid numeric Breakout Target Level!");
      return;
    }

    // Audio Unlock for Browser Policy
    if (audioRef.current) {
      try {
        await audioRef.current.play();
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch (err) {
        console.log("Audio unlock skipped:", err);
      }
    }

    setLogs(["[START] Live price monitoring initialized..."]);
    setMonitoring(true);
  };

  const handleStop = () => {
    setMonitoring(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setLogs((prev) => ["[STOP] Monitoring stopped by user.", ...prev]);
  };

  return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif', maxWidth: '450px', width: '100%', background: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', color: '#333' }}>
      <h2 style={{ marginTop: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        🚨 Crypto Breakout Monitor
      </h2>
      
      <div style={{ marginBottom: '14px' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }}>Crypto Symbol:</label>
        <input 
          type="text" 
          value={symbol} 
          onChange={(e) => setSymbol(e.target.value)} 
          placeholder="e.g. BTCUSDT"
          style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
        />
      </div>

      <div style={{ marginBottom: '14px' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }}>Breakout Target Level ($):</label>
        <input 
          type="number" 
          value={level} 
          onChange={(e) => setLevel(e.target.value)} 
          placeholder="e.g. 60000"
          style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
        />
      </div>

      <div style={{ marginBottom: '18px' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }}>Condition:</label>
        <select 
          value={condition} 
          onChange={(e) => setCondition(e.target.value)}
          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
        >
          <option value="below">Price Below Target</option>
          <option value="above">Price Above Target</option>
        </select>
      </div>

      <div>
        {!monitoring ? (
          <button 
            type="button"
            onClick={handleStart} 
            style={{ width: '100%', background: '#10b981', color: 'white', padding: '12px', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}
          >
            Start Monitoring
          </button>
        ) : (
          <button 
            type="button"
            onClick={handleStop} 
            style={{ width: '100%', background: '#ef4444', color: 'white', padding: '12px', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}
          >
            Stop Monitoring & Alarm
          </button>
        )}
      </div>

      <div style={{ marginTop: '20px', background: '#1e1e1e', color: '#00ff66', padding: '14px', borderRadius: '8px', minHeight: '140px', fontSize: '13px', fontFamily: 'monospace' }}>
        <div style={{ color: '#fff', fontWeight: 'bold', borderBottom: '1px solid #444', paddingBottom: '6px', marginBottom: '8px' }}>
          Live Monitor Log:
        </div>
        {logs.length === 0 ? (
          <span style={{ color: '#888' }}>Click Start to start tracking price...</span>
        ) : (
          logs.map((log, index) => <div key={index} style={{ marginBottom: '4px' }}>{log}</div>)
        )}
      </div>
    </div>
  );
}