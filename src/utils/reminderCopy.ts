// src/utils/reminderCopy.ts
// Browsers cannot deliver scheduled local reminders, so web promises only what it
// does: flag the item inside the fridge once the reminder window opens.

import { Platform } from 'react-native';

export const remindersSupported = Platform.OS !== 'web';

export const EXPIRY_HELPER = remindersSupported
  ? "We'll remind you before it expires."
  : "We'll flag it in your fridge before it expires.";

export const REMINDER_LABEL = remindersSupported ? 'Remind me' : 'Flag it before expiry';

export const REMINDER_HELPER = remindersSupported
  ? "You'll get a notification on the morning of that day."
  : 'Your fridge will mark it as expiring soon from that day.';
