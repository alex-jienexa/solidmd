# Core

Core реалоизован в `/src/core`.
Данный компонент служит фундаментом библиотеки.
Внутри имеется реализация трёх основных сущностей, которые применяются в библиотеке.

## Document
Основной компонент, который служит источником текста для представления в MDX.
```ts
export interface SolidMDDocument {
  id: string
  title: string
  content: string
  format: DocumentFormat
  metadata: Record<string, unknown>
}
```
В его обязанности включаются:
- Хранение данных о документе;
- Определение формата докуента;
- (TODO) Предоставение операций с документами;

## Parser
Выполняет функции преобразования исходного текста документа в AST.
В обязанности парсера входит:
- разбор Markdown и MDX синтаксиса;
- возврат AST;
- сбор синтаксических ошибок и предупреждений обработчика.

Ниже указан пример AST для преобразования текста `This is <Badge>important</Badge> information.`, выполненный с помощью метода `core.parseDocument` библиотеки.
```json
{
  type: 'root',
  children: [
    {
      type: 'paragraph',
      children: [
        {
          type: 'text',
          value: 'This is ',
          position: {
            start: { line: 1, column: 1, offset: 0 },
            end: { line: 1, column: 9, offset: 8 }
          }
        },
        {
          type: 'mdxJsxTextElement',
          name: 'Badge',
          attributes: [],
          children: [
            {
              type: 'text',
              value: 'important',
              position: {
                start: { line: 1, column: 16, offset: 15 },
                end: { line: 1, column: 25, offset: 24 }
              }
            }
          ],
          position: {
            start: { line: 1, column: 9, offset: 8 },
            end: { line: 1, column: 33, offset: 32 }
          }
        },
        {
          type: 'text',
          value: ' information.',
          position: {
            start: { line: 1, column: 33, offset: 32 },
            end: { line: 1, column: 46, offset: 45 }
          }
        }
      ],
      position: {
        start: { line: 1, column: 1, offset: 0 },
        end: { line: 1, column: 46, offset: 45 }
      }
    }
  ],
  position: {
    start: { line: 1, column: 1, offset: 0 },
    end: { line: 1, column: 46, offset: 45 }
  }
}
```

После работы возвращает AST и массив `diagnostics` с ошибками парсера.

## Diagnostics

Выполняет диагностику парсинга документа.
> На данный момент считается частью Parser

Формат результатов диагностики указывается в типе `DiagnosticResult`:
```ts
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
```
