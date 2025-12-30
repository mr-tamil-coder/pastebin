import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const PasteForm = () => {
  const [content, setContent] = useState('');
  // Expiration Time in MINUTES
  const [expirationTime, setExpirationTime] = useState(0); 
  // View Limit
  const [viewLimit, setViewLimit] = useState(0); 
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      if (!API_URL) throw new Error("VITE_API_URL is not defined");
      
      // Strict API Payload
      const payload = {
        content,
      };

      // Convert minutes to ttl_seconds
      if (parseInt(expirationTime) > 0) {
        payload.ttl_seconds = parseInt(expirationTime) * 60;
      }

      if (parseInt(viewLimit) > 0) {
        payload.max_views = parseInt(viewLimit);
      }

      const response = await axios.post(API_URL, payload);

      if (response.data.id) {
        // Navigate to /p/:id as per requirements
        navigate(`/p/${response.data.id}`);
      }
    } catch (error) {
      console.error("Error creating paste:", error);
      alert("Failed to create paste!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white dark:bg-zinc-900 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-2xl font-bold mb-6 text-zinc-900 dark:text-zinc-100">New Paste</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Content Area */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-64 p-4 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm resize-none transition-all"
            placeholder="Paste your text here..."
            required
          />
        </div>
        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Expire After (Minutes)</label>
            <input
              type="number"
              min="0"
              value={expirationTime}
              onChange={(e) => setExpirationTime(e.target.value)}
              className="w-full p-2 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="0 for Never"
            />
            <p className="text-xs text-zinc-500 mt-1">Leave 0 or empty for never expire.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Expire After (Views)</label>
            <input
              type="number"
              min="0"
              value={viewLimit}
              onChange={(e) => setViewLimit(e.target.value)}
              className="w-full p-2 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="0 for Unlimited"
            />
             <p className="text-xs text-zinc-500 mt-1">Leave 0 or empty for unlimited views.</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating...' : 'Create Paste'}
        </button>
      </form>
    </div>
  );
};

export default PasteForm;
