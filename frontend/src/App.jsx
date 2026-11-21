import { useState } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import Clientes from './components/Clientes';
import Servicos from './components/Servicos';
import Login from './components/Login';
import Veiculos from './components/Veiculos';
import Mecanicos from './components/Mecanicos';
import ServicosFinalizados from './components/ServicosFinalizados';
import CatalogoServicos from './components/CatalogoServicos';
import OrdensServico from './components/OrdensServico';

function App() {
  const [abaAtiva, setAbaAtiva] = useState('inicio');
  const [autenticado, setAutenticado] = useState(false);

  if (!autenticado) {
    return <Login aoLogar={() => setAutenticado(true)} />;
  }

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="sidebar-logo">AutoTech Garage</div>
        <ul className="sidebar-menu">
          <li className={abaAtiva === 'inicio' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('inicio')}> Início</li>
          <li className={abaAtiva === 'clientes' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('clientes')}> Clientes</li>
          <li className={abaAtiva === 'servicos' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('servicos')}> Agendar Serviços</li>
          <li className={abaAtiva === 'ordens' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('ordens')}>Ordens de Serviço</li>
          <li className={abaAtiva === 'veiculos' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('veiculos')}> Veículos</li>
          <li className={abaAtiva === 'mecanicos' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('mecanicos')}>Mecânicos</li>
          <li className={abaAtiva === 'catalogo' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('catalogo')}>Catálogo de Serviços</li>
          <li className={abaAtiva === 'finalizados' ? 'sidebar-item ativo' : 'sidebar-item'} onClick={() => setAbaAtiva('finalizados')}>Serviços Finalizados</li>
        </ul>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span className="topbar-title">Painel de Controle Principal</span>

          <button
            className="logout-button"
            onClick={() => setAutenticado(false)}
          >
            Sair
          </button>
        </header>

        <div className="content-body">
          {abaAtiva === 'inicio' && <Dashboard />}
          {abaAtiva === 'clientes' && <Clientes />}
          {abaAtiva === 'servicos' && <Servicos />}
          {abaAtiva === 'ordens' && <OrdensServico />}
          {abaAtiva === 'veiculos' && <Veiculos />}
          {abaAtiva === 'mecanicos' && <Mecanicos />}
          {abaAtiva === 'catalogo' && <CatalogoServicos />}
          {abaAtiva === 'finalizados' && <ServicosFinalizados />}
        </div>
      </main>
    </div>
  );
}

export default App;