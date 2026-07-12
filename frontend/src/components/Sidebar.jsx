import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Wallet, Receipt, FileBarChart, LogOut, User as UserIcon } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Income', path: '/income', icon: Wallet },
    { name: 'Expenses', path: '/expenses', icon: Receipt },
    { name: 'Reports & Analytics', path: '/reports', icon: FileBarChart },
  ];

  return (
    <aside className="w-64 bg-slate-800 border-r border-slate-700 h-screen flex flex-col fixed left-0 top-0 text-slate-100 z-30">
      <div className="h-16 flex items-center justify-center border-b border-slate-700 px-6">
        <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent flex items-center gap-2">
          <Wallet className="h-6 w-6 text-emerald-400" />
          FinanceFlow
        </h1>
      </div>

      <div className="p-6 border-b border-slate-700 flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <UserIcon className="h-5 w-5" />
        </div>
        <div className="overflow-hidden">
          <p className="font-semibold truncate text-sm">
            {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.username}
          </p>
          <p className="text-xs text-slate-400 truncate">{user?.email}</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border-l-4 border-emerald-500 pl-3'
                    : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-100 pl-4'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all duration-200"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
