export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

export const CATEGORIAS = [
  { nome: 'Moradia', cor: '#C9A24B' },
  { nome: 'Educação', cor: '#5B8CA6' },
  { nome: 'Transporte', cor: '#8C6E5B' },
  { nome: 'Saúde & Bem-estar', cor: '#5B8C6E' },
  { nome: 'Investimentos', cor: '#8C5BA0' },
  { nome: 'Pessoal & Lazer', cor: '#C1502E' },
  { nome: 'Outros', cor: '#7A7267' },
]

export function corCategoria(nome) {
  return CATEGORIAS.find((c) => c.nome === nome)?.cor ?? '#7A7267'
}

export function formatoMoeda(valor) {
  return (valor ?? 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export function formatoDataCurta(iso) {
  if (!iso) return '—'
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}`
}

// Deriva o status real de uma despesa a partir de "pago" e "vencimento"
export function statusDespesa(despesa) {
  if (despesa.pago) return 'pago'
  if (despesa.vencimento) {
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    const venc = new Date(despesa.vencimento + 'T00:00:00')
    if (venc < hoje) return 'atrasado'
  }
  return 'a_pagar'
}

export const STATUS_LABEL = {
  pago: { texto: 'Pago', cor: '#059669' },
  a_pagar: { texto: 'A pagar', cor: '#D97706' },
  atrasado: { texto: 'Em atraso', cor: '#DC2626' },
}
