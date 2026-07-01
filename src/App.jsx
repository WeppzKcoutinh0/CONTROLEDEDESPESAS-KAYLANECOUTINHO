import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays, Calendar, X, TrendingDown, LogOut } from 'lucide-react'
import { supabase } from './supabaseClient'
import Login from './components/Login'
import MonthBoard from './components/MonthBoard'
import MonthCards from './components/MonthCards'
import ExpenseModal from './components/ExpenseModal'
import { MESES } from './lib/helpers'

const ANO_INICIAL = new Date().getFullYear()
const MES_INICIAL = new Date().getMonth() + 1
const CHAVE_SESSAO = 'controle-despesas:autenticado'

export default function App() {
  const [autenticado, setAutenticado] = useState(
    () => localStorage.getItem(CHAVE_SESSAO) === 'true'
  )
  const [ano, setAno] = useState(ANO_INICIAL)
  const [mes, setMes] = useState(MES_INICIAL)
  const [aba, setAba] = useState('mes') // 'mes' | 'calendario'
  const [todasDespesas, setTodasDespesas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroConexao, setErroConexao] = useState('')
  const [modalAberto, setModalAberto] = useState(false)
  const [despesaEditando, setDespesaEditando] = useState(null)
  const [relatorioAberto, setRelatorioAberto] = useState(false)
  const [sidebarAberta, setSidebarAberta] = useState(() => window.innerWidth > 900)

  useEffect(() => {
    if (autenticado) carregarTudo()
  }, [autenticado])

  function entrar() {
    localStorage.setItem(CHAVE_SESSAO, 'true')
    setAutenticado(true)
  }

  function sair() {
    localStorage.removeItem(CHAVE_SESSAO)
    setAutenticado(false)
  }

  async function carregarTudo() {
    setCarregando(true)
    setErroConexao('')
    const { data, error } = await supabase
      .from('despesas')
      .select('*')
      .order('vencimento', { ascending: true })
    if (error) setErroConexao(error.message)
    else setTodasDespesas(data ?? [])
    setCarregando(false)
  }

  const despesasDoMes = useMemo(
    () => todasDespesas.filter((d) => d.ano === ano && d.mes === mes),
    [todasDespesas, ano, mes]
  )

  const despesasMesAnterior = useMemo(() => {
    const mesAnt = mes === 1 ? 12 : mes - 1
    const anoAnt = mes === 1 ? ano - 1 : ano
    return todasDespesas.filter((d) => d.ano === anoAnt && d.mes === mesAnt)
  }, [todasDespesas, mes, ano])

  async function salvarDespesa(dados) {
    if (dados.id) {
      const { error } = await supabase
        .from('despesas')
        .update({
          descricao: dados.descricao,
          categoria: dados.categoria,
          vencimento: dados.vencimento,
          valor: dados.valor,
          pago: dados.pago,
        })
        .eq('id', dados.id)
      if (error) return alert('Erro ao salvar: ' + error.message)
    } else {
      const { error } = await supabase.from('despesas').insert({
        ano: dados.ano,
        mes: dados.mes,
        descricao: dados.descricao,
        categoria: dados.categoria,
        vencimento: dados.vencimento,
        valor: dados.valor,
        pago: dados.pago,
      })
      if (error) return alert('Erro ao salvar: ' + error.message)
    }
    setModalAberto(false)
    setDespesaEditando(null)
    carregarTudo()
  }

  async function excluirDespesa(id) {
    if (!confirm('Excluir esta conta?')) return
    const { error } = await supabase.from('despesas').delete().eq('id', id)
    if (error) return alert('Erro ao excluir: ' + error.message)
    setModalAberto(false)
    setDespesaEditando(null)
    carregarTudo()
  }

  async function alternarPago(despesa) {
    const { error } = await supabase
      .from('despesas')
      .update({ pago: !despesa.pago })
      .eq('id', despesa.id)
    if (error) return alert('Erro ao atualizar: ' + error.message)
    carregarTudo()
  }

  async function duplicarMesAnterior() {
    if (despesasMesAnterior.length === 0) return
    const novas = despesasMesAnterior.map((d) => {
      const dia = d.vencimento ? d.vencimento.slice(8, 10) : '05'
      return {
        ano,
        mes,
        descricao: d.descricao,
        categoria: d.categoria,
        vencimento: `${ano}-${String(mes).padStart(2, '0')}-${dia}`,
        valor: d.valor,
        pago: false,
      }
    })
    const { error } = await supabase.from('despesas').insert(novas)
    if (error) return alert('Erro ao duplicar: ' + error.message)
    carregarTudo()
  }

  function abrirMes(anoAlvo, mesAlvo) {
    setAno(anoAlvo)
    setMes(mesAlvo)
    setRelatorioAberto(true)
  }

  function selecionarAba(novaAba) {
    setAba(novaAba)
    if (window.innerWidth <= 900) setSidebarAberta(false)
  }

  function mudarMes(delta) {
    let novoMes = mes + delta
    let novoAno = ano
    if (novoMes > 12) { novoMes = 1; novoAno += 1 }
    if (novoMes < 1) { novoMes = 12; novoAno -= 1 }
    setMes(novoMes)
    setAno(novoAno)
  }

  if (!autenticado) {
    return <Login onEntrar={entrar} />
  }

  return (
    <div className="app-layout">
      <header className="mobile-topbar">
        <button
          className="topo-selo"
          onClick={() => setSidebarAberta((v) => !v)}
          title={sidebarAberta ? 'Fechar menu' : 'Abrir menu'}
        >
          <TrendingDown size={18} />
        </button>
        <span className="mobile-topbar-titulo">Controle de Despesas</span>
      </header>

      {sidebarAberta && <div className="sidebar-backdrop" onClick={() => setSidebarAberta(false)} />}

      <aside className={`sidebar ${sidebarAberta ? '' : 'sidebar-fechada'}`}>
        <div className="sidebar-marca">
          <button
            className="topo-selo"
            onClick={() => setSidebarAberta((v) => !v)}
            title={sidebarAberta ? 'Recolher menu' : 'Expandir menu'}
          >
            <TrendingDown size={18} />
          </button>
          <div className="sidebar-marca-texto">
            <h1>Controle de Despesas</h1>
            <button className="sidebar-sair" onClick={sair} title="Sair">
              <span className="topo-email">{import.meta.env.VITE_LOGIN_USUARIO}</span>
              <LogOut size={12} />
            </button>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button className={`sidebar-nav-item ${aba === 'mes' ? 'ativo' : ''}`} onClick={() => selecionarAba('mes')} title="Cadastro de Contas do Mês">
            <span className="sidebar-nav-icone"><CalendarDays size={17} /></span>
            <span>Cadastro de Contas do Mês</span>
          </button>
          <button className={`sidebar-nav-item ${aba === 'calendario' ? 'ativo' : ''}`} onClick={() => selecionarAba('calendario')} title="Calendário">
            <span className="sidebar-nav-icone"><Calendar size={17} /></span>
            <span>Calendário</span>
          </button>
        </nav>
      </aside>

      <main className="conteudo-principal">
        {erroConexao && (
          <div className="aviso-conexao">
            Não consegui falar com o Supabase: {erroConexao}. Confira o arquivo <code>.env</code>
            (URL e chave do seu projeto) e se o <code>schema.sql</code> já foi rodado lá no Supabase.
          </div>
        )}

        {aba === 'mes' && (
          <>
            <div className="navegador-mes">
              <button className="btn-icone" onClick={() => mudarMes(-1)}><ChevronLeft /></button>
              <div className="navegador-titulo">
                <span className="navegador-mes-nome">{MESES[mes - 1]}</span>
                <span className="navegador-ano">{ano}</span>
              </div>
              <button className="btn-icone" onClick={() => mudarMes(1)}><ChevronRight /></button>
            </div>

            <MonthBoard
              despesas={despesasDoMes}
              carregando={carregando}
              temMesAnterior={despesasMesAnterior.length > 0}
              onNova={() => { setDespesaEditando(null); setModalAberto(true) }}
              onEditar={(d) => { setDespesaEditando(d); setModalAberto(true) }}
              onTogglePago={alternarPago}
              onDuplicar={duplicarMesAnterior}
            />
          </>
        )}

        {aba === 'calendario' && (
          <>
            <MonthCards todasDespesas={todasDespesas} onAbrirMes={abrirMes} />

            {relatorioAberto && (
              <div className="relatorio-overlay" onClick={() => setRelatorioAberto(false)}>
                <div className="relatorio-vidro" onClick={(e) => e.stopPropagation()}>
                  <div className="relatorio-vidro-cabecalho">
                    <button className="btn-icone" onClick={() => mudarMes(-1)}><ChevronLeft /></button>
                    <div className="relatorio-vidro-titulo">
                      <strong>{MESES[mes - 1]}</strong>
                      <span>{ano}</span>
                    </div>
                    <button className="btn-icone" onClick={() => mudarMes(1)}><ChevronRight /></button>
                    <button className="btn-icone relatorio-vidro-fechar" onClick={() => setRelatorioAberto(false)}>
                      <X size={18} />
                    </button>
                  </div>

                  <MonthBoard
                    despesas={despesasDoMes}
                    carregando={carregando}
                    temMesAnterior={despesasMesAnterior.length > 0}
                    onNova={() => { setDespesaEditando(null); setModalAberto(true) }}
                    onEditar={(d) => { setDespesaEditando(d); setModalAberto(true) }}
                    onTogglePago={alternarPago}
                    onDuplicar={duplicarMesAnterior}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {modalAberto && (
          <ExpenseModal
            despesa={despesaEditando}
            ano={ano}
            mes={mes}
            onSalvar={salvarDespesa}
            onExcluir={excluirDespesa}
            onFechar={() => { setModalAberto(false); setDespesaEditando(null) }}
          />
        )}
      </main>
    </div>
  )
}
