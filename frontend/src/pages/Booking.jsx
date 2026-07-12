import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Booking() {
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({ asset_id: '', employee_id: '', start_time: '', end_time: '', purpose: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    const [a, e, b] = await Promise.all([
      api.get('/assets'),
      api.get('/organization/employees'),
      api.get('/bookings'),
    ]);
    setAssets(a.data);
    setEmployees(e.data);
    setBookings(b.data);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/bookings', form);
      setMessage('Booking confirmed.');
      setForm({ asset_id: '', employee_id: '', start_time: '', end_time: '', purpose: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    }
  };

  const cancel = async (id) => {
    await api.put(`/bookings/${id}/cancel`);
    load();
  };

  return (
    <div>
      <h2>Resource Booking</h2>
      <form className="form-card" onSubmit={submit}>
        {error && <div className="alert-error">{error}</div>}
        {message && <div className="alert-success">{message}</div>}
        <div className="form-row">
          <div>
            <label>Asset</label>
            <select required value={form.asset_id} onChange={(e) => setForm({ ...form, asset_id: e.target.value })}>
              <option value="">Select asset…</option>
              {assets.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.asset_tag})</option>)}
            </select>
          </div>
          <div>
            <label>Employee</label>
            <select required value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })}>
              <option value="">Select employee…</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div>
            <label>Start Time</label>
            <input type="datetime-local" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} />
          </div>
          <div>
            <label>End Time</label>
            <input type="datetime-local" required value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
          </div>
        </div>
        <label>Purpose</label>
        <input value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
        <button className="btn-primary" type="submit">Book Asset</button>
      </form>

      <h3>Upcoming Bookings</h3>
      <table className="table">
        <thead><tr><th>Asset</th><th>Employee</th><th>From</th><th>To</th><th>Purpose</th><th></th></tr></thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id}>
              <td>{b.asset_name} ({b.asset_tag})</td>
              <td>{b.employee_name}</td>
              <td>{new Date(b.start_time).toLocaleString()}</td>
              <td>{new Date(b.end_time).toLocaleString()}</td>
              <td>{b.purpose}</td>
              <td><button className="btn-secondary" onClick={() => cancel(b.id)}>Cancel</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
