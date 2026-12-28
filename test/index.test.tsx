import { parseDocument } from '../src/parser/parse-document'
import { describe, expect, it } from 'vitest'

describe("parseDocument", () => {
  it("parses Merkdown headings", () => {
    const result = parseDocument("# Markdown H1 heading")

    expect(result.diagnostics).toHaveLength(0)
    expect(result.ast?.children[0]?.type).toBe("heading")
  })

  it("parses paragraphs", () => {
    const result = parseDocument("Hello, world!")

    expect(result.diagnostics).toHaveLength(0)
    expect(result.ast?.children[0]?.type).toBe("paragraph")
  })

  it("parses GFM tables", () => {
    const table = [
      "| Name | Value |",
      "| --- | --- |",
      "| Test | 123 |",
      "| Something | 4452 |",
    ].join('\n')
    const result = parseDocument(table)

    expect(result.diagnostics).toHaveLength(0)
    expect(result.ast?.children[0]?.type).toBe("table")
  })

  it("parses JSX components with text inside", () => {
    const result = parseDocument(
      "<Alert type='warning'>Test case</Alert>"
    )
    // Особенный случай - элемент сначала парсится как параграф, а только потом
    // встречается mdxJsxTextElement, то есть он не отличается от inline JSX

    expect(result.diagnostics).toHaveLength(0)
    const paragraph = result.ast?.children[0]
    expect(paragraph?.type).toBe("paragraph")
    if (paragraph?.type === "paragraph" && paragraph.children.length > 0) {
      expect(paragraph.children[0]?.type).toBe("mdxJsxTextElement")
    }
  })

  it("parses JSX components", () => {
    const result = parseDocument(
      "<Alert type='warning' />"
    )

     expect(result.diagnostics).toHaveLength(0)
     expect(result.ast?.children[0]?.type).toBe("mdxJsxFlowElement")
  })

  it("parses inline JSX", () => {
    const restult = parseDocument(
      "This is <Alert type='warning'>Test case</Alert> text."
    )

    expect(restult.diagnostics).toHaveLength(0)
    const paragraph = restult.ast?.children[0]
    expect(paragraph?.type).toBe("paragraph")
    if (paragraph?.type === "paragraph" && paragraph.children.length > 0) {
      // paragraph.children[0] = "This is"
      expect(paragraph.children[1]?.type).toBe("mdxJsxTextElement")
    }
  })
})
