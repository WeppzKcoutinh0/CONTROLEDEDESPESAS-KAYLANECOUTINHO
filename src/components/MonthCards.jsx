import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { MESES, formatoMoeda, statusDespesa, STATUS_LABEL } from '../lib/helpers'

const ANOS_PARA_FRENTE = 200
const ANOS_PARA_TRAS = 200

function statusAgregado(lista) {
  if (lista.some((d) => statusDespesa(d) === 'atrasado')) return 'atrasado'
  if (lista.some((d) => statusDespesa(d) === 'a_pagar')) return 'a_pagar'
  return 'pago'
}

export default function MonthCards({ todasDespesas, onAbrirMes }) {
  const hoje = new Date()
  const anoAtual = hoje.getFullYear()
  const mesAtual = hoje.getMonth() + 1

  const [anoVisivel, setAnoVisivel] = useState(anoAtual)
  const hojeRef = useRef(null)

  useEffect(() => {
    hojeRef.current?.scrollIntoView({ block: 'center' })
  }, [])

  const anosComDados = todasDespesas.map((d) => d.ano)
  const anoMinimo = Math.min(anoAtual - ANOS_PARA_TRAS, ...anosComDados)
  const anoMaximo = anoAtual + ANOS_PARA_FRENTE
  const listaAnos = []
  for (let a = anoMaximo; a >= anoMinimo; a--) listaAnos.push(a)

  const totalAno = todasDespesas
    .filter((d) => d.ano === anoVisivel)
    .reduce((s, d) => s + Number(d.valor), 0)

  return (
    <div className="relatorio-com-trilha">
      <div className="trilha-anos">
        {listaAnos.map((a) => {
          const ehHoje = a === anoAtual
          return (
            <button
              key={a}
              ref={ehHoje ? hojeRef : null}
              type="button"
              className={[
                'trilha-ano-item',
                a === anoVisivel ? 'trilha-ano-ativo' : '',
                ehHoje ? 'trilha-ano-hoje' : '',
              ].filter(Boolean).join(' ')}
              onClick={() => setAnoVisivel(a)}
            >
              <span className="trilha-ano-ponto" />
              <span className="trilha-ano-numero">{a}</span>
              {ehHoje && <span className="trilha-ano-selo">hoje</span>}
            </button>
          )
        })}
      </div>

      <div className="relatorio-conteudo">
        {totalAno > 0 && (
          <div className="relatorio-ano-total-central">
            {formatoMoeda(totalAno)} lançados em {anoVisivel}
          </div>
        )}

        <div className="relatorio-meses-grid">
          {MESES.map((nome, i) => {
            const mes = i + 1
            const despesasDoMes = todasDespesas.filter((d) => d.ano === anoVisivel && d.mes === mes)
            const total = despesasDoMes.reduce((s, d) => s + Number(d.valor), 0)
            const temDados = despesasDoMes.length > 0
            const st = temDados ? statusAgregado(despesasDoMes) : null
            const ehMesAtual = anoVisivel === anoAtual && mes === mesAtual

            return (
              <button
                key={mes}
                type="button"
                className={[
                  'mes-card',
                  temDados ? 'mes-card-preenchido' : 'mes-card-vazio',
                  ehMesAtual ? 'mes-card-atual' : '',
                ].filter(Boolean).join(' ')}
                style={temDados ? { '--cor': STATUS_LABEL[st].cor } : undefined}
                onClick={() => onAbrirMes(anoVisivel, mes)}
              >
                {ehMesAtual && <span className="mes-card-selo">Atual</span>}
                <span className="mes-card-nome">{nome}</span>
                {temDados ? (
                  <>
                    <span className="mes-card-total-linha">
                      <span className="mes-card-total">{formatoMoeda(total)}</span>
                      <span className="mes-card-descricoes">
                        {despesasDoMes.map((d) => d.descricao).join(', ')}
                      </span>
                    </span>
                    <span className="mes-card-status">
                      <span className="mes-card-status-bolinha" />
                      {STATUS_LABEL[st].texto}
                    </span>
                  </>
                ) : (
                  <span className="mes-card-cta">
                    <Plus size={13} /> Lançar contas
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
