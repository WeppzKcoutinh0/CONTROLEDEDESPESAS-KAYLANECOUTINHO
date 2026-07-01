import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Auth() {
  const [modo, setModo] = useState('entrar') // 'entrar' | 'criar'
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    setAviso('')
    setCarregando(true)
    try {
      if (modo === 'entrar') {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({ email, password: senha })
        if (error) throw error
        setAviso('Conta criada! Verifique seu e-mail para confirmar o acesso, depois entre normalmente.')
      }
    } catch (err) {
      setErro(traduzErro(err.message))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="auth-tela">
      <div className="auth-card">
        <div className="auth-brasao">✦</div>
        <h1>Controle de Despesas</h1>
        <p className="auth-sub">Seu livro-caixa mensal, sempre em dia.</p>

        <form onSubmit={enviar} className="auth-form">
          <label>
            E-mail
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@email.com"
            />
          </label>
          <label>
            Senha
            <input
              type="password"
              required
              minLength={6}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="mínimo 6 caracteres"
            />
          </label>

          {erro && <div className="auth-erro">{erro}</div>}
          {aviso && <div className="auth-aviso">{aviso}</div>}

          <button type="submit" disabled={carregando}>
            {carregando ? 'Um instante…' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>

        <button
          className="auth-trocar"
          onClick={() => {
            setModo(modo === 'entrar' ? 'criar' : 'entrar')
            setErro('')
            setAviso('')
          }}
        >
          {modo === 'entrar' ? 'Ainda não tem conta? Criar uma' : 'Já tem conta? Entrar'}
        </button>
      </div>
    </div>
  )
}

function traduzErro(msg) {
  if (msg?.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (msg?.includes('User already registered')) return 'Este e-mail já tem conta. Tente entrar.'
  return msg
}
