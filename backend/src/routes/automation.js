import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { getNotificationSettings, upsertNotificationSettings } from '../models/NotificationSetting.js';

const router = Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const settings = await getNotificationSettings(req.user.id);
    res.json(settings);
  } catch (error) {
    console.error('Error fetching notification settings:', error);
    res.status(500).json({ error: 'Failed to fetch notification settings' });
  }
});

router.put('/', authenticateToken, async (req, res) => {
  try {
    const { enabled, minAvailableCount } = req.body;

    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ error: 'enabled must be a boolean' });
    }

    if (typeof minAvailableCount !== 'number' || minAvailableCount < 1) {
      return res.status(400).json({ error: 'minAvailableCount must be a positive number' });
    }

    const settings = await upsertNotificationSettings(
      req.user.id,
      enabled,
      minAvailableCount
    );

    res.json(settings);
  } catch (error) {
    console.error('Error updating notification settings:', error);
    res.status(500).json({ error: 'Failed to update notification settings' });
  }
});

export default router;