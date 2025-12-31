
import React, { useState, useEffect } from 'react';
import { LicenseService } from '../services/database';
import { License } from '../types';

const AdminDashboard: React.FC = () => {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    loadLicenses();
  }, []);

  const loadLicenses = async () => {
    setIsLoading(true);
    try {
      const data = await LicenseService.getLicenses();
      setLicenses(data);
    } catch (err) {
      console.error("Lỗi tải danh sách:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSync = async () => {
    if (confirm("Hành động này sẽ xóa toàn bộ bộ nhớ đệm lỗi trên trình duyệt và tải lại dữ liệu sạch từ Cloud. Bạn có muốn tiếp tục?")) {
      setIsSyncing(true);
      await LicenseService.forceSync();
    }
  };

  const handleGenerate = async () => {
    await LicenseService.createLicense('user');
    loadLicenses();
  };

  const handleDelete = async (id: string) => {
    // Xóa ngay lập tức trên UI
    setLicenses(prev => prev.filter(l => l.id !== id));

    try {
      await LicenseService.deleteLicense(id);
      console.log("Đã xóa vĩnh viễn trên Cloud:", id);
    } catch (err) {
      console.error("Lỗi xóa server:", err);
      alert("Lỗi kết nối Cloud. Dữ liệu có thể sẽ hiện lại khi tải lại trang.");
      loadLicenses();
    }
  };

  const copyToClipboard = (key: string) => {
    if (!key) return;
    navigator.clipboard.writeText(key);
    setCopySuccess(key);
    setTimeout(() => setCopySuccess(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="flex justify-between items-end mb-10 px-4 md:px-0">
        <div>
          <span className="text-indigo-600 font-bold tracking-tighter text-sm uppercase">Cloud Controller</span>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">License Management</h2>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-slate-500">Đang kết nối: <span className="text-indigo-600 font-mono">scriptmimic-ai</span></p>
            <button 
              onClick={handleSync}
              disabled={isSyncing}
              className="text-xs bg-slate-200 text-slate-600 px-3 py-1 rounded-full hover:bg-indigo-100 hover:text-indigo-600 transition flex items-center gap-2 font-bold"
            >
              <i className={`fas fa-sync-alt ${isSyncing ? 'fa-spin' : ''}`}></i>
              {isSyncing ? 'Đang dọn dẹp cache...' : 'Đồng bộ sạch (Sync Cloud)'}
            </button>
          </div>
        </div>
        <button
          onClick={handleGenerate}
          className="bg-indigo-600 text-white px-8 py-3 rounded-2xl hover:bg-indigo-700 transition shadow-xl flex items-center gap-3 font-bold"
        >
          <i className="fas fa-plus-circle"></i> Tạo Key mới
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mx-4 md:mx-0">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Mã License</th>
              <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Quyền hạn</th>
              <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Ngày tạo</th>
              <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="px-8 py-10 text-center text-slate-400">
                  <i className="fas fa-spinner fa-spin mr-2"></i> Đang đọc dữ liệu từ Cloud...
                </td>
              </tr>
            ) : licenses.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-8 py-20 text-center text-slate-400 italic">Hệ thống đang trống.</td>
              </tr>
            ) : (
              licenses.map((license) => (
                <tr key={license.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <code className={`font-mono px-4 py-2 rounded-lg font-bold text-base border ${
                        license.key 
                        ? 'bg-slate-100 text-slate-800 border-slate-200' 
                        : 'bg-red-50 text-red-400 border-red-100 italic'
                      }`}>
                        {license.key || `Lỗi Cache (ID: ${license.id.substring(0,8)})`}
                      </code>
                      {license.key && (
                        <button onClick={() => copyToClipboard(license.key)} className="text-slate-400 hover:text-indigo-600 transition">
                          {copySuccess === license.key ? <i className="fas fa-check text-green-500"></i> : <i className="fas fa-copy"></i>}
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      license.role === 'admin' 
                      ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' 
                      : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    }`}>
                      {license.role || 'user'}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-slate-500 font-medium">
                    {license.createdAt ? new Date(license.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button
                      onClick={() => handleDelete(license.id)}
                      className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200"
                      title="Xóa vĩnh viễn"
                    >
                      <i className="fas fa-trash-alt text-lg"></i>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">
        Nếu xóa xong vẫn thấy hiện lại, hãy nhấn nút "Đồng bộ sạch" ở phía trên.
      </p>
    </div>
  );
};

export default AdminDashboard;
