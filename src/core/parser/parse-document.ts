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

  // В структуре parsedError неправильно описана структура
  // позиции ошибки, нужно обрабатывать строку
  // сообщения на позицию (см. объекты `error` и `parsedError`)
  // Костыль-решение: регулярное выражение.

  let objectPosition
  const range = parsedError.message.match(
    /\((\d+):(\d+)-(\d+):(\d+)\)/,
  )
  if (range) {
    objectPosition =  {
      start: {
        line: Number(range[1]),
        column: Number(range[2]),
      },
      end: {
        line: Number(range[3]),
        column: Number(range[4]),
      },
    }
  }

  return {
    message: parsedError.message,
    type: 'error',
    ruleId: parsedError.ruleId,
    position: objectPosition,
  }
}
