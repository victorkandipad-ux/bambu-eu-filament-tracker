import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { preferencesApi, stockApi } from '../services/api.js';

function Dashboard() {
  const [preferences, setPreferences] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const prefResponse = await preferencesApi.getAll();
        setPreferences(prefResponse.data);

        if (prefResponse.data.length > 0) {
          const names = prefResponse.data.map((p) => p.filament_name);
          const availResponse = await stockApi.checkAvailability(names);
          setAvailability(availResponse.data);
        }
      } catch (err) {
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="card">
        <div className="flex-between">
          <h2>Your Preferences</h2>
          <Link to="/preferences">
            <button>Manage Preferences</button>
          </Link>
        </div>
        {error && <div className="error">{error}</div>}
        {preferences.length === 0 ? (
          <p>
            No preferences set. <Link to="/preferences">Add some filaments</Link> to track.
          </p>
        ) : (
          <div>
            <p style={{ marginBottom: '16px' }}>
              You are tracking {preferences.length} filament{preferences.length !== 1 ? 's' : ''}.
            </p>
            <h3>Availability Status</h3>
            {availability.length > 0 ? (
              <div>
                {availability.map((item, idx) => (
                  <div key={idx} className="preference-item">
                    <span>{item.name}</span>
                    <span className={`tag ${item.available ? 'available' : 'unavailable'}`}>
                      {item.available ? 'Available' : 'Out of Stock'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="loading">Checking availability...</p>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/stock">
            <button className="secondary">View All Stock</button>
          </Link>
          <Link to="/settings">
            <button className="secondary">Notification Settings</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;