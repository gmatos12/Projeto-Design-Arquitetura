import { useState } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import Clientes from './components/Clientes';
import Servicos from './components/Servicos';

function App() {
  const [abaAtiva, setAbaAtiva] = useState('inicio');

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="sidebar-logo">MECÂNICA DOS PATETAS</div>
        <ul className="sidebar-menu">
          <li className={abaAtiva === 'inicio' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('inicio')}>📊 Início</li>
          <li className={abaAtiva === 'clientes' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('clientes')}>👤 Clientes</li>
          <li className={abaAtiva === 'servicos' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('servicos')}>🔧 Agendar Serviços</li>
        </ul>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span className="topbar-title">Painel de Controle Principal</span>
          <span>Funcionário: <strong>Admin</strong></span>
        </header>

        <div className="content-body">
          {abaAtiva === 'inicio' && <Dashboard />}
          {abaAtiva === 'clientes' && <Clientes />}
          {abaAtiva === 'servicos' && <Servicos />}
        </div>
      </main>
    </div>
  );
}

export default App;