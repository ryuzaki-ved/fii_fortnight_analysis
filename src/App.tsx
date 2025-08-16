import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, PieChart as PieChartIcon, Download, Filter } from 'lucide-react';
import { clsx } from 'clsx';
import equityData from '../equity_data.json';

// Types
interface EquityRecord {
  Sector: string;
  AUCasonJuly152025_Equity: string;
  AUCasonJuly152025_Total: string;
  NetInvestmentJuly01152025_Equity: string;
  NetInvestmentJuly01152025_Total: string;
  NetInvestmentJuly16312025_Equity: string;
  NetInvestmentJuly16312025_Total: string;
  AUCasonJuly312025_Equity: string;
  AUCasonJuly312025_Total: string;
}

// Utility functions
const parseNumber = (value: string): number => {
  if (!value || value === '0') return 0;
  return parseInt(value.replace(/,/g, '').replace(/[^\d.-]/g, ''));
};

const formatCurrency = (value: number): string => {
  if (Math.abs(value) >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)}Cr`;
  } else if (Math.abs(value) >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  } else if (Math.abs(value) >= 1000) {
    return `₹${(value / 1000).toFixed(1)}K`;
  }
  return `₹${value.toLocaleString()}`;
};

const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1'];


function App() {
  const [activeView, setActiveView] = useState<'overview' | 'sectors' | 'investments'>('overview');
  const [selectedMetric, setSelectedMetric] = useState<'total' | 'equity'>('total');
  const [sortBy, setSortBy] = useState<'auc' | 'netInvestment'>('auc');

  // Process data
  const processedData = useMemo(() => {
    return equityData
      .filter(item => item.Sector !== 'Grand Total')
      .map(item => ({
        sector: item.Sector,
        aucJuly15Total: parseNumber(item.AUCasonJuly152025_Total),
        aucJuly15Equity: parseNumber(item.AUCasonJuly152025_Equity),
        netInvEarly: parseNumber(item['NetInvestmentJuly01-152025_Total']),
        netInvLate: parseNumber(item['NetInvestmentJuly16-312025_Total']),
        aucJuly31Total: parseNumber(item.AUCasonJuly312025_Total),
        aucJuly31Equity: parseNumber(item.AUCasonJuly312025_Equity),
        totalNetInvestment: parseNumber(item['NetInvestmentJuly01-152025_Total']) + parseNumber(item['NetInvestmentJuly16-312025_Total'])
      }))
      .sort((a, b) => {
        if (sortBy === 'auc') {
          return b.aucJuly15Total - a.aucJuly15Total;
        }
        return b.totalNetInvestment - a.totalNetInvestment;
      });
  }, [sortBy]);

  const topSectors = processedData.slice(0, 10);
  
  const totalStats = useMemo(() => {
    const grandTotal = equityData.find(item => item.Sector === 'Grand Total');
    if (!grandTotal) return null;
    
    return {
      totalAUC: parseNumber(grandTotal.AUCasonJuly152025_Total),
      totalEquityAUC: parseNumber(grandTotal.AUCasonJuly152025_Equity),
      totalNetInvestment: parseNumber(grandTotal['NetInvestmentJuly01-152025_Total']) + parseNumber(grandTotal['NetInvestmentJuly16-312025_Total']),
      earlyInvestment: parseNumber(grandTotal['NetInvestmentJuly01-152025_Total']),
      lateInvestment: parseNumber(grandTotal['NetInvestmentJuly16-312025_Total'])
    };
  }, []);

  const pieData = topSectors.slice(0, 8).map((item, index) => ({
    name: item.sector.length > 15 ? item.sector.substring(0, 15) + '...' : item.sector,
    value: item.aucJuly15Total,
    color: COLORS[index % COLORS.length]
  }));

  const investmentFlowData = topSectors.slice(0, 12).map(item => ({
    sector: item.sector.length > 12 ? item.sector.substring(0, 12) + '...' : item.sector,
    early: item.netInvEarly,
    late: item.netInvLate,
    total: item.totalNetInvestment
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      {/* Tailwind Test Block */}
      {/* <div className="fixed top-4 right-4 z-50">
        <div className="bg-gradient-to-r from-blue-500 to-green-400 text-white px-6 py-3 rounded-xl shadow-lg font-bold text-lg animate-pulse">
          Tailwind UI Active
        </div>
      </div> */}

      {/* Header */}
      <header className="bg-white shadow-lg border-b border-blue-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-extrabold text-blue-700 tracking-tight drop-shadow-lg">Equity Data Analytics</h1>
              <p className="text-blue-500 mt-2 text-lg font-medium">Financial sector performance dashboard for July 2025</p>
            </div>
            <button className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-green-500 text-white px-6 py-3 rounded-xl shadow-lg hover:scale-105 transition-transform">
              <Download className="w-5 h-5" />
              Export Data
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Navigation */}
        <div className="flex space-x-2 mb-10 bg-blue-100 p-2 rounded-xl w-fit shadow">
          {[
            { key: 'overview', label: 'Overview', icon: BarChart3 },
            { key: 'sectors', label: 'Sector Analysis', icon: PieChartIcon },
            { key: 'investments', label: 'Investment Flow', icon: TrendingUp }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveView(key as any)}
              className={clsx(
                'flex items-center gap-2 px-6 py-3 rounded-xl text-base font-semibold transition-all duration-200',
                activeView === key
                  ? 'bg-white text-blue-600 shadow-lg scale-105'
                  : 'text-blue-700 hover:text-blue-900'
              )}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>

        {/* Overview Section */}
        {activeView === 'overview' && (
          <div className="space-y-10">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base font-semibold text-blue-500">Total AUC</p>
                    <p className="text-3xl font-extrabold text-blue-700 mt-2">
                      {totalStats ? formatCurrency(totalStats.totalAUC) : '—'}
                    </p>
                  </div>
                  <div className="p-4 bg-blue-200 rounded-xl">
                    <DollarSign className="w-7 h-7 text-blue-700" />
                  </div>
                </div>
                <div className="mt-6 flex items-center text-base">
                  <TrendingUp className="w-5 h-5 text-green-500 mr-2" />
                  <span className="text-green-600 font-semibold">Assets Under Custody</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-lg border border-green-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base font-semibold text-green-500">Equity AUC</p>
                    <p className="text-3xl font-extrabold text-green-700 mt-2">
                      {totalStats ? formatCurrency(totalStats.totalEquityAUC) : '—'}
                    </p>
                  </div>
                  <div className="p-4 bg-green-200 rounded-xl">
                    <TrendingUp className="w-7 h-7 text-green-700" />
                  </div>
                </div>
                <div className="mt-6 flex items-center text-base">
                  <span className="text-green-700 font-semibold">Equity portion of total AUC</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-lg border border-purple-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base font-semibold text-purple-500">Net Investment</p>
                    <p className="text-3xl font-extrabold text-purple-700 mt-2">
                      {totalStats ? formatCurrency(totalStats.totalNetInvestment) : '—'}
                    </p>
                  </div>
                  <div className="p-4 bg-purple-200 rounded-xl">
                    <BarChart3 className="w-7 h-7 text-purple-700" />
                  </div>
                </div>
                <div className="mt-6 flex items-center text-base">
                  <span className="text-purple-700 font-semibold">July 2025 total flows</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-lg border border-orange-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base font-semibold text-orange-500">Active Sectors</p>
                    <p className="text-3xl font-extrabold text-orange-700 mt-2">{processedData.length}</p>
                  </div>
                  <div className="p-4 bg-orange-200 rounded-xl">
                    <PieChartIcon className="w-7 h-7 text-orange-700" />
                  </div>
                </div>
                <div className="mt-6 flex items-center text-base">
                  <span className="text-orange-700 font-semibold">Tracked industry sectors</span>
                </div>
              </div>
            </div>

            {/* Top Sectors Chart */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-blue-700">Top Sectors by AUC</h3>
                <div className="flex items-center gap-4">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="border border-blue-300 rounded-xl px-4 py-2 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="auc">Sort by AUC</option>
                    <option value="netInvestment">Sort by Net Investment</option>
                  </select>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={420}>
                <BarChart data={topSectors.slice(0, 10)} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ef" />
                  <XAxis 
                    dataKey="sector" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    fontSize={14}
                    tick={{ fontSize: 14 }}
                    interval={0}
                  />
                  <YAxis 
                    tickFormatter={formatCurrency}
                    fontSize={14}
                  />
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value), 'AUC']}
                    labelStyle={{ color: '#1e293b' }}
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '14px'
                    }}
                  />
                  <Bar dataKey="aucJuly15Total" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Sectors Section */}
        {activeView === 'sectors' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {/* Pie Chart */}
              <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
                <h3 className="text-2xl font-bold text-blue-700 mb-8">Sector Distribution</h3>
                <ResponsiveContainer width="100%" height={370}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={130}
                      fill="#8884d8"
                      dataKey="value"
                      label={(entry) => `${entry.name}: ${formatCurrency(entry.value ?? 0)}`}
                      fontSize={13}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Sector Rankings */}
              <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
                <h3 className="text-2xl font-bold text-blue-700 mb-8">Sector Rankings</h3>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {topSectors.slice(0, 12).map((sector, index) => (
                    <div key={sector.sector} className="flex items-center justify-between p-4 bg-blue-50 rounded-xl shadow">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold text-lg">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-semibold text-blue-900 text-lg">
                            {sector.sector.length > 25 ? sector.sector.substring(0, 25) + '...' : sector.sector}
                          </p>
                          <p className="text-xs text-blue-500">AUC: {formatCurrency(sector.aucJuly15Total)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-700">
                          {formatCurrency(sector.totalNetInvestment)}
                        </p>
                        <p className="text-xs text-green-500">Net Investment</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Investments Section */}
        {activeView === 'investments' && (
          <div className="space-y-10">
            {/* Investment Flow Chart */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
              <h3 className="text-2xl font-bold text-blue-700 mb-8">Investment Flow Analysis</h3>
              <ResponsiveContainer width="100%" height={420}>
                <BarChart data={investmentFlowData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ef" />
                  <XAxis 
                    dataKey="sector" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    fontSize={14}
                    interval={0}
                  />
                  <YAxis tickFormatter={formatCurrency} fontSize={14} />
                  <Tooltip 
                    formatter={(value: number, name) => [
                      formatCurrency(value), 
                      name === 'early' ? 'July 1-15' : name === 'late' ? 'July 16-31' : 'Total'
                    ]}
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '14px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="early" stackId="a" fill="#10B981" name="July 1-15" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="late" stackId="a" fill="#3B82F6" name="July 16-31" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Investment Trends */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
              <h3 className="text-2xl font-bold text-blue-700 mb-8">Investment Trends</h3>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={investmentFlowData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ef" />
                  <XAxis 
                    dataKey="sector" 
                    fontSize={14}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    interval={0}
                  />
                  <YAxis tickFormatter={formatCurrency} fontSize={14} />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '14px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#8B5CF6" 
                    strokeWidth={4}
                    dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 5 }}
                    activeDot={{ r: 8, stroke: '#8B5CF6', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;