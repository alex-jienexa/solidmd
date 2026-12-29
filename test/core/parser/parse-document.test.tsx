import { parseDocument } from "../../../src"
import { describe, expect, it } from 'vitest'

describe("parseDocument", () => {
  it("parses Markdown headings", () => {
    const result = parseDocument("# Markdown H1 heading")

    expect(result.diagnostics).toHaveLength(0)
    expect(result.ast?.children[0]?.type).toBe("heading")
  })

  it("parses paragraphs", () => {
    const result = parseDocument("Hello, world!")

    expect(result.diagnostics).toHaveLength(0)
    expect(result.ast?.children[0]?.type).toBe("paragraph")
  })

  it("parses multiline MDXs", () => {
    const multiline = [
      "# Multi-Column Document",
      "This is <Alert type='warning'>test</Alert> case.",
      "",
      "hope you'll find it",
    ].join("\n")
    const result = parseDocument(multiline)

    expect(result.diagnostics).toHaveLength(0)
    expect(result.ast?.children).toHaveLength(3) // 3 строки md
    expect(result.ast?.children[0]?.type).toBe("heading")
    expect(result.ast?.children[1]?.type).toBe("paragraph")
    expect(result.ast?.children[2]?.type).toBe("paragraph")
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
    const result = parseDocument(
      "This is <Alert type='warning'>Test case</Alert> text."
    )

    expect(result.diagnostics).toHaveLength(0)
    const paragraph = result.ast?.children[0]
    expect(paragraph?.type).toBe("paragraph")
    if (paragraph?.type === "paragraph" && paragraph.children.length > 0) {
      // paragraph.children[0] = "This is"
      expect(paragraph.children[1]?.type).toBe("mdxJsxTextElement")
    }
  })

  it("finds incorrect MDX", () => {
    const result = parseDocument(
      "<Alert type='warning'>"
    )

    expect(result.ast).toBeNull()
    expect(result.diagnostics.length).toBeGreaterThan(0)
  })

  it("finds error position", () => {
    const result = parseDocument(
      "<Alert type='warning'>"
    )

    // Тот же вариант, что в прошлом тесте, так что
    // на наличие ошибок не проверяем
    expect(result.diagnostics[0]?.position?.start).toStrictEqual({ line: 1, column: 1 })
    expect(result.diagnostics[0]?.position?.end).toStrictEqual({ line: 1, column: 23 })
  })

  it("finds correct error position", () => {
    const multiline = [
      "# Multi-Column Document",
      "This is <Alert type='warning'>wrong</> case",
      "hope you'll find it",
    ].join("\n")
    const result = parseDocument(multiline)

    expect(result.ast).toBeNull()
    expect(result.diagnostics[0]?.position?.start).toStrictEqual({ line: 2, column: 9 })
    expect(result.diagnostics[0]?.position?.end).toStrictEqual({ line: 2, column: 31 })
  })

  it("parses nested JSX", () => {
    const nested = [
      "<Component name='nested'>",
      "<Alert type='warn'>",
      "nested test",
      "</Alert>",
      "</Component>",
    ].join('\n')
    const result = parseDocument(nested)

    expect(result.diagnostics).toHaveLength(0)

    const component = result.ast?.children[0]
    expect(component?.type).toBe("mdxJsxFlowElement")
    if (component?.type !== "mdxJsxFlowElement") {
      throw new Error("Expected an MDX JSX flow element")
    }
    expect(component.children).toHaveLength(1)
    expect(component.children[0]?.type).toBe("mdxJsxFlowElement")
  })
})
