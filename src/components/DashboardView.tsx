import React from 'react';
import { Users, ShieldAlert, CheckCircle, Eye, ShieldCheck, MapPin, Calendar, ArrowRight } from 'lucide-react';
import { Police, BlacklistWhitelistItem, NotificationItem, ScanHistory } from '../types';

interface DashboardViewProps {
  policeList: Police[];
  blacklistWhitelist: BlacklistWhitelistItem[];
  notifications: NotificationItem[];
  scanHistory: ScanHistory[];
  onNavigate: (tab: 'ManagePolice' | 'List' | 'Notifications' | 'History') => void;
}

export default function DashboardView({
  policeList,
  blacklistWhitelist,
  notifications,
  scanHistory,
  onNavigate
}: DashboardViewProps) {
  const totalPolice = policeList.length;
  const activePolice = policeList.filter(p => p.Status === 'Active').length;
  const blacklistCount = blacklistWhitelist.filter(item => item.ListType === 'Blacklist').length;
  const whitelistCount = blacklistWhitelist.filter(item => item.ListType === 'Whitelist').length;
  
  // Scans today
  const scansToday = scanHistory.length;
  const blacklistSpotted = notifications.length;

  return (
    <div className="space-y-6" id="admin-dashboard">
      {/* Top Welcome Panel */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 rounded-2xl p-6 border border-zinc-800 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Hệ Thống Trung Tâm Kiểm Soát Biển Số</h2>
          <p className="text-zinc-400 text-sm mt-1">
            Chào mừng Admin. Giám sát thời gian thực phương tiện vi phạm và quản lý danh sách lực lượng tuần tra.
          </p>
        </div>
        <div className="bg-zinc-800 px-4 py-2 rounded-xl border border-zinc-700/60 font-mono text-xs flex flex-col items-end">
          <span className="text-zinc-500 font-bold uppercase">Cơ Sở Dữ Liệu</span>
          <span className="text-green-400 mt-0.5">SQL Server 2008 Connected</span>
        </div>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1: Police force */}
        <button
          onClick={() => onNavigate('ManagePolice')}
          className="bg-white p-5 rounded-2xl border border-zinc-100 shadow-sm flex items-center justify-between hover:border-zinc-300 transition-all text-left group"
        >
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-zinc-400 uppercase">Cảnh Sát Tuần Tra</span>
            <div className="text-2xl font-bold text-zinc-900">{totalPolice}</div>
            <div className="text-xs text-green-600 font-medium flex items-center gap-1">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full" />
              {activePolice} Đang trực tuyến
            </div>
          </div>
          <div className="bg-blue-50 text-blue-600 p-3 rounded-xl group-hover:bg-blue-100 transition-colors">
            <Users className="w-6 h-6" />
          </div>
        </button>

        {/* Stat 2: Blacklisted count */}
        <button
          onClick={() => onNavigate('List')}
          className="bg-white p-5 rounded-2xl border border-zinc-100 shadow-sm flex items-center justify-between hover:border-zinc-300 transition-all text-left group"
        >
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-zinc-400 uppercase">Sổ Đen (Blacklist)</span>
            <div className="text-2xl font-bold text-red-600">{blacklistCount} Xe</div>
            <div className="text-xs text-zinc-500">Phương tiện cần bắt giữ</div>
          </div>
          <div className="bg-red-50 text-red-600 p-3 rounded-xl group-hover:bg-red-100 transition-colors">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </button>

        {/* Stat 3: Whitelisted count */}
        <button
          onClick={() => onNavigate('List')}
          className="bg-white p-5 rounded-2xl border border-zinc-100 shadow-sm flex items-center justify-between hover:border-zinc-300 transition-all text-left group"
        >
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-zinc-400 uppercase">Sổ Trắng (Whitelist)</span>
            <div className="text-2xl font-bold text-green-600">{whitelistCount} Xe</div>
            <div className="text-xs text-zinc-500">Phương tiện công vụ ưu tiên</div>
          </div>
          <div className="bg-green-50 text-green-600 p-3 rounded-xl group-hover:bg-green-100 transition-colors">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </button>

        {/* Stat 4: Scan counter */}
        <button
          onClick={() => onNavigate('History')}
          className="bg-white p-5 rounded-2xl border border-zinc-100 shadow-sm flex items-center justify-between hover:border-zinc-300 transition-all text-left group"
        >
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-zinc-400 uppercase">Lượt Quét Hôm Nay</span>
            <div className="text-2xl font-bold text-zinc-900">{scansToday}</div>
            <div className="text-xs text-zinc-500">Thực hiện bởi thiết bị Android</div>
          </div>
          <div className="bg-zinc-100 text-zinc-600 p-3 rounded-xl group-hover:bg-zinc-200 transition-colors">
            <Eye className="w-6 h-6" />
          </div>
        </button>
      </div>

      {/* Main Grid: Alerts Feed and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Real-time Blacklist Spot Logs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-4">
              <div>
                <h3 className="font-bold text-zinc-900 text-lg">Cảnh Báo Phát Hiện Xe Sổ Đen</h3>
                <p className="text-xs text-zinc-500">Danh sách phát hiện tự động khi cảnh sát quét biển số</p>
              </div>
              <button
                onClick={() => onNavigate('Notifications')}
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                Xem tất cả ({blacklistSpotted}) <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {notifications.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-zinc-400">
                <CheckCircle className="w-12 h-12 text-zinc-300 mb-2" />
                <p className="text-sm font-medium">Chưa phát hiện xe vi phạm nào hôm nay</p>
                <p className="text-xs text-zinc-500 mt-0.5">Tất cả xe quét qua đều an toàn hoặc miễn kiểm tra</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.slice(0, 4).map((notif) => (
                  <div
                    key={notif.Id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 transition-colors ${
                      notif.IsRead ? 'bg-zinc-50/50 border-zinc-100' : 'bg-red-50/40 border-red-100'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="bg-red-600 text-white font-mono font-black px-3 py-2 rounded-lg text-sm tracking-wide border-2 border-red-800 shadow-sm shrink-0">
                        {notif.PlateNumber}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-zinc-800 text-sm">Màu: {notif.Color}</span>
                          <span className="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded uppercase">
                            Sổ Đen Spotted
                          </span>
                        </div>
                        <div className="text-xs text-zinc-500 mt-1 flex flex-col sm:flex-row sm:items-center gap-x-3 gap-y-0.5">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-red-500" /> {notif.Location}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right w-full sm:w-auto shrink-0 border-t sm:border-0 pt-2 sm:pt-0 mt-1 sm:mt-0">
                      <div className="text-xs font-mono font-medium text-zinc-600 flex items-center gap-1 justify-end">
                        <Calendar className="w-3 h-3" /> {notif.DateTime}
                      </div>
                      <div className="text-[10.5px] text-zinc-500 mt-0.5">
                        Quét bởi: <span className="font-semibold text-zinc-700">{notif.PoliceName}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Quick Stats & System info */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
            <h3 className="font-bold text-zinc-900 text-base border-b border-zinc-100 pb-3 mb-4">
              Thống Kê Hoạt Động (Activity Chart)
            </h3>
            
            <div className="space-y-4">
              {/* Scan breakdown progress bars */}
              <div>
                <div className="flex justify-between text-xs font-medium text-zinc-600 mb-1">
                  <span>Tổng số xe đã lưu trong kho</span>
                  <span className="font-bold">9 xe</span>
                </div>
                <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                  <div className="h-full bg-zinc-700 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-zinc-600 mb-1">
                  <span>Tỷ lệ xe trong Sổ Đen</span>
                  <span className="font-bold text-red-600">
                    {Math.round((blacklistCount / (blacklistCount + whitelistCount || 1)) * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 rounded-full" style={{ width: `${(blacklistCount / (blacklistCount + whitelistCount || 1)) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-zinc-600 mb-1">
                  <span>Cảnh sát đang làm nhiệm vụ</span>
                  <span className="font-bold text-green-600">
                    {Math.round((activePolice / (totalPolice || 1)) * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: `${(activePolice / (totalPolice || 1)) * 100}%` }} />
                </div>
              </div>
            </div>

            <div className="bg-zinc-50 border border-zinc-200/50 rounded-xl p-4 mt-6 text-xs text-zinc-600 space-y-2">
              <p className="font-bold text-zinc-700">Thông số kỹ thuật mô phỏng:</p>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[11px]">
                <span className="text-zinc-500">Mô hình:</span>
                <span className="text-right text-zinc-800">MVC ASP.NET C#</span>
                <span className="text-zinc-500">Kết nối DB:</span>
                <span className="text-right text-zinc-800">SQL Server 2008</span>
                <span className="text-zinc-500">Tốc độ OCR:</span>
                <span className="text-right text-green-600">~250ms / xe</span>
                <span className="text-zinc-500">Độ chính xác:</span>
                <span className="text-right text-green-600">98.4% (Template SSD)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
