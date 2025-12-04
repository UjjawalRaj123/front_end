import React, { useEffect, useState } from 'react';
import { ApiBankingService, ApiComplianceService } from '../../../adapters/infrastructure/api';

const bankingService = new ApiBankingService();
const complianceService = new ApiComplianceService();

export const BankingTab: React.FC = () => {
  const [shipId, setShipId] = useState('R001');
  const [year, setYear] = useState(2024);
  const [cbBefore, setCbBefore] = useState(0);
  const [cbAfter, setCbAfter] = useState(0);
  const [bankedAmount, setBankedAmount] = useState(0);
  const [applyAmount, setApplyAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchCB();
  }, [shipId, year]);

  const fetchCB = async () => {
    try {
      setError(null);
      const response = await complianceService.getAdjustedCB(shipId, year);
      const cbValue = typeof response === 'number' ? response : response.adjustedCB;
      setCbAfter(cbValue);
      setCbBefore(cbValue);
    } catch (err) {
      setError('Failed to fetch CB: ' + (err as Error).message);
      setCbAfter(0);
      setCbBefore(0);
    }
  };

  const handleBankSurplus = async () => {
    if (cbBefore <= 0) {
      setError('Cannot bank negative or zero CB');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      const result = await bankingService.bankSurplus(shipId, year + 1, year);
      setSuccess(`Banked ${(result.amountGco2eq || cbBefore).toFixed(2)} gCO₂eq for year ${year + 1}`);
      setBankedAmount(result.amountGco2eq || cbBefore);
      await fetchCB();
    } catch (err) {
      setError('Bank surplus failed: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyBanked = async () => {
    if (applyAmount <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const result = await bankingService.applyBanked(shipId, year, applyAmount);
      const appliedAmount = result.applied || applyAmount;
      const remaining = result.remaining || 0;
      setCbAfter(cbBefore + appliedAmount);
      setSuccess(`Applied ${appliedAmount.toFixed(2)} gCO₂eq. Remaining to apply: ${remaining.toFixed(2)}`);
      await fetchCB();
    } catch (err) {
      setError('Apply banked failed: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const cbStatus = cbBefore > 0 ? 'positive' : cbBefore < 0 ? 'negative' : 'neutral';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Banking Management</h2>
        <p className="text-slate-400">Article 20: Bank positive surplus or apply banked credits</p>
      </div>

      {/* Selection Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card">
          <label className="block text-sm font-semibold text-blue-300 mb-3">📍 Select Ship</label>
          <input
            type="text"
            value={shipId}
            onChange={e => setShipId(e.target.value)}
            placeholder="e.g., R001"
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </div>
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card">
          <label className="block text-sm font-semibold text-blue-300 mb-3">📅 Select Year</label>
          <input
            type="number"
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            min="2024"
            max="2035"
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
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

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-lg p-6 shadow-card border border-slate-600 hover:shadow-card-hover transition">
          <div className="text-slate-400 text-sm font-medium mb-3 flex items-center gap-2">
            <span className="text-xl">📊</span>
            CB Before Operation
          </div>
          <div className="text-4xl font-bold text-white mb-2">{cbBefore.toFixed(2)}</div>
          <div className="text-xs text-slate-400">gCO₂eq</div>
          <div className="mt-3 pt-3 border-t border-slate-600">
            <span className={`text-xs font-semibold px-2 py-1 rounded ${cbStatus === 'positive' ? 'bg-green-900/50 text-green-300' : cbStatus === 'negative' ? 'bg-red-900/50 text-red-300' : 'bg-slate-600/50 text-slate-300'}`}>
              {cbStatus === 'positive' ? '✓ Surplus' : cbStatus === 'negative' ? '✕ Deficit' : '○ Neutral'}
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-lg p-6 shadow-card border border-slate-600 hover:shadow-card-hover transition">
          <div className="text-slate-400 text-sm font-medium mb-3 flex items-center gap-2">
            <span className="text-xl">⚡</span>
            Amount Applied
          </div>
          <div className="text-4xl font-bold text-white mb-2">{Math.abs(cbBefore - cbAfter).toFixed(2)}</div>
          <div className="text-xs text-slate-400">gCO₂eq</div>
          <div className="mt-3 pt-3 border-t border-slate-600">
            <span className="text-xs font-semibold px-2 py-1 rounded bg-blue-900/50 text-blue-300">From banked credits</span>
          </div>
        </div>

        <div className={`bg-gradient-to-br rounded-lg p-6 shadow-card border transition ${cbAfter >= 0 ? 'from-green-900/20 to-green-800/10 border-green-600/30' : 'from-red-900/20 to-red-800/10 border-red-600/30'}`}>
          <div className="text-slate-400 text-sm font-medium mb-3 flex items-center gap-2">
            <span className="text-xl">🎯</span>
            CB After Operation
          </div>
          <div className={`text-4xl font-bold mb-2 ${cbAfter >= 0 ? 'text-green-300' : 'text-red-300'}`}>
            {cbAfter.toFixed(2)}
          </div>
          <div className="text-xs text-slate-400">gCO₂eq</div>
          <div className="mt-3 pt-3 border-t border-slate-600">
            <span className={`text-xs font-semibold px-2 py-1 rounded ${cbAfter >= 0 ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
              {cbAfter >= 0 ? '✓ Compliant' : '✕ Deficit Remains'}
            </span>
          </div>
        </div>
      </div>

      {/* Banking Actions */}
      <div className="grid grid-cols-2 gap-6">
        {/* Bank Surplus Card */}
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card hover:shadow-card-hover transition">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🏦</span>
            <h3 className="text-lg font-bold text-white">Bank Surplus</h3>
          </div>
          <p className="text-sm text-slate-400 mb-6">Article 20: Bank positive CB for future years</p>

          <div className="bg-slate-700/30 rounded-lg p-4 mb-6 border border-slate-600">
            <p className="text-xs text-slate-400 mb-2 font-medium">Amount to Bank</p>
            <p className="text-3xl font-bold text-blue-400">{cbBefore.toFixed(2)}</p>
            <p className="text-xs text-slate-400 mt-2">All positive CB will be banked for {year + 1}</p>
          </div>

          <button
            onClick={handleBankSurplus}
            disabled={loading || cbBefore <= 0}
            className={`w-full py-3 rounded-lg font-semibold transition ${
              cbBefore > 0
                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 shadow-lg'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span>
                Banking...
              </span>
            ) : (
              '💾 Bank Surplus'
            )}
          </button>
        </div>

        {/* Apply Banked Card */}
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 shadow-card hover:shadow-card-hover transition">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">💳</span>
            <h3 className="text-lg font-bold text-white">Apply Banked Credits</h3>
          </div>
          <p className="text-sm text-slate-400 mb-6">Use banked surplus to offset current deficit</p>

          <div className="mb-6">
            <label className="block text-xs font-medium text-slate-300 mb-3">Amount to Apply (gCO₂eq)</label>
            <input
              type="number"
              value={applyAmount}
              onChange={e => setApplyAmount(Number(e.target.value))}
              placeholder="Enter amount..."
              min="0"
              className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
          </div>

          <button
            onClick={handleApplyBanked}
            disabled={loading || applyAmount <= 0}
            className={`w-full py-3 rounded-lg font-semibold transition ${
              applyAmount > 0
                ? 'bg-gradient-to-r from-green-600 to-green-500 text-white hover:from-green-700 hover:to-green-600 shadow-lg'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span>
                Applying...
              </span>
            ) : (
              '✓ Apply Banked'
            )}
          </button>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-6">
        <h4 className="text-sm font-semibold text-blue-300 mb-3 flex items-center gap-2">
          <span>ℹ️</span>
          How Banking Works
        </h4>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">1</span>
            <span><strong>Surplus:</strong> When CB is positive, you exceed compliance and can bank the surplus</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">2</span>
            <span><strong>Storage:</strong> Banked surplus stays in your account for up to 3 years</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">3</span>
            <span><strong>Recovery:</strong> Use banked credits to offset future deficits</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
