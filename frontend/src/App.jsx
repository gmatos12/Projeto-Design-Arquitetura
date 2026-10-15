import { useState } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import Clientes from './components/Clientes';
import Servicos from './components/Servicos';
import Login from './components/Login';
import Veiculos from './components/Veiculos';
import Mecanicos from './components/Mecanicos';
import ServicosDisponiveis from './components/ServicosDisponiveis';

function App() {
  const [abaAtiva, setAbaAtiva] = useState('inicio');
  const [autenticado, setAutenticado] = useState(false);

  if (!autenticado) {
    return <Login aoLogar={() => setAutenticado(true)} />;
  }

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="sidebar-logo">MECÂNICA DOS PATETAS</div>
        <ul className="sidebar-menu">
          <li className={abaAtiva === 'inicio' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('inicio')}> Início</li>
          <li className={abaAtiva === 'clientes' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('clientes')}> Clientes</li>
          <li className={abaAtiva === 'servicos' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('servicos')}> Agendar Serviços</li>
          <li className={abaAtiva === 'veiculos' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('veiculos')}> Veículos</li>
          <li className={abaAtiva === 'mecanicos' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('mecanicos')}>Mecânicos</li>
          <li className={abaAtiva === 'servicos-disponiveis' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('servicos-disponiveis')}>Serviços Disponíveis</li>
        </ul>
      </aside>

      <main className="main-content">
        {/* Topbar atualizada com flexbox para empurrar o botão para a direita */}
        <header className="topbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px' }}>
          <span className="topbar-title">Painel de Controle Principal</span>
          
          <button 
            onClick={() => setAutenticado(false)}
            style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', transition: '0.2s' }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#c82333'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#dc3545'}
          >
             Sair
          </button>
        </header>

        <div className="content-body">
          {abaAtiva === 'inicio' && <Dashboard />}
          {abaAtiva === 'clientes' && <Clientes />}
          {abaAtiva === 'servicos' && <Servicos />}
          {abaAtiva === 'veiculos' && <Veiculos />}
          {abaAtiva === 'mecanicos' && <Mecanicos />}
          {abaAtiva === 'servicos-disponiveis' && <ServicosDisponiveis />}
        </div>
      </main>
    </div>
  );
}

export default App;