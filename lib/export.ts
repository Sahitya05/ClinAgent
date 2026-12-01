/** Escape CSV and prevent spreadsheet software from interpreting cells as formulas. */
export function toCsv(rows: unknown[][]): string {
  return '\uFEFF' + rows.map((row) => row.map((cell) => {
    let value = String(cell ?? '')
    if (/^[\s]*[=+@-]/.test(value)) value = "'" + value
    return `"${value.replaceAll('"', '""')}"`
  }).join(',')).join('\r\n')
}

export function downloadCsv(filename: string, rows: unknown[][]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8;' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
