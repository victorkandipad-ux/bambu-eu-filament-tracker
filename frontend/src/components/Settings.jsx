import { useState, useEffect } from 'react';
import { automationApi } from '../services/api.js';

function Settings() {
  const [settings, setSettings] = useState({ enabled: true, min_available_count: 1 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await automationApi.getSettings();
        setSettings({
          enabled: response.data.enabled ?? true,
          min_available_count: response.data.min_available_count ?? 1,
        });
      } catch (err) {
        setError('Failed to load settings');
      } finally {
        setLoading(false);
      }
    }

    fetchSettings();
  }, []);

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const response = await automationApi.updateSettings(
        settings.enabled,
        settings.min_available_count
      );
      setSettings({
        enabled: response.data.enabled,
        min_available_count: response.data.min_available_count,
      });
      setSuccess('Settings saved successfully');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="card">
        <h2>Notification Settings</h2>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Configure when you receive email notifications about filament availability.
        </p>

        <div className="form-group">
          <div className="flex-between" style={{ marginBottom: '16px' }}>
            <label htmlFor="enabled" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>Enable email notifications</span>
              <label className="toggle">
                <input
                  type="checkbox"
                  id="enabled"
                  checked={settings.enabled}
                  onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                />
                <span className="toggle-slider"></span>
              </label>
            </label>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="minCount">Notify me when at least this many filaments are available</label>
          <input
            id="minCount"
            type="number"
            min="1"
            max="50"
            value={settings.min_available_count}
            onChange={(e) =>
              setSettings({
                ...settings,
                min_available_count: parseInt(e.target.value, 10) || 1,
              })
            }
            style={{ width: '100px' }}
          />
          <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
            You'll receive an email when {settings.min_available_count} or more of your preferred
            filaments are in stock.
          </p>
        </div>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="card">
        <h3>How Notifications Work</h3>
        <ul style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
          <li>Stock is checked automatically every hour</li>
          <li>
            You'll only receive an email if at least {settings.min_available_count} of your
            preferred filaments are in stock
          </li>
          <li>Emails are sent to your registered email address</li>
          <li>Make sure to add your preferred filaments in the Preferences page</li>
        </ul>
      </div>
    </div>
  );
}

export default Settings;