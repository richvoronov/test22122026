import type { OperationKind } from './types.ts'

export const OPERATION_NAME: Record<OperationKind, string> = {
  sale: 'Продажа',
  return: 'Возврат',
  advertising: 'Реклама',
  storage: 'Хранение',
  otherFee: 'Прочее удержание',
}
