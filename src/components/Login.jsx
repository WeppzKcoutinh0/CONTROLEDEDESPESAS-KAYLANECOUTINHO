import { useState } from 'react'
import { TrendingDown, User, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'

const USUARIO_VALIDO = import.meta.env.VITE_LOGIN_USUARIO
const SENHA_VALIDA = import.meta.env.VITE_LOGIN_SENHA

export default function Login({ onEntrar }) {
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [verificando, setVerificando] = useState(false)

  function enviar(e) {
    e.preventDefault()
    setErro('')
    setVerificando(true)

    setTimeout(() => {
      if (usuario.trim() === USUARIO_VALIDO?.trim() && senha.trim() === SENHA_VALIDA?.trim()) {
        onEntrar()
      } else {
        setErro('Usuário ou senha incorretos.')
        setVerificando(false)
      }
    }, 350)
  }

  return (
    <div className="login-tela">
      <div className="login-card">
        <span className="login-selo">
          <TrendingDown size={22} />
        </span>
        <h1>Controle de Despesas</h1>
        <p className="login-sub">Acesso restrito. Entre com suas credenciais.</p>

        <form onSubmit={enviar} className="login-form">
          <label>
            Usuário
            <div className="login-campo">
              <User size={16} className="login-campo-icone" />
              <input
                autoFocus
                required
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="Seu usuário"
                autoComplete="username"
              />
            </div>
          </label>

          <label>
            Senha
            <div className="login-campo">
              <Lock size={16} className="login-campo-icone" />
              <input
                type={mostrarSenha ? 'text' : 'password'}
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Sua senha"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="login-campo-olho"
                onClick={() => setMostrarSenha((v) => !v)}
                tabIndex={-1}
                title={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {erro && <div className="login-erro">{erro}</div>}

          <button type="submit" className="login-botao" disabled={verificando}>
            {verificando ? 'Verificando…' : (
              <>
                Entrar <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
