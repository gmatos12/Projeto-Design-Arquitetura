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
import logo from './assets/logo.jpg';

function App() {
  const [abaAtiva, setAbaAtiva] = useState('inicio');
  const [autenticado, setAutenticado] = useState(false);
  const dataHoje = new Date().toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long'
  });

  if (!autenticado) {
    return <Login aoLogar={() => setAutenticado(true)} />;
  }

  const itensMenu = [
    {
      id: 'inicio',
      rotulo: 'Visão Geral',
      subtitulo: 'Resumo dos atendimentos e da rotina da oficina',
      icone: 'inicio'
    },
    {
      id: 'servicos',
      rotulo: 'Agenda e Horários',
      subtitulo: 'Organize os agendamentos e horários da oficina',
      icone: 'agenda'
    },
    {
      id: 'ordens',
      rotulo: 'Ordens de Serviço',
      subtitulo: 'Atendimentos registrados pela oficina',
      icone: 'ordens'
    },
    {
      id: 'clientes',
      rotulo: 'Clientes',
      subtitulo: 'Consulte e gerencie os clientes da oficina',
      icone: 'clientes'
    },
    {
      id: 'veiculos',
      rotulo: 'Veículos',
      subtitulo: 'Consulte e gerencie os veículos cadastrados',
      icone: 'veiculos'
    },
    {
      id: 'catalogo',
      rotulo: 'Catálogo de Serviços',
      subtitulo: 'Gerencie os serviços oferecidos pela oficina',
      icone: 'catalogo'
    },
    {
      id: 'mecanicos',
      rotulo: 'Mecânicos',
      subtitulo: 'Consulte e gerencie a equipe da oficina',
      icone: 'mecanicos'
    },
    {
      id: 'finalizados',
      rotulo: 'Serviços Finalizados',
      subtitulo: 'Consulte o histórico de serviços concluídos',
      icone: 'finalizados'
    }
  ];
  const paginaAtiva = itensMenu.find(item => item.id === abaAtiva);

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img className="sidebar-logo-imagem" src={logo} alt="" />
          <span className="sidebar-logo-texto">
            <strong>OficinaPro</strong>
            <span>Gestão de Oficina</span>
          </span>
        </div>
        <ul className="sidebar-menu">
          {itensMenu.map(item => (
            <li key={item.id}>
              <button
                type="button"
                className={abaAtiva === item.id ? 'sidebar-item ativo' : 'sidebar-item'}
                onClick={() => setAbaAtiva(item.id)}
                aria-current={abaAtiva === item.id ? 'page' : undefined}
              >
                <svg className="sidebar-item-icone" aria-hidden="true" viewBox="0 0 24 24">
                  {item.icone === 'inicio' && <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>}
                  {item.icone === 'agenda' && <><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M8 3v6M16 3v6M4 10h16" /></>}
                  {item.icone === 'ordens' && <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3.5 17.5a2.1 2.1 0 0 0 3 3l4.8-4.8a5 5 0 0 0 6.4-6.4l-3.1 3.1-3.2-3.2 3.3-2.9Z" />}
                  {item.icone === 'clientes' && <><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20" /><circle cx="9.5" cy="7" r="4" /><path d="M17 11a4 4 0 0 0 0-8M21 20v-1.5a4 4 0 0 0-3-3.9" /></>}
                  {item.icone === 'veiculos' && <><path d="m3 13 1.5-5h13l3 5v5h-2a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H3v-5Z" /><path d="M5 13h14M7 8l1-3h8l2 3" /></>}
                  {item.icone === 'catalogo' && <><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" /><path d="m3 12 9 4.5 9-4.5M3 16.5l9 4.5 9-4.5" /></>}
                  {item.icone === 'mecanicos' && <><circle cx="9" cy="7" r="4" /><path d="M3 21v-2a6 6 0 0 1 11-3.2M16 18l2 2 4-5" /></>}
                  {item.icone === 'finalizados' && <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5h6M8 11h8M8 15h4l2 2 4-4" /></>}
                </svg>
                <span>{item.rotulo}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span className="topbar-title">Hoje, {dataHoje}</span>

          <button
            className="logout-button"
            onClick={() => setAutenticado(false)}
          >
            Sair
          </button>
        </header>

        <div className="content-body">
          {abaAtiva !== 'ordens' && (
            <header className="page-heading">
              <h1>{paginaAtiva.rotulo}</h1>
              <p>{paginaAtiva.subtitulo}</p>
            </header>
          )}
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