import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('dashboard/');
      setData(response.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load dashboard summaries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const {
    current_balance,
    monthly_income,
    monthly_expense,
    savings,
    category_breakdown,
    recent_transactions,
    chart_data,
    analytics,
  } = data;

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1', '#94a3b8'];

  const cards = [
    {
      title: 'Current Balance',
      value: `$${current_balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: Wallet,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
    },
    {
      title: 'Monthly Income',
      value: `$${monthly_income.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: ArrowUpRight,
      color: 'from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30',
    },
    {
      title: 'Monthly Expense',
      value: `$${monthly_expense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: ArrowDownRight,
      color: 'from-rose-500/20 to-orange-500/20 text-rose-400 border-rose-500/30',
    },
    {
      title: 'Monthly Savings',
      value: `$${savings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: 'from-amber-500/20 to-yellow-500/20 text-amber-400 border-amber-500/30',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white">Dashboard Overview</h2>
        <p className="text-slate-400 text-sm mt-1">Real-time breakdown of your personal finances, budgets, and trends.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className={`bg-gradient-to-br ${card.color} border rounded-2xl p-6 shadow-lg backdrop-blur-md`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-300">{card.title}</span>
                <div className="p-2 rounded-xl bg-slate-900/30">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold tracking-tight text-white">{card.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-100">Income vs Expenses</h3>
            <p className="text-xs text-slate-400">Monthly financial cashflow history</p>
          </div>
          <div className="h-80 w-full">
            {chart_data && chart_data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chart_data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="expenseColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', color: '#f8fafc' }} />
                  <Legend verticalAlign="top" height={36}/>
                  <Area name="Income" type="monotone" dataKey="income" stroke="#3b82f6" fillOpacity={1} fill="url(#incomeColor)" />
                  <Area name="Expenses" type="monotone" dataKey="expense" stroke="#ef4444" fillOpacity={1} fill="url(#expenseColor)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">No transaction records found in the last 6 months.</div>
            )}
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl flex flex-col">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-100">Category Breakdown</h3>
            <p className="text-xs text-slate-400">Current month expense categories</p>
          </div>
          <div className="flex-1 h-64 w-full relative min-h-[220px]">
            {category_breakdown && category_breakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={category_breakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="amount"
                    nameKey="category"
                  >
                    {category_breakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', color: '#f8fafc' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">No expenses recorded for this month.</div>
            )}
          </div>
          <div className="mt-4 max-h-24 overflow-y-auto space-y-1.5 scrollbar-thin">
            {category_breakdown.slice(0, 5).map((entry, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="text-slate-300 font-medium">{entry.category}</span>
                </div>
                <span className="text-slate-400 font-semibold">${entry.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-100">Recent Logs</h3>
              <p className="text-xs text-slate-400">Your last 10 transaction activities</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400 font-medium text-xs">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {recent_transactions && recent_transactions.length > 0 ? (
                  recent_transactions.map((tx, idx) => (
                    <tr key={idx} className="hover:bg-slate-700/20 transition-colors">
                      <td className="py-3 px-4 text-slate-400 text-xs font-mono">{tx.date}</td>
                      <td className="py-3 px-4 font-medium text-slate-200">{tx.title}</td>
                      <td className="py-3 px-4 text-slate-400 text-xs">
                        <span className="bg-slate-900 px-2 py-1 rounded border border-slate-700">{tx.category}</span>
                      </td>
                      <td className={`py-3 px-4 text-right font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500 text-sm">No transaction records found. Add some to get started!</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-100 mb-4">Financial Insights</h3>
            <div className="space-y-5">
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 flex flex-col gap-1">
                <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Highest Income</span>
                {analytics.highest_income ? (
                  <>
                    <span className="text-xl font-bold text-emerald-400">+${analytics.highest_income.amount.toLocaleString()}</span>
                    <span className="text-xs text-slate-300 font-medium truncate mt-1">"{analytics.highest_income.title}"</span>
                    <span className="text-[10px] text-slate-500 font-mono">{analytics.highest_income.date}</span>
                  </>
                ) : (
                  <span className="text-sm text-slate-500 font-medium mt-1">No income data available</span>
                )}
              </div>

              <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 flex flex-col gap-1">
                <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Highest Expense</span>
                {analytics.highest_expense ? (
                  <>
                    <span className="text-xl font-bold text-rose-400">-${analytics.highest_expense.amount.toLocaleString()}</span>
                    <span className="text-xs text-slate-300 font-medium truncate mt-1">"{analytics.highest_expense.title}"</span>
                    <span className="text-[10px] text-slate-500 font-mono">{analytics.highest_expense.date}</span>
                  </>
                ) : (
                  <span className="text-sm text-slate-500 font-medium mt-1">No expense data available</span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-700 text-xs text-slate-400 leading-relaxed">
            <p>💡 <b>Tip:</b> Keeping your monthly savings rate above 20% is a great way to compound investments. Check reports tab to download PDF spreadsheets.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
