import React, { useState } from 'react';
import { RoutesTab } from './RoutesTab';
import { CompareTab } from './CompareTab';
import { BankingTab } from './BankingTab';
import { PoolingTab } from './PoolingTab';
import { Logo } from './Logo';

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'routes' | 'compare' | 'banking' | 'pooling'>('routes');

  const tabs = [
    { id: 'routes', label: 'Routes', icon: '🚢', description: 'View and manage maritime routes' },
    { id: 'compare', label: 'Compare', icon: '📊', description: 'Compare GHG intensity metrics' },
    { id: 'banking', label: 'Banking', icon: '🏦', description: 'Bank surplus and apply credits' },
    { id: 'pooling', label: 'Pooling', icon: '🔗', description: 'Create compliance pools' },
  ] as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="relative overflow-hidden border-b border-slate-700 bg-gradient-to-r from-slate-900 to-slate-800">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center gap-4 mb-3">
            <Logo size="md" />
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Varuna Marine
              </h1>
              <p className="text-sm text-cyan-400 font-semibold">Fuel EU Compliance Platform</p>
            </div>
          </div>
          <p className="text-slate-400 text-lg ml-20">Advanced route optimization and compliance balance management</p>
          <div className="mt-4 ml-20 flex gap-4 text-sm">
            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-2xl">📍</span>
              <span>Real-time monitoring</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-2xl">⚡</span>
              <span>Intelligent banking</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-2xl">🎯</span>
              <span>Compliance tracking</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="sticky top-0 z-50 bg-slate-800/95 backdrop-blur border-b border-slate-700 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <div className="flex gap-1 px-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-6 py-4 font-medium transition-all duration-200 group ${
                  activeTab === tab.id
                    ? 'text-blue-400'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                <span className="text-lg mr-2">{tab.icon}</span>
                <span>{tab.label}</span>
                
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-t"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-fade-in">
          {activeTab === 'routes' && <RoutesTab />}
          {activeTab === 'compare' && <CompareTab />}
          {activeTab === 'banking' && <BankingTab />}
          {activeTab === 'pooling' && <PoolingTab />}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900/50 backdrop-blur mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-white font-semibold mb-3">Platform</h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition">Dashboard</a></li>
                <li><a href="#" className="hover:text-blue-400 transition">Documentation</a></li>
                <li><a href="#" className="hover:text-blue-400 transition">API Reference</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-3">Regulations</h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition">Fuel EU Maritime</a></li>
                <li><a href="#" className="hover:text-blue-400 transition">Article 20 (Banking)</a></li>
                <li><a href="#" className="hover:text-blue-400 transition">Article 21 (Pooling)</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-3">Support</h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition">Help Center</a></li>
                <li><a href="#" className="hover:text-blue-400 transition">Contact Us</a></li>
                <li><a href="#" className="hover:text-blue-400 transition">Status Page</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-700 pt-6 flex justify-between items-center">
            <p className="text-slate-400 text-sm">© 2025 Fuel EU Maritime Compliance Platform. All rights reserved.</p>
            <div className="flex gap-4 text-slate-400 text-xs">
              <span>Version 1.0.0</span>
              <span>•</span>
              <span>Powered by Production-Grade AI Architecture</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
