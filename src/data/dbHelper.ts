import { 
  UserAccount, Police, BlacklistWhitelistItem, Vehicle, ScanHistory, NotificationItem 
} from '../types';
import { 
  INITIAL_USER_ACCOUNTS, INITIAL_POLICE_LIST, INITIAL_BLACKLIST_WHITELIST, VEHICLE_DATABASE, INITIAL_SCAN_HISTORY, INITIAL_NOTIFICATIONS 
} from './mockData';

// Simulated DB Keys
const KEYS = {
  USERS: 'vpnr_users',
  POLICE: 'vpnr_police',
  BLACKLIST_WHITELIST: 'vpnr_blacklist_whitelist',
  VEHICLES: 'vpnr_vehicles',
  SCAN_HISTORY: 'vpnr_scan_history',
  NOTIFICATIONS: 'vpnr_notifications'
};

export class SimulatedDatabase {
  static init() {
    if (!localStorage.getItem(KEYS.USERS)) {
      localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USER_ACCOUNTS));
    }
    if (!localStorage.getItem(KEYS.POLICE)) {
      localStorage.setItem(KEYS.POLICE, JSON.stringify(INITIAL_POLICE_LIST));
    }
    if (!localStorage.getItem(KEYS.BLACKLIST_WHITELIST)) {
      localStorage.setItem(KEYS.BLACKLIST_WHITELIST, JSON.stringify(INITIAL_BLACKLIST_WHITELIST));
    }
    if (!localStorage.getItem(KEYS.VEHICLES)) {
      localStorage.setItem(KEYS.VEHICLES, JSON.stringify(VEHICLE_DATABASE));
    }
    if (!localStorage.getItem(KEYS.SCAN_HISTORY)) {
      localStorage.setItem(KEYS.SCAN_HISTORY, JSON.stringify(INITIAL_SCAN_HISTORY));
    }
    if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
      localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    }
  }

  static reset() {
    localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USER_ACCOUNTS));
    localStorage.setItem(KEYS.POLICE, JSON.stringify(INITIAL_POLICE_LIST));
    localStorage.setItem(KEYS.BLACKLIST_WHITELIST, JSON.stringify(INITIAL_BLACKLIST_WHITELIST));
    localStorage.setItem(KEYS.VEHICLES, JSON.stringify(VEHICLE_DATABASE));
    localStorage.setItem(KEYS.SCAN_HISTORY, JSON.stringify(INITIAL_SCAN_HISTORY));
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
  }

  // --- REPOSITORIES (Data Access Layer) ---

  // 1. User Account Repository
  static getUsers(): UserAccount[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
  }

  // 2. Police Repository
  static getPoliceList(): Police[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.POLICE) || '[]');
  }

  static savePoliceList(list: Police[]) {
    localStorage.setItem(KEYS.POLICE, JSON.stringify(list));
  }

  static addPolice(police: Omit<Police, 'Id'>, password?: string): Police {
    const list = this.getPoliceList();
    const newId = list.length > 0 ? Math.max(...list.map(p => p.Id)) + 1 : 1;
    const newPolice: Police = { ...police, Id: newId };
    list.push(newPolice);
    this.savePoliceList(list);

    // Also add to User Account
    const users = this.getUsers();
    users.push({
      Id: users.length > 0 ? Math.max(...users.map(u => u.Id)) + 1 : 1,
      Username: police.BadgeNumber.toLowerCase(),
      Password: password || "123",
      Role: "Police",
      Phone: police.Phone,
      BadgeNumber: police.BadgeNumber
    });
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));

    return newPolice;
  }

  static updatePolice(police: Police) {
    const list = this.getPoliceList();
    const index = list.findIndex(p => p.Id === police.Id);
    if (index !== -1) {
      list[index] = police;
      this.savePoliceList(list);

      // Update phone in User Account too
      const users = this.getUsers();
      const userIndex = users.findIndex(u => u.BadgeNumber === police.BadgeNumber);
      if (userIndex !== -1) {
        users[userIndex].Phone = police.Phone;
        localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      }
    }
  }

  // 3. Vehicle Profile / Blacklist Repository
  static getVehicles(): Vehicle[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.VEHICLES) || '[]');
  }

  static getBlacklistWhitelist(): BlacklistWhitelistItem[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.BLACKLIST_WHITELIST) || '[]');
  }

  static saveBlacklistWhitelist(list: BlacklistWhitelistItem[]) {
    localStorage.setItem(KEYS.BLACKLIST_WHITELIST, JSON.stringify(list));
  }

  static saveVehicles(list: Vehicle[]) {
    localStorage.setItem(KEYS.VEHICLES, JSON.stringify(list));
  }

  static addBlacklistWhitelistItem(item: Omit<BlacklistWhitelistItem, 'Id' | 'DateAdded'>): BlacklistWhitelistItem {
    const list = this.getBlacklistWhitelist();
    const newId = list.length > 0 ? Math.max(...list.map(i => i.Id)) + 1 : 1;
    const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newItem: BlacklistWhitelistItem = {
      ...item,
      Id: newId,
      DateAdded: dateStr
    };
    list.push(newItem);
    this.saveBlacklistWhitelist(list);

    // Sync vehicle profile status in Vehicle Profile table
    const vehicles = this.getVehicles();
    const index = vehicles.findIndex(v => v.PlateNumber === item.PlateNumber);
    if (index !== -1) {
      vehicles[index].Status = item.ListType;
      vehicles[index].Reason = item.Reason;
      vehicles[index].Color = item.Color;
    } else {
      vehicles.push({
        PlateNumber: item.PlateNumber,
        Color: item.Color,
        OwnerName: "Chưa Đăng Ký",
        Phone: "N/A",
        Status: item.ListType,
        Reason: item.Reason
      });
    }
    this.saveVehicles(vehicles);

    return newItem;
  }

  static removeBlacklistWhitelistItem(id: number) {
    const list = this.getBlacklistWhitelist();
    const item = list.find(i => i.Id === id);
    if (item) {
      const updatedList = list.filter(i => i.Id !== id);
      this.saveBlacklistWhitelist(updatedList);

      // Reset vehicle profile status
      const vehicles = this.getVehicles();
      const index = vehicles.findIndex(v => v.PlateNumber === item.PlateNumber);
      if (index !== -1) {
        vehicles[index].Status = 'Clear';
        vehicles[index].Reason = undefined;
      }
      this.saveVehicles(vehicles);
    }
  }

  // 4. Scan History Repository
  static getScanHistory(): ScanHistory[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.SCAN_HISTORY) || '[]');
  }

  static addScanHistory(history: Omit<ScanHistory, 'Id'>): ScanHistory {
    const list = this.getScanHistory();
    const newId = list.length > 0 ? Math.max(...list.map(h => h.Id)) + 1 : 1;
    const newHistory: ScanHistory = { ...history, Id: newId };
    list.unshift(newHistory); // Newest scans first
    localStorage.setItem(KEYS.SCAN_HISTORY, JSON.stringify(list));

    // If blacklisted, trigger a notification
    if (history.StatusResult === 'Blacklist') {
      this.addNotification({
        PlateNumber: history.PlateNumber,
        Color: history.Color,
        DateTime: history.DateTime,
        Location: history.Location,
        PoliceName: history.PoliceName,
        IsRead: false
      });
    }

    return newHistory;
  }

  // 5. Notification Repository
  static getNotifications(): NotificationItem[] {
    this.init();
    return JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]');
  }

  static addNotification(notif: Omit<NotificationItem, 'Id'>): NotificationItem {
    const list = this.getNotifications();
    const newId = list.length > 0 ? Math.max(...list.map(n => n.Id)) + 1 : 1;
    const newNotif: NotificationItem = { ...notif, Id: newId };
    list.unshift(newNotif); // Newest alerts first
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(list));
    return newNotif;
  }

  static markNotificationAsRead(id: number) {
    const list = this.getNotifications();
    const index = list.findIndex(n => n.Id === id);
    if (index !== -1) {
      list[index].IsRead = true;
      localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(list));
    }
  }

  static markAllNotificationsAsRead() {
    const list = this.getNotifications();
    const updated = list.map(n => ({ ...n, IsRead: true }));
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(updated));
  }

  static importBlacklistWhitelistItems(items: BlacklistWhitelistItem[]) {
    const current = this.getBlacklistWhitelist();
    const vehicles = this.getVehicles();
    
    items.forEach(item => {
      const existsIndex = current.findIndex(c => c.PlateNumber.replace(/[-.]/g, '').toLowerCase() === item.PlateNumber.replace(/[-.]/g, '').toLowerCase());
      if (existsIndex !== -1) {
        current[existsIndex] = { ...current[existsIndex], ...item, Id: current[existsIndex].Id };
      } else {
        const newId = current.length > 0 ? Math.max(...current.map(i => i.Id)) + 1 : 1;
        current.push({ ...item, Id: newId });
      }

      const vIndex = vehicles.findIndex(v => v.PlateNumber.replace(/[-.]/g, '').toLowerCase() === item.PlateNumber.replace(/[-.]/g, '').toLowerCase());
      if (vIndex !== -1) {
        vehicles[vIndex].Status = item.ListType;
        vehicles[vIndex].Reason = item.Reason;
        vehicles[vIndex].Color = item.Color;
      } else {
        vehicles.push({
          PlateNumber: item.PlateNumber,
          Color: item.Color,
          OwnerName: "Imported (MySQL)",
          Phone: "N/A",
          Status: item.ListType,
          Reason: item.Reason
        });
      }
    });

    this.saveBlacklistWhitelist(current);
    this.saveVehicles(vehicles);
  }
}
