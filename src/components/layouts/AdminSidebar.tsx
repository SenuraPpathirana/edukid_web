import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  Users, 
  BookOpen, 
  Gamepad2, 
  FileText, 
  LogOut, 
  Sparkles,
  Settings,
  Award
} from 'lucide-react';
import { tokenService } from '@/services/auth.service';

interface AdminSidebarProps {
  isOpen: boolean;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarItems = [
    { label: 'Dashboard', icon: BarChart3, path: '/admin/dashboard' },
    { label: 'Users', icon: Users, path: '/admin/users' },
    { label: 'Materials', icon: BookOpen, path: '/admin/materials-library' },
    { label: 'Games', icon: Gamepad2, path: '/admin/games-library' },
    { label: 'Quizzes', icon: FileText, path: '/admin/quiz-library' },
    { label: 'Reports', icon: Award, path: '/admin/generate-report' },
  ];

  const handleLogout = () => {
    tokenService.removeToken();
    tokenService.removeUser();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-white shadow-xl transition-all duration-300 z-50 flex flex-col ${isOpen ? 'w-64' : 'w-20'}`}>
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          {isOpen && <h1 className="text-xl font-bold text-slate-800">EduKid</h1>}
        </div>
      </div>

      {/* Main Navigation - Scrollable */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {sidebarItems.map((item, index) => (
          <button
            key={index}
            onClick={() => navigate(item.path)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
              isActive(item.path)
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {isOpen && <span className="font-semibold text-sm">{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Bottom Actions - Fixed */}
      <div className="flex-shrink-0 p-3 border-t border-slate-200 space-y-1.5">
        <button
          onClick={() => navigate('/admin/profile')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
            isActive('/admin/profile')
              ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          {isOpen && <span className="font-semibold text-sm">Settings</span>}
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {isOpen && <span className="font-semibold text-sm">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
