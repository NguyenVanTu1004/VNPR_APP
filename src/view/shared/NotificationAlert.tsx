import React from 'react';
import { AlertTriangle, Bell, Info, ShieldAlert, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface AlertNotification {
  id: string;
  type: 'danger' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  plateNumber?: string;
}

interface NotificationAlertProps {
  notifications: AlertNotification[];
  onDismiss: (id: string) => void;
}

export default function NotificationAlert({
  notifications,
  onDismiss,
}: NotificationAlertProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full">
      <AnimatePresence>
        {notifications.map((notif) => {
          const styles = {
            danger: {
              border: 'border-l-4 border-l-red-600 border-red-200',
              bg: 'bg-red-50/95 backdrop-blur-md',
              text: 'text-red-900',
              icon: <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />,
            },
            warning: {
              border: 'border-l-4 border-l-orange-500 border-orange-200',
              bg: 'bg-orange-50/95 backdrop-blur-md',
              text: 'text-orange-900',
              icon: <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0" />,
            },
            info: {
              border: 'border-l-4 border-l-blue-500 border-blue-200',
              bg: 'bg-blue-50/95 backdrop-blur-md',
              text: 'text-blue-900',
              icon: <Bell className="w-5 h-5 text-blue-500 shrink-0" />,
            },
          };

          const style = styles[notif.type] || styles.info;

          return (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              className={`p-4 rounded-xl shadow-lg border ${style.border} ${style.bg} ${style.text} flex gap-3 relative`}
            >
              {style.icon}
              <div className="flex-1 min-w-0 pr-4">
                <h4 className="text-xs font-bold leading-tight uppercase tracking-wide">
                  {notif.title}
                </h4>
                <p className="text-[11px] mt-1 font-medium opacity-90 leading-normal">
                  {notif.message}
                </p>
                {notif.plateNumber && (
                  <div className="mt-2 inline-block px-2.5 py-0.5 bg-slate-900 text-white rounded font-mono text-[11px] font-bold tracking-wider">
                    {notif.plateNumber}
                  </div>
                )}
                <span className="block text-[9px] mt-1.5 opacity-60 font-medium">
                  {notif.timestamp}
                </span>
              </div>
              <button
                onClick={() => onDismiss(notif.id)}
                className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
