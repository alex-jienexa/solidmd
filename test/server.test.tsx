import { describe, expect, it } from 'vitest'
import { parseDocument } from '../src/parser/parse-document'

describe('parseDocument on server', () => {
  it('parses Markdown without browser APIs', () => {
    expect(typeof window).toBe('undefined')

    const result = parseDocument('# Server rendering')

    expect(result.ast?.children[0]?.type).toBe('heading')
    expect(result.diagnostics).toHaveLength(0)
  })
})
