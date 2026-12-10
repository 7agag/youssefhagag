import { describe, expect, it } from 'vitest'
import {
  SCREENS_PER_CHUNK,
  assemblePortfolio,
  chunkScreens,
  collectEmbeddedMedia,
  countEmbeddedMedia,
  getProjectFlowRecords,
  splitPortfolio,
  type PortfolioRecord,
  type ProjectRecord,
} from '../src/lib/portfolioSchema'

function makeScreens(prefix: string, count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: `${prefix}_screen_${index}`,
    label: `${prefix} screen ${index}`,
    url: `https://storage.example.com/${prefix}/${index}.webp`,
  }))
}

function makeFlow(id: string, screenCount: number) {
  return {
    id,
    nameEn: id,
    nameAr: id,
    screens: makeScreens(id, screenCount),
  }
}

function makeProject(id: string, flows: ReturnType<typeof makeFlow>[]): ProjectRecord {
  return {
    id,
    titleEn: id,
    titleAr: id,
    iconUrl: `https://storage.example.com/${id}/icon.webp`,
    flows,
  }
}

function reassemble(data: PortfolioRecord) {
  const split = splitPortfolio(data)
  return assemblePortfolio(
    split.main,
    split.projectDocs.map((doc) => doc.data),
    split.flowDocs.map((doc) => doc.data),
    split.screenDocs.map((doc) => doc.data),
  )
}

describe('portfolio schema split', () => {
  it('splits site content, projects, flows and screens into separate documents', () => {
    const data: PortfolioRecord = {
      profile: { nameEn: 'Youssef' },
      stackTicker: [{ id: 'st_1' }],
      projects: [
        makeProject('juhbuz', [makeFlow('flow_a', 3), makeFlow('flow_b', 2)]),
        makeProject('capsule', [makeFlow('flow_c', 1)]),
      ],
    }

    const split = splitPortfolio(data)

    expect(split.main.schemaVersion).toBe(2)
    expect(split.main.content.profile).toEqual({ nameEn: 'Youssef' })
    expect(split.main.projectOrder).toEqual(['juhbuz', 'capsule'])
    expect(split.projectDocs).toHaveLength(2)
    expect(split.flowDocs).toHaveLength(3)
    expect(split.screenDocs).toHaveLength(3)

    const projectPayload = split.projectDocs[0].data.payload
    expect(projectPayload.flows).toBeUndefined()
    expect(projectPayload.screens).toBeUndefined()
    expect(projectPayload.titleEn).toBe('juhbuz')
  })

  it('creates no screen chunk docs for empty flows but keeps the flow', () => {
    const split = splitPortfolio({
      projects: [makeProject('empty', [makeFlow('flow_empty', 0)])],
    })

    expect(split.flowDocs).toHaveLength(1)
    expect(split.flowDocs[0].data.screensCount).toBe(0)
    expect(split.screenDocs).toHaveLength(0)
  })

  it('converts legacy flat screens into a default flow on write', () => {
    const legacyProject: ProjectRecord = {
      id: 'legacy',
      screens: makeScreens('legacy', 4),
    }

    const flows = getProjectFlowRecords(legacyProject)
    expect(flows).toHaveLength(1)
    expect(flows[0].nameEn).toBe('Screens')
    expect(flows[0].screens).toHaveLength(4)

    const split = splitPortfolio({ projects: [legacyProject] })
    expect(split.flowDocs).toHaveLength(1)
    expect(split.screenDocs).toHaveLength(1)
    expect(split.projectDocs[0].data.payload.screens).toBeUndefined()
  })

  it('chunks large flows so no document grows unbounded', () => {
    const split = splitPortfolio({
      projects: [makeProject('huge', [
        makeFlow('empty_flow', 0),
        makeFlow('chunked_flow', SCREENS_PER_CHUNK * 2 + 1),
      ])],
    })

    const chunkDocs = split.screenDocs.filter((doc) => doc.data.flowId === 'chunked_flow')
    expect(chunkDocs).toHaveLength(3)
    expect(chunkDocs[0].data.screens).toHaveLength(SCREENS_PER_CHUNK)
    expect(chunkDocs[2].data.screens).toHaveLength(1)
  })

  it('keeps unlimited flows and screens without truncation', () => {
    const flows = Array.from({ length: 12 }, (_, index) => makeFlow(`flow_${index}`, 40))
    const split = splitPortfolio({ projects: [makeProject('unlimited', flows)] })

    expect(split.flowDocs).toHaveLength(12)
    expect(split.screenDocs).toHaveLength(12)
    expect(split.screenDocs.reduce((total, doc) => total + doc.data.screens.length, 0)).toBe(480)
  })

  it('returns no chunks for an empty screen list', () => {
    expect(chunkScreens([], 200)).toEqual([])
  })

  it('fills in screen id and order metadata before chunking', () => {
    const split = splitPortfolio({
      projects: [{
        id: 'p',
        flows: [{ id: 'f', nameEn: 'F', nameAr: 'F', screens: [
          { url: 'https://res.cloudinary.com/demo/a.webp', label: 'A' },
          { url: 'https://res.cloudinary.com/demo/b.webp', label: 'B' },
        ] }],
      }],
    })

    const screens = split.screenDocs[0].data.screens
    expect(screens.map((screen: any) => screen.order)).toEqual([0, 1])
    expect(screens[0].id).toBe('f_screen_0')
    expect(screens[1].id).toBe('f_screen_1')
  })

  it('preserves unknown site-level sections instead of dropping them', () => {
    const split = splitPortfolio({
      profile: { nameEn: 'Youssef' },
      certifications: [{ id: 'cert_1' }],
      seo: { ogImage: 'https://storage.example.com/og.webp' },
      projects: [makeProject('p1', [makeFlow('f1', 1)])],
    } as PortfolioRecord)

    expect(split.main.content.certifications).toEqual([{ id: 'cert_1' }])
    expect(split.main.content.seo).toEqual({ ogImage: 'https://storage.example.com/og.webp' })
    expect(split.main.content.projects).toBeUndefined()
  })
})

