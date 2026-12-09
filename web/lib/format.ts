export function egp(value: number, decimals = 0) {
  return `${value.toLocaleString('en-EG', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} EGP`
}

export function num(value: number, decimals = 0) {
  return value.toLocaleString('en-EG', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function pct(value: number, decimals = 1) {
  return `${value.toFixed(decimals)}%`
}

export function signed(value: number, decimals = 1) {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

export function dayLabel(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

export function monthLabel(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })
}
