import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const PasteView = () => {
  const { id } = useParams();
  const [paste, setPaste] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchPaste = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL;
        if (!API_URL) throw new Error("VITE_API_URL is not defined");
        const response = await axios.get(`${API_URL}/${id}`);
        setPaste(response.data);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setError("This paste not found or has expired.");
        } else {
          setError("Failed to load paste.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPaste();
  }, [id]);

  const handleCopy = () => {
    if (paste) {
      navigator.clipboard.writeText(paste.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  if (error) return (
    <div className="text-center p-12 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
      <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4">Unavailable</h2>
      <p className="text-zinc-700 dark:text-zinc-300 mb-6">{error}</p>
      <Link to="/" className="text-blue-600 hover:underline">Create a new paste</Link>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-4 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800">
        <div className="text-sm text-zinc-500">
            {/* Show remaining views if it exists in response */}
            {paste.remaining_views !== null && paste.remaining_views !== undefined && (
                <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                    {paste.remaining_views} views left
                </span>
            )}
             {/* Show Expires At if needed, maybe simpler is better */}
             {paste.expires_at && (
                <span className="ml-2 text-xs text-zinc-400">
                    Expires: {new Date(paste.expires_at).toLocaleString()}
                </span>
             )}
        </div>
        <div className="flex gap-3">
             <button 
                onClick={handleCopy}
                className="text-sm px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-md transition-colors"
             >
                {copied ? 'Copied!' : 'Copy Text'}
             </button>
             <Link to="/" className="text-sm px-3 py-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors">
                New Paste
             </Link>
        </div>
      </div>
      <div className="relative">
        <pre className="w-full p-6 rounded-xl bg-zinc-950 text-zinc-100 font-mono text-sm leading-relaxed overflow-x-auto whitespace-pre-wrap border border-zinc-800 shadow-inner">
            {paste.content}
        </pre>
      </div>
    </div>
  );
};

export default PasteView;
