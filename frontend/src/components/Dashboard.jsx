import './Dashboard.css';

function Dashboard() {
  return (
    <>
      <div className="cards-grid">
        <div className="card-metric" style={{ borderColor: '#3498db' }}>
          <h3>O.S. EM ANDAMENTO</h3>
          <p>09</p>
        </div>
        <div className="card-metric" style={{ borderColor: '#2ecc71' }}>
          <h3>MECÂNICOS DISPONÍVEIS</h3>
          <p>04</p>
        </div>
        <div className="card-metric" style={{ borderColor: '#e67e22' }}>
          <h3>AGUARDANDO PEÇAS</h3>
          <p>02</p>
        </div>
        <div className="card-metric" style={{ borderColor: '#95a5a6' }}>
          <h3>SERVIÇOS PARA HOJE</h3>
          <p>03</p>
        </div>
      </div>

      <div className="panel-box">
        <h2>Visão Geral do Sistema</h2>
        <p className="panel-text">
          Utilize o menu lateral para gerenciar os clientes e agendar os serviços da oficina.
        </p>
      </div>
    </>
  );
}

export default Dashboard;