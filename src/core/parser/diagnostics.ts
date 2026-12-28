/** Виды результата анализа документа */
export type DiagnosticSeverity = 'error' | 'warning' | 'info'

/** Тип результата диагностики анализа документа */
export interface DiagnosticResult {
  message: string
  type: DiagnosticSeverity

  ruleId?: string
  position?: {
    start: {
      line: number
      column: number
    }
    end?: {
      line: number
      column: number
    }
  }
}
