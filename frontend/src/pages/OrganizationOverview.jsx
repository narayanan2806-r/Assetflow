import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function OrganizationOverview() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/organization/overview').then((res) => setData(res.data));
  }, []);

  if (!data) return <div>Loading…</div>;
  const { company, summary } = data;

  const cards = [
    { label: 'Departments', value: summary.departments },
    { label: 'Employees', value: summary.employees },
    { label: 'Total Assets', value: summary.totalAssets },
    { label: 'Allocated Assets', value: summary.allocatedAssets },
    { label: 'Available Assets', value: summary.availableAssets },
  ];

  return (
    <div>
      <h2>Organization Overview</h2>
      <div className="company-card">
        <h3>{company?.name}</h3>
        <p>{company?.industry} · Founded {company?.founded_year}</p>
        <p>{company?.address}</p>
      </div>
      <div className="card-grid">
        {cards.map((c) => (
          <div key={c.label} className="stat-card">
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
