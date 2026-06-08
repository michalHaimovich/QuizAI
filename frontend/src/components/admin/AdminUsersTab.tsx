import React, { useState, useEffect } from 'react';
import { Edit, Trash2, Shield, User, Loader2, X } from 'lucide-react';
import apiClient from '../../api/axiosClient';

export const AdminUsersTab = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // סטייטים של מודאל עריכה
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', role: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await apiClient.get('/users');
      if (response.data.success) setUsers(response.data.data);
    } catch (error) {
      console.error("שגיאה בטעינת משתמשים");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק משתמש זה? פעולה זו בלתי הפיכה.')) return;
    try {
      await apiClient.delete(`/users/${id}`);
      setUsers(users.filter(u => u._id !== id));
    } catch (error) {
      alert('שגיאה במחיקת המשתמש');
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const response = await apiClient.put(`/users/${editingUser._id}`, editForm);
      if (response.data.success) {
        setUsers(users.map(u => u._id === editingUser._id ? { ...u, ...editForm } : u));
        setEditingUser(null);
      }
    } catch (error) {
      alert('שגיאה בעדכון המשתמש');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">ניהול משתמשים במערכת ({users.length})</h2>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-100">
              <th className="p-4 font-bold">שם המשתמש</th>
              <th className="p-4 font-bold">אימייל</th>
              <th className="p-4 font-bold">הרשאה</th>
              <th className="p-4 font-bold text-center">פעולות</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                <td className="p-4 font-medium text-gray-900">{user.name}</td>
                <td className="p-4 text-gray-600" dir="ltr">{user.email}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 w-max
                    ${user.role === 'admin' ? 'bg-red-100 text-red-700' : user.role === 'premium' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'}`}>
                    {user.role === 'admin' ? <Shield size={12}/> : <User size={12}/>}
                    {user.role}
                  </span>
                </td>
                <td className="p-4 flex justify-center gap-2">
                  <button onClick={() => { setEditingUser(user); setEditForm({ name: user.name, email: user.email, role: user.role }); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"><Edit size={18} /></button>
                  <button onClick={() => handleDelete(user._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* מודאל עריכה חכם */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">עריכת משתמש: {editingUser.name}</h3>
              <button onClick={() => setEditingUser(null)} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div><label className="block text-sm font-bold text-gray-700 mb-1">שם מלא</label><input type="text" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-bold text-gray-700 mb-1">אימייל</label><input type="email" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-left" dir="ltr" required /></div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">תפקיד (Role)</label>
                <select value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value})} className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="user">משתמש רגיל</option>
                  <option value="premium">פרימיום (Premium)</option>
                  <option value="admin">מנהל מערכת (Admin)</option>
                </select>
              </div>
              <button type="submit" disabled={isSaving} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-4 flex justify-center">{isSaving ? <Loader2 className="animate-spin" size={20}/> : 'שמור שינויים'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};