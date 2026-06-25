import { UserAccount, Police, BlacklistWhitelistItem, Vehicle, ScanHistory, NotificationItem } from '../types';

export const INITIAL_USER_ACCOUNTS: UserAccount[] = [
  { Id: 1, Username: "admin", Password: "123", Role: "Admin", Phone: "0901234567" },
  { Id: 2, Username: "police1", Password: "123", Role: "Police", Phone: "0912345678", BadgeNumber: "P101" },
  { Id: 3, Username: "police2", Password: "123", Role: "Police", Phone: "0923456789", BadgeNumber: "P102" }
];

export const INITIAL_POLICE_LIST: Police[] = [
  { Id: 1, Name: "Nguyễn Văn Hùng", Email: "hung.nv@police.gov.vn", Phone: "0912345678", BadgeNumber: "P101", Status: "Active" },
  { Id: 2, Name: "Lê Minh Tuấn", Email: "tuan.lm@police.gov.vn", Phone: "0923456789", BadgeNumber: "P102", Status: "Active" },
  { Id: 3, Name: "Trần Thị Mai", Email: "mai.tt@police.gov.vn", Phone: "0934567890", BadgeNumber: "P103", Status: "Active" }
];

export const INITIAL_BLACKLIST_WHITELIST: BlacklistWhitelistItem[] = [
  { Id: 1, PlateNumber: "29A-123.45", Color: "Đỏ", ListType: "Blacklist", Reason: "Xe tang vật vụ án cướp giật ngày 15/06/2026", DateAdded: "2026-06-15 14:30" },
  { Id: 2, PlateNumber: "30F-999.99", Color: "Đen", ListType: "Whitelist", Reason: "Xe công vụ đặc biệt, miễn kiểm tra", DateAdded: "2026-06-10 08:00" },
  { Id: 3, PlateNumber: "51G-888.88", Color: "Trắng", ListType: "Blacklist", Reason: "Xe chưa đóng phạt nguội quá hạn (36 lỗi vượt đèn đỏ)", DateAdded: "2026-06-20 17:15" },
  { Id: 4, PlateNumber: "43B-777.77", Color: "Xanh Dương", ListType: "Whitelist", Reason: "Xe của ban chỉ huy phòng cảnh sát giao thông", DateAdded: "2026-06-12 11:45" },
  { Id: 5, PlateNumber: "30H-567.89", Color: "Bạc", ListType: "Blacklist", Reason: "Xe mất cắp, chủ xe báo mất tại Quận Hoàn Kiếm", DateAdded: "2026-06-24 09:10" }
];

// Database of all registered vehicles in SQL Server 2008 for checking
export const VEHICLE_DATABASE: Vehicle[] = [
  { PlateNumber: "29A-123.45", Color: "Đỏ", OwnerName: "Phạm Văn Nam", Phone: "0944445555", Status: "Blacklist", Reason: "Xe tang vật vụ án cướp giật ngày 15/06/2026" },
  { PlateNumber: "30F-999.99", Color: "Đen", OwnerName: "Trần Thế Anh", Phone: "0955556666", Status: "Whitelist", Reason: "Xe công vụ đặc biệt, miễn kiểm tra" },
  { PlateNumber: "51G-888.88", Color: "Trắng", OwnerName: "Nguyễn Hoàng Hải", Phone: "0966667777", Status: "Blacklist", Reason: "Xe chưa đóng phạt nguội quá hạn (36 lỗi vượt đèn đỏ)" },
  { PlateNumber: "43B-777.77", Color: "Xanh Dương", OwnerName: "Vũ Văn Minh", Phone: "0977778888", Status: "Whitelist", Reason: "Xe của ban chỉ huy phòng cảnh sát giao thông" },
  { PlateNumber: "30H-567.89", Color: "Bạc", OwnerName: "Hoàng Thanh Thảo", Phone: "0988889999", Status: "Blacklist", Reason: "Xe mất cắp, chủ xe báo mất tại Quận Hoàn Kiếm" },
  // Normal cars
  { PlateNumber: "29D-456.78", Color: "Xám", OwnerName: "Ngô Quốc Việt", Phone: "0901239999", Status: "Clear" },
  { PlateNumber: "30A-111.22", Color: "Trắng", OwnerName: "Đỗ Thùy Linh", Phone: "0932223333", Status: "Clear" },
  { PlateNumber: "51F-333.44", Color: "Vàng", OwnerName: "Bùi Tiến Dũng", Phone: "0983334444", Status: "Clear" },
  { PlateNumber: "99A-555.55", Color: "Đen", OwnerName: "Lương Thế Thành", Phone: "0974445555", Status: "Clear" }
];

