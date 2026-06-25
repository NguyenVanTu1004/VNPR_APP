import React, { useState, useEffect } from 'react';
import { 
  Shield, Smartphone, LayoutDashboard, UserSquare2, Eye, Bell, ListFilter, 
  Database, RefreshCw, KeyRound, LogOut, Check, HelpCircle, Laptop, BookOpen 
} from 'lucide-react';
import { SimulatedDatabase } from './data/dbHelper';
import { 
  UserAccount, Police, BlacklistWhitelistItem, Vehicle, ScanHistory, NotificationItem, 
  AppMode, UserRole, SimulatorTab 
} from './types';

// Import sub-views
import DashboardView from './view/admin/DashboardForm';
import ManagePoliceView from './view/admin/ManagePoliceView';
import BlacklistWhitelistView from './view/admin/BlacklistWhitelistView';
import NotificationView from './view/admin/NotificationView';
import ScanVehicleForm from './view/police/ScanVehicleForm';
import MySQLIntegrationView from './view/admin/MySQLIntegrationView';
import ArchitectureExplorer from './components/ArchitectureExplorer';

export default function App() {
  // App Setup States
  const [appMode, setAppMode] = useState<AppMode>('Simulator');
  const [userRole, setUserRole] = useState<UserRole>('Guest');
  const [activePoliceName, setActivePoliceName] = useState<string>('Nguyễn Văn Hùng');
  const [activePoliceBadge, setActivePoliceBadge] = useState<string>('P101');
  const [simulatorTab, setSimulatorTab] = useState<SimulatorTab>('Dashboard');

  // Database Local States (Synchronized)
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [policeList, setPoliceList] = useState<Police[]>([]);
  const [blacklistWhitelist, setBlacklistWhitelist] = useState<BlacklistWhitelistItem[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [scanHistory, setScanHistory] = useState<ScanHistory[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Auth Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Database Inspector State
  const [showDbInspector, setShowDbInspector] = useState<boolean>(false);
  const [inspectorTable, setInspectorTable] = useState<'users' | 'police' | 'vehicles' | 'blacklist' | 'history' | 'notifications'>('vehicles');

  // Fetch real MySQL Police list on startup and sync
  const fetchMySQLPolice = async () => {
    try {
      const response = await fetch('/api/mysql/police');
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data && result.data.length > 0) {
          // Import them into simulated/local DB so they match perfectly
          result.data.forEach((p: Police) => {
            const existing = SimulatedDatabase.getPoliceList();
            const found = existing.find(item => item.BadgeNumber === p.BadgeNumber);
            if (!found) {
              SimulatedDatabase.addPolice(p, "123");
            } else {
              SimulatedDatabase.updatePolice({
                ...found,
                Name: p.Name,
                Email: p.Email,
                Phone: p.Phone,
                Status: p.Status
              });
            }
          });
          syncLocalState();
        }
      }
    } catch (e) {
      console.warn("MySQL database not connected yet or inactive. Falling back to local storage.", e);
    }
  };

  // Initialize DB & Sync State
  useEffect(() => {
    SimulatedDatabase.init();
    syncLocalState();
    fetchMySQLPolice();
  }, []);

  const syncLocalState = () => {
    setUsers(SimulatedDatabase.getUsers());
    setPoliceList(SimulatedDatabase.getPoliceList());
    setBlacklistWhitelist(SimulatedDatabase.getBlacklistWhitelist());
    setVehicles(SimulatedDatabase.getVehicles());
    setScanHistory(SimulatedDatabase.getScanHistory());
    setNotifications(SimulatedDatabase.getNotifications());
  };

  const handleResetDatabase = () => {
    if (window.confirm('Bạn có chắc chắn muốn đặt lại cơ sở dữ liệu SQL Server 2008 về mặc định?')) {
      SimulatedDatabase.reset();
      syncLocalState();
      alert('Đã khôi phục cơ sở dữ liệu mẫu thành công!');
    }
  };

  // Login handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setAuthError('Vui lòng nhập tài khoản và mật khẩu!');
      return;
    }

    const matchedUser = users.find(
      u => u.Username.toLowerCase() === username.toLowerCase() && u.Password === password
    );

    if (matchedUser) {
      if (matchedUser.Role === 'Admin') {
        setUserRole('Admin');
        setSimulatorTab('Dashboard');
        setAuthError('');
      } else if (matchedUser.Role === 'Police') {
        setUserRole('Police');
        // Retrieve police officer details
        const details = policeList.find(p => p.BadgeNumber === matchedUser.BadgeNumber);
        setActivePoliceName(details ? details.Name : 'Cảnh Sát Tuần Tra');
        setActivePoliceBadge(matchedUser.BadgeNumber || 'P101');
        setSimulatorTab('Scan');
        setAuthError('');
      }
    } else {
      setAuthError('Tài khoản hoặc mật khẩu không chính xác!');
    }
  };

  const handleLogout = () => {
    setUserRole('Guest');
    setUsername('');
    setPassword('');
  };

  // Operations: Add Police (with credentials synced)
  const handleAddPolice = async (police: Omit<Police, 'Id'>, customPass?: string) => {
    SimulatedDatabase.addPolice(police, customPass);
    syncLocalState();

    // Sync to external MySQL Database if configured
    try {
      await fetch('/api/mysql/add-police', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: police.Name,
          email: police.Email,
          phone: police.Phone,
          badgeNumber: police.BadgeNumber,
          status: police.Status,
          password: customPass || "123"
        })
      });
    } catch (err) {
      console.error("MySQL Sync Error (Add Police):", err);
    }
  };

  // Operations: Update Police
  const handleUpdatePolice = async (updated: Police) => {
    SimulatedDatabase.updatePolice(updated);
    syncLocalState();

    // Sync to external MySQL Database if configured
    try {
      await fetch('/api/mysql/update-police', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: updated.Name,
          email: updated.Email,
          phone: updated.Phone,
          badgeNumber: updated.BadgeNumber,
          status: updated.Status
        })
      });
    } catch (err) {
      console.error("MySQL Sync Error (Update Police):", err);
    }
  };

  // Operations: Blacklist add/remove
  const handleAddBlacklist = async (item: Omit<BlacklistWhitelistItem, 'Id' | 'DateAdded'>) => {
    SimulatedDatabase.addBlacklistWhitelistItem(item);
    syncLocalState();

    // Sync to external MySQL Database if configured
    try {
      await fetch('/api/mysql/add-blacklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plateNumber: item.PlateNumber,
          color: item.Color,
          listType: item.ListType,
          reason: item.Reason
        })
      });
    } catch (err) {
      console.error("MySQL Sync Error (Add Blacklist):", err);
    }
  };

  const handleRemoveBlacklist = async (id: number) => {
    const item = blacklistWhitelist.find(b => b.Id === id);
    SimulatedDatabase.removeBlacklistWhitelistItem(id);
    syncLocalState();

    // Sync deletion to external MySQL Database if configured
    if (item) {
      try {
        await fetch('/api/mysql/remove-blacklist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plateNumber: item.PlateNumber
          })
        });
      } catch (err) {
        console.error("MySQL Sync Error (Remove Blacklist):", err);
      }
    }
  };

  const handleImportMySQLRegistry = (items: BlacklistWhitelistItem[]) => {
    SimulatedDatabase.importBlacklistWhitelistItems(items);
    syncLocalState();
  };

  // Operations: Log Scan History (from simulated Android)
  const handleScanLogged = async (history: Omit<ScanHistory, 'Id'>) => {
    SimulatedDatabase.addScanHistory(history);
    syncLocalState();

    // Sync to external MySQL Database if configured
    try {
      await fetch('/api/mysql/add-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plateNumber: history.PlateNumber,
          color: history.Color,
          dateTime: history.DateTime,
          location: history.Location,
          policeName: history.PoliceName,
          isFlagged: history.IsFlagged,
          statusResult: history.StatusResult
        })
      });
    } catch (err) {
      console.error("MySQL Sync Error (Add Scan):", err);
    }
  };

  // Operations: Notifications
  const handleMarkNotificationAsRead = (id: number) => {
    SimulatedDatabase.markNotificationAsRead(id);
    syncLocalState();
  };

  const handleMarkAllNotificationsAsRead = () => {
    SimulatedDatabase.markAllNotificationsAsRead();
    syncLocalState();
  };

  const unreadNotificationsCount = notifications.filter(n => !n.IsRead).length;

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans selection:bg-zinc-900 selection:text-white" id="main-application-container">
      
      {/* Top Banner & Mode Selector */}
      <header className="bg-zinc-950 border-b border-zinc-800 text-white shrink-0 z-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Title */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-amber-500 to-red-600 p-2 rounded-xl text-white shadow-md shadow-amber-500/10">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                Mô Phỏng Nhận Diện Biển Số Xe <span className="text-[10px] bg-amber-500/20 text-amber-400 font-mono font-bold px-2 py-0.5 rounded border border-amber-500/20">Android - ASP.NET C#</span>
              </h1>
              <p className="text-[10.5px] text-zinc-400">Thiết kế theo đúng chuẩn kiến trúc phân rã module MVC</p>
            </div>
          </div>

          {/* Mode Toggler buttons */}
          <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
            <button
              onClick={() => setAppMode('Simulator')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                appMode === 'Simulator' 
                  ? 'bg-zinc-800 text-white shadow-inner' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-green-400" />
              1. ỨNG DỤNG MÔ PHỎNG
            </button>
            <button
              onClick={() => setAppMode('Architecture')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                appMode === 'Architecture' 
                  ? 'bg-zinc-800 text-white shadow-inner' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              2. TÀI LIỆU CHUẨN MVC
            </button>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-6">
        
        {appMode === 'Architecture' ? (
          /* Architecture tab renders our customized C# controller / repository explorer */
          <ArchitectureExplorer />
        ) : (
          /* Simulator Tab with real multi-role flow */
          <div className="space-y-6 flex-1 flex flex-col">
            {userRole === 'Guest' ? (
              /* LOGIN SCREEN */
              <div className="max-w-md w-full mx-auto my-12 bg-white rounded-3xl border border-zinc-100 p-8 shadow-xl shadow-zinc-200/50 space-y-6" id="login-screen">
                <div className="text-center space-y-2">
                  <div className="bg-zinc-50 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto border border-zinc-100">
                    <KeyRound className="w-6 h-6 text-zinc-700" />
                  </div>
                  <h2 className="text-lg font-bold text-zinc-950">ĐĂNG NHẬP PHÂN QUYỀN (LOGIN FORM)</h2>
                  <p className="text-xs text-zinc-500">Mã hóa kết nối ADO.NET bảo mật đến SQL Server 2008</p>
                </div>

                {authError && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs font-medium text-center border border-red-200/60">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-zinc-600 block">Tên đăng nhập (Username / Badge No)</label>
                    <input
                      type="text"
                      placeholder="Nhập 'admin' hoặc 'police1'..."
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="w-full text-xs p-3 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-zinc-600 block">Mật khẩu (Password)</label>
                    <input
                      type="password"
                      placeholder="Mật khẩu (mặc định: 123)"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full text-xs p-3 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-zinc-950 hover:bg-zinc-800 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-md active:scale-98"
                  >
                    Xác thực thông tin tài khoản
                  </button>
                </form>

                <div className="border-t border-zinc-100 pt-4 space-y-2 text-[11px] text-zinc-500 bg-zinc-50 p-4 rounded-xl">
                  <p className="font-bold text-zinc-700">Tài khoản kiểm thử nhanh:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => { setUsername('admin'); setPassword('123'); }}
                      className="text-left bg-white p-2 rounded border border-zinc-200 hover:border-zinc-400 font-medium transition-colors"
                    >
                      👑 Admin: <span className="font-bold">admin / 123</span>
                    </button>
                    <button
                      onClick={() => { setUsername('police1'); setPassword('123'); }}
                      className="text-left bg-white p-2 rounded border border-zinc-200 hover:border-zinc-400 font-medium transition-colors"
                    >
                      👮 Police 1: <span className="font-bold">police1 / 123</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* LOGGED IN WORKSPACE */
              <div className="flex-1 flex flex-col gap-6">
                
                {/* Active Session Info Bar */}
                <div className="bg-white border border-zinc-100 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="bg-zinc-100 p-2.5 rounded-xl">
                      {userRole === 'Admin' ? (
                        <Shield className="w-5 h-5 text-zinc-800" />
                      ) : (
                        <Smartphone className="w-5 h-5 text-zinc-800" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-500 uppercase font-mono font-bold tracking-wider">Phiên đăng nhập hiện tại:</span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          userRole === 'Admin' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'
                        }`}>
                          {userRole === 'Admin' ? 'ADMINISTRATOR' : 'POLICE PATROL'}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-zinc-900 mt-0.5">
                        {userRole === 'Admin' ? 'Hệ thống Quản Trị Trung Tâm' : `Đồng chí: ${activePoliceName} (${activePoliceBadge})`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Database state toggle widget */}
                    <button
                      onClick={() => setShowDbInspector(!showDbInspector)}
                      className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-medium text-xs px-3 py-2 rounded-xl border border-zinc-200 flex items-center gap-1.5 transition-colors"
                    >
                      <Database className="w-4 h-4" />
                      {showDbInspector ? 'Ẩn Cột DB SQL' : 'Xem Cột DB SQL'}
                    </button>

                    <button
                      onClick={handleLogout}
                      className="bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1 transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Đăng Xuất
                    </button>
                  </div>
                </div>

                {/* Subview Layout (Grid if SQL Database Inspector is shown) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
                  
                  {/* Left Main View Workspace (Changes according to selected tabs) */}
                  <div className={showDbInspector ? "lg:col-span-8 space-y-6" : "lg:col-span-12 space-y-6"}>
                    
                    {/* Role Specific Tabs */}
                    <div className="flex border-b border-zinc-200 overflow-x-auto pb-0.5">
                      {userRole === 'Admin' ? (
                        <>
                          <button
                            onClick={() => setSimulatorTab('Dashboard')}
                            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 ${
                              simulatorTab === 'Dashboard'
                                ? 'border-zinc-900 text-zinc-900 font-bold bg-zinc-50'
                                : 'border-transparent text-zinc-400 hover:text-zinc-600'
                            }`}
                          >
                            <LayoutDashboard className="w-4 h-4" /> Tổng Quan Dashboard
                          </button>
                          
                          <button
                            onClick={() => setSimulatorTab('ManagePolice')}
                            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 ${
                              simulatorTab === 'ManagePolice'
                                ? 'border-zinc-900 text-zinc-900 font-bold bg-zinc-50'
                                : 'border-transparent text-zinc-400 hover:text-zinc-600'
                            }`}
                          >
                            <UserSquare2 className="w-4 h-4" /> Quản Lý Cảnh Sát
                          </button>

                          <button
                            onClick={() => setSimulatorTab('List')}
                            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 ${
                              simulatorTab === 'List'
                                ? 'border-zinc-900 text-zinc-900 font-bold bg-zinc-50'
                                : 'border-transparent text-zinc-400 hover:text-zinc-600'
                            }`}
                          >
                            <ListFilter className="w-4 h-4" /> Quản Lý Sổ Đen/Trắng
                          </button>

                          <button
                            onClick={() => setSimulatorTab('Notifications')}
                            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 relative ${
                              simulatorTab === 'Notifications'
                                ? 'border-zinc-900 text-zinc-900 font-bold bg-zinc-50'
                                : 'border-transparent text-zinc-400 hover:text-zinc-600'
                            }`}
                          >
                            <Bell className="w-4 h-4" /> Nhật Ký Vi Phạm
                            {unreadNotificationsCount > 0 && (
                              <span className="bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                                {unreadNotificationsCount}
                              </span>
                            )}
                          </button>

                          <button
                            onClick={() => setSimulatorTab('MySQL')}
                            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 relative ${
                              simulatorTab === 'MySQL'
                                ? 'border-zinc-900 text-zinc-900 font-bold bg-zinc-50'
                                : 'border-transparent text-zinc-400 hover:text-zinc-600'
                            }`}
                          >
                            <Database className="w-4 h-4 text-blue-600" /> Cổng Kết Nối MySQL
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => setSimulatorTab('Scan')}
                            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 ${
                              simulatorTab === 'Scan'
                                ? 'border-zinc-900 text-zinc-900 font-bold bg-zinc-50'
                                : 'border-transparent text-zinc-400 hover:text-zinc-600'
                            }`}
                          >
                            <Smartphone className="w-4 h-4" /> Quét Biển Số (Scan Car)
                          </button>

                          <button
                            onClick={() => setSimulatorTab('List')}
                            className={`px-4 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 shrink-0 ${
                              simulatorTab === 'List'
                                ? 'border-zinc-900 text-zinc-900 font-bold bg-zinc-50'
                                : 'border-transparent text-zinc-400 hover:text-zinc-600'
                            }`}
                          >
                            <ListFilter className="w-4 h-4" /> Tra Cứu Danh Sách Đen/Trắng
                          </button>
                        </>
                      )}
                    </div>

                    {/* Active Tab Screen Content */}
                    <div className="bg-white rounded-3xl border border-zinc-100 shadow-xl shadow-zinc-200/40 p-6 min-h-[450px]">
                      {simulatorTab === 'Dashboard' && userRole === 'Admin' && (
                        <DashboardView
                          policeList={policeList}
                          blacklistWhitelist={blacklistWhitelist}
                          notifications={notifications}
                          scanHistory={scanHistory}
                          onNavigate={(tab) => {
                            if (tab === 'ManagePolice') setSimulatorTab('ManagePolice');
                            if (tab === 'List') setSimulatorTab('List');
                            if (tab === 'Notifications') setSimulatorTab('Notifications');
                            if (tab === 'History') {
                              setShowDbInspector(true);
                              setInspectorTable('history');
                            }
                          }}
                        />
                      )}

                      {simulatorTab === 'ManagePolice' && userRole === 'Admin' && (
                        <ManagePoliceView
                          policeList={policeList}
                          onAddPolice={handleAddPolice}
                          onUpdatePolice={handleUpdatePolice}
                        />
                      )}

                      {simulatorTab === 'List' && (
                        <BlacklistWhitelistView
                          list={blacklistWhitelist}
                          isAdmin={userRole === 'Admin'}
                          onAddItem={handleAddBlacklist}
                          onRemoveItem={handleRemoveBlacklist}
                        />
                      )}

                      {simulatorTab === 'Notifications' && userRole === 'Admin' && (
                        <NotificationView
                          notifications={notifications}
                          onMarkRead={handleMarkNotificationAsRead}
                          onMarkAllRead={handleMarkAllNotificationsAsRead}
                        />
                      )}

                      {simulatorTab === 'MySQL' && userRole === 'Admin' && (
                        <MySQLIntegrationView
                          blacklistWhitelist={blacklistWhitelist}
                          scanHistory={scanHistory}
                          policeList={policeList}
                          onImportRegistry={handleImportMySQLRegistry}
                          onImportPolice={(imported) => {
                            imported.forEach(p => {
                              const existing = SimulatedDatabase.getPoliceList();
                              const found = existing.find(item => item.BadgeNumber === p.BadgeNumber);
                              if (!found) {
                                SimulatedDatabase.addPolice(p, "123");
                              } else {
                                SimulatedDatabase.updatePolice({
                                  ...found,
                                  Name: p.Name,
                                  Email: p.Email,
                                  Phone: p.Phone,
                                  Status: p.Status
                                });
                              }
                            });
                            syncLocalState();
                          }}
                        />
                      )}

                      {simulatorTab === 'Scan' && userRole === 'Police' && (
                        <ScanVehicleForm
                          onScanLogged={handleScanLogged}
                          activePoliceName={activePoliceName}
                        />
                      )}
                    </div>
                  </div>

                  {/* SQL SERVER 2008 STATE INSPECTOR PANEL */}
                  {showDbInspector && (
                    <div className="lg:col-span-4 bg-zinc-900 text-zinc-200 rounded-3xl border border-zinc-800 p-5 shadow-2xl space-y-4" id="sql-server-inspector">
                      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                        <div className="flex items-center gap-1.5">
                          <Database className="w-4 h-4 text-green-400" />
                          <span className="font-mono text-xs font-bold text-white uppercase tracking-wider">SQL Server 2008 Engine</span>
                        </div>
                        <button
                          onClick={handleResetDatabase}
                          className="text-[10px] bg-zinc-800 text-zinc-400 hover:text-white px-2 py-1 rounded border border-zinc-700/60 flex items-center gap-1 transition-all"
                          title="Reset Database"
                        >
                          <RefreshCw className="w-3 h-3" /> Reset DB
                        </button>
                      </div>

                      <p className="text-[10px] text-zinc-500 font-mono leading-relaxed">
                        Theo dõi dữ liệu bảng quan hệ thay đổi tương tác trực tiếp khi người dùng thao tác chức năng Admin/Police.
                      </p>

                      {/* Select Tables */}
                      <div className="grid grid-cols-3 gap-1 text-[10px] font-mono">
                        <button
                          onClick={() => setInspectorTable('vehicles')}
                          className={`p-1.5 rounded transition-all text-center ${
                            inspectorTable === 'vehicles' ? 'bg-green-500 text-black font-bold' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                          }`}
                        >
                          tbl_VehicleProfile
                        </button>
                        <button
                          onClick={() => setInspectorTable('blacklist')}
                          className={`p-1.5 rounded transition-all text-center ${
                            inspectorTable === 'blacklist' ? 'bg-green-500 text-black font-bold' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                          }`}
                        >
                          tbl_BlackList
                        </button>
                        <button
                          onClick={() => setInspectorTable('history')}
                          className={`p-1.5 rounded transition-all text-center ${
                            inspectorTable === 'history' ? 'bg-green-500 text-black font-bold' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                          }`}
                        >
                          tbl_ScanHistory
                        </button>
                        <button
                          onClick={() => setInspectorTable('police')}
                          className={`p-1.5 rounded transition-all text-center ${
                            inspectorTable === 'police' ? 'bg-green-500 text-black font-bold' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                          }`}
                        >
                          tbl_Police
                        </button>
                        <button
                          onClick={() => setInspectorTable('users')}
                          className={`p-1.5 rounded transition-all text-center ${
                            inspectorTable === 'users' ? 'bg-green-500 text-black font-bold' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                          }`}
                        >
                          tbl_UserAccount
                        </button>
                        <button
                          onClick={() => setInspectorTable('notifications')}
                          className={`p-1.5 rounded transition-all text-center ${
                            inspectorTable === 'notifications' ? 'bg-green-500 text-black font-bold' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                          }`}
                        >
                          tbl_Alerts
                        </button>
                      </div>

                      {/* Display Selected Table Rows */}
                      <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 max-h-[400px] overflow-auto font-mono text-[10.5px]">
                        {inspectorTable === 'vehicles' && (
                          <div className="space-y-3">
                            <span className="text-[9.5px] text-zinc-500">SELECT * FROM VehicleProfile;</span>
                            {vehicles.map((v, i) => (
                              <div key={i} className="border-b border-zinc-900 pb-2 text-zinc-400 last:border-0 last:pb-0">
                                <span className="text-zinc-200 font-bold">Plate: {v.PlateNumber}</span> ({v.Color})<br />
                                Owner: {v.OwnerName} | SĐT: {v.Phone}<br />
                                Status: <span className={v.Status === 'Blacklist' ? 'text-red-500 font-bold' : v.Status === 'Whitelist' ? 'text-green-400 font-bold' : 'text-zinc-500'}>{v.Status}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {inspectorTable === 'blacklist' && (
                          <div className="space-y-3">
                            <span className="text-[9.5px] text-zinc-500">SELECT * FROM BlacklistWhitelist;</span>
                            {blacklistWhitelist.length === 0 ? (
                              <p className="text-zinc-600 italic">Empty set (0 rows)</p>
                            ) : (
                              blacklistWhitelist.map((item, i) => (
                                <div key={i} className="border-b border-zinc-900 pb-2 text-zinc-400 last:border-0 last:pb-0">
                                  <span className="text-zinc-200 font-bold">Plate: {item.PlateNumber}</span><br />
                                  Type: <span className={item.ListType === 'Blacklist' ? 'text-red-400' : 'text-green-400'}>{item.ListType}</span><br />
                                  Reason: {item.Reason}<br />
                                  Added: {item.DateAdded}
                                </div>
                              ))
                            )}
                          </div>
                        )}

                        {inspectorTable === 'history' && (
                          <div className="space-y-3">
                            <span className="text-[9.5px] text-zinc-500">SELECT * FROM ScanHistory ORDER BY DateTime DESC;</span>
                            {scanHistory.length === 0 ? (
                              <p className="text-zinc-600 italic">Empty set (0 rows)</p>
                            ) : (
                              scanHistory.map((h, i) => (
                                <div key={i} className="border-b border-zinc-900 pb-2 text-zinc-400 last:border-0 last:pb-0">
                                  <span className="text-zinc-200 font-bold">Plate: {h.PlateNumber}</span> ({h.Color})<br />
                                  Time: {h.DateTime}<br />
                                  By: {h.PoliceName}<br />
                                  Location: <span className="text-zinc-500">{h.Location}</span><br />
                                  Result: <span className={h.StatusResult === 'Blacklist' ? 'text-red-400 font-bold' : h.StatusResult === 'Whitelist' ? 'text-green-400 font-bold' : 'text-zinc-500'}>{h.StatusResult}</span>
                                </div>
                              ))
                            )}
                          </div>
                        )}

                        {inspectorTable === 'police' && (
                          <div className="space-y-3">
                            <span className="text-[9.5px] text-zinc-500">SELECT * FROM Police;</span>
                            {policeList.map((p, i) => (
                              <div key={i} className="border-b border-zinc-900 pb-2 text-zinc-400 last:border-0 last:pb-0">
                                <span className="text-zinc-200 font-bold">{p.Name}</span> (ID: {p.Id})<br />
                                Badge: <span className="text-blue-400 font-bold">{p.BadgeNumber}</span> | SĐT: {p.Phone}<br />
                                Status: {p.Status}
                              </div>
                            ))}
                          </div>
                        )}

                        {inspectorTable === 'users' && (
                          <div className="space-y-3">
                            <span className="text-[9.5px] text-zinc-500">SELECT Id, Username, Role, Phone, BadgeNumber FROM UserAccount;</span>
                            {users.map((u, i) => (
                              <div key={i} className="border-b border-zinc-900 pb-2 text-zinc-400 last:border-0 last:pb-0">
                                <span className="text-zinc-200 font-bold">User: {u.Username}</span><br />
                                Pass: <span className="text-zinc-600">***</span> | Role: {u.Role}<br />
                                Badge: {u.BadgeNumber || 'NULL'}
                              </div>
                            ))}
                          </div>
                        )}

                        {inspectorTable === 'notifications' && (
                          <div className="space-y-3">
                            <span className="text-[9.5px] text-zinc-500">SELECT * FROM NotificationAlert;</span>
                            {notifications.length === 0 ? (
                              <p className="text-zinc-600 italic">Empty set (0 rows)</p>
                            ) : (
                              notifications.map((n, i) => (
                                <div key={i} className="border-b border-zinc-900 pb-2 text-zinc-400 last:border-0 last:pb-0">
                                  <span className="text-red-400 font-bold">Plate: {n.PlateNumber}</span> ({n.Color})<br />
                                  Time: {n.DateTime}<br />
                                  Location: {n.Location}<br />
                                  By: {n.PoliceName}<br />
                                  IsRead: <span className={n.IsRead ? 'text-zinc-600' : 'text-red-500 font-bold'}>{n.IsRead ? 'True' : 'False'}</span>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Humble, Professional Footer */}
      <footer className="bg-white border-t border-zinc-200/80 text-zinc-500 text-xs py-5 mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 Vehicle Number Plate Recognition System Simulation. Designed for C# ASP.NET & Android Studio MVC pattern.</p>
          <div className="flex gap-4">
            <span className="font-mono text-[10.5px]">SQL Server 2008 compatible</span>
            <span className="font-mono text-[10.5px]">Windows 7/10 visual tools</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
