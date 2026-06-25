export interface UserAccount {
  Id: number;
  Username: string;
  Password?: string;
  Role: 'Admin' | 'Police';
  Phone: string;
  BadgeNumber?: string;
}

export interface Police {
  Id: number;
  Name: string;
  Email: string;
  Phone: string;
  BadgeNumber: string;
  Status: 'Active' | 'Inactive';
}

export interface Vehicle {
  PlateNumber: string;
  Color: string;
  OwnerName: string;
  Phone: string;
  Status: 'Blacklist' | 'Whitelist' | 'Clear';
  Reason?: string;
}

export interface BlacklistWhitelistItem {
  Id: number;
  PlateNumber: string;
  Color: string;
  ListType: 'Blacklist' | 'Whitelist';
  Reason: string;
  DateAdded: string;
}

export interface ScanHistory {
  Id: number;
  PlateNumber: string;
  Color: string;
  DateTime: string;
  Location: string;
  PoliceName: string;
  IsFlagged: boolean;
  StatusResult: 'Blacklist' | 'Whitelist' | 'Clear';
}

export interface NotificationItem {
  Id: number;
  PlateNumber: string;
  Color: string;
  DateTime: string;
  Location: string;
  PoliceName: string;
  IsRead: boolean;
}

export type AppMode = 'Simulator' | 'Architecture';
export type UserRole = 'Guest' | 'Admin' | 'Police';
export type SimulatorTab = 'Dashboard' | 'ManagePolice' | 'List' | 'Notifications' | 'Scan' | 'History' | 'MySQL';
