import React, { useEffect, useState } from 'react';
import { ApiPoolingService, ApiComplianceService } from '../../../adapters/infrastructure/api';
import { Pool, PoolMember } from '../../../core/domain/entities';

const poolingService = new ApiPoolingService();
const complianceService = new ApiComplianceService();

export const PoolingTab: React.FC = () => {
  const [year, setYear] = useState(2024);
  const [selectedShips, setSelectedShips] = useState<string[]>(['R001', 'R002']);
  const [availableShips] = useState(['R001', 'R002', 'R003', 'R004', 'R005']);
  const [pool, setPool] = useState<Pool | null>(null);
  const [poolSum, setPoolSum] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const calculatePoolSum = async () => {
    try {
      let sum = 0;
      for (const shipId of selectedShips) {
        const cb = await complianceService.getAdjustedCB(shipId, year);
        sum += cb.adjustedCB;
      }
      setPoolSum(sum);
    } catch (err) {
      console.error('Error calculating pool sum:', err);
    }
  };

  useEffect(() => {
    calculatePoolSum();
  }, [selectedShips, year]);

  const handleToggleShip = (shipId: string) => {
    setSelectedShips(prev =>
      prev.includes(shipId) ? prev.filter(id => id !== shipId) : [...prev, shipId]
    );
  };

  const handleCreatePool = async () => {
    if (poolSum < 0) {
      setError('Pool sum must be >= 0');
      return;
    }

    if (selectedShips.length < 2) {
      setError('At least 2 ships required for a pool');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const result = await poolingService.createPool(year, selectedShips);
      setPool(result);
      setSuccess(`Pool created successfully with ${result.members.length} members`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const isPoolValid = poolSum >= 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Compliance Pooling</h2>
        <p className="text-slate-400">Article 21: Create pools to mutually offset compliance balances</p>
      </div>

      {/* Year Selection Card */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card">
        <label className="block text-sm font-semibold text-blue-300 mb-3">📅 Select Year</label>
        <input
          type="number"
          value={year}
          onChange={e => setYear(Number(e.target.value))}
          min="2024"
          max="2035"
          className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition max-w-xs"
        />
      </div>

      {/* Ship Selection */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <span className="text-2xl">🚢</span>
          Select Ships for Pool
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {availableShips.map(shipId => (
            <button
              key={shipId}
              onClick={() => handleToggleShip(shipId)}
              className={`p-4 rounded-lg border-2 transition font-medium text-center ${
                selectedShips.includes(shipId)
                  ? 'border-blue-500 bg-blue-900/30 text-blue-300 shadow-lg'
                  : 'border-slate-600 bg-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <div className="text-lg mb-2">{selectedShips.includes(shipId) ? '✓' : '○'}</div>
              <div className="font-mono">{shipId}</div>
            </button>
          ))}
        </div>
        <p className="text-sm text-slate-400 mt-4">
          <span className="font-semibold text-slate-300">{selectedShips.length}</span> ships selected (minimum 2 required)
        </p>
      </div>

      {/* Pool Sum Indicator */}
      <div className={`rounded-lg p-6 shadow-card border transition ${isPoolValid ? 'bg-gradient-to-br from-green-900/20 to-green-800/10 border-green-600/30' : 'bg-gradient-to-br from-red-900/20 to-red-800/10 border-red-600/30'}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-slate-400 text-sm font-medium mb-3 flex items-center gap-2">
              <span className="text-2xl">📊</span>
              Combined Pool Balance
            </p>
            <p className={`text-4xl font-bold mb-2 ${isPoolValid ? 'text-green-300' : 'text-red-300'}`}>
              {poolSum.toFixed(2)} gCO₂eq
            </p>
            <p className={`text-sm ${isPoolValid ? 'text-green-300' : 'text-red-300'}`}>
              {isPoolValid ? '✓ Valid for pooling' : '✕ Invalid (sum < 0)'}
            </p>
          </div>
          <div className={`text-6xl opacity-20 ${isPoolValid ? 'text-green-400' : 'text-red-400'}`}>
            {isPoolValid ? '✓' : '✕'}
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 text-red-200 px-6 py-4 rounded-lg flex items-start gap-3 animate-slide-down">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="font-semibold">Error</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
      )}
      {success && (
        <div className="bg-green-900/20 border border-green-700 text-green-200 px-6 py-4 rounded-lg flex items-start gap-3 animate-slide-down">
          <span className="text-2xl">✓</span>
          <div>
            <p className="font-semibold">Success</p>
            <p className="text-sm mt-1">{success}</p>
          </div>
        </div>
      )}

      {/* Create Pool Button */}
      <button
        onClick={handleCreatePool}
        disabled={loading || poolSum < 0 || selectedShips.length < 2}
        className={`w-full py-4 rounded-lg font-bold text-lg transition shadow-lg ${
          isPoolValid && selectedShips.length >= 2
            ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600'
            : 'bg-slate-700 text-slate-400 cursor-not-allowed'
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin">⏳</span>
            Creating Pool...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <span>🔗</span>
            Create Compliance Pool
          </span>
        )}
      </button>

      {/* Pool Members */}
      {pool && (
        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden shadow-card">
          <div className="bg-gradient-to-r from-slate-700 to-slate-600 px-6 py-4 border-b border-slate-700">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-2xl">✓</span>
              Pool Members ({pool.members.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-slate-700 to-slate-600 border-b border-slate-700">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Ship ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">CB Before</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">CB After</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Change</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {pool.members.map((member: PoolMember) => {
                  const change = member.cbAfter - member.cbBefore;
                  const improved = change > 0;

                  return (
                    <tr key={member.shipId} className="hover:bg-slate-700/50 transition">
                      <td className="px-6 py-4 text-white font-semibold">{member.shipId}</td>
                      <td className="px-6 py-4 text-slate-300 font-mono">
                        {member.cbBefore >= 0 ? (
                          <span className="text-green-400">+{member.cbBefore.toFixed(2)}</span>
                        ) : (
                          <span className="text-red-400">{member.cbBefore.toFixed(2)}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-300 font-mono">
                        {member.cbAfter >= 0 ? (
                          <span className="text-green-400">+{member.cbAfter.toFixed(2)}</span>
                        ) : (
                          <span className="text-red-400">{member.cbAfter.toFixed(2)}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-300 font-mono">
                        <span className={improved ? 'text-green-400' : 'text-slate-300'}>
                          {improved ? '+' : ''}{change.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {improved ? (
                          <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-900/30 text-green-300 rounded-full text-sm font-medium border border-green-700/50">
                            <span>✓</span>
                            Improved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-900/30 text-blue-300 rounded-full text-sm font-medium border border-blue-700/50">
                            <span>ℹ️</span>
                            Adjusted
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-700/30 px-6 py-4 border-t border-slate-700">
            <div className="grid grid-cols-3 gap-6">
              <div>
                <p className="text-xs text-slate-400 font-medium mb-2">Pool Total Before</p>
                <p className="text-xl font-bold text-white">{pool.members.reduce((sum, m) => sum + m.cbBefore, 0).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium mb-2">Pool Total After</p>
                <p className="text-xl font-bold text-white">{pool.members.reduce((sum, m) => sum + m.cbAfter, 0).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium mb-2">Pool Status</p>
                <p className={`text-xl font-bold ${pool.members.reduce((sum, m) => sum + m.cbAfter, 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {pool.members.reduce((sum, m) => sum + m.cbAfter, 0) >= 0 ? '✓ Compliant' : '✕ Deficit'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-6">
        <h4 className="text-sm font-semibold text-blue-300 mb-3 flex items-center gap-2">
          <span>ℹ️</span>
          How Pooling Works
        </h4>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">1</span>
            <span><strong>Group:</strong> 2 or more shipping companies combine their compliance balances</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">2</span>
            <span><strong>Combine:</strong> Pool combines all CB values into a single pool total</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">3</span>
            <span><strong>Share:</strong> If pool is positive, surplus is shared; if negative, deficit is distributed</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">4</span>
            <span><strong>Compliance:</strong> Pool must achieve ≥ 0 gCO₂eq collectively to be compliant</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
