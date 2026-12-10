import { describe, expect, it } from 'vitest'
import {
  flattenFlowScreens,
  getFlowLabel,
  getInspectableFlows,
  getProjectFlows,
  getProjectScreenCount,
  getStepTarget,
  type NormalizedFlow,
} from '../src/lib/projectMedia'

function makeFlow(id: string, screenCount: number): NormalizedFlow {
  return {
    id,
    nameEn: id,
    nameAr: id,
    screens: Array.from({ length: screenCount }, (_, index) => ({
      id: `${id}_screen_${index}`,
      label: `${id} screen ${index}`,
      url: `https://example.com/${id}/${index}.png`,
    })),
  }
}

describe('project flow normalization', () => {
  it('wraps legacy flat screens in a single fallback flow', () => {
    const flows = getInspectableFlows({
      id: 'legacy',
      screens: [
        { id: 's1', label: 'One', url: 'https://example.com/1.png' },
        { id: 's2', label: 'Two', url: 'https://example.com/2.png' },
      ],
    })

    expect(flows).toHaveLength(1)
    expect(flows[0].nameEn).toBe('Screens')
    expect(flows[0].nameAr).toBe('الواجهات')
    expect(flows[0].screens.map((screen) => screen.label)).toEqual(['One', 'Two'])
  })

  it('keeps any number of flows and screens without truncating', () => {
    const flows = Array.from({ length: 15 }, (_, flowIndex) => makeFlow(`flow_${flowIndex}`, 13))
    const project = { id: 'unlimited', flows }

    expect(getInspectableFlows(project)).toHaveLength(15)
    expect(getProjectScreenCount(project)).toBe(195)
    expect(getInspectableFlows(project)[14].screens).toHaveLength(13)
  })

  it('keeps empty flows for the CMS but hides them from inspection', () => {
    const project = {
      id: 'mixed',
      flows: [
        { id: 'empty', nameEn: 'Empty', nameAr: 'فارغ', screens: [] },
        {
          id: 'filled',
          nameEn: 'Filled',
          nameAr: 'ممتلئ',
          screens: [{ id: 's1', label: 'One', url: 'https://example.com/1.png' }],
        },
      ],
    }

    expect(getInspectableFlows(project)).toHaveLength(1)
    expect(getProjectFlows(project, { includeEmpty: true })).toHaveLength(2)
  })

  it('accepts sections as a flows alias and filters screens without urls', () => {
    const flows = getInspectableFlows({
      id: 'alias',
      sections: [
        {
          name: 'Setup',
          screens: [
            { id: 'valid', url: 'https://example.com/valid.png' },
            { id: 'invalid', url: '' },
          ],
        },
      ],
    })

    expect(flows).toHaveLength(1)
    expect(flows[0].nameEn).toBe('Setup')
    expect(flows[0].screens).toHaveLength(1)
  })

  it('can preserve empty names for CMS inputs while still labeling tabs', () => {
    const project = {
      id: 'names',
      flows: [
        {
          id: 'unnamed',
          nameEn: '',
          nameAr: '',
          screens: [{ id: 's1', url: 'https://example.com/1.png' }],
        },
      ],
    }

    expect(getProjectFlows(project)[0].nameEn).toBe('Flow 1')
    expect(getProjectFlows(project, { preserveEmptyNames: true })[0].nameEn).toBe('')
    expect(getFlowLabel(getProjectFlows(project)[0], false)).toBe('Flow 1')
  })
})

describe('cross-flow screen stepping', () => {
  const flows = [makeFlow('first', 2), makeFlow('second', 3)]

  it('moves forward within a flow', () => {
    expect(getStepTarget(flows, 0, 0, 1)).toEqual({ flowIndex: 0, screenIndex: 1 })
  })

  it('moves forward into the first screen of the next flow', () => {
    expect(getStepTarget(flows, 0, 1, 1)).toEqual({ flowIndex: 1, screenIndex: 0 })
  })

  it('wraps forward from the last screen of the last flow', () => {
    expect(getStepTarget(flows, 1, 2, 1)).toEqual({ flowIndex: 0, screenIndex: 0 })
  })

  it('moves backward into the last screen of the previous flow', () => {
    expect(getStepTarget(flows, 1, 0, -1)).toEqual({ flowIndex: 0, screenIndex: 1 })
  })

  it('wraps backward from the first screen of the first flow', () => {
    expect(getStepTarget(flows, 0, 0, -1)).toEqual({ flowIndex: 1, screenIndex: 2 })
  })

  it('returns null when there are no flows', () => {
    expect(getStepTarget([], 0, 0, 1)).toBeNull()
  })
})

describe('flow utilities', () => {
  it('flattens screens in flow order for the legacy field', () => {
    const flows = [makeFlow('first', 2), makeFlow('second', 1)]
    expect(flattenFlowScreens(flows).map((screen) => screen.id)).toEqual([
      'first_screen_0',
      'first_screen_1',
      'second_screen_0',
    ])
  })

  it('labels flows in the active locale', () => {
    const flow = makeFlow('flow', 1)
    expect(getFlowLabel(flow, false)).toBe('flow')
    expect(getFlowLabel({ ...flow, nameAr: 'تدفق' }, true)).toBe('تدفق')
  })
})
