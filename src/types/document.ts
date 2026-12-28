/** Формат документов, которые будут анализироваться */
export type DocumentFormat = 'md' | 'mdx'

/** Структура документа приложения (минимальный формат) */
export interface SolidMDDocument {
  id: string
  title: string
  content: string
  format: DocumentFormat
  metadata: Record<string, unknown>
}