describe('portfolio schema assemble', () => {
  it('round-trips projects, flows and screens', () => {
    const data: PortfolioRecord = {
      profile: { nameEn: 'Youssef' },
      metrics: [{ id: 'm_users' }],
      projects: [
        makeProject('juhbuz', [makeFlow('flow_a', 3), makeFlow('flow_b', 2)]),
        makeProject('capsule', [makeFlow('flow_c', 1)]),
      ],
    }

    const assembled = reassemble(data)

    expect(assembled?.profile).toEqual({ nameEn: 'Youssef' })
    expect(assembled?.metrics).toEqual([{ id: 'm_users' }])
    expect(assembled?.projects).toHaveLength(2)
    expect(assembled?.projects?.[0].flows).toHaveLength(2)
    expect(assembled?.projects?.[0].flows?.[0].screens).toHaveLength(3)
    expect(assembled?.projects?.[0].screens).toHaveLength(5)
  })

  it('uses project order and flow order instead of document order', () => {
    const split = splitPortfolio({
      projects: [
        makeProject('first', [makeFlow('flow_1', 1), makeFlow('flow_2', 1)]),
        makeProject('second', [makeFlow('flow_3', 1)]),
      ],
    })

    const assembled = assemblePortfolio(
      split.main,
      [...split.projectDocs.map((doc) => doc.data)].reverse(),
      [...split.flowDocs.map((doc) => doc.data)].reverse(),
      [...split.screenDocs.map((doc) => doc.data)].reverse(),
    )

    expect(assembled?.projects?.map((project) => project.id)).toEqual(['first', 'second'])
    expect(assembled?.projects?.[0].flows?.map((flow) => flow.id)).toEqual(['flow_1', 'flow_2'])
  })

  it('falls back to the legacy main.payload shape', () => {
    const legacy = {
      profile: { nameEn: 'Legacy' },
      projects: [{ id: 'old', screens: makeScreens('old', 2) }],
    }

    const assembled = assemblePortfolio({ payload: legacy }, [], [], [])
    expect(assembled).toEqual(legacy)
  })

  it('returns null while a v2 site points at project docs that have not arrived', () => {
    const assembled = assemblePortfolio(
      { schemaVersion: 2, content: { profile: {} }, projectOrder: ['pending'] },
      [],
      [],
      [],
    )
    expect(assembled).toBeNull()
  })

  it('returns null when there is no site document', () => {
    expect(assemblePortfolio(null, [], [], [])).toBeNull()
  })

  it('restores screens in their stored order', () => {
    const assembled = assemblePortfolio(
      { schemaVersion: 2, content: {}, projectOrder: ['p'] },
      [{ id: 'p', order: 0, payload: { titleEn: 'P' }, flowOrder: ['f'] }],
      [{ projectId: 'p', id: 'f', nameEn: 'F', nameAr: 'F', order: 0 }],
      [{
        projectId: 'p',
        flowId: 'f',
        chunkIndex: 0,
        screens: [
          { id: 's2', url: 'https://res.cloudinary.com/demo/2.webp', order: 1 },
          { id: 's1', url: 'https://res.cloudinary.com/demo/1.webp', order: 0 },
        ],
      }],
    )

    expect(assembled?.projects?.[0].flows?.[0].screens?.map((screen) => screen.id)).toEqual(['s1', 's2'])
  })
})

describe('embedded media detection', () => {
  it('finds base64 images and PDFs but ignores svg placeholders and plain URLs', () => {
    const data: PortfolioRecord = {
      profile: {
        portraitUrl: 'data:image/webp;base64,AAAA',
        links: { cvUrl: 'data:application/pdf;base64,BBBB' },
      },
      projects: [{
        id: 'p',
        iconUrl: 'https://storage.example.com/icon.webp',
        flows: [{
          id: 'f',
          screens: [
            { id: 's1', url: 'data:image/png;base64,CCCC' },
            { id: 's2', url: 'data:image/svg+xml;utf8,<svg></svg>' },
            { id: 's3', url: 'https://storage.example.com/s3.webp' },
          ],
        }],
      }],
    }

    const entries = collectEmbeddedMedia(data)
    expect(entries).toHaveLength(3)
    expect(countEmbeddedMedia(data)).toBe(3)
    expect(entries.map((entry) => entry.path)).toEqual([
      'profile.portraitUrl',
      'profile.links.cvUrl',
      'projects[0].flows[0].screens[0].url',
    ])
  })

  it('detects base64 project icons so saves never persist them', () => {
    const data: PortfolioRecord = {
      projects: [{
        id: 'juhbuz',
        iconUrl: 'data:image/webp;base64,AAAA',
        screens: [{ id: 's1', url: 'https://res.cloudinary.com/demo/s1.webp' }],
      }],
    }

    const entries = collectEmbeddedMedia(data)
    expect(entries).toHaveLength(1)
    expect(entries[0].path).toBe('projects[0].iconUrl')
    expect(countEmbeddedMedia(data)).toBe(1)
  })

  it('ignores hosted Cloudinary URLs', () => {
    const data: PortfolioRecord = {
      profile: { portraitUrl: 'https://res.cloudinary.com/demo/portrait.webp' },
      projects: [{ id: 'p', iconUrl: 'https://res.cloudinary.com/demo/icon.webp' }],
    }

    expect(countEmbeddedMedia(data)).toBe(0)
  })
})
