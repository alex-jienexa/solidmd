import { Root } from 'mdast'
import { DiagnosticResult } from './diagnostics'

export interface ParseResult {
  ast: Root | null
  diagnostics: DiagnosticResult[]
}
