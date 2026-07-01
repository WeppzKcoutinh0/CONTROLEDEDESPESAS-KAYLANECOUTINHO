import { useState } from 'react'

export default function ExpenseModal({ despesa, ano, mes, onSalvar, onFechar, onExcluir }) {
  const [descricao, setDescricao] = useState(despesa?.descricao ?? '')
  const [vencimento, setVencimento] = useState(
    despesa?.vencimento ?? `${ano}-${String(mes).padStart(2, '0')}-05`
  )
  const [valor, setValor] = useState(despesa?.valor ?? '')
  const [salvando, setSalvando] = useState(false)
  const categoria = despesa?.categoria ?? 'Outros'
  const pago = despesa?.pago ?? false

  async function salvar(e) {
    e.preventDefault()
    setSalvando(true)
    await onSalvar({
      id: despesa?.id,
      ano,
      mes,
      descricao: descricao.trim(),
      categoria,
      vencimento,
      valor: Number(valor) || 0,
      pago,
    })
    setSalvando(false)
  }

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h2>{despesa ? 'Editar conta' : 'Nova conta'}</h2>
        <form onSubmit={salvar}>
          <label>
            Descrição
            <input
              autoFocus
              required
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex.: Aluguel, Faculdade, Academia…"
            />
          </label>

          <label>
            Vencimento
            <input
              type="date"
              value={vencimento}
              onChange={(e) => setVencimento(e.target.value)}
            />
          </label>

          <label>
            Valor (R$)
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
            />
          </label>

          <div className="modal-acoes">
            {despesa && (
              <button type="button" className="btn-perigo" onClick={() => onExcluir(despesa.id)}>
                Excluir
              </button>
            )}
            <div className="modal-acoes-direita">
              <button type="button" className="btn-fantasma" onClick={onFechar}>Cancelar</button>
              <button type="submit" className="btn-principal" disabled={salvando}>
                {salvando ? 'Salvando…' : 'Salvar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
