import { pool } from '../config/database.js';

async function getNotificationSettings(userId) {
  const [rows] = await pool.execute(
    'SELECT * FROM notification_settings WHERE user_id = ?',
    [userId]
  );
  return rows[0] || { enabled: true, min_available_count: 1 };
}

async function upsertNotificationSettings(userId, enabled, minAvailableCount) {
  await pool.execute(
    `INSERT INTO notification_settings (user_id, enabled, min_available_count)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE enabled = ?, min_available_count = ?`,
    [userId, enabled, minAvailableCount, enabled, minAvailableCount]
  );
  return getNotificationSettings(userId);
}

async function getUsersWithNotificationsEnabled() {
  const [rows] = await pool.execute(
    'SELECT user_id, min_available_count FROM notification_settings WHERE enabled = TRUE'
  );
  return rows;
}

export { getNotificationSettings, upsertNotificationSettings, getUsersWithNotificationsEnabled };