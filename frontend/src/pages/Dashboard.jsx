import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/summary')
      .then((res) => setSummary(res.data))
      .catch(() => setError('Failed to load dashboard data'));
  }, []);

  if (error) return <div className="alert-error">{error}</div>;
  if (!summary) return <div>Loading…</div>;

  const cards = [
    { label: 'Total Assets', value: summary.totalAssets, color: '#4f46e5' },
    { label: 'Allocated', value: summary.allocated, color: '#0ea5e9' },
    { label: 'Available', value: summary.available, color: '#16a34a' },
    { label: 'In Maintenance', value: summary.maintenance, color: '#f59e0b' },
    { label: 'Active Bookings', value: summary.activeBookings, color: '#db2777' },
  ];

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="card-grid">
        {cards.map((c) => (
          <div key={c.label} className="stat-card" style={{ borderTopColor: c.color }}>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <h3>Recent Activity</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Asset</th>
            <th>Event</th>
            <th>Description</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {summary.recentActivity.map((r) => (
            <tr key={r.id}>
              <td>{r.asset_name}</td>
              <td><span className="badge">{r.event_type}</span></td>
              <td>{r.description}</td>
              <td>{new Date(r.event_date).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
