import React, { useEffect, useState } from 'react';
import { Route } from '../../../core/domain/entities';
import { ApiRouteService } from '../../../adapters/infrastructure/api';

const routeService = new ApiRouteService();

export const RoutesTab: React.FC = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    vesselType: '',
    fuelType: '',
    year: '',
  });

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const data = await routeService.getAllRoutes();
      setRoutes(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSetBaseline = async (routeId: string) => {
    try {
      await routeService.setBaseline(routeId);
      await fetchRoutes();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const filteredRoutes = routes.filter(route => {
    if (filters.vesselType && route.vesselType !== filters.vesselType) return false;
    if (filters.fuelType && route.fuelType !== filters.fuelType) return false;
    if (filters.year && route.year !== Number(filters.year)) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-slate-400">Loading routes...</p>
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

  const vesselTypes = [...new Set(routes.map(r => r.vesselType))];
  const fuelTypes = [...new Set(routes.map(r => r.fuelType))];
  const years = [...new Set(routes.map(r => r.year))];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Maritime Routes</h2>
        <p className="text-slate-400">Manage and monitor your vessel fleet compliance data</p>
      </div>

      {/* Filters Card */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <span className="text-lg">🔍</span>
          Filter Routes
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Vessel Type</label>
            <select
              value={filters.vesselType}
              onChange={e => setFilters({ ...filters, vesselType: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="">All Vessels</option>
              {vesselTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Fuel Type</label>
            <select
              value={filters.fuelType}
              onChange={e => setFilters({ ...filters, fuelType: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="">All Fuels</option>
              {fuelTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Year</label>
            <select
              value={filters.year}
              onChange={e => setFilters({ ...filters, year: e.target.value })}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="">All Years</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Routes Table */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-700 to-slate-600 border-b border-slate-700">
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Route ID</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Vessel Type</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Fuel Type</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Year</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">GHG Intensity</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Fuel (t)</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Distance (km)</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Emissions (t)</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filteredRoutes.map((route, idx) => (
                <tr
                  key={route.id}
                  className={`transition hover:bg-slate-700/50 ${route.isBaseline ? 'bg-blue-900/30 border-l-4 border-blue-500' : 'hover:bg-slate-700/50'}`}
                >
                  <td className="px-6 py-4 text-white font-semibold">{route.routeId}</td>
                  <td className="px-6 py-4 text-slate-300">{route.vesselType}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-slate-700 text-slate-200 rounded-full text-xs font-medium">
                      {route.fuelType}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-300">{route.year}</td>
                  <td className="px-6 py-4 text-slate-300 font-mono">{route.ghgIntensity.toFixed(2)}</td>
                  <td className="px-6 py-4 text-slate-300 font-mono">{route.fuelConsumption.toFixed(0)}</td>
                  <td className="px-6 py-4 text-slate-300 font-mono">{route.distance.toFixed(0)}</td>
                  <td className="px-6 py-4 text-slate-300 font-mono">{route.totalEmissions.toFixed(0)}</td>
                  <td className="px-6 py-4">
                    {route.isBaseline ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xl">✓</span>
                        <span className="text-xs font-semibold text-blue-400">BASELINE</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleSetBaseline(route.routeId)}
                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg text-sm font-medium hover:from-blue-700 hover:to-blue-600 transition shadow-lg hover:shadow-xl"
                      >
                        Set Baseline
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-slate-700/30 px-6 py-4 border-t border-slate-700">
          <p className="text-sm text-slate-400">Showing <span className="font-semibold text-slate-300">{filteredRoutes.length}</span> of <span className="font-semibold text-slate-300">{routes.length}</span> routes</p>
        </div>
      </div>
    </div>
  );
};
