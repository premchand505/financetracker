import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';

const Incomes = () => {
  const [incomes, setIncomes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [ordering, setOrdering] = useState('-date');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categorySelect, setCategorySelect] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');

  const fetchCategories = async () => {
    try {
      const response = await api.get('categories/');
      setCategories(response.data);
    } catch (error) {
      toast.error('Failed to load categories.');
    }
  };

  const fetchIncomes = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      if (ordering) params.ordering = ordering;

      const response = await api.get('income/', { params });
      setIncomes(response.data);
    } catch (error) {
      toast.error('Failed to load income records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchIncomes();
  }, [search, categoryFilter, startDate, endDate, ordering]);

  const openAddModal = () => {
    setEditingItem(null);
    setTitle('');
    setAmount('');
    setCategorySelect(categories[0]?.id || '');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setTitle(item.title);
    setAmount(item.amount);
    setCategorySelect(item.category.id);
    setDate(item.date);
    setNotes(item.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !amount || !categorySelect || !date) {
      toast.error('Please fill in all required fields.');
      return;
    }
    if (parseFloat(amount) <= 0) {
      toast.error('Amount must be positive.');
      return;
    }

    const payload = {
      title,
      amount: parseFloat(amount),
      category_id: parseInt(categorySelect),
      date,
      notes,
    };

    try {
      if (editingItem) {
        await api.put(`income/${editingItem.id}/`, payload);
        toast.success('Income updated successfully!');
      } else {
        await api.post('income/', payload);
        toast.success('Income added successfully!');
      }
      setIsModalOpen(false);
      fetchIncomes();
    } catch (error) {
      toast.error(error.response?.data?.amount?.[0] || 'Operation failed.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this income log?')) {
      try {
        await api.delete(`income/${id}/`);
        toast.success('Income deleted successfully.');
        fetchIncomes();
      } catch (error) {
        toast.error('Failed to delete income.');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white">Income Logs</h2>
          <p className="text-slate-400 text-sm mt-1">Manage and audit your salary, investments, and other cash inflows.</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-emerald-600 hover:bg-emerald-500 text-slate-100 font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-lg hover:shadow-emerald-600/20 transition-all cursor-pointer"
        >
          <Plus className="h-5 w-5" />
          Add Income
        </button>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all"
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div>
          <select
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <input
            type="date"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div>
          <input
            type="date"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div>
          <select
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
            value={ordering}
            onChange={(e) => setOrdering(e.target.value)}
          >
            <option value="-date">Date (Newest)</option>
            <option value="date">Date (Oldest)</option>
            <option value="-amount">Amount (High to Low)</option>
            <option value="amount">Amount (Low to High)</option>
          </select>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400 font-medium text-xs bg-slate-800/50">
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Title</th>
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">Notes</th>
                <th className="py-4 px-6 text-right">Amount</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    <div className="h-6 w-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  </td>
                </tr>
              ) : incomes.length > 0 ? (
                incomes.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="py-4 px-6 text-slate-400 font-mono text-xs">{inc.date}</td>
                    <td className="py-4 px-6 font-semibold text-slate-200">{inc.title}</td>
                    <td className="py-4 px-6 text-slate-400 text-xs">
                      <span className="bg-slate-900 px-2.5 py-1 rounded-md border border-slate-700">{inc.category.name}</span>
                    </td>
                    <td className="py-4 px-6 text-slate-400 max-w-xs truncate">{inc.notes || '—'}</td>
                    <td className="py-4 px-6 text-right font-bold text-emerald-400">${parseFloat(inc.amount).toFixed(2)}</td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => openEditModal(inc)}
                          className="p-1.5 text-slate-400 hover:text-slate-100 bg-slate-900 rounded border border-slate-700 hover:border-slate-600 transition-all cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(inc.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 bg-slate-900 rounded border border-slate-700 hover:border-rose-500/30 transition-all cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">No income records found. Click "Add Income" to create one.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl relative">
            <h3 className="text-xl font-bold text-slate-100 mb-6">{editingItem ? 'Edit Income' : 'Add Income'}</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  placeholder="Monthly Salary"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">Amount ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  placeholder="2500.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Category *</label>
                  <select
                    className="w-full bg-slate-850 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                    value={categorySelect}
                    onChange={(e) => setCategorySelect(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">Notes</label>
                <textarea
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 h-20 resize-none"
                  placeholder="Optional transaction details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-slate-100 bg-slate-850 hover:bg-slate-800 border border-slate-700 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-slate-100 bg-emerald-600 hover:bg-emerald-500 rounded-lg hover:shadow-lg transition-all cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Incomes;
