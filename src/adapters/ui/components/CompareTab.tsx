import React, { useEffect, useState } from 'react';
import { ComparisonData } from '../../../core/domain/entities';
import { ApiRouteService } from '../../../adapters/infrastructure/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const routeService = new ApiRouteService();

export const CompareTab: React.FC = () => {
  const [comparisons, setComparisons] = useState<ComparisonData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');

  useEffect(() => {
    fetchComparison();
  }, []);

  const fetchComparison = async () => {
    try {
      setLoading(true);
      const data = await routeService.getComparison();
      setComparisons(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-slate-400">Loading comparison data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-700 text-red-200 px-6 py-4 rounded-lg">
        <p className="font-semibold">⚠️ Error</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  const chartData = comparisons.map(c => ({
    routeId: c.routeId,
    baseline: c.baselineIntensity,
    comparison: c.comparisonIntensity,
    percentDiff: c.percentDiff,
  }));

  const compliantCount = comparisons.filter(c => c.compliant).length;
  const complianceRate = (compliantCount / comparisons.length * 100).toFixed(1);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Route Comparison</h2>
        <p className="text-slate-400">Compare baseline and actual GHG intensity metrics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-6 shadow-card border border-blue-500/20">
          <div className="text-blue-100 text-sm font-medium mb-2">Total Routes</div>
          <div className="text-3xl font-bold text-white">{comparisons.length}</div>
        </div>
        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-6 shadow-card border border-green-500/20">
          <div className="text-green-100 text-sm font-medium mb-2">Compliant</div>
          <div className="text-3xl font-bold text-white">{compliantCount}</div>
        </div>
        <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-6 shadow-card border border-purple-500/20">
          <div className="text-purple-100 text-sm font-medium mb-2">Compliance Rate</div>
          <div className="text-3xl font-bold text-white">{complianceRate}%</div>
        </div>
      </div>

      {/* Chart Type Selector */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-4 flex gap-4">
        <button
          onClick={() => setChartType('bar')}
          className={`px-6 py-2 rounded-lg font-medium transition ${
            chartType === 'bar'
              ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          📊 Bar Chart
        </button>
        <button
          onClick={() => setChartType('line')}
          className={`px-6 py-2 rounded-lg font-medium transition ${
            chartType === 'line'
              ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          📈 Line Chart
        </button>
      </div>

      {/* Chart */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card">
        <h3 className="text-lg font-semibold text-white mb-4">GHG Intensity Comparison (gCO₂e/MJ)</h3>
        <ResponsiveContainer width="100%" height={400}>
          {chartType === 'bar' ? (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="routeId" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Legend wrapperStyle={{ color: '#e2e8f0' }} />
              <Bar dataKey="baseline" fill="#3b82f6" name="Baseline" radius={[8, 8, 0, 0]} />
              <Bar dataKey="comparison" fill="#10b981" name="Comparison" radius={[8, 8, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="routeId" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Legend wrapperStyle={{ color: '#e2e8f0' }} />
              <Line type="monotone" dataKey="baseline" stroke="#3b82f6" strokeWidth={2} name="Baseline" dot={{ fill: '#3b82f6' }} />
              <Line type="monotone" dataKey="comparison" stroke="#10b981" strokeWidth={2} name="Comparison" dot={{ fill: '#10b981' }} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Comparison Table */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-700 to-slate-600 border-b border-slate-700">
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Route ID</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Baseline</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Comparison</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">% Difference</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {comparisons.map((comp) => (
                <tr key={comp.routeId} className="hover:bg-slate-700/50 transition">
                  <td className="px-6 py-4 text-white font-semibold">{comp.routeId}</td>
                  <td className="px-6 py-4 text-slate-300 font-mono">{comp.baselineIntensity.toFixed(2)}</td>
                  <td className="px-6 py-4 text-slate-300 font-mono">{comp.comparisonIntensity.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`font-mono font-semibold ${comp.percentDiff >= 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {comp.percentDiff >= 0 ? '+' : ''}{comp.percentDiff.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {comp.compliant ? (
                      <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-900/30 text-green-300 rounded-full text-sm font-medium border border-green-700/50">
                        <span>✓</span>
                        Compliant
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 px-3 py-1 bg-red-900/30 text-red-300 rounded-full text-sm font-medium border border-red-700/50">
                        <span>✕</span>
                        Non-Compliant
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
