import './Dashboard.css';

function Dashboard() {
  return (
    <>
      <div className="cards-grid">
        <div className="card-metric" style={{ borderColor: '#3498db' }}>
          <h3>O.S. EM ANDAMENTO</h3>
          <p>05</p>
        </div>
        <div className="card-metric" style={{ borderColor: '#2ecc71' }}>
          <h3>O.S. ENTREGUES ESTE MÊS</h3>
          <p>12</p>
        </div>
        <div className="card-metric" style={{ borderColor: '#e67e22' }}>
          <h3>AGUARDANDO PEÇAS</h3>
          <p>02</p>
        </div>
        <div className="card-metric" style={{ borderColor: '#95a5a6' }}>
          <h3>PREVISÃO PARA HOJE</h3>
          <p>03</p>
        </div>
      </div>

      <div className="panel-box">
        <h2>Visão Geral do Sistema</h2>
        <p className="panel-text">
          Utilize o menu lateral para gerenciar os clientes e acompanhar os serviços agendados da oficina.
        </p>
      </div>
    </>
  );
}

export default Dashboard;