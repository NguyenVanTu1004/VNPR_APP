import React, { useState, useEffect } from 'react';
import { 
  Database, RefreshCw, CheckCircle2, AlertCircle, ArrowRightLeft, 
  Table, Layers, ArrowUpRight, Server, Cable, ArrowDownRight, Lock
} from 'lucide-react';
import CustomButton from '../shared/CustomButton';
import { BlacklistWhitelistItem, ScanHistory } from '../../types';

interface MySQLIntegrationViewProps {
  blacklistWhitelist: BlacklistWhitelistItem[];
  scanHistory: ScanHistory[];
  policeList?: any[];
  onImportRegistry: (items: BlacklistWhitelistItem[]) => void;
  onImportPolice?: (items: any[]) => void;
}

export default function MySQLIntegrationView({
  blacklistWhitelist,
  scanHistory,
  policeList = [],
  onImportRegistry,
  onImportPolice,
}: MySQLIntegrationViewProps) {
  // Config state retrieved from .env (metadata endpoint)
  const [envConfig, setEnvConfig] = useState<{
    configured: boolean;
    host: string;
    port: string;
    user: string;
    database: string;
  } | null>(null);

  // Connection states
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [availableTables, setAvailableTables] = useState<string[]>([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [tableColumns, setTableColumns] = useState<{ field: string; type: string }[]>([]);

  // Mapping state for Pull (Threat Registry list)
  const [pullMapping, setPullMapping] = useState({
    plateColumn: '',
    colorColumn: '',
    typeColumn: '',
    reasonColumn: ''
  });

  // Mapping state for Push (Scan logs)
  const [selectedPushTable, setSelectedPushTable] = useState('');
  const [pushMapping, setPushMapping] = useState({
    plateColumn: 'plate_number',
    colorColumn: 'vehicle_color',
    dateColumn: 'scan_time',
    locationColumn: 'patrol_location',
    officerColumn: 'officer_name',
    statusColumn: 'status_result'
  });

  const [pullStatus, setPullStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [pullMessage, setPullMessage] = useState('');
  const [pushStatus, setPushStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [pushMessage, setPushMessage] = useState('');

  // Active sync settings
  const [realtimePullEnabled, setRealtimePullEnabled] = useState(false);
  const [realtimePushEnabled, setRealtimePushEnabled] = useState(false);

  // Fetch safe configuration metadata and connect on mount
  useEffect(() => {
    fetchEnvMetadataAndConnect();
  }, []);

  const fetchEnvMetadataAndConnect = async () => {
    setConnectionStatus('loading');
    setStatusMessage('Đang phân tích cấu hình từ hệ thống .env...');
    try {
      const metaRes = await fetch('/api/mysql/config-metadata');
      if (metaRes.ok) {
        const metaData = await metaRes.json();
        setEnvConfig(metaData);
      }
      
      // Auto-trigger test connection using backend .env values
      handleConnect();
    } catch (err: any) {
      console.error(err);
      setConnectionStatus('error');
      setStatusMessage('Không thể đọc dữ liệu cấu hình .env.');
    }
  };

  const handleConnect = async () => {
    setConnectionStatus('loading');
    setStatusMessage('Đang tự động thiết lập liên kết với MySQL qua .env...');
    setAvailableTables([]);

    try {
      // Send empty body variables, so server automatically falls back to .env settings
      const response = await fetch('/api/mysql/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setConnectionStatus('success');
        setStatusMessage("Đã liên kết cơ sở dữ liệu MySQL thành công!");
        setAvailableTables(result.tables || []);
        if (result.tables && result.tables.length > 0) {
          setSelectedTable(result.tables[0]);
          setSelectedPushTable(result.tables[0]);
        }
        if (result.config) {
          setEnvConfig({
            configured: true,
            host: result.config.host,
            port: String(result.config.port),
            user: result.config.user,
            database: result.config.database
          });
        }
      } else {
        setConnectionStatus('error');
        setStatusMessage(result.message || 'Lỗi liên kết MySQL. Hãy kiểm tra các cấu hình MYSQL_* trong file .env.');
      }
    } catch (err: any) {
      setConnectionStatus('error');
      setStatusMessage(err.message || 'Không thể liên lạc với máy chủ Node.js Express API.');
    }
  };

  // Load Table structure when selected table changes
  useEffect(() => {
    if (connectionStatus === 'success' && selectedTable) {
      fetchTableSchema(selectedTable);
    }
  }, [selectedTable, connectionStatus]);

  const fetchTableSchema = async (tableName: string) => {
    try {
      const response = await fetch('/api/mysql/table-schema', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableName })
      });
      const result = await response.json();
      if (response.ok && result.success) {
        setTableColumns(result.columns || []);
        const cols: string[] = (result.columns || []).map((c: any) => c.field);
        setPullMapping({
          plateColumn: cols.find(c => c.toLowerCase().includes('plate') || c.toLowerCase().includes('bien') || c.toLowerCase() === 'id') || cols[0] || '',
          colorColumn: cols.find(c => c.toLowerCase().includes('color') || c.toLowerCase().includes('mau')) || '',
          typeColumn: cols.find(c => c.toLowerCase().includes('type') || c.toLowerCase().includes('loai') || c.toLowerCase().includes('status')) || '',
          reasonColumn: cols.find(c => c.toLowerCase().includes('reason') || c.toLowerCase().includes('ly') || c.toLowerCase().includes('note')) || ''
        });
      }
    } catch (e) {
      console.error('Error fetching table schema', e);
    }
  };

  // Pull threat data registry
  const handlePullRegistry = async () => {
    if (!selectedTable || !pullMapping.plateColumn) {
      setPullStatus('error');
      setPullMessage('Vui lòng chọn bảng dữ liệu và cột đại diện cho Biển Số Xe (Plate Number).');
      return;
    }

    setPullStatus('loading');
    setPullMessage('Đang tự động nhận diện cấu hình .env và tải danh sách từ MySQL...');

    try {
      const response = await fetch('/api/mysql/pull-registry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableName: selectedTable,
          mapping: pullMapping
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setPullStatus('success');
        setPullMessage(`✓ Đồng bộ thành công! Đã tải về ${result.data?.length || 0} bản ghi từ bảng '${selectedTable}' của MySQL và nạp vào Sổ Đen/Trắng cục bộ.`);
        if (result.data && result.data.length > 0) {
          onImportRegistry(result.data);
        }
      } else {
        setPullStatus('error');
        setPullMessage(result.message || 'Lỗi đồng bộ tải xuống dữ liệu.');
      }
    } catch (err: any) {
      setPullStatus('error');
      setPullMessage(err.message || 'Không thể kết nối đến máy chủ.');
    }
  };

  // Push local history log
  const handlePushLogs = async () => {
    if (!selectedPushTable || scanHistory.length === 0) {
      setPushStatus('error');
      setPushMessage(scanHistory.length === 0 ? 'Không có bản ghi nhật ký nào ở máy cục bộ để tải lên!' : 'Vui lòng cấu hình bảng đích xuất khẩu.');
      return;
    }

    setPushStatus('loading');
    setPushMessage('Đang nhận diện cấu hình .env và đồng bộ đẩy nhật ký tuần tra...');

    try {
      const response = await fetch('/api/mysql/push-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableName: selectedPushTable,
          logs: scanHistory,
          mapping: pushMapping
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setPushStatus('success');
        setPushMessage(`✓ Đồng bộ thành công! Đã ghi nhận ${scanHistory.length} bản ghi nhật ký tuần tra thực địa lên bảng '${selectedPushTable}' của MySQL.`);
      } else {
        setPushStatus('error');
        setPushMessage(result.message || 'Lỗi tải nhật ký vi phạm lên MySQL.');
      }
    } catch (err: any) {
      setPushStatus('error');
      setPushMessage(err.message || 'Có lỗi xảy ra khi gọi API push-logs.');
    }
  };

  // Master Full System Synchronization
  const [masterSyncStatus, setMasterSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [masterSyncLogs, setMasterSyncLogs] = useState<string[]>([]);

  const handleMasterSync = async () => {
    setMasterSyncStatus('loading');
    setMasterSyncLogs(['Bắt đầu tiến trình đồng bộ toàn diện hệ thống...']);

    try {
      // 1. Sync Police Officers
      setMasterSyncLogs(prev => [...prev, '⚡ Đang đồng bộ danh sách Chiến sĩ cảnh sát...']);
      const getPoliceRes = await fetch('/api/mysql/police');
      if (getPoliceRes.ok) {
        const getPoliceData = await getPoliceRes.json();
        if (getPoliceData.success && getPoliceData.data && onImportPolice) {
          onImportPolice(getPoliceData.data);
          setMasterSyncLogs(prev => [...prev, `✓ Đã đồng bộ ngược ${getPoliceData.data.length} chiến sĩ cảnh sát từ MySQL cá nhân của bạn về hệ thống.`]);
        }
      }

      // Push all current local police officers to MySQL
      if (policeList && policeList.length > 0) {
        let successCount = 0;
        for (const police of policeList) {
          try {
            const addRes = await fetch('/api/mysql/add-police', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: police.Name,
                email: police.Email || "",
                phone: police.Phone || "",
                badgeNumber: police.BadgeNumber,
                status: police.Status || "Active",
                password: "123"
              })
            });
            if (addRes.ok) successCount++;
          } catch (e) {}
        }
        setMasterSyncLogs(prev => [...prev, `✓ Đã đăng ký và đồng bộ khớp ${successCount}/${policeList.length} chiến sĩ lên MySQL cá nhân.`]);
      }

      // 2. Sync Blacklist / Whitelist
      setMasterSyncLogs(prev => [...prev, '⚡ Đang đồng bộ Sổ đen/Sổ trắng vi phạm...']);
      if (blacklistWhitelist && blacklistWhitelist.length > 0) {
        let listCount = 0;
        for (const item of blacklistWhitelist) {
          try {
            const addListRes = await fetch('/api/mysql/add-blacklist', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                plateNumber: item.PlateNumber,
                color: item.Color,
                listType: item.ListType,
                reason: item.Reason
              })
            });
            if (addListRes.ok) listCount++;
          } catch (e) {}
        }
        setMasterSyncLogs(prev => [...prev, `✓ Đã đẩy và bảo lưu thành công ${listCount}/${blacklistWhitelist.length} danh mục Sổ đen/Trắng lên MySQL.`]);
      }

      // 3. Sync Scan History
      setMasterSyncLogs(prev => [...prev, '⚡ Đang đồng bộ Nhật ký tuần tra quét biển số...']);
      if (scanHistory && scanHistory.length > 0) {
        let scanCount = 0;
        for (const scan of scanHistory) {
          try {
            const scanRes = await fetch('/api/mysql/add-scan', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                plateNumber: scan.PlateNumber,
                color: scan.Color,
                dateTime: scan.DateTime,
                location: scan.Location,
                policeName: scan.PoliceName,
                isFlagged: scan.IsFlagged,
                statusResult: scan.StatusResult
              })
            });
            if (scanRes.ok) scanCount++;
          } catch (e) {}
        }
        setMasterSyncLogs(prev => [...prev, `✓ Đã lưu trữ thành công ${scanCount}/${scanHistory.length} nhật ký quét thực địa lên MySQL.`]);
      }

      setMasterSyncStatus('success');
      setMasterSyncLogs(prev => [...prev, '🎉 HOÀN TẤT ĐỒNG BỘ TOÀN DIỆN! Toàn bộ thông tin cảnh sát, sổ đen, sổ trắng và nhật ký quét đã được cập nhật thành công lên MySQL cá nhân của bạn.']);
    } catch (error: any) {
      setMasterSyncStatus('error');
      setMasterSyncLogs(prev => [...prev, `❌ Thất bại: ${error.message || error}`]);
    }
  };

  return (
    <div className="space-y-6" id="mysql-integration-tab">
      
      {/* Title section */}
      <div className="border-b border-zinc-100 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Đồng bộ Hệ thống - MySQL Real-time Synchronization
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Tự động nhận dạng kết nối bảo mật qua cấu hình môi trường (.env) để trao đổi danh sách xe vi phạm và lịch trình tuần tra.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] bg-emerald-50 text-emerald-600 font-mono font-bold px-2.5 py-1 rounded border border-emerald-100">
            Tự động nhận diện .env
          </span>
          <span className="text-[10px] bg-blue-50 text-blue-600 font-mono font-bold px-2.5 py-1 rounded border border-blue-100">
            Node.js Driver: mysql2
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Modern Connection Status Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Server className="w-4 h-4 text-slate-800" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Trạng thái liên kết MySQL
              </span>
            </div>

            {/* Connection Status Indicator */}
            <div className="flex flex-col items-center justify-center py-4 text-center space-y-3">
              <div className={`p-4 rounded-full border ${
                connectionStatus === 'success' 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
                  : connectionStatus === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-zinc-50 border-zinc-200 text-zinc-500 animate-pulse'
              }`}>
                {connectionStatus === 'success' ? (
                  <CheckCircle2 className="w-8 h-8" />
                ) : connectionStatus === 'error' ? (
                  <AlertCircle className="w-8 h-8" />
                ) : (
                  <RefreshCw className="w-8 h-8 animate-spin" />
                )}
              </div>

              <div>
                <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                  connectionStatus === 'success' 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : connectionStatus === 'error'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-zinc-100 text-zinc-800'
                }`}>
                  {connectionStatus === 'success' ? 'Đã liên kết' : connectionStatus === 'error' ? 'Mất kết nối' : 'Đang xử lý'}
                </span>
                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed px-2 font-medium">
                  {statusMessage}
                </p>
              </div>
            </div>

            {/* Render safe config parameters */}
            {envConfig && (
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 space-y-2 text-[11px] font-mono">
                <div className="flex justify-between border-b border-slate-200/50 pb-1.5">
                  <span className="text-slate-500 font-sans font-bold">MySQL Host</span>
                  <span className="text-slate-900 font-bold">{envConfig.host || 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/50 pb-1.5">
                  <span className="text-slate-500 font-sans font-bold">Port kết nối</span>
                  <span className="text-slate-900 font-bold">{envConfig.port || '3307'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/50 pb-1.5">
                  <span className="text-slate-500 font-sans font-bold">Tài khoản</span>
                  <span className="text-slate-900 font-bold">{envConfig.user || 'root'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/50 pb-1.5">
                  <span className="text-slate-500 font-sans font-bold">Cơ sở dữ liệu</span>
                  <span className="text-blue-600 font-bold">{envConfig.database || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans font-bold">Bảo mật mật khẩu</span>
                  <span className="text-emerald-600 flex items-center gap-1 font-bold">
                    <Lock className="w-3 h-3" /> Đã ẩn mã hóa
                  </span>
                </div>
              </div>
            )}

            <div className="pt-1">
              <CustomButton
                variant="secondary"
                onClick={fetchEnvMetadataAndConnect}
                className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-wider text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all"
                disabled={connectionStatus === 'loading'}
              >
                <Cable className={`w-3.5 h-3.5 ${connectionStatus === 'loading' ? 'animate-spin' : ''}`} />
                Kiểm tra & Kết nối lại
              </CustomButton>
            </div>
          </div>

          {/* Sync checkboxes info */}
          <div className="bg-zinc-950 text-zinc-400 border border-zinc-900 rounded-2xl p-5 space-y-3 shadow-sm">
            <div className="flex items-center gap-1.5 font-bold text-white border-b border-zinc-900 pb-2">
              <ArrowRightLeft className="w-4 h-4 text-blue-400" />
              <span className="text-xs uppercase tracking-wider">Đồng bộ tự động ngầm</span>
            </div>
            <p className="text-[11px] leading-relaxed font-medium">
              Kích hoạt chế độ lắng nghe thời gian thực tự động đồng bộ hai chiều bất cứ khi nào hệ thống có sự thay đổi.
            </p>
            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2.5 text-[11px] font-bold text-zinc-300 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={realtimePullEnabled}
                  onChange={e => setRealtimePullEnabled(e.target.checked)}
                  className="rounded border-zinc-800 bg-zinc-900 text-blue-500 focus:ring-blue-500 focus:ring-offset-zinc-950 w-4 h-4"
                />
                Tự động Pull khi danh sách đen thay đổi
              </label>

              <label className="flex items-center gap-2.5 text-[11px] font-bold text-zinc-300 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={realtimePushEnabled}
                  onChange={e => setRealtimePushEnabled(e.target.checked)}
                  className="rounded border-zinc-800 bg-zinc-900 text-blue-500 focus:ring-blue-500 focus:ring-offset-zinc-950 w-4 h-4"
                />
                Tự động Push nhật ký mới phát hiện
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Synch Operations Center */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Pull Panel */}
          <div className={`bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 transition-all ${connectionStatus !== 'success' ? 'opacity-55 pointer-events-none' : ''}`}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Table className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Đồng bộ Danh sách Xe Vi phạm từ MySQL về Máy (PULL)
                </span>
              </div>
              <span className="text-[9.5px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-mono font-bold uppercase">
                MYSQL → LOCAL DB
              </span>
            </div>

            {connectionStatus !== 'success' ? (
              <p className="text-[11px] text-slate-400 italic font-medium">
                * Vui lòng thiết lập cấu hình MySQL trong file .env chính xác để kích hoạt các chức năng đồng bộ.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Bảng chứa danh sách Sổ Đen/Trắng</label>
                    <select
                      value={selectedTable}
                      onChange={e => setSelectedTable(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      {availableTables.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="bg-slate-50 border border-slate-150 p-3 rounded-lg flex items-center gap-2">
                    <Layers className="w-4 h-4 text-slate-500" />
                    <div className="text-[10.5px] text-slate-500 font-mono">
                      Cấu trúc bảng: <span className="text-blue-600 font-bold">{tableColumns.length} cột đã nạp</span>
                    </div>
                  </div>
                </div>

                {/* Column Mapping Section */}
                <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200 space-y-3">
                  <span className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wide block border-b border-slate-200/60 pb-1.5 mb-1">
                    Cấu hình Ánh xạ cột tự động (Smart Auto-Mapping)
                  </span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Cột chứa Biển số xe (*)</label>
                      <select
                        value={pullMapping.plateColumn}
                        onChange={e => setPullMapping({ ...pullMapping, plateColumn: e.target.value })}
                        className="w-full text-[11px] p-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800"
                      >
                        {tableColumns.map(c => (
                          <option key={c.field} value={c.field}>{c.field} ({c.type})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Cột chứa màu sắc xe</label>
                      <select
                        value={pullMapping.colorColumn}
                        onChange={e => setPullMapping({ ...pullMapping, colorColumn: e.target.value })}
                        className="w-full text-[11px] p-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800"
                      >
                        <option value="">-- Mặc định (Trắng) --</option>
                        {tableColumns.map(c => (
                          <option key={c.field} value={c.field}>{c.field}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Cột phân loại (Sổ Đen/Sổ Trắng)</label>
                      <select
                        value={pullMapping.typeColumn}
                        onChange={e => setPullMapping({ ...pullMapping, typeColumn: e.target.value })}
                        className="w-full text-[11px] p-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800"
                      >
                        <option value="">-- Mặc định (Sổ Đen) --</option>
                        {tableColumns.map(c => (
                          <option key={c.field} value={c.field}>{c.field}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Cột mô tả lý do vi phạm</label>
                      <select
                        value={pullMapping.reasonColumn}
                        onChange={e => setPullMapping({ ...pullMapping, reasonColumn: e.target.value })}
                        className="w-full text-[11px] p-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800"
                      >
                        <option value="">-- Trống --</option>
                        {tableColumns.map(c => (
                          <option key={c.field} value={c.field}>{c.field}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <CustomButton
                    variant="success"
                    onClick={handlePullRegistry}
                    className="flex-1 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 transition-all rounded-lg"
                    disabled={pullStatus === 'loading'}
                  >
                    <ArrowDownRight className="w-4 h-4" /> Đồng bộ Dữ liệu về Máy (PULL)
                  </CustomButton>
                </div>

                {pullStatus !== 'idle' && (
                  <div className={`p-3.5 rounded-xl text-xs font-mono leading-relaxed border ${
                    pullStatus === 'success' 
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                      : pullStatus === 'error'
                      ? 'bg-rose-50 border-rose-100 text-rose-800'
                      : 'bg-zinc-50 border-zinc-150 text-zinc-600 animate-pulse'
                  }`}>
                    {pullMessage}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Push Panel */}
          <div className={`bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 transition-all ${connectionStatus !== 'success' ? 'opacity-55 pointer-events-none' : ''}`}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Xuất và Đẩy Nhật Ký Tuần Tra từ Máy lên MySQL (PUSH)
                </span>
              </div>
              <span className="text-[9.5px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-mono font-bold uppercase">
                LOCAL DB → MYSQL
              </span>
            </div>

            {connectionStatus !== 'success' ? (
              <p className="text-[11px] text-slate-400 italic font-medium">
                * Vui lòng thiết lập cấu hình MySQL trong file .env chính xác để kích hoạt các chức năng đồng bộ.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Bảng đích lưu trữ lịch sử tuần tra</label>
                    <select
                      value={selectedPushTable}
                      onChange={e => setSelectedPushTable(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      {availableTables.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="bg-slate-50 border border-slate-150 p-3 rounded-lg flex flex-col justify-center">
                    <div className="text-[10.5px] text-slate-600 font-mono">
                      Nhật ký quét cục bộ: <span className="text-blue-600 font-bold">{scanHistory.length} bản ghi</span>
                    </div>
                  </div>
                </div>

                {/* Column Mapping for Push */}
                <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200 space-y-2.5">
                  <span className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wide block border-b border-slate-200/60 pb-1.5 mb-1">
                    Cấu hình tên cột đích trên MySQL (Push Column Map)
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[10px] font-mono">
                    <div>
                      <label className="text-slate-500 block mb-1 font-sans font-bold">Cột Biển số</label>
                      <input
                        type="text"
                        value={pushMapping.plateColumn}
                        onChange={e => setPushMapping({...pushMapping, plateColumn: e.target.value})}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white text-slate-850 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500 block mb-1 font-sans font-bold">Cột Màu xe</label>
                      <input
                        type="text"
                        value={pushMapping.colorColumn}
                        onChange={e => setPushMapping({...pushMapping, colorColumn: e.target.value})}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white text-slate-850 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500 block mb-1 font-sans font-bold">Cột Thời gian</label>
                      <input
                        type="text"
                        value={pushMapping.dateColumn}
                        onChange={e => setPushMapping({...pushMapping, dateColumn: e.target.value})}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white text-slate-850 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500 block mb-1 font-sans font-bold">Cột Địa điểm</label>
                      <input
                        type="text"
                        value={pushMapping.locationColumn}
                        onChange={e => setPushMapping({...pushMapping, locationColumn: e.target.value})}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white text-slate-850 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500 block mb-1 font-sans font-bold">Cột Chiến sĩ</label>
                      <input
                        type="text"
                        value={pushMapping.officerColumn}
                        onChange={e => setPushMapping({...pushMapping, officerColumn: e.target.value})}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white text-slate-850 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-500 block mb-1 font-sans font-bold">Cột Kết quả</label>
                      <input
                        type="text"
                        value={pushMapping.statusColumn}
                        onChange={e => setPushMapping({...pushMapping, statusColumn: e.target.value})}
                        className="w-full p-2 border border-slate-200 rounded-lg bg-white text-slate-850 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <CustomButton
                    variant="primary"
                    onClick={handlePushLogs}
                    className="flex-1 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 transition-all rounded-lg"
                    disabled={pushStatus === 'loading'}
                  >
                    <ArrowUpRight className="w-4 h-4" /> Đồng bộ Nhật ký lên MySQL (PUSH)
                  </CustomButton>
                </div>

                {pushStatus !== 'idle' && (
                  <div className={`p-3.5 rounded-xl text-xs font-mono leading-relaxed border ${
                    pushStatus === 'success' 
                      ? 'bg-blue-50 border-blue-100 text-blue-800' 
                      : pushStatus === 'error'
                      ? 'bg-rose-50 border-rose-100 text-rose-800'
                      : 'bg-zinc-50 border-zinc-150 text-zinc-600 animate-pulse'
                  }`}>
                    {pushMessage}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Master Sync Panel */}
          <div className={`bg-slate-900 text-slate-100 rounded-2xl p-5 shadow-lg border border-slate-800 space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-amber-500 animate-pulse" />
                <span className="text-sm font-bold uppercase tracking-wider text-slate-100">
                  ⚡ ĐỒNG BỘ TOÀN DIỆN HỆ THỐNG VÀ CSDL CÁ NHÂN
                </span>
              </div>
              <span className="text-[9.5px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                FULL SYSTEM SYNC
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              Thực hiện đồng bộ 2 chiều tức thời cho toàn bộ dữ liệu: nạp/đẩy danh sách Cảnh sát, đồng nhất Sổ Đen/Sổ Trắng vi phạm, và cập nhật Nhật ký tuần tra lên MySQL cá nhân của bạn chỉ với 1 cú click.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={handleMasterSync}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-zinc-950 bg-amber-400 hover:bg-amber-500 disabled:bg-zinc-855 disabled:text-zinc-500 disabled:cursor-not-allowed transition-all shadow-md flex items-center justify-center gap-2 font-bold"
                disabled={masterSyncStatus === 'loading' || connectionStatus !== 'success'}
              >
                <RefreshCw className={`w-4 h-4 ${masterSyncStatus === 'loading' ? 'animate-spin' : ''}`} />
                Kích hoạt Đồng bộ Toàn diện ngay
              </button>
            </div>

            {masterSyncLogs.length > 0 && (
              <div className="bg-black/60 rounded-xl p-4 border border-slate-800 font-mono text-[11px] leading-relaxed space-y-1.5 max-h-[180px] overflow-y-auto custom-scrollbar">
                {masterSyncLogs.map((log, idx) => (
                  <div key={idx} className={log.startsWith('✓') || log.startsWith('🎉') ? 'text-emerald-400 font-semibold' : log.startsWith('❌') ? 'text-rose-400 font-semibold' : 'text-zinc-300'}>
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SQL Setup Helper Panel */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 text-zinc-200 space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
              <Table className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Mẫu SQL Khởi tạo Cơ sở dữ liệu (MySQL Workbench Script)
              </span>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed font-medium">
              Dưới đây là mã SQL khởi tạo chuẩn giúp bạn chuẩn bị cấu trúc bảng hoàn hảo trên MySQL Workbench.
            </p>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-zinc-400 border-b border-zinc-850 pb-2">
                <span className="font-bold text-amber-400 flex items-center gap-1">❓ LƯU Ý QUAN TRỌNG VỀ LỆNH USE</span>
              </div>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                👉 <strong className="text-white">Có bắt buộc không?</strong> Rất nên sử dụng câu lệnh <code className="bg-black text-amber-400 px-1 py-0.5 rounded font-mono font-bold">USE vnpr_external_db;</code> ở đầu file script! Việc này chỉ thị cho MySQL Workbench biết chính xác cơ sở dữ liệu sẽ thực thi các lệnh tạo bảng phía dưới, tránh tình trạng tạo bảng nhầm vào các database khác trên server cá nhân của bạn (như <code className="font-mono text-zinc-400">sys</code>, <code className="font-mono text-zinc-400">payroll</code>).
              </p>
            </div>

            <div className="relative">
              <pre className="bg-black/80 p-4 rounded-xl font-mono text-[10.5px] text-emerald-400 overflow-x-auto border border-zinc-900 leading-relaxed max-h-[300px] overflow-y-auto">
{`-- 1. CHỈ THỊ CHỌN SỬ DỤNG CƠ SỞ DỮ LIỆU ĐÍCH
USE vnpr_external_db;

-- 2. TẠO BẢNG DANH SÁCH CHIẾN SĨ CẢNH SÁT
CREATE TABLE IF NOT EXISTS police (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  Name VARCHAR(255) NOT NULL,
  Email VARCHAR(255),
  Phone VARCHAR(50),
  BadgeNumber VARCHAR(50) UNIQUE,
  Status VARCHAR(20) DEFAULT 'Active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. TẠO BẢNG TÀI KHOẢN HỆ THỐNG
CREATE TABLE IF NOT EXISTS useraccount (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  Username VARCHAR(50) UNIQUE NOT NULL,
  PasswordHash VARCHAR(255) NOT NULL DEFAULT '123',
  Role VARCHAR(20) DEFAULT 'Police',
  Phone VARCHAR(20),
  BadgeNumber VARCHAR(30),
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. TẠO BẢNG DANH SÁCH XE VI PHẠM (SỔ ĐEN / SỔ TRẮNG)
CREATE TABLE IF NOT EXISTS blacklistwhitelist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plate_number VARCHAR(50) UNIQUE NOT NULL,
  color VARCHAR(50) DEFAULT 'Trắng',
  list_type VARCHAR(20) DEFAULT 'Blacklist',
  reason TEXT,
  date_added VARCHAR(50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. TẠO BẢNG NHẬT KÝ QUÉT THỰC ĐỊA
CREATE TABLE IF NOT EXISTS scanhistory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plate_number VARCHAR(50) NOT NULL,
  color VARCHAR(50) DEFAULT 'Trắng',
  date_time VARCHAR(50) NOT NULL,
  location VARCHAR(255),
  police_name VARCHAR(255),
  is_flagged BOOLEAN DEFAULT FALSE,
  status_result VARCHAR(20) DEFAULT 'Clear'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`}
              </pre>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
