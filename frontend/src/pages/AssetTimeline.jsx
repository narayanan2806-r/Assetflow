import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AssetTimeline() {
  const [assets, setAssets] = useState([]);
  const [assetId, setAssetId] = useState('');
  const [timeline, setTimeline] = useState(null);

  useEffect(() => {
    api.get('/assets').then((res) => setAssets(res.data));
  }, []);

  useEffect(() => {
    if (assetId) {
      api.get(`/timeline/${assetId}`).then((res) => setTimeline(res.data));
    } else {
      setTimeline(null);
    }
  }, [assetId]);

  return (
    <div>
      <h2>Asset Timeline</h2>
      <label>Select Asset</label>
      <select value={assetId} onChange={(e) => setAssetId(e.target.value)}>
        <option value="">Choose an asset…</option>
        {assets.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.asset_tag})</option>)}
      </select>

      {timeline && (
        <div className="timeline-columns">
          <div className="timeline-col">
            <h3>Past</h3>
            {timeline.past.slice(0, -1).map((e) => (
              <div key={e.id} className="timeline-item past">
                <strong>{e.event_type}</strong>
                <p>{e.description}</p>
                <span>{new Date(e.event_date).toLocaleString()}</span>
              </div>
            ))}
            {timeline.past.length <= 1 && <p className="hint">No past events.</p>}
          </div>
          <div className="timeline-col">
            <h3>Present</h3>
            {timeline.present ? (
              <div className="timeline-item present">
                <strong>{timeline.present.event_type}</strong>
                <p>{timeline.present.description}</p>
                <span>{new Date(timeline.present.event_date).toLocaleString()}</span>
              </div>
            ) : (
              <p className="hint">No current status recorded.</p>
            )}
          </div>
          <div className="timeline-col">
            <h3>Future</h3>
            {timeline.future.map((e) => (
              <div key={e.id} className="timeline-item future">
                <strong>{e.event_type}</strong>
                <p>{e.description}</p>
                <span>{new Date(e.event_date).toLocaleString()}</span>
              </div>
            ))}
            {timeline.future.length === 0 && <p className="hint">No upcoming/scheduled events.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
