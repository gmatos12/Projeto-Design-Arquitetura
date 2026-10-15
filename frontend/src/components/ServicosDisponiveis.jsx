import { useEffect, useState } from 'react';
import './ServicosDisponiveis.css';

const API_URL = 'http://localhost:3000/api/servicos';

function ServicosDisponiveis() {
  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const carregarServicos = async () => {
      try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
          throw new Error('Erro ao consultar serviços.');
        }

        const dados = await resposta.json();
        setServicos(dados);
      } catch (error) {
        console.error('Erro ao carregar serviços:', error);
        setErro('Não foi possível carregar os serviços disponíveis.');
      } finally {
        setCarregando(false);
      }
    };

    carregarServicos();
  }, []);

  const formatarPreco = (preco) => {
    return Number(preco).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  };

  return (
    <div className="panel-box">
      <h2 className="servicos-disponiveis-titulo">
        Serviços Disponíveis
      </h2>

      <p className="servicos-disponiveis-descricao">
        Consulte os serviços oferecidos pela oficina e seus respectivos preços.
      </p>

      {carregando && (
        <p className="servicos-disponiveis-aviso">
          Carregando serviços...
        </p>
      )}

      {erro && (
        <div className="servicos-disponiveis-erro">
          {erro}
        </div>
      )}

      {!carregando && !erro && (
        <div className="servicos-disponiveis-lista">
          {servicos.length === 0 ? (
            <p className="servicos-disponiveis-aviso">
              Nenhum serviço disponível no momento.
            </p>
          ) : (
            servicos.map((servico) => (
              <div
                key={servico.id}
                className="servicos-disponiveis-item"
              >
                <div className="servicos-disponiveis-info">
                  <strong>{servico.nome}</strong>
                  <span>Código: {servico.id}</span>
                </div>

                <span className="servicos-disponiveis-preco">
                  {formatarPreco(servico.preco)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default ServicosDisponiveis;