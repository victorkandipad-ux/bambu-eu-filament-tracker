import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { fetchAllStock, checkPreferencesAvailability, clearStockCache } from '../services/stockService.js';
import filamentCatalog from '../../../scripts/bambu_filaments.json' with { type: 'json' };

const router = Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const stock = await fetchAllStock();
    res.json(stock);
  } catch (error) {
    console.error('Error fetching stock:', error);
    res.status(500).json({ error: 'Failed to fetch stock' });
  }
});

router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    clearStockCache();
    const stock = await fetchAllStock(false);
    res.json({ message: 'Stock cache refreshed', types: Object.keys(stock) });
  } catch (error) {
    console.error('Error refreshing stock:', error);
    res.status(500).json({ error: 'Failed to refresh stock' });
  }
});

router.get('/matching', authenticateToken, async (req, res) => {
  try {
    const { preferences } = req.query;

    if (!preferences) {
      return res.status(400).json({ error: 'Preferences query parameter required' });
    }

    const prefArray = Array.isArray(preferences) ? preferences : [preferences];
    const results = await checkPreferencesAvailability(prefArray);

    res.json(results);
  } catch (error) {
    console.error('Error checking availability:', error);
    res.status(500).json({ error: 'Failed to check availability' });
  }
});

router.get('/catalog', authenticateToken, (req, res) => {
  try {
    res.json(filamentCatalog.filaments);
  } catch (error) {
    console.error('Error fetching catalog:', error);
    res.status(500).json({ error: 'Failed to fetch filament catalog' });
  }
});

export default router;