import type { Lang } from './types'
import type { AuditLine } from './audit'
import type { ConsoleProfile } from './consoles'
import type { PatchedInput, PatchedMix } from './patch'
import { standLabel } from './stands'

export async function exportXlsx(
  artist: string,
  patchedInputs: PatchedInput[],
  patchedMixes: PatchedMix[],
  audit: AuditLine[],
  consoleProfile: ConsoleProfile,
  lang: Lang = 'ru',
) {
  const ExcelJS = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  wb.creator = 'RiderMaker'

  const headers = lang === 'en'
    ? {
        input: ['Console', 'In port', 'Instrument', 'Mic / DI', 'Stand', '48V', 'Note'],
        mixes: ['Bus', 'Out port', 'For whom', 'Type', 'Note'],
        audit: ['Item', 'Need', 'Have', 'Diff'],
        sheetInput: 'Input list',
        sheetMixes: 'Mixes',
        sheetAudit: 'Audit',
        sheetPatch: 'Patch',
        yes: 'yes',
      }
    : {
        input: ['Пульт', 'Вход', 'Инструмент', 'Микрофон / DI', 'Стойка', '48В', 'Примечание'],
        mixes: ['Шина', 'Выход', 'Для кого', 'Тип', 'Примечание'],
        audit: ['Позиция', 'Нужно', 'Есть', 'Разница'],
        sheetInput: 'Input-лист',
        sheetMixes: 'Миксы',
        sheetAudit: 'Сверка',
        sheetPatch: 'Патч',
        yes: 'да',
      }

  const wsInput = wb.addWorksheet(headers.sheetInput)
  wsInput.addRow(headers.input)
  for (const r of patchedInputs) {
    wsInput.addRow([
      r.consoleLabel,
      r.patchIn,
      r.instrument[lang],
      r.mic,
      standLabel(r.stand, lang),
      r.phantom ? headers.yes : '',
      r.note,
    ])
  }
  wsInput.columns = [
    { width: 10 }, { width: 14 }, { width: 24 }, { width: 22 }, { width: 12 }, { width: 6 }, { width: 30 },
  ]

  const wsMix = wb.addWorksheet(headers.sheetMixes)
  wsMix.addRow(headers.mixes)
  for (const m of patchedMixes) {
    wsMix.addRow([m.busLabel, m.patchOut, m.forWhom || m.name, m.wedge, m.note])
  }
  wsMix.columns = [{ width: 12 }, { width: 14 }, { width: 24 }, { width: 22 }, { width: 30 }]

  const wsAudit = wb.addWorksheet(headers.sheetAudit)
  wsAudit.addRow(headers.audit)
  for (const a of audit) {
    wsAudit.addRow([a.name, a.need, a.have, a.have - a.need])
  }
  wsAudit.columns = [{ width: 28 }, { width: 8 }, { width: 8 }, { width: 8 }]

  const wsPatch = wb.addWorksheet(headers.sheetPatch)
  wsPatch.addRow([consoleProfile.name])
  wsPatch.addRow([consoleProfile.notes[lang]])
  wsPatch.addRow([])
  wsPatch.addRow(lang === 'en'
    ? ['Console ch', 'In port', 'Bus', 'Out port']
    : ['Канал пульта', 'Вход', 'Шина', 'Выход'])
  const maxRows = Math.max(patchedInputs.length, patchedMixes.length)
  for (let i = 0; i < maxRows; i++) {
    const inn = patchedInputs[i]
    const mix = patchedMixes[i]
    wsPatch.addRow([
      inn?.consoleLabel ?? '',
      inn?.patchIn ?? '',
      mix?.busLabel ?? '',
      mix?.patchOut ?? '',
    ])
  }
  wsPatch.columns = [{ width: 12 }, { width: 14 }, { width: 12 }, { width: 14 }]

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
