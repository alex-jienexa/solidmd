import { unified } from 'unified'
import remarkParse from 'remark-parse' // Парсинг MD
import remarkMdx from 'remark-mdx' // Парсинг MDX
import remarkGfm from 'remark-gfm' // Парсинг таблиц, сносок, подчёркивания, ссылки

import { DiagnosticResult } from './diagnostics'
import { ParseResult } from './types'

const processor = unified().use(remarkParse).use(remarkGfm).use(remarkMdx) // SECURITY: MDX умеет парсить JSX код - важно сделать так, чтобы приложение не исполняло его

export function parseDocument(source: string): ParseResult {
  try {
    const ast = processor.parse(source)
    return {
      ast,
      diagnostics: [],
    }
  } catch (error) {
    const diagnostic = createDiagnostic(error)
    return {
      ast: null,
      diagnostics: [diagnostic],
    }
  }
}

export function createDiagnostic(error: unknown): DiagnosticResult {
  if (!(error instanceof Error)) {
    return {
      message: String(error),
      type: 'error',
    }
  }

  const parsedError = error as Error & {
    ruleId?: string
    position?: {
      start?: {
        line?: number
        column?: number
      }
      end?: {
        line: number
        column: number
      }
    }
  }

  // console.dir(parsedError, { depth: null })

  // BUG: в структуре parsedError неправильно описана структура
  // поиска сообщений об ошибке и позиции ошибки, нужно обрабатывать
  // строку `reason` на позицию

  const start = parsedError.position?.start
  const end = parsedError.position?.end

  return {
    message: parsedError.message,
    type: 'error',
    ruleId: parsedError.ruleId,
    position:
      start?.line && start.column // Если есть line и column...
        ? {
            start: {
              // ...пишем их
              line: start.line,
              column: start.column,
            },
            ...(end?.line && end.column // Также если есть end...
              ? {
                  end: {
                    // ...то и их пишем
                    line: end.line,
                    column: end.column,
                  },
                }
              : {}), // Иначе если end нет, то пишем пустой объект
          }
        : undefined, // Иначе если start нет, то вместо всего объекта position пишем undefined
  }
}
