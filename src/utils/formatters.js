export const formatDate = date =>
  date.replaceAll('-', '/')

export const formatProfit = amount =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)