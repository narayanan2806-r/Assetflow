import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AssetAllocation() {
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [assetId, setAssetId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    const [a, e, al] = await Promise.all([
      api.get('/assets', { params: { status: 'available' } }),
      api.get('/organization/employees'),
      api.get('/allocations'),
    ]);
    setAssets(a.data);
    setEmployees(e.data);
    setAllocations(al.data);
  };

  useEffect(() => { load(); }, []);

  const allocate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/allocations', { asset_id: assetId, employee_id: employeeId });
      setMessage('Asset allocated successfully.');
      setAssetId('');
      setEmployeeId('');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Allocation failed');
    }
  };

  const returnAsset = async (id) => {
    await api.put(`/allocations/${id}/return`);
    load();
  };

  return (
    <div>
      <h2>Asset Allocation</h2>
      <form className="form-card" onSubmit={allocate}>
        {error && <div className="alert-error">{error}</div>}
        {message && <div className="alert-success">{message}</div>}
        <div className="form-row">
          <div>
            <label>Available Asset</label>
            <select required value={assetId} onChange={(e) => setAssetId(e.target.value)}>
              <option value="">Select asset…</option>
              {assets.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.asset_tag})</option>)}
            </select>
          </div>
          <div>
            <label>Employee</label>
            <select required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
              <option value="">Select employee…</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
        </div>
        <button className="btn-primary" type="submit">Allocate Asset</button>
      </form>

      <h3>Allocations</h3>
      <table className="table">
        <thead><tr><th>Asset</th><th>Employee</th><th>Allocated Date</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {allocations.map((a) => (
            <tr key={a.id}>
              <td>{a.asset_name} ({a.asset_tag})</td>
              <td>{a.employee_name}</td>
              <td>{a.allocated_date}</td>
              <td><span className={`badge status-${a.status}`}>{a.status}</span></td>
              <td>
                {a.status === 'active' && (
                  <button className="btn-secondary" onClick={() => returnAsset(a.id)}>Return</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
