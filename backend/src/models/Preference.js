import { pool } from '../config/database.js';

async function addPreference(userId, filamentName) {
  try {
    const [result] = await pool.execute(
      'INSERT INTO user_preferences (user_id, filament_name) VALUES (?, ?)',
      [userId, filamentName]
    );
    return { id: result.insertId, user_id: userId, filament_name: filamentName };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return null; // Already exists
    }
    throw error;
  }
}

async function getPreferencesByUserId(userId) {
  const [rows] = await pool.execute(
    'SELECT id, filament_name FROM user_preferences WHERE user_id = ?',
    [userId]
  );
  return rows;
}

async function deletePreference(userId, preferenceId) {
  const [result] = await pool.execute(
    'DELETE FROM user_preferences WHERE id = ? AND user_id = ?',
    [preferenceId, userId]
  );
  return result.affectedRows > 0;
}

async function deleteAllPreferences(userId) {
  await pool.execute(
    'DELETE FROM user_preferences WHERE user_id = ?',
    [userId]
  );
}

export { addPreference, getPreferencesByUserId, deletePreference, deleteAllPreferences };