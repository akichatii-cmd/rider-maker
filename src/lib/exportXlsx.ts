import type { InputRow, Lang, MonitorMix } from './types'
import type { AuditLine } from './audit'
import { standLabel } from './stands'

export async function exportXlsx(
  artist: string,
  inputRows: InputRow[],
  mixes: MonitorMix[],
  audit: AuditLine[],
  lang: Lang = 'ru',
) {
  const ExcelJS = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  wb.creator = 'RiderMaker'

  const headers = lang === 'en'
    ? {
        input: ['Ch', 'Instrument', 'Mic / DI', 'Stand', '48V', 'Note'],
        mixes: ['Mix', 'For whom', 'Type', 'Note'],
        audit: ['Item', 'Need', 'Have', 'Diff'],
        sheetInput: 'Input list',
        sheetMixes: 'Mixes',
        sheetAudit: 'Audit',
        yes: 'yes',
      }
    : {
        input: ['Канал', 'Инструмент', 'Микрофон / DI', 'Стойка', '48В', 'Примечание'],
        mixes: ['Микс', 'Для кого', 'Тип', 'Примечание'],
        audit: ['Позиция', 'Нужно', 'Есть', 'Разница'],
        sheetInput: 'Input-лист',
        sheetMixes: 'Миксы',
        sheetAudit: 'Сверка',
        yes: 'да',
      }

  const wsInput = wb.addWorksheet(headers.sheetInput)
  wsInput.addRow(headers.input)
  for (const r of inputRows) {
    wsInput.addRow([
      r.ch,
      r.instrument[lang],
      r.mic,
      standLabel(r.stand, lang),
      r.phantom ? headers.yes : '',
      r.note,
    ])
  }
  wsInput.columns = [
    { width: 7 }, { width: 24 }, { width: 22 }, { width: 12 }, { width: 6 }, { width: 30 },
  ]

  const wsMix = wb.addWorksheet(headers.sheetMixes)
  wsMix.addRow(headers.mixes)
  for (const m of mixes) {
    wsMix.addRow([m.name, m.forWhom, m.wedge, m.note])
  }
  wsMix.columns = [{ width: 10 }, { width: 24 }, { width: 22 }, { width: 30 }]

  const wsAudit = wb.addWorksheet(headers.sheetAudit)
  wsAudit.addRow(headers.audit)
  for (const a of audit) {
    wsAudit.addRow([a.name, a.need, a.have, a.have - a.need])
  }
  wsAudit.columns = [{ width: 28 }, { width: 8 }, { width: 8 }, { width: 8 }]

  const safe = (artist || 'rider').replace(/[\\/:*?"<>|]/g, '_')
  const buf = await wb.xlsx.writeBuffer()
  const blob = new Blob([buf], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${safe}-input-list.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}
