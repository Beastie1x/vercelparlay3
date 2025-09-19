'use client';
import { useState, useEffect } from 'react';

export default function AdminPage() {
  const [keys, setKeys] = useState({
    THEODDS_API_KEY: '',
    SPORTSDATAIO_API_KEY: '',
    SPORTRADAR_API_KEY: '',
    PRIZEPICKS_COOKIE: '',
    UNDERDOG_COOKIE: '',
    KALSHI_API_KEY: '',
    POLL_MS: '20000'
  });

  useEffect(() => {
    const saved = localStorage.getItem('admin_keys');
    if (saved) setKeys(JSON.parse(saved));
  }, []);

  const save = () => {
    localStorage.setItem('admin_keys', JSON.stringify(keys));
    alert('Saved locally. In production with a DB, paste these into the real ENV.');
  };

  return (
    <div className="p-6 space-y-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">Admin Panel</h1>
      <p className="text-neutral-400">Mock Mode: values are stored in your browser only. In live mode, set real ENV vars.</p>
      {Object.keys(keys).map((k) => (
        <div key={k} className="card">
          <label className="block text-sm mb-2">{k}</label>
          <input className="input w-full" value={(keys as any)[k]} onChange={e => setKeys({...keys, [k]: e.target.value})} />
        </div>
      ))}
      <button className="btn" onClick={save}>Save</button>
    </div>
  );
}
