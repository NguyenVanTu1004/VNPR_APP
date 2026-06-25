import React, { useState } from 'react';
import { UserPlus, Edit2, Shield, ToggleLeft, ToggleRight, Check, AlertCircle } from 'lucide-react';
import { Police } from '../../types';
import CustomButton from '../shared/CustomButton';
import CustomDataGridView from '../shared/CustomDataGridView';

interface ManagePoliceViewProps {
  policeList: Police[];
  onAddPolice: (police: Omit<Police, 'Id'>, password?: string) => void;
  onUpdatePolice: (police: Police) => void;
}

export default function ManagePoliceView({ policeList, onAddPolice, onUpdatePolice }: ManagePoliceViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Add Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [badgeNumber, setBadgeNumber] = useState('');
  const [password, setPassword] = useState('123');
  const [errorMsg, setErrorMsg] = useState('');

  // Edit Form State
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editBadge, setEditBadge] = useState('');
  const [editStatus, setEditStatus] = useState<'Active' | 'Inactive'>('Active');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !badgeNumber) {
      setErrorMsg('Vui lòng điền đầy đủ tất cả các trường dữ liệu!');
      return;
    }
    
    if (policeList.some(p => p.BadgeNumber.toLowerCase() === badgeNumber.toLowerCase())) {
      setErrorMsg('Số hiệu Badge Number này đã tồn tại trong cơ sở dữ liệu!');
      return;
    }

    onAddPolice({
      Name: name,
      Email: email,
      Phone: phone,
      BadgeNumber: badgeNumber.toUpperCase(),
      Status: 'Active'
    }, password);

    setName('');
    setEmail('');
    setPhone('');
    setBadgeNumber('');
    setPassword('123');
    setErrorMsg('');
    setIsAdding(false);
  };

  const startEdit = (police: Police) => {
    setEditingId(police.Id);
    setEditName(police.Name);
    setEditEmail(police.Email);
    setEditPhone(police.Phone);
    setEditBadge(police.BadgeNumber);
    setEditStatus(police.Status);
  };

  const handleEditSave = (id: number) => {
    if (!editName || !editEmail || !editPhone) {
      alert('Vui lòng điền đầy đủ các thông tin bắt buộc!');
      return;
    }

    onUpdatePolice({
      Id: id,
      Name: editName,
      Email: editEmail,
      Phone: editPhone,
      BadgeNumber: editBadge,
      Status: editStatus
    });

    setEditingId(null);
  };

  // Define Columns for our Custom DataGridView
  const columns = [
    {
      header: 'ID',
      accessor: (police: Police) => <span className="font-mono text-slate-500">{police.Id}</span>,
      sortKey: 'Id',
      className: 'w-16',
    },
    {
      header: 'Officer Name',
      accessor: (police: Police) => {
        const isEditing = editingId === police.Id;
        return isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={e => setEditName(e.target.value)}
            className="p-1.5 border border-slate-200 rounded focus:outline-none font-medium w-full max-w-[160px] text-xs"
          />
        ) : (
          <span className="font-bold text-slate-800">{police.Name}</span>
        );
      },
      sortKey: 'Name',
    },
    {
      header: 'Badge Number',
      accessor: (police: Police) => (
        <span className="font-mono font-bold text-blue-600 bg-blue-50/60 px-2.5 py-1 rounded text-[11px] border border-blue-100">
          {police.BadgeNumber}
        </span>
      ),
      sortKey: 'BadgeNumber',
    },
    {
      header: 'Contact Credentials',
      accessor: (police: Police) => {
        const isEditing = editingId === police.Id;
        return isEditing ? (
          <div className="space-y-1.5 py-1">
            <input
              type="email"
              value={editEmail}
              onChange={e => setEditEmail(e.target.value)}
              className="p-1.5 border border-slate-200 rounded focus:outline-none w-full max-w-[200px] text-[10px] block"
              placeholder="Email"
            />
            <input
              type="text"
              value={editPhone}
              onChange={e => setEditPhone(e.target.value)}
              className="p-1.5 border border-slate-200 rounded focus:outline-none w-full max-w-[200px] text-[10px] block"
              placeholder="Phone"
            />
          </div>
        ) : (
          <div>
            <div className="text-slate-700 font-medium">{police.Email}</div>
            <div className="text-slate-400 text-[10px] font-mono mt-0.5">{police.Phone}</div>
          </div>
        );
      },
    },
    {
      header: 'Status',
      accessor: (police: Police) => {
        const isEditing = editingId === police.Id;
        return isEditing ? (
          <select
            value={editStatus}
            onChange={e => setEditStatus(e.target.value as 'Active' | 'Inactive')}
            className="p-1.5 border border-slate-200 rounded focus:outline-none text-xs bg-white"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        ) : (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-bold text-[10px] uppercase tracking-wide ${
            police.Status === 'Active' 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : 'bg-slate-100 text-slate-500 border border-slate-200'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${police.Status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
            {police.Status === 'Active' ? 'Active' : 'Inactive'}
          </span>
        );
      },
    },
    {
      header: 'Operations',
      accessor: (police: Police) => {
        const isEditing = editingId === police.Id;
        return isEditing ? (
          <div className="flex gap-1.5">
            <CustomButton
              variant="success"
              size="sm"
              onClick={() => handleEditSave(police.Id)}
            >
              <Check className="w-3.5 h-3.5" /> Save
            </CustomButton>
            <CustomButton
              variant="outline"
              size="sm"
              onClick={() => setEditingId(null)}
            >
              Cancel
            </CustomButton>
          </div>
        ) : (
          <CustomButton
            variant="outline"
            size="sm"
            onClick={() => startEdit(police)}
          >
            <Edit2 className="w-3.5 h-3.5" /> Edit Profile
          </CustomButton>
        );
      },
      className: 'text-right w-40',
    }
  ];

  return (
    <div className="space-y-6" id="manage-police-view">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">Police Patrol Management</h2>
          <p className="text-xs text-slate-500 mt-1">
            Provision officer authorization codes, update badges, and monitor system integration endpoints.
          </p>
        </div>
        <CustomButton
          variant={isAdding ? 'outline' : 'secondary'}
          onClick={() => setIsAdding(!isAdding)}
          className="uppercase tracking-wider text-[10px]"
        >
          <UserPlus className="w-4 h-4" />
          {isAdding ? 'Close Registration' : 'Register Officer'}
        </CustomButton>
      </div>

      {/* Add Police Form */}
      {isAdding && (
        <form onSubmit={handleAddSubmit} className="bg-slate-50 border border-slate-200 p-6 rounded-xl space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs border-b border-slate-200 pb-3 mb-4 uppercase tracking-wider">
            <Shield className="w-4 h-4 text-blue-600" /> Police Force Service Broker Registration
          </div>

          {errorMsg && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-semibold flex items-center gap-2 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Full Name</label>
              <input
                type="text"
                placeholder="e.g., Off. Sarah Connor"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white text-slate-800 font-medium"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Official Email</label>
              <input
                type="email"
                placeholder="e.g., s.connor@police.gov.vn"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white text-slate-800 font-medium"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Mobile Number</label>
              <input
                type="text"
                placeholder="e.g., 0912-345-678"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white text-slate-800 font-medium"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Badge ID / Code</label>
              <input
                type="text"
                placeholder="e.g., OFF-901"
                value={badgeNumber}
                onChange={e => setBadgeNumber(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white text-slate-800 font-mono uppercase font-bold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Bootstrap Password</label>
              <input
                type="text"
                placeholder="default: 123"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white text-slate-800 font-medium"
              />
            </div>

            <div className="flex items-end">
              <CustomButton
                type="submit"
                variant="secondary"
                className="w-full py-2.5 uppercase tracking-wider text-[10px]"
              >
                Commit to SQL Repository
              </CustomButton>
            </div>
          </div>
          <p className="text-[9px] text-slate-400 font-mono">
            * Once registered, officers may log in using their Badge ID (lowercase) as their username and the bootstrap password specified.
          </p>
        </form>
      )}

      {/* Police List Table using CustomDataGridView */}
      <CustomDataGridView
        data={policeList}
        columns={columns}
        pageSize={6}
        searchPlaceholder="Filter officers by name or badge ID..."
        onSearch={(term) => {
          const lower = term.toLowerCase();
          return policeList.some(p => 
            p.Name.toLowerCase().includes(lower) || 
            p.BadgeNumber.toLowerCase().includes(lower) ||
            p.Email.toLowerCase().includes(lower)
          );
        }}
      />
    </div>
  );
}
