import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { bookingService } from '../services/api/booking.service';
import { Users, Clock, TrendingUp, DollarSign } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { data: queue } = useQuery({
    queryKey: ['queue'],
    queryFn: bookingService.getQueue
  });

  const stats = [
    { label: 'Total Clients', value: '1,284', icon: Users, color: 'bg-blue-500' },
    { label: 'Today\'s Queue', value: queue?.length || '0', icon: Clock, color: 'bg-amber-500' },
    { label: 'Monthly Revenue', value: '$12,450', icon: DollarSign, color: 'bg-emerald-500' },
    { label: 'Growth', value: '+12.5%', icon: TrendingUp, color: 'bg-purple-500' },
  ];

  return (
    <div className="p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500">Welcome back, Admin. Here's what's happening today.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-lg text-white`}>
                <stat.icon size={20} />
              </div>
              <span className="text-xs font-medium text-slate-400 uppercase">Stats</span>
            </div>
            <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
            <p className="text-sm text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-bold text-slate-900">Live Walk-In Queue</h2>
            <button className="text-sm text-[#ED1C24] font-medium hover:underline cursor-pointer">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">Client</th>
                  <th className="px-6 py-4 font-semibold">Service</th>
                  <th className="px-6 py-4 font-semibold">Wait Time</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {queue?.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{item.clientName}</td>
                    <td className="px-6 py-4 text-slate-600">Haircut</td>
                    <td className="px-6 py-4 text-slate-600">{item.estimatedWaitTime} mins</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-slate-400 hover:text-[#ED1C24] cursor-pointer">
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-slate-900 mb-6">Recent Activity</h2>
          <div className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex-shrink-0" />
                <div>
                  <p className="text-sm text-slate-900 font-medium">New booking confirmed</p>
                  <p className="text-xs text-slate-500">John Doe booked a Fade & Beard Trim</p>
                  <p className="text-[10px] text-slate-400 mt-1">2 mins ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};