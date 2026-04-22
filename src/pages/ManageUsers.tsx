import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, Trash2, MessageSquare, Key, Copy, X, Loader2, Check, Users, Shield, UserPlus, Info, Menu } from 'lucide-react';
import AdminSidebar from '@/components/layouts/AdminSidebar';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/lib/api';

interface AdminRequest {
  request_id: string;
  requested_at: string;
  is_approved: boolean | null;
}

interface User {
  user_id: string;
  fname: string;
  lname: string;
  email: string;
  contact_number?: string;
  role: 'user' | 'admin' | 'pending';
  is_verified: boolean;
  created_at: string;
  admin_requests?: AdminRequest[];
  selected?: boolean;
}

const ManageUsers: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', password: '' });
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [generatedToken, setGeneratedToken] = useState('');
  const [isGeneratingToken, setIsGeneratingToken] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const response = await api.get<{ users: User[] }>('/admin/users');
      setUsers(response.users.map(user => ({ ...user, selected: false })));
    } catch (error: any) {
      toast({
        title: 'Failed to Load Users',
        description: error.message || 'Could not fetch users from server',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleApproveRequest = async (userId: string, requestId: string) => {
    try {
      await api.patch(`/admin/requests/${requestId}`, { approve: true });
      
      toast({
        title: 'Request Approved',
        description: 'User has been granted admin privileges',
      });
      
      fetchUsers();
    } catch (error: any) {
      toast({
        title: 'Approval Failed',
        description: error.message || 'Failed to approve admin request',
        variant: 'destructive',
      });
    }
  };

  const handleDeclineRequest = async (userId: string, requestId: string) => {
    try {
      await api.patch(`/admin/requests/${requestId}`, { approve: false });
      
      toast({
        title: 'Request Declined',
        description: 'User role changed to regular user',
      });
      
      fetchUsers();
    } catch (error: any) {
      toast({
        title: 'Decline Failed',
        description: error.message || 'Failed to decline admin request',
        variant: 'destructive',
      });
    }
  };

  const generateAdminToken = async () => {
    setIsGeneratingToken(true);
    try {
      const response = await api.post<{
        message: string;
        token: string;
        invite: any;
      }>('/admin/generate-token', {
        maxUses: 1,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      });

      setGeneratedToken(response.token);
      setShowTokenModal(true);
      
      toast({
        title: 'Token Generated!',
        description: 'Admin token has been created and saved to database',
      });
    } catch (error: any) {
      toast({
        title: 'Generation Failed',
        description: error.message || 'Failed to generate admin token',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingToken(false);
    }
  };

  const copyTokenToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedToken);
      toast({
        title: 'Token Copied!',
        description: 'Admin token has been copied to clipboard',
      });
      setShowTokenModal(false);
    } catch (err) {
      toast({
        title: 'Copy Failed',
        description: 'Failed to copy token. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const toggleUserSelection = (userId: string) => {
    setUsers(users.map(user => 
      user.user_id === userId ? { ...user, selected: !user.selected } : user
    ));
  };

  const handleAddUser = async () => {
    if (!newUser.email || !newUser.password) {
      toast({
        title: 'Validation Error',
        description: 'Email and password are required',
        variant: 'destructive',
      });
      return;
    }

    setIsAddingUser(true);
    try {
      await api.post('/admin/users', {
        email: newUser.email,
        password: newUser.password,
      });
      
      toast({
        title: 'User Added Successfully',
        description: 'New user has been created',
      });
      
      setShowAddForm(false);
      setNewUser({ email: '', password: '' });
      fetchUsers();
    } catch (error: any) {
      toast({
        title: 'Failed to Add User',
        description: error.message || 'Could not create user',
        variant: 'destructive',
      });
    } finally {
      setIsAddingUser(false);
    }
  };

  const handleRemoveSelected = () => {
    const selectedIds = users.filter(u => u.selected).map(u => u.user_id);
    toast({
      title: 'Feature Not Implemented',
      description: 'User deletion needs backend integration',
      variant: 'destructive',
    });
  };

  const selectedCount = users.filter(u => u.selected).length;
  const filteredUsers = users.filter(user => {
    const fullName = `${user.fname} ${user.lname}`.toLowerCase();
    const query = searchQuery.toLowerCase();
    return fullName.includes(query) || user.email.toLowerCase().includes(query);
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Sidebar */}
      <AdminSidebar isOpen={sidebarOpen} />

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
              >
                <Menu className="w-6 h-6 text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Manage Users</h1>
                <p className="text-sm text-slate-500">User management and permissions</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={generateAdminToken}
                disabled={isGeneratingToken}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold hover:from-amber-700 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isGeneratingToken ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Key className="w-5 h-5" />
                    Generate Token
                  </>
                )}
              </button>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add User
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Main Content Area */}
          <div className="col-span-9 space-y-6">
            {/* Add User Form */}
            {showAddForm && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <div className="flex items-center gap-2 mb-6">
                  <UserPlus className="w-6 h-6 text-indigo-600" />
                  <h3 className="text-xl font-bold text-slate-800">Add New User</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="Enter email address"
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Temporary Password <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      placeholder="Enter temporary password"
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-4 flex items-center gap-1">
                  <Info className="w-3 h-3" />
                  User can change this password after first login
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleAddUser}
                    disabled={!newUser.email || !newUser.password || isAddingUser}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isAddingUser ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        Add User
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      setNewUser({ email: '', password: '' });
                    }}
                    disabled={isAddingUser}
                    className="px-6 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Search Bar */}
            <div className="bg-white rounded-2xl p-4 shadow-lg border border-slate-100">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search users by name or email..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>
                {selectedCount > 0 && (
                  <button
                    onClick={handleRemoveSelected}
                    className="px-4 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white hover:from-red-700 hover:to-rose-700 transition-all flex items-center gap-2 font-semibold"
                  >
                    <Trash2 className="w-5 h-5" />
                    Delete ({selectedCount})
                  </button>
                )}
              </div>
            </div>

            {/* Users List */}
            {isLoadingUsers ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <h2 className="text-xl font-bold text-slate-800 mb-6">Users ({filteredUsers.length})</h2>
                <div className="space-y-3">
                  {filteredUsers.map((user) => {
                    const isPending = user.role === 'pending';
                    const pendingRequest = isPending 
                      ? user.admin_requests?.find(req => req.is_approved === null || req.is_approved === false)
                      : null;
                    
                    return (
                      <div
                        key={user.user_id}
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                          isPending
                            ? 'border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 shadow-md'
                            : user.selected
                            ? 'border-indigo-300 bg-gradient-to-r from-indigo-50 to-purple-50'
                            : 'border-slate-100 bg-white hover:border-indigo-200 hover:shadow-md'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={user.selected || false}
                          onChange={() => toggleUserSelection(user.user_id)}
                          className="w-5 h-5 rounded-lg border-2 border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                          disabled={isPending}
                        />
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-md ${
                          isPending 
                            ? 'bg-gradient-to-br from-amber-500 to-orange-600'
                            : user.role === 'admin'
                            ? 'bg-gradient-to-br from-purple-500 to-pink-600'
                            : 'bg-gradient-to-br from-indigo-500 to-purple-600'
                        }`}>
                          {user.fname.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-bold text-slate-800 truncate">
                              {user.fname} {user.lname}
                            </p>
                            {isPending && (
                              <span className="px-2 py-0.5 text-xs font-bold bg-amber-500 text-white rounded-full">
                                Pending
                              </span>
                            )}
                            {user.role === 'admin' && (
                              <span className="px-2 py-0.5 text-xs font-bold bg-purple-500 text-white rounded-full flex items-center gap-1">
                                <Shield className="w-3 h-3" />
                                Admin
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-500 truncate">{user.email}</p>
                        </div>
                        
                        {isPending && pendingRequest ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleApproveRequest(user.user_id, pendingRequest.request_id)}
                              className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700 transition-all shadow-md"
                              title="Approve admin request"
                            >
                              <Check className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDeclineRequest(user.user_id, pendingRequest.request_id)}
                              className="p-2.5 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 transition-all shadow-md"
                              title="Decline admin request"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        ) : (
                          <button className="p-2 rounded-xl hover:bg-indigo-50 transition-all">
                            <MessageSquare className="w-5 h-5 text-slate-400" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {filteredUsers.length === 0 && !isLoadingUsers && (
                    <div className="text-center py-20">
                      <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500 font-medium text-lg">No users found</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="col-span-3 space-y-6">
            {/* Stats Card */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <div className="text-center">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <p className="text-4xl font-bold text-slate-800 mb-1">{users.length}</p>
                <p className="text-sm text-slate-500 font-medium">Total Users</p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
              <h3 className="text-lg font-bold mb-4">User Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm opacity-90">Admins</span>
                  <span className="text-xl font-bold">{users.filter(u => u.role === 'admin').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm opacity-90">Regular Users</span>
                  <span className="text-xl font-bold">{users.filter(u => u.role === 'user').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm opacity-90">Pending</span>
                  <span className="text-xl font-bold">{users.filter(u => u.role === 'pending').length}</span>
                </div>
              </div>
            </div>

            {/* Help Card */}
            <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-blue-900 mb-2">👥 User Tips</h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li>• Review pending requests</li>
                <li>• Generate tokens for admins</li>
                <li>• Monitor user activity</li>
                <li>• Manage permissions</li>
              </ul>
            </div>
          </div>
        </div>
        </main>
      </div>

      {/* Admin Token Modal */}
      {showTokenModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative">
            <button
              onClick={() => setShowTokenModal(false)}
              className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-500" />
            </button>

            <div className="text-center mb-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Key className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Admin Token Generated</h3>
              <p className="text-sm text-slate-500">Share this token with the new admin</p>
            </div>

            <div className="bg-gradient-to-br from-slate-50 to-indigo-50 rounded-xl p-4 mb-6 border-2 border-indigo-100">
              <code className="font-mono text-base font-bold text-indigo-600 break-all block text-center">
                {generatedToken}
              </code>
            </div>

            <button
              onClick={copyTokenToClipboard}
              className="w-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-xl p-4 flex items-center justify-center gap-2 hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-bold"
            >
              <Copy className="w-5 h-5" />
              Copy Token
            </button>

            <p className="text-xs text-slate-500 text-center mt-4">
              This token will allow the user to register as an admin
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
