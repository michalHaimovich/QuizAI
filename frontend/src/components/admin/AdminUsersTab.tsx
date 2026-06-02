import React, { useState, useEffect, useMemo } from 'react';
import apiClient from '../../api/axiosClient';
import { Search, Loader2, Crown, User, ShieldCheck } from 'lucide-react';

export const AdminUsersTab = () => {
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    apiClient.get('/users')
      .then(res => setAllUsers(res.data.data || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // 🛠️ סינון מתקדמים בפרונטאנד בלבד ללא תלות בשרת
  const filteredUsers = useMemo(() => {
    return allUsers.filter(u => {
      const matchesName = u.name?.toLowerCase().includes(searchName.toLowerCase()) || 
                          u.email?.toLowerCase().includes(searchName.toLowerCase());
      
      const matchesRole = roleFilter === 'all' || 
                          (roleFilter === 'premium' && u.role === 'premium') ||
                          (roleFilter === 'user' && u.role === 'user') ||
                          (roleFilter === 'admin' && u.role === 'admin');

      return matchesName && matchesRole;
    });
  }, [allUsers, searchName, roleFilter]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6 text-right">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 right-3 flex items-center text-gray-400"><Search size={18} /></span>
          <input
            type="text"
            placeholder="חפש משתמש לפי שם או אימייל..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="w-full pl-4 pr-10 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-full md:w-48 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-700 focus:outline-none"
        >
          <option value="all">כל המשתמשים</option>
          <option value="user">משתמשים רגילים</option>
          <option value="premium">מנויי Premium</option>
          <option value="admin">מנהלי מערכת</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm font-medium">לא נמצאו משתמשים התואמים את הסינון הנוכחי.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-700 text-sm font-bold border-b border-gray-100">
                <th className="p-4">שם מלא</th>
                <th className="p-4">כתובת אימייל</th>
                <th className="p-4">סטטוס מנוי</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm divide-y divide-gray-50 font-medium">
              {filteredUsers.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50/50 transition">
                  <td className="p-4 font-bold text-gray-900 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-black">
                      {u.name?.charAt(0)}
                    </div>
                    {u.name}
                  </td>
                  <td className="p-4">{u.email}</td>
                  <td className="p-4">
                    {u.role === 'premium' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-700 text-xs font-black border border-yellow-200">
                        <Crown size={12} /> Premium
                      </span>
                    ) : u.role === 'admin' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-black border border-red-200">
                        <ShieldCheck size={12} /> מנהל מערכת
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-bold">
                        <User size={12} /> רגיל
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};