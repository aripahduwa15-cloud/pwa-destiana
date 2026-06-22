import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('pwa-todos');
    return saved ? JSON.parse(saved) : [
      { id: 1, text: 'Belajar membuat PWA', done: true },
      { id: 2, text: 'Deploy ke Netlify', done: false },
      { id: 3, text: 'Install ke homescreen', done: false },
    ];
  });
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('pwa-todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (!inputText.trim()) return;
    setTodos([...todos, { id: Date.now(), text: inputText.trim(), done: false }]);
    setInputText('');
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addTodo();
  };

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setIsInstalled(true);
    setInstallPrompt(null);
  };

  const completedCount = todos.filter(t => t.done).length;

  return (
    <div className="app">
      <header className="header">
        <div className="header-top">
          <h1 className="app-title">📱 TaskApp</h1>
          <span className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
            {isOnline ? '🟢 Online' : '🔴 Offline'}
          </span>
        </div>
        <p className="app-subtitle">Kelola tugas harianmu dengan mudah, cepat, dan offline ready 🚀</p>
        {!isInstalled && installPrompt && (
          <button className="install-btn" onClick={handleInstall}>
            ⬇️ Install App ke Perangkat
          </button>
        )}
        {isInstalled && (
          <div className="installed-badge">✅ App sudah ter-install!</div>
        )}
      </header>

      <section className="features-section">
        <div className="feature-card">
          <span className="feature-icon">📦</span>
          <span className="feature-label">Offline Ready</span>
        </div>
        <div className="feature-card">
          <span className="feature-icon">💾</span>
          <span className="feature-label">Data Tersimpan</span>
        </div>
        <div className="feature-card">
          <span className="feature-icon">📲</span>
          <span className="feature-label">Bisa Di-install</span>
        </div>
      </section>

      <main className="main-content">
        <div className="todo-header">
          <h2 className="section-title">Daftar Tugas</h2>
          <span className="todo-count">{completedCount}/{todos.length} selesai</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill"
            style={{ width: todos.length ? `${(completedCount / todos.length) * 100}%` : '0%' }}
          />
        </div>
        <div className="input-row">
          <input
            type="text"
            className="todo-input"
            placeholder="Tambah tugas baru..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="add-btn" onClick={addTodo}>Tambah</button>
        </div>
        <ul className="todo-list">
          {todos.length === 0 && (
            <li className="empty-state"><span>🎉 Semua tugas selesai!</span></li>
          )}
          {todos.map((todo) => (
            <li key={todo.id} className={`todo-item ${todo.done ? 'done' : ''}`}>
              <button className="check-btn" onClick={() => toggleTodo(todo.id)}>
                {todo.done ? '✅' : '⬜'}
              </button>
              <span className="todo-text">{todo.text}</span>
              <button className="delete-btn" onClick={() => deleteTodo(todo.id)}>🗑️</button>
            </li>
          ))}
        </ul>
      </main>

      <footer className="footer">
        <p>Dibuat dengan React + PWA ✨</p>
        <p className="footer-hint">Data tersimpan otomatis, bahkan saat offline!</p>
      </footer>
    </div>
  );
}

export default App;