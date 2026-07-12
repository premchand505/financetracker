import React, { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FileSpreadsheet, FileText } from 'lucide-react';

const ReportsPage = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (format) => {
    setDownloading(true);
    try {
      const params = { export: format };
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;

      const response = await api.get('reports/', {
        params,
        responseType: 'blob',
      });

      const blob = new Blob([response.data], {
        type: format === 'pdf' ? 'application/pdf' : 'text/csv',
      });
      const fileUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = fileUrl;
      link.setAttribute('download', `finance_report_${startDate || 'all'}_to_${endDate || 'all'}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      toast.success(`${format.toUpperCase()} report downloaded successfully!`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate report file.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white">Reports & Export</h2>
        <p className="text-slate-400 text-sm mt-1">Configure date ranges and download spreadsheets or printable PDF tables.</p>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl space-y-6">
        <h3 className="text-lg font-semibold text-slate-100 border-b border-slate-700 pb-3">Report Configurations</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">Start Date (Optional)</label>
            <input
              type="date"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <p className="text-xs text-slate-500 mt-1.5">Leave blank to export transactions from the beginning.</p>
          </div>
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">End Date (Optional)</label>
            <input
              type="date"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <p className="text-xs text-slate-500 mt-1.5">Leave blank to export transactions up to the latest log.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-700/50">
          <button
            onClick={() => handleDownload('csv')}
            disabled={downloading}
            className="flex items-center justify-center gap-3 bg-slate-900 hover:bg-slate-700 border border-slate-700 text-slate-100 py-4 px-6 rounded-xl font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg"
          >
            <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
            <span>Export CSV Spreadsheet</span>
          </button>
          
          <button
            onClick={() => handleDownload('pdf')}
            disabled={downloading}
            className="flex items-center justify-center gap-3 bg-slate-900 hover:bg-slate-700 border border-slate-700 text-slate-100 py-4 px-6 rounded-xl font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg"
          >
            <FileText className="h-5 w-5 text-rose-400" />
            <span>Export PDF Printable</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
