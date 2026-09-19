import { useState } from 'react';
import './Login.css';

function Login({ aoLogar }) {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    
    if (usuario === 'admin' && senha === 'oficina123') {
      aoLogar();
    } else {
      setErro('Usuário ou senha incorretos!');
    }
  };

  return (
    <div className="login-container">
      {/* autoComplete="off" no formulário */}
      <form className="login-form" onSubmit={handleLogin} autoComplete="off">
        <div className="login-logo"> Mecânica dos Patetas</div>
        <p className="login-subtitle">Acesso restrito para funcionários</p>
        
        <div className="login-input-group">
          <label>Usuário</label>
          <input 
            type="text" 
            className="login-input"
            placeholder="Digite seu usuário"
            value={usuario} 
            onChange={(e) => setUsuario(e.target.value)} 
            autoComplete="off" /* Bloqueia preenchimento automático aqui */
          />
        </div>

        <div className="login-input-group">
          <label>Senha</label>
          <input 
            type="password" 
            className="login-input"
            placeholder="Digite sua senha"
            value={senha} 
            onChange={(e) => setSenha(e.target.value)} 
            autoComplete="new-password" /* É este comando que desativa o gerador de senhas do Opera */
          />
        </div>

        {erro && <div className="login-error">{erro}</div>}

        <button type="submit" className="login-button">
          Entrar no Sistema
        </button>
      </form>
    </div>
  );
}

export default Login;