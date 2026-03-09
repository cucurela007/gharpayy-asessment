// src/db/DBContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import { initDB } from './database';

const DBContext = createContext(null);

export function DBProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    initDB()
      .then(() => setReady(true))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',background:'#0a0e1a',color:'#ef4444',fontFamily:'sans-serif',flexDirection:'column',gap:12 }}>
      <div style={{fontSize:32}}>⚠️</div>
      <div>Failed to initialize database</div>
      <div style={{fontSize:12,color:'#64748b'}}>{error}</div>
    </div>
  );

  if (!ready) return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',background:'#0a0e1a',color:'#f97316',fontFamily:'sans-serif',flexDirection:'column',gap:16 }}>
      <div className="spinner" style={{width:40,height:40,border:'3px solid #1e2d45',borderTop:'3px solid #f97316',borderRadius:'50%',animation:'spin 0.8s linear infinite'}} />
      <div style={{fontSize:14,color:'#94a3b8'}}>Initializing Gharpayy CRM...</div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return <DBContext.Provider value={{ ready }}>{children}</DBContext.Provider>;
}

export function useDB() { return useContext(DBContext); }
