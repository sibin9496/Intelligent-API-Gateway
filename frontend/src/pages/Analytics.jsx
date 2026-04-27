import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { Activity, Users, Server, Globe } from 'react-feather';

const mockDailyData = [
  { name: 'Mon', requests: 4000, errors: 240, latency: 45 },
  { name: 'Tue', requests: 3000, errors: 139, latency: 42 },
  { name: 'Wed', requests: 2000, errors: 980, latency: 50 },
  { name: 'Thu', requests: 2780, errors: 390, latency: 40 },
  { name: 'Fri', requests: 1890, errors: 480, latency: 55 },
  { name: 'Sat', requests: 2390, errors: 380, latency: 48 },
  { name: 'Sun', requests: 3490, errors: 430, latency: 44 },
];

const mockRegionData = [
  { name: 'North America', users: 4000 },
  { name: 'Europe', users: 3000 },
  { name: 'Asia', users: 2000 },
  { name: 'South America', users: 2780 },
  { name: 'Oceania', users: 1890 },
];

const Analytics = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // Simulate data fetch delay
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const StatCard = ({ title, value, icon: Icon, trend, positive }) => (
    <div className="bg-white p-6 rounded-2xl shadow-soft hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-indigo-50 text-primary rounded-xl">
          <Icon size={24} />
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
          positive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {trend}
        </span>
      </div>
      <div>
        <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
        <p className="text-3xl font-extrabold text-gray-800">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Analytics Overview</h1>
          <p className="text-gray-500 mt-1">Real-time metrics and historical performance data</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm text-sm font-medium text-gray-600">
          Last 7 Days
        </div>
      </div>

      {loading ? (
        <div className="min-h-[400px] flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-indigo-100 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard title="Total Requests" value="19.5k" icon={Activity} trend="+12.5%" positive={true} />
            <StatCard title="Active Users" value="1,248" icon={Users} trend="+5.2%" positive={true} />
            <StatCard title="Error Rate" value="0.8%" icon={Server} trend="-1.4%" positive={true} />
            <StatCard title="Avg Latency" value="46ms" icon={Globe} trend="+4ms" positive={false} />
          </div>

          {/* Charts Area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Main Traffic Chart */}
            <div className="bg-white p-6 rounded-2xl shadow-soft border border-gray-100 lg:col-span-2">
              <h3 className="text-lg font-bold text-gray-800 mb-6">API Traffic & Errors</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockDailyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorReq" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorErr" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} dy={10} />
                    <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}
                      cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '3 3' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Area yAxisId="left" type="monotone" dataKey="requests" name="Total Requests" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorReq)" />
                    <Area yAxisId="right" type="monotone" dataKey="errors" name="Errors" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorErr)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Regional Distribution */}
            <div className="bg-white p-6 rounded-2xl shadow-soft border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Regional Distribution</h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockRegionData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontSize: 13}} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Bar dataKey="users" name="Active Users" fill="#06b6d4" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Average Latency */}
            <div className="bg-white p-6 rounded-2xl shadow-soft border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Average Latency (ms)</h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockDailyData} margin={{ top: 5, right: 30, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Line type="monotone" dataKey="latency" name="Latency (ms)" stroke="#8b5cf6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 8}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;