import cron from 'node-cron';
import { getUsersWithNotificationsEnabled } from '../models/NotificationSetting.js';
import { getPreferencesByUserId } from '../models/Preference.js';
import { getUserById } from '../models/User.js';
import { checkPreferencesAvailability } from './stockService.js';
import { sendAvailabilityEmail } from './emailService.js';

async function checkAndNotifyUser(userId, minAvailableCount) {
  try {
    const preferences = await getPreferencesByUserId(userId);

    if (preferences.length === 0) {
      return;
    }

    const prefNames = preferences.map(p => p.filament_name);
    const availability = await checkPreferencesAvailability(prefNames);
    const available = availability.filter(a => a.available);

    if (available.length >= minAvailableCount) {
      const user = await getUserById(userId);

      if (user) {
        console.log(`Notifying user ${user.email} about ${available.length} available filaments`);
        await sendAvailabilityEmail(user.email, available);
      }
    }
  } catch (error) {
    console.error(`Error checking notifications for user ${userId}:`, error);
  }
}

async function runStockCheck() {
  console.log('Running scheduled stock check...');
  const users = await getUsersWithNotificationsEnabled();

  for (const { user_id, min_available_count } of users) {
    await checkAndNotifyUser(user_id, min_available_count);
  }

  console.log(`Stock check complete. Processed ${users.length} users.`);
}

function startScheduler() {
  // Run every hour at minute 0
  cron.schedule('0 * * * *', runStockCheck);
  console.log('Stock check scheduler started (hourly)');
}

export { startScheduler, runStockCheck };