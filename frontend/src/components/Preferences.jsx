import { useState, useEffect } from 'react';
import { preferencesApi, stockApi } from '../services/api.js';

function Preferences() {
  const [preferences, setPreferences] = useState([]);
  const [filamentCatalog, setFilamentCatalog] = useState([]);
  const [selectedFilament, setSelectedFilament] = useState('');
  const [customFilament, setCustomFilament] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const [prefRes, catalogRes] = await Promise.all([
          preferencesApi.getAll(),
          stockApi.getCatalog(),
        ]);
        setPreferences(prefRes.data);
        setFilamentCatalog(catalogRes.data);
      } catch (err) {
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const handleAddPreference = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const filamentName = selectedFilament || customFilament.trim();
    if (!filamentName) {
      setError('Please select or enter a filament');
      return;
    }

    setSaving(true);
    try {
      const response = await preferencesApi.add(filamentName);
      setPreferences([...preferences, response.data]);
      setSelectedFilament('');
      setCustomFilament('');
      setSuccess('Preference added successfully');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add preference');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePreference = async (id) => {
    try {
      await preferencesApi.delete(id);
      setPreferences(preferences.filter((p) => p.id !== id));
      setSuccess('Preference removed');
    } catch (err) {
      setError('Failed to delete preference');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="card">
        <h2>Add Preference</h2>
        <p style={{ marginBottom: '16px', color: '#666' }}>
          Select filaments from the Bambu Lab catalog. You'll be notified when they become available.
        </p>
        <form onSubmit={handleAddPreference}>
          <div className="form-group">
            <label htmlFor="filament">Select from filament catalog</label>
            <select
              id="filament"
              value={selectedFilament}
              onChange={(e) => {
                setSelectedFilament(e.target.value);
                setCustomFilament('');
              }}
            >
              <option value="">-- Select a filament --</option>
              {filamentCatalog.map((filament, idx) => (
                <option key={idx} value={filament}>
                  {filament}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="custom">Or enter custom filament name</label>
            <input
              id="custom"
              type="text"
              placeholder="e.g., PLA Basic - Jade White (10100) / Refill / 1 kg"
              value={customFilament}
              onChange={(e) => {
                setCustomFilament(e.target.value);
                setSelectedFilament('');
              }}
            />
          </div>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}
          <button type="submit" disabled={saving}>
            {saving ? 'Adding...' : 'Add Preference'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Your Preferences ({preferences.length})</h2>
        {preferences.length === 0 ? (
          <p>No preferences added yet. Add filaments above to receive notifications when they are in stock.</p>
        ) : (
          <div>
            {preferences.map((pref) => (
              <div key={pref.id} className="preference-item">
                <span>{pref.filament_name}</span>
                <button
                  className="danger"
                  onClick={() => handleDeletePreference(pref.id)}
                  style={{ padding: '4px 12px' }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Preferences;