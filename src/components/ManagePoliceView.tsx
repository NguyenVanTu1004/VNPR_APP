import React, { useState } from 'react';
import { UserPlus, Edit2, Shield, ToggleLeft, ToggleRight, Check, AlertCircle, Trash2 } from 'lucide-react';
import { Police } from '../types';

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
    
    // Check duplicate badge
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

    // Reset Form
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

  return (
    <div className="space-y-6" id="manage-police-view">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-zinc-900">Quản Lý Lực Lượng Cảnh Sát</h2>
          <p className="text-xs text-zinc-500 mt-1">
            Thêm mới, cập nhật thông tin và cấp quyền truy cập ứng dụng quét biển số trên Android
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm"
        >
          <UserPlus className="w-4 h-4" />
          {isAdding ? 'Đóng Form' : 'Thêm Cảnh Sát'}
        </button>
      </div>

      {/* Add Police Form */}
      {isAdding && (
        <form onSubmit={handleAddSubmit} className="bg-zinc-50 border border-zinc-200/60 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 text-zinc-800 font-bold text-sm border-b border-zinc-200 pb-2 mb-3">
            <Shield className="w-4 h-4 text-blue-600" /> CẤP TÀI KHOẢN MỚI CHO CẢNH SÁT TUẦN TRA (MVC SERVICE LAYER)
          </div>

          {errorMsg && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Họ và Tên</label>
              <input
                type="text"
                placeholder="Ví dụ: Nguyễn Văn Hùng"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full text-xs p-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Email</label>
              <input
                type="email"
                placeholder="Ví dụ: hung.nv@police.gov.vn"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full text-xs p-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Số Điện Thoại</label>
              <input
                type="text"
                placeholder="Ví dụ: 0912345678"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full text-xs p-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Badge Number (Số Hiệu Cảnh Sát)</label>
              <input
                type="text"
                placeholder="Ví dụ: P104"
                value={badgeNumber}
                onChange={e => setBadgeNumber(e.target.value)}
                className="w-full text-xs p-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Mật khẩu khởi tạo</label>
              <input
                type="text"
                placeholder="123"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full text-xs p-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-800 bg-white"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm"
              >
                Lưu vào SQL Server Database
              </button>
            </div>
          </div>
          <div className="text-[10px] text-zinc-500 font-mono">
            * Sau khi lưu, cảnh sát có thể đăng nhập ứng dụng Android bằng tên tài khoản là Badge Number (chữ thường) và mật khẩu khởi tạo.
          </div>
        </form>
      )}

      {/* Police List Table */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-400 font-mono font-bold text-[10px] uppercase tracking-wider">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Họ và Tên</th>
                <th className="px-6 py-4">Số Hiệu (Badge No)</th>
                <th className="px-6 py-4">Thông Tin Liên Hệ</th>
                <th className="px-6 py-4">Trạng Thái Thẩm Quyền</th>
                <th className="px-6 py-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {policeList.map(police => {
                const isEditing = editingId === police.Id;
                return (
                  <tr key={police.Id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-zinc-500">{police.Id}</td>
                    
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={e => setEditName(e.target.value)}
                          className="p-1.5 border border-zinc-200 rounded focus:outline-none font-medium w-40 text-xs"
                        />
                      ) : (
                        <span className="font-bold text-zinc-900 text-sm">{police.Name}</span>
                      )}
                    </td>

                    <td className="px-6 py-4 font-mono font-bold text-blue-600 bg-blue-50/20 max-w-[120px] rounded text-center">
                      {police.BadgeNumber}
                    </td>

                    <td className="px-6 py-4 space-y-1">
                      {isEditing ? (
                        <div className="space-y-1.5">
                          <input
                            type="email"
                            value={editEmail}
                            onChange={e => setEditEmail(e.target.value)}
                            className="p-1.5 border border-zinc-200 rounded focus:outline-none w-48 text-[11px] block"
                            placeholder="Email"
                          />
                          <input
                            type="text"
                            value={editPhone}
                            onChange={e => setEditPhone(e.target.value)}
                            className="p-1.5 border border-zinc-200 rounded focus:outline-none w-48 text-[11px] block"
                            placeholder="SĐT"
                          />
                        </div>
                      ) : (
                        <div>
                          <div className="text-zinc-700 font-medium">{police.Email}</div>
                          <div className="text-zinc-500 text-[11px] font-mono">{police.Phone}</div>
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      {isEditing ? (
                        <select
                          value={editStatus}
                          onChange={e => setEditStatus(e.target.value as 'Active' | 'Inactive')}
                          className="p-1.5 border border-zinc-200 rounded focus:outline-none text-xs"
                        >
                          <option value="Active">Hoạt Động (Active)</option>
                          <option value="Inactive">Tạm Khóa (Inactive)</option>
                        </select>
                      ) : (
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[10px] ${
                          police.Status === 'Active' 
                            ? 'bg-green-50 text-green-700 border border-green-200/50' 
                            : 'bg-zinc-100 text-zinc-500 border border-zinc-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${police.Status === 'Active' ? 'bg-green-500' : 'bg-zinc-400'}`} />
                          {police.Status === 'Active' ? 'Hoạt Động' : 'Tạm Khóa'}
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right">
                      {isEditing ? (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEditSave(police.Id)}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold px-2.5 py-1.5 rounded text-[11px] flex items-center gap-1 transition-all"
                          >
                            <Check className="w-3.5 h-3.5" /> Lưu
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="bg-zinc-200 hover:bg-zinc-300 text-zinc-700 font-bold px-2.5 py-1.5 rounded text-[11px] transition-all"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startEdit(police)}
                          className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold px-3 py-1.5 rounded-xl text-[11px] inline-flex items-center gap-1 transition-all"
                        >
                          <Edit2 className="w-3 h-3" /> Sửa thông tin
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
