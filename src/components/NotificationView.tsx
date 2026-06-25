import React from 'react';
import { Bell, MapPin, Calendar, Check, ShieldAlert, CheckSquare } from 'lucide-react';
import { NotificationItem } from '../types';

interface NotificationViewProps {
  notifications: NotificationItem[];
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
}

export default function NotificationView({
  notifications,
  onMarkRead,
  onMarkAllRead
}: NotificationViewProps) {
  const unreadCount = notifications.filter(n => !n.IsRead).length;

  return (
    <div className="space-y-6" id="notification-view">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-red-600 animate-swing" /> Nhật Ký Cảnh Báo Vi Phạm (Real-time)
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Hệ thống tự động kích hoạt cuộc gọi API và gửi cảnh báo khi cảnh sát tuần tra phát hiện xe trong Sổ Đen
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all border border-zinc-200"
          >
            <CheckSquare className="w-4 h-4" />
            Đánh dấu tất cả đã đọc ({unreadCount})
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="py-16 text-center text-zinc-400 border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/50">
          <Check className="w-12 h-12 text-zinc-300 mx-auto mb-2 bg-white rounded-full p-2 border shadow-sm" />
          <p className="font-medium text-zinc-700">Chưa ghi nhận cuộc gọi báo động nào</p>
          <p className="text-xs text-zinc-500 mt-1">Khi thiết bị Android của cảnh sát quét biển số vi phạm, thông báo sẽ hiển thị ở đây lập tức</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.Id}
              className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white ${
                notif.IsRead 
                  ? 'border-zinc-100 shadow-sm opacity-80' 
                  : 'border-red-200 shadow-md shadow-red-500/5 bg-gradient-to-r from-red-50/30 to-transparent'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="relative shrink-0 mt-1">
                  <div className="bg-red-600 text-white font-mono font-black px-4 py-2.5 rounded-xl text-base tracking-widest border-2 border-red-800 shadow-md">
                    {notif.PlateNumber}
                  </div>
                  {!notif.IsRead && (
                    <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-red-500 border-2 border-white rounded-full animate-ping" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-zinc-900 text-sm">Màu sắc: {notif.Color}</span>
                    <span className="bg-red-100 text-red-800 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <ShieldAlert className="w-2.5 h-2.5" /> XE BỊ BLACKLIST
                    </span>
                  </div>

                  <div className="text-xs text-zinc-600 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span className="font-semibold text-zinc-800">Vị trí phát hiện: {notif.Location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-zinc-500 text-[11px] font-mono">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span>{notif.DateTime}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between gap-2 shrink-0 border-t md:border-0 pt-3 md:pt-0">
                <div className="text-xs text-right text-zinc-500">
                  Phát hiện bởi cảnh sát:{' '}
                  <span className="font-bold text-zinc-800">{notif.PoliceName}</span>
                </div>
                
                {!notif.IsRead && (
                  <button
                    onClick={() => onMarkRead(notif.Id)}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-xl flex items-center gap-1 transition-all shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" /> Xác nhận đã xem
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
