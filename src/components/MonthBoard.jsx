import { Plus, Copy, Pencil, Wallet, CheckCircle2, Clock3, AlertTriangle, Inbox, PieChart as IconeGrafico } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { formatoMoeda, formatoDataCurta, statusDespesa, STATUS_LABEL, corCategoria } from '../lib/helpers'

export default function MonthBoard({ despesas, carregando, temMesAnterior, onNova, onEditar, onTogglePago, onDuplicar }) {
  const total = despesas.reduce((s, d) => s + Number(d.valor), 0)
  const pago = despesas.filter((d) => statusDespesa(d) === 'pago').reduce((s, d) => s + Number(d.valor), 0)
  const atrasado = despesas.filter((d) => statusDespesa(d) === 'atrasado').reduce((s, d) => s + Number(d.valor), 0)
  const aPagar = total - pago - atrasado
  const progresso = total > 0 ? Math.round((pago / total) * 100) : 0

  const dadosDistribuicao = [
    { nome: 'Pago', valor: pago, cor: STATUS_LABEL.pago.cor },
    { nome: 'A pagar', valor: aPagar, cor: STATUS_LABEL.a_pagar.cor },
    { nome: 'Em atraso', valor: atrasado, cor: STATUS_LABEL.atrasado.cor },
  ].filter((d) => d.valor > 0)

  return (
    <div>
      <div className="resumo-grid">
        <div className="resumo-card">
          <span className="resumo-icone resumo-icone-total"><Wallet size={17} /></span>
          <span className="resumo-label">Total do mês</span>
          <span className="resumo-valor">{formatoMoeda(total)}</span>
        </div>
        <div className="resumo-card resumo-pago">
          <span className="resumo-icone resumo-icone-pago"><CheckCircle2 size={17} /></span>
          <span className="resumo-label">Pago</span>
          <span className="resumo-valor">{formatoMoeda(pago)}</span>
        </div>
        <div className="resumo-card resumo-apagar">
          <span className="resumo-icone resumo-icone-apagar"><Clock3 size={17} /></span>
          <span className="resumo-label">A pagar</span>
          <span className="resumo-valor">{formatoMoeda(aPagar)}</span>
        </div>
        <div className="resumo-card resumo-atrasado">
          <span className="resumo-icone resumo-icone-atrasado"><AlertTriangle size={17} /></span>
          <span className="resumo-label">Em atraso</span>
          <span className="resumo-valor">{formatoMoeda(atrasado)}</span>
        </div>
      </div>

      <div className="progresso-barra-fundo">
        <div className="progresso-barra" style={{ width: `${progresso}%` }} />
      </div>
      <div className="progresso-texto">{progresso}% do mês quitado</div>

      <div className="tabela-topo">
        <button className="btn-principal" onClick={onNova}>
          <Plus size={16} /> Nova conta
        </button>
        {temMesAnterior && despesas.length === 0 && (
          <button className="btn-fantasma" onClick={onDuplicar}>
            <Copy size={16} /> Repetir contas do mês anterior
          </button>
        )}
      </div>

      <div className="mes-grid">
        <div className="mes-coluna-principal">
          {carregando ? (
            <div className="vazio">Carregando…</div>
          ) : despesas.length === 0 ? (
            <div className="vazio">
              <Inbox size={28} className="vazio-icone" />
              <div>
                Nenhuma conta lançada neste mês ainda.<br />
                Toque em <strong>Nova conta</strong> para começar.
              </div>
            </div>
          ) : (
            <div className="despesas-lista">
              {despesas.map((d) => {
                const st = statusDespesa(d)
                return (
                  <div key={d.id} className={`despesa-card ${st === 'atrasado' ? 'despesa-card-atrasada' : ''}`}>
                    <div className="despesa-card-principal">
                      <div className="despesa-card-topo">
                        <span className="td-descricao">{d.descricao}</span>
                        <span className="despesa-card-valor">{formatoMoeda(d.valor)}</span>
                      </div>
                      <div className="despesa-card-meta">
                        <span className="tag-categoria" style={{ '--cor': corCategoria(d.categoria) }}>
                          {d.categoria}
                        </span>
                        <span className="despesa-card-data">Vence em {formatoDataCurta(d.vencimento)}</span>
                        <span className="tag-status" style={{ '--cor': STATUS_LABEL[st].cor }}>
                          {STATUS_LABEL[st].texto}
                        </span>
                      </div>
                    </div>

                    <div className="despesa-card-acoes">
                      <button
                        className={`btn-pago ${d.pago ? 'btn-pago-ativo' : ''}`}
                        onClick={() => onTogglePago(d)}
                      >
                        <CheckCircle2 size={16} /> {d.pago ? 'Pago' : 'Pago!'}
                      </button>
                      <button className="btn-icone" onClick={() => onEditar(d)} title="Editar">
                        <Pencil size={15} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="mes-coluna-lateral">
          <div className="grafico-card">
            <h3>Distribuição do mês</h3>
            {dadosDistribuicao.length === 0 ? (
              <div className="grafico-vazio">
                <span className="grafico-vazio-icone"><IconeGrafico size={22} /></span>
                <p>Sem lançamentos ainda</p>
                <span className="grafico-vazio-sub">
                  A distribuição do mês aparece aqui assim que você cadastrar uma conta.
                </span>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={dadosDistribuicao}
                      dataKey="valor"
                      nameKey="nome"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                    >
                      {dadosDistribuicao.map((d) => (
                        <Cell key={d.nome} fill={d.cor} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v) => formatoMoeda(v)}
                      contentStyle={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 8 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="legenda-categorias">
                  {dadosDistribuicao.map((d) => (
                    <div key={d.nome} className="legenda-item">
                      <span className="legenda-bolinha" style={{ background: d.cor }} />
                      {d.nome} <b>{formatoMoeda(d.valor)}</b>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
