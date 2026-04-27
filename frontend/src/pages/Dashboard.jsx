import { useState, useEffect } from 'react';
import api from '../services/api';
import MetricCard from '../components/MetricCard';
import { Activity, Shield, Clock } from 'react-feather';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    blocked: 0,
    avgResponse: 0,
    timeline: []
  });

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats', error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <MetricCard title="Total Requests" value={stats.total.toLocaleString()} icon={Activity} color="primary" />
        <MetricCard title="Blocked Requests" value={stats.blocked.toLocaleString()} icon={Shield} color="red-500" />
        <MetricCard title="Avg Response Time" value={`${Math.round(stats.avgResponse)}ms`} icon={Clock} color="green-500" />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-soft">
        <h2 className="text-lg font-semibold mb-4">Traffic (Last 7 Days)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={stats.timeline} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="requests" stroke="#4f46e5" fill="#c7d2fe" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;