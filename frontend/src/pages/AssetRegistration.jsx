import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyForm = { asset_tag: '', name: '', category: '', purchase_date: '', value: '', location: '', description: '' };

export default function AssetRegistration() {
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = () => {
    api.get('/assets', { params: search ? { search } : {} }).then((res) => setAssets(res.data));
  };

  useEffect(load, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/assets', form);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add asset');
    }
  };

  return (
    <div>
      <h2>Asset Registration</h2>
      <form className="form-card" onSubmit={handleSubmit}>
        {error && <div className="alert-error">{error}</div>}
        <div className="form-row">
          <div>
            <label>Asset Tag</label>
            <input required value={form.asset_tag} onChange={(e) => setForm({ ...form, asset_tag: e.target.value })} />
          </div>
          <div>
            <label>Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label>Category</label>
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </div>
        </div>
        <div className="form-row">
          <div>
            <label>Purchase Date</label>
            <input type="date" value={form.purchase_date} onChange={(e) => setForm({ ...form, purchase_date: e.target.value })} />
          </div>
          <div>
            <label>Value (₹)</label>
            <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
          </div>
          <div>
            <label>Location</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
        </div>
        <label>Description</label>
        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn-primary" type="submit">Register Asset</button>
      </form>

      <div className="table-header">
        <h3>All Assets</h3>
        <input className="search-box" placeholder="Search assets…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <table className="table">
        <thead>
          <tr><th>Tag</th><th>Name</th><th>Category</th><th>Status</th><th>Location</th><th>Value</th></tr>
        </thead>
        <tbody>
          {assets.map((a) => (
            <tr key={a.id}>
              <td>{a.asset_tag}</td>
              <td>{a.name}</td>
              <td>{a.category}</td>
              <td><span className={`badge status-${a.status}`}>{a.status}</span></td>
              <td>{a.location}</td>
              <td>₹{Number(a.value).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