export const INITIAL_SCAN_HISTORY: ScanHistory[] = [
  { Id: 1, PlateNumber: "29D-456.78", Color: "Xám", DateTime: "2026-06-24 10:15:30", Location: "Chốt giao lộ Nguyễn Trãi - Khuất Duy Tiến, Hà Nội", PoliceName: "Nguyễn Văn Hùng", IsFlagged: false, StatusResult: "Clear" },
  { Id: 2, PlateNumber: "29A-123.45", Color: "Đỏ", DateTime: "2026-06-24 14:22:11", Location: "Trạm thu phí Pháp Vân - Cầu Giẽ, Hà Nội", PoliceName: "Nguyễn Văn Hùng", IsFlagged: true, StatusResult: "Blacklist" },
  { Id: 3, PlateNumber: "30F-999.99", Color: "Đen", DateTime: "2026-06-24 16:45:02", Location: "Cổng kiểm soát an ninh Bộ Công An, Hà Nội", PoliceName: "Lê Minh Tuấn", IsFlagged: false, StatusResult: "Whitelist" }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { Id: 1, PlateNumber: "29A-123.45", Color: "Đỏ", DateTime: "2026-06-24 14:22:11", Location: "Trạm thu phí Pháp Vân - Cầu Giẽ, Hà Nội", PoliceName: "Nguyễn Văn Hùng", IsRead: false }
];

// Sample scanning options
export interface ScanSample {
  id: string;
  plateText: string;
  color: string;
  brand: string;
  image: string; // Placeholder or base64 if we want, but stylized rendering is better
  location: string;
}

export const SAMPLE_CARS: ScanSample[] = [
  { id: "car1", plateText: "29A-123.45", color: "Đỏ", brand: "Honda Civic", image: "red_sedan", location: "Trạm kiểm soát Chợ Bến Thành, Quận 1, TP.HCM" },
  { id: "car2", plateText: "30F-999.99", color: "Đen", brand: "Mercedes-Benz S500", image: "black_luxury", location: "Cửa khẩu Hữu Nghị, Lạng Sơn" },
  { id: "car3", plateText: "30H-567.89", color: "Bạc", brand: "Toyota Fortuner", image: "silver_suv", location: "Chốt giao thông Ngã Tư Sở, Hà Nội" },
  { id: "car4", plateText: "29D-456.78", color: "Xám", brand: "Hyundai Accent", image: "gray_sedan", location: "Trạm thu phí Cầu Giấy, Hà Nội" },
  { id: "car5", plateText: "51G-888.88", color: "Trắng", brand: "Lexus RX350", image: "white_suv", location: "Đường cao tốc Long Thành - Dầu Giây, TP.HCM" },
  { id: "car6", plateText: "99A-555.55", color: "Đen", brand: "VinFast VF8", image: "black_ev", location: "Ngã sáu Bắc Ninh, Tỉnh Bắc Ninh" }
];

// Binary representation of characters for template matching illustration
export const CHARACTER_TEMPLATES: Record<string, string[]> = {
  '0': [
    " ### ",
    "#   #",
    "#   #",
    "#   #",
    " ### "
  ],
  '1': [
    "  #  ",
    " ##  ",
    "  #  ",
    "  #  ",
    " ### "
  ],
  '2': [
    " ### ",
    "    #",
    "  ## ",
    " #   ",
    "#####"
  ],
  '3': [
    "#####",
    "   # ",
    "  ## ",
    "    #",
    "#####"
  ],
  '4': [
    "#  # ",
    "#  # ",
    "#####",
    "   # ",
    "   # "
  ],
  '5': [
    "#####",
    "#    ",
    "#### ",
    "    #",
    "#### "
  ],
  '6': [
    " ### ",
    "#    ",
    "#### ",
    "#   #",
    " ### "
  ],
  '7': [
    "#####",
    "   # ",
    "  #  ",
    " #   ",
    "#    "
  ],
  '8': [
    " ### ",
    "#   #",
    " ### ",
    "#   #",
    " ### "
  ],
  '9': [
    " ### ",
    "#   #",
    " ####",
    "    #",
    " ### "
  ],
  'A': [
    "  #  ",
    " # # ",
    "#####",
    "#   #",
    "#   #"
  ],
  'B': [
    "#### ",
    "#   #",
    "#### ",
    "#   #",
    "#### "
  ],
  'C': [
    " ####",
    "#    ",
    "#    ",
    "#    ",
    " ####"
  ],
  'D': [
    "#### ",
    "#   #",
    "#   #",
    "#   #",
    "#### "
  ],
  'E': [
    "#####",
    "#    ",
    "#### ",
    "#    ",
    "#####"
  ],
  'F': [
    "#####",
    "#    ",
    "#### ",
    "#    ",
    "#    "
  ],
  'G': [
    " ####",
    "#    ",
    "#  ##",
    "#   #",
    " ####"
  ],
  'H': [
    "#   #",
    "#   #",
    "#####",
    "#   #",
    "#   #"
  ]
};
