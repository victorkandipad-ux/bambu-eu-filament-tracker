import { useState, useEffect } from 'react';
import { stockApi } from '../services/api.js';

function Stock() {
  const [stock, setStock] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');

  useEffect(() => {
    async function fetchStock() {
      try {
        setLoading(true);
        const response = await stockApi.getAll();
        setStock(response.data);
      } catch (err) {
        setError('Failed to fetch stock');
      } finally {
        setLoading(false);
      }
    }

    fetchStock();
  }, []);

  const types = Object.keys(stock);

  const filteredStock = {};
  Object.entries(stock).forEach(([type, items]) => {
    if (!filter || type.toLowerCase().includes(filter.toLowerCase())) {
      filteredStock[type] = items;
    }
  });

  if (loading) return <div className="loading">Loading stock data...</div>;

  return (
    <div>
      <div className="card">
        <h2>Current Stock</h2>
        {error && <div className="error">{error}</div>}
        <div className="form-group">
          <input
            type="text"
            placeholder="Filter by filament type..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <p style={{ marginBottom: '16px', color: '#666' }}>
          Showing in-stock items from Bambu Lab EU Store
        </p>

        {Object.entries(filteredStock).map(([type, items]) => (
          <div key={type} style={{ marginBottom: '24px' }}>
            <h3>{type}</h3>
            {items.length === 0 ? (
              <p style={{ color: '#666' }}>No items in stock</p>
            ) : (
              <ul style={{ paddingLeft: '20px' }}>
                {items.map((item, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        {Object.keys(filteredStock).length === 0 && (
          <p>No filaments match your filter.</p>
        )}
      </div>
    </div>
  );
}

export default Stock;