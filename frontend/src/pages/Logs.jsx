import { useState, useEffect, useCallback } from 'react';
import { FileText, RefreshCw, ChevronLeft, ChevronRight, AlertCircle, CheckCircle, Clock, Activity } from 'react-feather';
import api from '../services/api';

const METHOD_COLORS = {
  GET:    'bg-blue-100 text-blue-700',
  POST:   'bg-green-100 text-green-700',
  PUT:    'bg-amber-100 text-amber-700',
  PATCH:  'bg-amber-100 text-amber-700',
  DELETE: 'bg-red-100 text-red-700',
};

const getStatusColor = (code) => {
  if (!code) return 'text-gray-400';
  if (code < 300) return 'text-emerald-600 font-bold';
  if (code < 400) return 'text-blue-500 font-bold';
  if (code < 500) return 'text-amber-600 font-bold';
  return 'text-red-600 font-bold';
};

const getStatusBg = (code) => {
  if (!code) return 'bg-gray-50';
  if (code < 300) return '';
  if (code < 400) return 'bg-blue-50/30';
  if (code < 500) return 'bg-amber-50/30';
  return 'bg-red-50/30';
};

const getAbuseColor = (score) => {
  if (score > 50) return 'bg-red-100 text-red-700 border-red-200';
  if (score > 20) return 'bg-amber-100 text-amber-700 border-amber-200';
  return 'bg-green-100 text-green-700 border-green-200';
};

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all | errors | success

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get(`/admin/logs`);
      setLogs(data || []);
      setTotalPages(data.pagination?.pages || data.pages || 1);
      setTotalLogs(data.pagination?.total || data.total || 0);
    } catch (err) {
      console.error('Error fetching logs:', err);
      setError('Failed to load logs. Please try again.');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const filteredLogs = logs;

  return (
    <div className="min-h-screen bg-light-50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                <FileText size={20} className="text-indigo-600" />
              </div>
              <h1 className="text-2xl font-bold text-text-primary">Request Logs</h1>
            </div>
            <p className="text-text-secondary text-sm ml-[3.25rem]">
              {totalLogs > 0 ? `${totalLogs.toLocaleString()} total requests logged` : 'Real-time gateway request monitor'}
            </p>
          </div>
          <div className="flex items-center gap-3">
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-light-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-text-secondary font-medium">Loading gateway logs...</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Activity size={40} className="text-gray-200" />
              <p className="text-text-primary font-semibold">No logs found</p>
              <p className="text-text-secondary text-sm">
                {filter !== 'all' ? 'Try switching to a different filter.' : 'No gateway requests have been recorded yet.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-light-50 border-b border-light-100">
                  <tr>
                    <th className="px-5 py-3.5 text-left text-xs font-bold text-text-secondary uppercase tracking-wider">Action</th>
                    <th className="px-5 py-3.5 text-left text-xs font-bold text-text-secondary uppercase tracking-wider">User</th>
                    <th className="px-5 py-3.5 text-left text-xs font-bold text-text-secondary uppercase tracking-wider">Role</th>
                    <th className="px-5 py-3.5 text-left text-xs font-bold text-text-secondary uppercase tracking-wider">Status</th>
                    <th className="px-5 py-3.5 text-left text-xs font-bold text-text-secondary uppercase tracking-wider whitespace-nowrap">Created At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-50">
                  {filteredLogs.map((log, idx) => (
                    <tr
                      key={log._id || idx}
                      className={`hover:bg-light-50/80 transition-colors ${getStatusBg(log.statusCode)}`}
                    >
                      <td className="px-5 py-3.5 text-sm font-semibold text-text-primary">
                        {log.action}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-text-secondary">
                        {log.user}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-indigo-100 text-indigo-700">
                          {log.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-lg text-xs font-bold border ${log.status === 'success' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'}`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-text-secondary whitespace-nowrap font-mono">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-text-secondary">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
                className="flex items-center gap-1.5 px-4 py-2 bg-white border border-light-200 rounded-xl text-sm font-medium text-text-secondary hover:bg-light-50 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || loading}
                className="flex items-center gap-1.5 px-4 py-2 bg-white border border-light-200 rounded-xl text-sm font-medium text-text-secondary hover:bg-light-50 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Logs;