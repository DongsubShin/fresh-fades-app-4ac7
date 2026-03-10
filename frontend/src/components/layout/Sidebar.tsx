import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, ListOrdered, BarChart3, Gift, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Sidebar: React.FC = () => {
  const navItems = [
    { name: 'Dashboard', to: '/admin', icon: LayoutDashboard },
    { name: 'Clients', to: '/admin/clients', icon: Users },
    { name: 'Queue', to: '/admin/queue', icon: ListOrdered },
    { name: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  ];

  const managementItems = [
    { name: 'Loyalty', to: '/admin/loyalty', icon: Gift },
    { name: 'Settings', to: '/admin/settings', icon: Settings },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer",
      isActive 
        ? "bg-[#ED1C24] text-white" 
        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
    );

  return (
    <aside className="w-60 bg-white border-r border-slate-200 flex flex-col flex-shrink-0 h-screen sticky top-0">
      <div className="p-6">
        <span className="text-xl font-bold text-[#ED1C24]">Fresh Fades</span>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">Main</p>
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={linkClass} end>
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </NavLink>
        ))}

        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-8 mb-2 px-2">Management</p>
        {managementItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={linkClass}>
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};