import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PasteForm from './components/PasteForm';
import PasteView from './components/PasteView';

function App() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 transition-colors duration-200">
      
      {/* Navbar */}
        <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              <a href="/">DisapperText</a>
            </h1>
            <a 
                href="https://github.com/StartYourDay/DisapperText" 
                target="_blank" 
                rel="noreferrer"
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
                GitHub
            </a>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-5xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<PasteForm />} />
            {/* Strict Requirement: /p/:id for viewing */}
            <Route path="/p/:id" element={<PasteView />} />
          </Routes>
        </main>
        
        <footer className="text-center py-8 text-zinc-400 text-sm">
            <p>Pastebin-Lite implementation for Aganitha</p>
        </footer>
      </div>
  );
}

export default App;
