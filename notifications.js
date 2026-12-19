import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false }),
});
export async function setup() {
  try {
    if (Platform.OS === 'android')
      await Notifications.setNotificationChannelAsync('default', { name: 'KUNIM', importance: Notifications.AndroidImportance.HIGH });
  } catch (e) {}
}
export async function ask() {
  try {
    const p = await Notifications.getPermissionsAsync();
    if (!p.granted && p.canAskAgain) await Notifications.requestPermissionsAsync();
  } catch (e) {}
}
// Scheduled OS-level notifications keep working when the app is minimized or the screen is locked.
export async function schedule(items) {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const i of items) {
      if (i.at <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({ content: { title: 'KUNIM', body: i.body, sound: true }, trigger: new Date(i.at) });
    }
  } catch (e) {}
}
export const cancel = () => { try { return Notifications.cancelAllScheduledNotificationsAsync(); } catch (e) {} };
