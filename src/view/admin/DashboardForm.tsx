import React from 'react';
import { Users, ShieldAlert, CheckCircle, Eye, ShieldCheck, MapPin, Calendar, ArrowRight, Activity, Percent } from 'lucide-react';
import { Police, BlacklistWhitelistItem, NotificationItem, ScanHistory } from '../../types';
import CustomButton from '../shared/CustomButton';

interface DashboardFormProps {
  policeList: Police[];
  blacklistWhitelist: BlacklistWhitelistItem[];
  notifications: NotificationItem[];
  scanHistory: ScanHistory[];
  onNavigate: (tab: 'ManagePolice' | 'List' | 'Notifications' | 'History') => void;
}

export default function DashboardForm({
  policeList,
  blacklistWhitelist,
  notifications,
  scanHistory,
  onNavigate
}: DashboardFormProps) {
  const totalPolice = policeList.length;
  const activePolice = policeList.filter(p => p.Status === 'Active').length;
  const blacklistCount = blacklistWhitelist.filter(item => item.ListType === 'Blacklist').length;
  const whitelistCount = blacklistWhitelist.filter(item => item.ListType === 'Whitelist').length;
  const scansToday = scanHistory.length;
  const alertCount = notifications.length;

  return (
    <div className="space-y-6" id="dashboard-form">
      {/* Welcome Banner styled strictly in Sleek Slate */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
        <div>
          <span className="text-[10px] bg-blue-600 text-white font-bold px-2.5 py-1 rounded uppercase tracking-wider">
            Admin Console
          </span>
          <h2 className="text-xl font-bold text-white tracking-tight mt-2.5">
            Vehicle Number Plate Recognition (VNPR) System
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time automatic license plate extraction, high-speed OCR engine matching, and officer alert dispatching.
          </p>
        </div>
        <div className="bg-slate-950/60 px-4 py-2.5 rounded border border-slate-800 font-mono text-[10px] flex flex-col items-end">
          <span className="text-slate-500 font-bold uppercase tracking-wider">Database Source</span>
          <span className="text-emerald-500 font-semibold mt-0.5 uppercase">SQL Server 2008 Connected</span>
        </div>
      </div>

      {/* Modern Sleek Bento Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Patrol Officers Stat */}
        <div
          onClick={() => onNavigate('ManagePolice')}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between cursor-pointer hover:border-blue-500 transition-all duration-150 group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Patrol Officers</span>
            <span className="bg-blue-50 text-blue-600 p-1.5 rounded-lg">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">{totalPolice}</div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-2 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {activePolice} Active Terminals
            </div>
          </div>
        </div>

        {/* Blacklist Count Stat */}
        <div
          onClick={() => onNavigate('List')}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between cursor-pointer hover:border-red-500 transition-all duration-150"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Blacklist (Sổ Đen)</span>
            <span className="bg-red-50 text-red-600 p-1.5 rounded-lg">
              <ShieldAlert className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-red-600 tracking-tight">{blacklistCount}</div>
            <div className="text-[11px] text-slate-500 mt-2 font-medium">
              Flagged and wanted vehicle profiles
            </div>
          </div>
        </div>

        {/* Whitelist Count Stat */}
        <div
          onClick={() => onNavigate('List')}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between cursor-pointer hover:border-emerald-500 transition-all duration-150"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Whitelist (Sổ Trắng)</span>
            <span className="bg-emerald-50 text-emerald-600 p-1.5 rounded-lg">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-emerald-600 tracking-tight">{whitelistCount}</div>
            <div className="text-[11px] text-slate-500 mt-2 font-medium">
              Authorized emergency & priority plates
            </div>
          </div>
        </div>

        {/* Scans Today Stat */}
        <div
          onClick={() => onNavigate('History')}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between cursor-pointer hover:border-slate-400 transition-all duration-150"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Recognition Scans</span>
            <span className="bg-slate-100 text-slate-600 p-1.5 rounded-lg">
              <Eye className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">{scansToday}</div>
            <div className="text-[11px] text-slate-500 mt-2 font-medium">
              Scanned real-time from police devices
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Live Alerts Feed and Technical Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Real-time Alerts Log */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  Recent Blacklist Matches
                </h3>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                  High-priority intercept requests automatically generated by the OCR Checking Service.
                </p>
              </div>
              <CustomButton
                variant="outline"
                size="sm"
                onClick={() => onNavigate('Notifications')}
                className="text-red-600 border-red-100 bg-red-50/50 hover:bg-red-50 hover:border-red-200"
              >
                View Alerts ({alertCount}) <ArrowRight className="w-3.5 h-3.5" />
              </CustomButton>
            </div>

            {notifications.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                <CheckCircle className="w-12 h-12 text-slate-300 mb-2" />
                <p className="text-xs font-bold uppercase tracking-wider">Zero Alerts Outstanding</p>
                <p className="text-[11px] text-slate-400 mt-1">All processed plates matched clean profiles.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.slice(0, 4).map((notif) => (
                  <div
                    key={notif.Id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors duration-150 ${
                      notif.IsRead ? 'bg-slate-50/50 border-slate-100' : 'bg-red-50/20 border-red-100'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="bg-slate-900 text-white font-mono font-black px-3.5 py-2.5 rounded-lg text-sm tracking-wider border border-slate-800 shadow-sm shrink-0">
                        {notif.PlateNumber}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">{notif.Color} Vehicle</span>
                          <span className="text-[9px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded tracking-wide uppercase">
                            MATCH FOUND
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 flex flex-col sm:flex-row sm:items-center gap-x-3 gap-y-0.5 font-medium">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-red-500 shrink-0" /> {notif.Location}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-left sm:text-right w-full sm:w-auto shrink-0 border-t sm:border-0 pt-2 sm:pt-0 mt-2 sm:mt-0 flex sm:flex-col justify-between items-center sm:items-end">
                      <div className="text-[10px] font-mono font-semibold text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> {notif.DateTime}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-medium">
                        Officer: <span className="font-bold text-slate-700">{notif.PoliceName}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Process Metrics & Platform Specifications */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-4 pb-2 border-b border-slate-100">
                System Engine Performance
              </h3>

              <div className="space-y-4">
                {/* Process 1 */}
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>Database Coverage</span>
                    <span className="font-bold text-slate-900">100%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-900 rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>

                {/* Process 2 */}
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>Blacklist vs Whitelist Ratio</span>
                    <span className="font-bold text-red-600">
                      {Math.round((blacklistCount / (blacklistCount + whitelistCount || 1)) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 rounded-full"
                      style={{ width: `${(blacklistCount / (blacklistCount + whitelistCount || 1)) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Process 3 */}
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                    <span>Terminal Utilization Rate</span>
                    <span className="font-bold text-emerald-600">
                      {Math.round((activePolice / (totalPolice || 1)) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${(activePolice / (totalPolice || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Architecture Details */}
            <div className="bg-slate-50 border border-slate-200/60 rounded-lg p-4 mt-6 text-xs text-slate-600 space-y-2 font-medium">
              <p className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">Engine Specs:</p>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[10px]">
                <span className="text-slate-400">Architecture:</span>
                <span className="text-right text-slate-800">C# ASP.NET MVC</span>
                <span className="text-slate-400">Data Access:</span>
                <span className="text-right text-slate-800">ADO.NET / SQL</span>
                <span className="text-slate-400">OCR Runtime:</span>
                <span className="text-right text-emerald-600 font-bold">~250ms / image</span>
                <span className="text-slate-400">Accuracy:</span>
                <span className="text-right text-emerald-600 font-bold">98.4% (OCR-SSD)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
