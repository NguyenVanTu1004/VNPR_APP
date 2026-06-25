import React, { useState } from 'react';
import { Plus, ShieldAlert, ShieldCheck, Search, Trash2, Calendar, Database, Car } from 'lucide-react';
import { BlacklistWhitelistItem } from '../types';

interface BlacklistWhitelistViewProps {
  list: BlacklistWhitelistItem[];
  isAdmin: boolean;
  onAddItem: (item: Omit<BlacklistWhitelistItem, 'Id' | 'DateAdded'>) => void;
  onRemoveItem: (id: number) => void;
}

export default function BlacklistWhitelistView({
  list,
  isAdmin,
  onAddItem,
  onRemoveItem
}: BlacklistWhitelistViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [plate, setPlate] = useState('');
  const [color, setColor] = useState('Đen');
  const [listType, setListType] = useState<'Blacklist' | 'Whitelist'>('Blacklist');
  const [reason, setReason] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate || !reason) {
      alert('Vui lòng nhập biển số xe và lý do!');
      return;
    }

    // Standard Vietnamese Plate Format: e.g. 29A-123.45 or 30H-567.89
    // Let's format automatically if they don't type a dash or dot, or just accept
    const formattedPlate = plate.toUpperCase().trim();

    onAddItem({
      PlateNumber: formattedPlate,
      Color: color,
      ListType: listType,
      Reason: reason
    });

    setPlate('');
    setReason('');
    setIsAdding(false);
  };

  const filteredList = list.filter(item => 
    item.PlateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.Color.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.Reason.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6" id="blacklist-whitelist-view">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-zinc-900">Danh Sách Đen / Danh Sách Trắng</h2>
          <p className="text-xs text-zinc-500 mt-1">
            {isAdmin 
              ? 'Quản lý danh sách biển số xe vi phạm cần truy bắt hoặc biển số ưu tiên đặc cách'
              : 'Tra cứu danh sách biển số xe được đồng bộ trực tiếp từ SQL Server 2008'
            }
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {isAdding ? 'Đóng Form' : 'Thêm Biển Số'}
          </button>
        )}
      </div>

      {/* Quick Stats of List */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-red-50/50 border border-red-100 p-4 rounded-xl flex items-center gap-3">
          <div className="bg-red-500 text-white p-2 rounded-lg">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-red-500 font-mono font-bold block">BLACK LIST</span>
            <span className="text-lg font-bold text-red-800">
              {list.filter(i => i.ListType === 'Blacklist').length} xe
            </span>
          </div>
        </div>

        <div className="bg-green-50/50 border border-green-100 p-4 rounded-xl flex items-center gap-3">
          <div className="bg-green-500 text-white p-2 rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-green-500 font-mono font-bold block">WHITE LIST</span>
            <span className="text-lg font-bold text-green-800">
              {list.filter(i => i.ListType === 'Whitelist').length} xe
            </span>
          </div>
        </div>
      </div>

      {/* Add New Plate Form */}
      {isAdmin && isAdding && (
        <form onSubmit={handleAddSubmit} className="bg-zinc-50 border border-zinc-200/60 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 text-zinc-800 font-bold text-xs border-b border-zinc-200 pb-2 mb-3">
            <Car className="w-4 h-4 text-zinc-700" /> THÊM BIỂN SỐ VÀO CƠ SỞ DỮ LIỆU
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Biển Số Xe</label>
              <input
                type="text"
                placeholder="Ví dụ: 29A-123.45"
                value={plate}
                onChange={e => setPlate(e.target.value)}
                className="w-full text-xs p-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Màu Sắc</label>
              <select
                value={color}
                onChange={e => setColor(e.target.value)}
                className="w-full text-xs p-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white"
              >
                <option value="Đỏ">Đỏ</option>
                <option value="Đen">Đen</option>
                <option value="Trắng">Trắng</option>
                <option value="Xanh Dương">Xanh Dương</option>
                <option value="Bạc">Bạc</option>
                <option value="Xám">Xám</option>
                <option value="Vàng">Vàng</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Loại Danh Sách</label>
              <select
                value={listType}
                onChange={e => setListType(e.target.value as 'Blacklist' | 'Whitelist')}
                className="w-full text-xs p-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white font-bold"
              >
                <option value="Blacklist" className="text-red-600">Sổ Đen (Blacklist)</option>
                <option value="Whitelist" className="text-green-600">Sổ Trắng (Whitelist)</option>
              </select>
            </div>

            <div className="md:col-span-1 flex items-end">
              <button
                type="submit"
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm"
              >
                Thêm & Đồng Bộ
              </button>
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs font-bold text-zinc-600 mb-1">Lý Do Đưa Vào Danh Sách</label>
              <input
                type="text"
                placeholder="Ví dụ: Xe chưa nộp phạt nguội..."
                value={reason}
                onChange={e => setReason(e.target.value)}
                className="w-full text-xs p-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white"
              />
            </div>
          </div>
        </form>
      )}

      {/* Search Input */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
          <Search className="w-4 h-4 text-zinc-400" />
        </span>
        <input
          type="text"
          placeholder="Tìm kiếm biển số xe, màu sắc hoặc lý do vi phạm..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full text-xs pl-10 pr-4 py-3 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white shadow-sm"
        />
      </div>

      {/* List Display Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredList.length === 0 ? (
          <div className="md:col-span-2 py-12 text-center text-zinc-400 border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/50">
            Không tìm thấy phương tiện nào khớp với điều kiện tìm kiếm.
          </div>
        ) : (
          filteredList.map(item => (
            <div
              key={item.Id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between bg-white ${
                item.ListType === 'Blacklist' 
                  ? 'border-red-100/80 hover:border-red-200 shadow-sm shadow-red-500/5' 
                  : 'border-green-100/80 hover:border-green-200 shadow-sm shadow-green-500/5'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3 border-b border-zinc-100 pb-2">
                  <div className="font-mono text-sm tracking-widest font-black text-zinc-900 border-2 border-zinc-800 px-3 py-1 rounded bg-zinc-50 shadow-sm">
                    {item.PlateNumber}
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                    item.ListType === 'Blacklist' 
                      ? 'bg-red-50 text-red-700 border border-red-200/50' 
                      : 'bg-green-50 text-green-700 border border-green-200/50'
                  }`}>
                    {item.ListType === 'Blacklist' ? 'SỔ ĐEN' : 'SỔ TRẮNG'}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Màu sơn đăng ký:</span>
                    <span className="font-semibold text-zinc-800">{item.Color}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Ngày ghi nhận:</span>
                    <span className="font-mono text-zinc-600 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-zinc-400" /> {item.DateAdded}
                    </span>
                  </div>
                  <div className="bg-zinc-50 p-2.5 rounded-lg border border-zinc-100/50 text-zinc-600 mt-3 text-[11px] leading-relaxed">
                    <span className="font-bold text-zinc-700">Mục đích/Lý do:</span> {item.Reason}
                  </div>
                </div>
              </div>

              {isAdmin && (
                <div className="flex justify-end border-t border-zinc-100 pt-3 mt-4">
                  <button
                    onClick={() => onRemoveItem(item.Id)}
                    className="text-red-500 hover:text-white hover:bg-red-500 border border-red-100 hover:border-red-600 px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Gỡ bỏ khỏi danh sách
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
