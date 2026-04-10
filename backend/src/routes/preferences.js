import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { addPreference, getPreferencesByUserId, deletePreference } from '../models/Preference.js';

const router = Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const preferences = await getPreferencesByUserId(req.user.id);
    res.json(preferences);
  } catch (error) {
    console.error('Error fetching preferences:', error);
    res.status(500).json({ error: 'Failed to fetch preferences' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { filamentName } = req.body;

    if (!filamentName || typeof filamentName !== 'string') {
      return res.status(400).json({ error: 'Filament name is required' });
    }

    const trimmedName = filamentName.trim();
    if (trimmedName.length === 0) {
      return res.status(400).json({ error: 'Filament name cannot be empty' });
    }

    const preference = await addPreference(req.user.id, trimmedName);

    if (!preference) {
      return res.status(409).json({ error: 'Preference already exists' });
    }

    res.status(201).json(preference);
  } catch (error) {
    console.error('Error adding preference:', error);
    res.status(500).json({ error: 'Failed to add preference' });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const preferenceId = req.params.id;
    const deleted = await deletePreference(req.user.id, preferenceId);

    if (!deleted) {
      return res.status(404).json({ error: 'Preference not found' });
    }

    res.json({ message: 'Preference deleted successfully' });
  } catch (error) {
    console.error('Error deleting preference:', error);
    res.status(500).json({ error: 'Failed to delete preference' });
  }
});

export default router;