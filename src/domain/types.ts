// src/domain/types.ts
// Core domain interfaces and types per TRD section 5.

export type CompartmentId = 'freezer' | 'packed' | 'veggies';

export type ItemStatus = 'fresh' | 'expiringSoon' | 'expired';

export interface Item {
  id: string; // unique, generated on creation
  catalogId: string | null; // null for custom items (P1)
  name: string;
  compartment: CompartmentId;
  imageKey: string; // key into itemImages map
  quantity: number; // integer, 1..99
  expiryDate: string; // 'YYYY-MM-DD' (local calendar date, no time or timezone)
  reminderDays: number; // days before expiry, default 2
  notificationId: string | null; // id returned by the notification scheduler
  addedAt: string; // ISO 8601 timestamp
}

export interface Settings {
  defaultReminderDays: number; // default 2
  hasSeenWelcome: boolean;
  hasPromptedNotificationPermission?: boolean;
  soundOff?: boolean;
}

export type SortMode = 'expiry' | 'name' | 'added';

/** What happened to an item that left the fridge. */
export interface HistoryEntry {
  itemId: string;
  name: string;
  outcome: 'used' | 'wasted';
  at: string; // ISO 8601 timestamp
}

export interface CatalogEntry {
  id: string; // empty for custom items typed by the user
  name: string;
  compartment: CompartmentId;
  imageKey: string;
  defaultShelfLifeDays?: number; // used for suggested expiry (P1)
}

export interface CompartmentInfo {
  id: CompartmentId;
  name: string;
  shortName: string; // screen headers
  chipName: string; // chips and "Add to ..." titles
  icon: string;
}

export interface CompartmentSummary {
  count: number;
  expiringSoonCount: number;
  expiredCount: number;
}
