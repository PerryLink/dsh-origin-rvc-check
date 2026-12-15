import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { numberOf } from '../src/shared/rows.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'origin-rvc-check.yaml')

async function loadPack() {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-origin-rvc-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadPack()
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: date comparison', () => {
  it('does not read a wall-clock date as a year number', () => {
    expect(numberOf('2025-01-01')).toBeUndefined()
    expect(numberOf('2025/1/1 08:30')).toBeUndefined()
  })

  it('compares declaration validity and declaration date as dates, not years', async () => {
    const material = {
      agreement: 'RCEP',
      product: 'X',
      fob: '400',
      rows: [
        {
          序号: '1',
          品名: '料件 A',
          料件序号: '1',
          原产国: '日本',
          '供应商声明有效期至': '2025-01-01',
          申报日期: '2025-12-31',
        },
      ],
    }
    const report = await run(material, { onlyRules: ['OR-009'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'OR-009')).toHaveLength(1)
  })
})
