import React from 'react';
import BreakoutMonitor from "./BreakoutMonitor";

export default function App() {
  return (
    <div style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <BreakoutMonitor />
    </div>
  );
}