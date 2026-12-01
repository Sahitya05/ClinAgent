import { describe, expect, it } from 'vitest'
import { toCsv } from '../lib/export'

describe('CSV exports', () => {
  it('preserves commas, quotation marks and line breaks in medical criteria', () => {
    expect(toCsv([['Trial, title', 'Says "review"', 'First\nSecond', null]]))
      .toBe('\uFEFF"Trial, title","Says ""review""","First\nSecond",""')
  })
  it('neutralizes formulas that spreadsheet software would otherwise execute', () => {
    const csv = toCsv([['=HYPERLINK("bad")', ' +SUM(A1)', '@command', '-1', 'Normal']])
    expect(csv).toContain('"\'=HYPERLINK')
    expect(csv).toContain('"\' +SUM')
    expect(csv).toContain('"\'@command"')
    expect(csv).toContain('"Normal"')
  })
})
