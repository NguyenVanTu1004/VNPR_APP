import React, { useState } from 'react';
import { Plus, ShieldAlert, ShieldCheck, Trash2, Calendar, Car, Tag } from 'lucide-react';
import { BlacklistWhitelistItem } from '../../types';
import CustomButton from '../shared/CustomButton';
import CustomDataGridView from '../shared/CustomDataGridView';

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
  const [color, setColor] = useState('Black');
  const [listType, setListType] = useState<'Blacklist' | 'Whitelist'>('Blacklist');
  const [reason, setReason] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate || !reason) {
      alert('Vui lòng nhập biển số xe và lý do!');
      return;
    }

    onAddItem({
      PlateNumber: plate.toUpperCase().trim(),
      Color: color,
      ListType: listType,
      Reason: reason
    });

    setPlate('');
    setReason('');
    setIsAdding(false);
  };

  const blacklistCount = list.filter(i => i.ListType === 'Blacklist').length;
  const whitelistCount = list.filter(i => i.ListType === 'Whitelist').length;

  // Let's configure custom columns for the CustomDataGridView
  const columns = [
    {
      header: 'Plate Number',
      accessor: (item: BlacklistWhitelistItem) => (
        <span className="font-mono text-xs font-black text-slate-800 border border-slate-300 bg-slate-50 px-2.5 py-1.5 rounded shadow-sm inline-block tracking-wider">
          {item.PlateNumber}
        </span>
      ),
      sortKey: 'PlateNumber',
      className: 'w-44',
    },
    {
      header: 'Color',
      accessor: (item: BlacklistWhitelistItem) => (
        <span className="font-medium text-slate-700 flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border border-slate-200" style={{ backgroundColor: getHexColor(item.Color) }} />
          {item.Color}
        </span>
      ),
      sortKey: 'Color',
      className: 'w-28',
    },
    {
      header: 'Category',
      accessor: (item: BlacklistWhitelistItem) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-bold text-[10px] uppercase tracking-wide ${
          item.ListType === 'Blacklist' 
            ? 'bg-red-50 text-red-700 border border-red-200' 
            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
        }`}>
          {item.ListType === 'Blacklist' ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
          {item.ListType === 'Blacklist' ? 'Blacklist' : 'Whitelist'}
        </span>
      ),
      sortKey: 'ListType',
      className: 'w-36',
    },
    {
      header: 'Reason / Notes',
      accessor: (item: BlacklistWhitelistItem) => (
        <p className="text-slate-600 font-medium text-xs leading-relaxed max-w-sm line-clamp-2">
          {item.Reason}
        </p>
      ),
    },
    {
      header: 'Date Added',
      accessor: (item: BlacklistWhitelistItem) => (
        <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1 font-semibold">
          <Calendar className="w-3.5 h-3.5" /> {item.DateAdded}
        </span>
      ),
      sortKey: 'DateAdded',
      className: 'w-36',
    },
    ...(isAdmin ? [{
      header: 'Actions',
      accessor: (item: BlacklistWhitelistItem) => (
        <CustomButton
          variant="outline"
          size="sm"
          onClick={() => onRemoveItem(item.Id)}
          className="text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 border-red-100"
        >
          <Trash2 className="w-3.5 h-3.5" /> Remove
        </CustomButton>
      ),
      className: 'text-right w-28',
    }] : []),
  ];

  function getHexColor(colorName: string): string {
    const map: Record<string, string> = {
      'Red': '#dc2626',
      'Đỏ': '#dc2626',
      'Black': '#0f172a',
      'Đen': '#0f172a',
      'White': '#ffffff',
      'Trắng': '#ffffff',
      'Blue': '#2563eb',
      'Xanh Dương': '#2563eb',
      'Silver': '#cbd5e1',
      'Bạc': '#cbd5e1',
      'Gray': '#64748b',
      'Xám': '#64748b',
      'Yellow': '#eab308',
      'Vàng': '#eab308',
    };
    return map[colorName] || '#94a3b8';
  }

  return (
    <div className="space-y-6" id="blacklist-whitelist-view">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">Vehicle Verification Lists</h2>
          <p className="text-xs text-slate-500 mt-1">
            {isAdmin 
              ? 'Flag vehicles for tracking/repossession (Blacklist) or declare exempt authorized credentials (Whitelist).'
              : 'Search vehicles synchronized securely from the central SQL Server repository.'
            }
          </p>
        </div>
        {isAdmin && (
          <CustomButton
            variant={isAdding ? 'outline' : 'secondary'}
            onClick={() => setIsAdding(!isAdding)}
            className="uppercase tracking-wider text-[10px]"
          >
            <Plus className="w-4 h-4" />
            {isAdding ? 'Close Entry' : 'Add Vehicle'}
          </CustomButton>
        )}
      </div>

      {/* Visual metric pill boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-red-50/50 border border-red-200/60 p-5 rounded-xl flex items-center gap-4">
          <div className="bg-red-600 text-white p-2.5 rounded-lg">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-red-500 font-bold uppercase tracking-wider block">BLACKLIST SECTOR</span>
            <span className="text-xl font-black text-red-900 tracking-tight">{blacklistCount} Vehicles</span>
          </div>
        </div>

        <div className="bg-emerald-50/50 border border-emerald-200/60 p-5 rounded-xl flex items-center gap-4">
          <div className="bg-emerald-600 text-white p-2.5 rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider block">WHITELIST SECTOR</span>
            <span className="text-xl font-black text-emerald-900 tracking-tight">{whitelistCount} Vehicles</span>
          </div>
        </div>
      </div>

      {/* Adding form */}
      {isAdmin && isAdding && (
        <form onSubmit={handleAddSubmit} className="bg-slate-50 border border-slate-200 p-6 rounded-xl space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs border-b border-slate-200 pb-3 mb-4 uppercase tracking-wider">
            <Car className="w-4 h-4 text-slate-600" /> New Vehicle Profile Commissioning
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Plate Number</label>
              <input
                type="text"
                placeholder="e.g., 29A-123.45"
                value={plate}
                onChange={e => setPlate(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white text-slate-800 font-mono font-bold uppercase"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Color Hue</label>
              <select
                value={color}
                onChange={e => setColor(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white text-slate-800 font-medium"
              >
                <option value="Black">Black</option>
                <option value="White">White</option>
                <option value="Red">Red</option>
                <option value="Blue">Blue</option>
                <option value="Silver">Silver</option>
                <option value="Gray">Gray</option>
                <option value="Yellow">Yellow</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Categorization</label>
              <select
                value={listType}
                onChange={e => setListType(e.target.value as 'Blacklist' | 'Whitelist')}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white text-slate-800 font-bold"
              >
                <option value="Blacklist">Sổ Đen (Blacklist)</option>
                <option value="Whitelist">Sổ Trắng (Whitelist)</option>
              </select>
            </div>

            <div className="flex items-end">
              <CustomButton
                type="submit"
                variant="secondary"
                className="w-full py-2.5 uppercase tracking-wider text-[10px]"
              >
                Sync with SQL Server
              </CustomButton>
            </div>

            <div className="md:col-span-4">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Detailed Reason / Alert Notes</label>
              <input
                type="text"
                placeholder="e.g., Unpaid high-speed toll violations or priority government vehicle status..."
                value={reason}
                onChange={e => setReason(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white text-slate-800 font-medium"
              />
            </div>
          </div>
        </form>
      )}

      {/* Interactive grid registry */}
      <CustomDataGridView
        data={list}
        columns={columns}
        pageSize={5}
        searchPlaceholder="Find vehicles by plate number, color or remarks..."
        onSearch={(term) => {
          const lower = term.toLowerCase();
          return list.some(item => 
            item.PlateNumber.toLowerCase().includes(lower) ||
            item.Color.toLowerCase().includes(lower) ||
            item.Reason.toLowerCase().includes(lower)
          );
        }}
      />
    </div>
  );
}
