import { describe, it, expect } from 'vitest';
import { runOriginRvcCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-origin-rvc-check v2 compliance', () => {
  it('blocks origin claim below 40% RVC floor', () => {
    const res = runOriginRvcCheckV2(
      { docId: 'RVC-1', text: 'RCEP BOM', fields: { rvcPercent: 34, requiredRvcPercent: 40 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.passedDeterministicGate).toBe(false);
  });
});
