// Portfolio persistence schema.
//
// Firestore caps every document at 1,048,576 bytes, so the portfolio can no
// longer live in a single `portfolio_cms/main` document once screens carry
// image data. This module contains the pure split/assemble logic used to store
// the portfolio as one lightweight site document plus per-project, per-flow and
// per-screen-chunk documents.
//
// It is deliberately dependency-free so it can run in Node unit tests.

export const PORTFOLIO_SCHEMA_VERSION = 2;

/** Screen metadata is tiny (URLs only), so this cap is generous. */
export const SCREENS_PER_CHUNK = 200;

export type ScreenRecord = {
  id?: string;
  label?: string;
  url?: string;
  [key: string]: any;
};

export type FlowRecord = {
  id?: string;
  nameEn?: string;
  nameAr?: string;
  screens?: ScreenRecord[] | null;
  [key: string]: any;
};

export type ProjectRecord = {
  id?: string;
  flows?: FlowRecord[] | null;
  sections?: FlowRecord[] | null;
  screens?: ScreenRecord[] | null;
  [key: string]: any;
};

export type PortfolioRecord = {
  profile?: Record<string, any>;
  stackTicker?: any[];
  metrics?: any[];
  experience?: any[];
  education?: any[];
  projects?: ProjectRecord[];
  [key: string]: any;
};

export type StoredDocument = {
  docId: string;
  data: Record<string, any>;
};

export type SplitPortfolio = {
  main: Record<string, any>;
  projectDocs: StoredDocument[];
  flowDocs: StoredDocument[];
  screenDocs: StoredDocument[];
};

export type EmbeddedMediaEntry = {
  owner: Record<string, any> | any[];
  key: string | number;
  path: string;
  value: string;
};

function sanitizePart(value: unknown, fallback: string): string {
  const normalized = String(value ?? '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || fallback;
}

function randomToken(): string {
  return Math.random().toString(36).slice(2, 8);
}

/** Safe Firestore document-id segment (no slashes or dots). */
export function sanitizeIdPart(value: unknown, fallback = 'item'): string {
  return sanitizePart(value, fallback);
}

export function projectDocId(projectId: string): string {
  return `project_${sanitizeIdPart(projectId, 'project')}`;
}

export function flowDocId(projectId: string, flowId: string): string {
  return `flow_${sanitizeIdPart(projectId, 'project')}__${sanitizeIdPart(flowId, 'flow')}`;
}

export function screensDocId(projectId: string, flowId: string, chunkIndex: number): string {
  return `screens_${sanitizeIdPart(projectId, 'project')}__${sanitizeIdPart(flowId, 'flow')}__${chunkIndex}`;
}

/**
 * Builds a Firebase Storage path. Every folder is sanitized separately so the
 * resulting path never contains unsafe segments.
 */
export function buildStoragePath(
  appId: string,
  folders: string[],
  fileName: string,
  extension: string,
): string {
  const suffix = `${Date.now()}-${randomToken()}`;
  const folderPath = (Array.isArray(folders) ? folders : [])
    .map((folder) => sanitizePart(folder, 'folder'))
    .join('/');
  const name = `${sanitizePart(fileName, 'media')}-${suffix}.${sanitizePart(extension, 'bin')}`;
  return ['portfolio', sanitizePart(appId, 'app'), folderPath, name]
    .filter(Boolean)
    .join('/');
}

/** Matches base64 image/PDF data URLs that bloat Firestore documents. */
export function isEmbeddedMediaUrl(value: unknown): value is string {
  return typeof value === 'string'
    && /^data:(image\/(?:webp|png|jpe?g|gif|avif)|application\/pdf);base64,/i.test(value);
}

function collectInto(
  node: any,
  path: string,
  entries: EmbeddedMediaEntry[],
): void {
  if (!node || typeof node !== 'object') {
    return;
  }

  if (Array.isArray(node)) {
    node.forEach((item, index) => collectInto(item, `${path}[${index}]`, entries));
    return;
  }

  for (const key of Object.keys(node)) {
    const value = node[key];
    const nextPath = path ? `${path}.${key}` : key;
    if (isEmbeddedMediaUrl(value)) {
      entries.push({ owner: node, key, path: nextPath, value });
      continue;
    }
    collectInto(value, nextPath, entries);
  }
}

/**
 * Finds every embedded base64 image/PDF data URL anywhere in the portfolio.
 * Returns live references so callers can replace values during migration.
 */
export function collectEmbeddedMedia(data: PortfolioRecord): EmbeddedMediaEntry[] {
  const entries: EmbeddedMediaEntry[] = [];
  collectInto(data, '', entries);
  return entries;
}

export function countEmbeddedMedia(data: PortfolioRecord): number {
  return collectEmbeddedMedia(data).length;
}

/** Splits an array into fixed-size chunks; empty input yields no chunks. */
export function chunkScreens<T>(screens: T[], size = SCREENS_PER_CHUNK): T[][] {
  if (!Array.isArray(screens) || screens.length === 0) {
    return [];
  }
  const safeSize = Math.max(1, Math.floor(size));
  const chunks: T[][] = [];
  for (let index = 0; index < screens.length; index += safeSize) {
    chunks.push(screens.slice(index, index + safeSize));
  }
  return chunks;
}

/**
 * Returns the flow list that should be persisted for a project. Supports the
 * canonical `flows`, the `sections` alias and legacy flat `screens`.
 */
export function getProjectFlowRecords(project: ProjectRecord): FlowRecord[] {
  const explicit = Array.isArray(project.flows) && project.flows.length > 0
    ? project.flows
    : Array.isArray(project.sections) && project.sections.length > 0
      ? project.sections
      : null;

  if (explicit) {
    return explicit;
  }

  const legacyScreens = Array.isArray(project.screens) ? project.screens : [];
  if (legacyScreens.length === 0) {
    return [];
  }

  return [{
    id: `${project.id || 'project'}_default_flow`,
    nameEn: 'Screens',
    nameAr: 'الواجهات',
    screens: legacyScreens,
  }];
}

/**
 * Splits a portfolio into the documents written to Firestore:
 *   main      -> site content + project order (small)
 *   project_* -> project fields (no flows/screens) + flow order
 *   flow_*    -> flow names + chunk count (no screens)
 *   screens_* -> up to SCREENS_PER_CHUNK screen metadata records
 */
export function splitPortfolio(data: PortfolioRecord): SplitPortfolio {
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const projectOrder: string[] = [];
  const projectDocs: StoredDocument[] = [];
  const flowDocs: StoredDocument[] = [];
  const screenDocs: StoredDocument[] = [];

  projects.forEach((project, projectIndex) => {
    const projectId = String(project.id || `project_${projectIndex + 1}`);
    const flows = getProjectFlowRecords(project);
    const flowOrder: string[] = [];

    flows.forEach((flow, flowIndex) => {
      const flowId = String(flow.id || `${projectId}_flow_${flowIndex + 1}`);
      const screens = Array.isArray(flow.screens) ? flow.screens : [];
      const chunks = chunkScreens(screens, SCREENS_PER_CHUNK);

      chunks.forEach((chunk, chunkIndex) => {
        screenDocs.push({
          docId: screensDocId(projectId, flowId, chunkIndex),
          data: {
            kind: 'screens',
            projectId,
            flowId,
            chunkIndex,
            screens: chunk,
          },
        });
      });

      flowOrder.push(flowId);
      flowDocs.push({
        docId: flowDocId(projectId, flowId),
        data: {
          kind: 'flow',
          projectId,
          id: flowId,
          order: flowIndex,
          nameEn: flow.nameEn || '',
          nameAr: flow.nameAr || '',
          screenChunkCount: chunks.length,
          screensCount: screens.length,
        },
      });
    });

    const { flows: _flows, sections: _sections, screens: _screens, ...projectFields } = project;
    projectOrder.push(projectId);
    projectDocs.push({
      docId: projectDocId(projectId),
      data: {
        kind: 'project',
        id: projectId,
        order: projectIndex,
        payload: projectFields,
        flowOrder,
      },
    });
  });

  // Everything except the project list is site-level content. Copying all
  // remaining keys (instead of a whitelist) means new CMS sections are never
  // silently dropped on save.
  const { projects: _projects, ...content } = data;

  return {
    main: {
      schemaVersion: PORTFOLIO_SCHEMA_VERSION,
      content,
      projectOrder,
    },
    projectDocs,
    flowDocs,
    screenDocs,
  };
}

function sortByOrder<T extends Record<string, any>>(items: T[]): T[] {
  return [...items].sort((left, right) => {
    const a = typeof left.order === 'number' ? left.order : 0;
    const b = typeof right.order === 'number' ? right.order : 0;
    return a - b;
  });
}

/**
 * Reassembles the portfolio from the split documents. Falls back to the legacy
 * `main.payload` shape so data written before this refactor keeps working.
 *
 * Returns `null` when the site document is missing or when a v2 document points
 * at projects that have not arrived yet (avoids flashing empty projects during
 * the save flip).
 */
export function assemblePortfolio(
  mainDoc: Record<string, any> | null | undefined,
  projectDocs: Array<Record<string, any>>,
  flowDocs: Array<Record<string, any>>,
  screenDocs: Array<Record<string, any>>,
): PortfolioRecord | null {
  if (!mainDoc) {
    return null;
  }

  const isV2 = Boolean(
    mainDoc.schemaVersion >= PORTFOLIO_SCHEMA_VERSION
    && mainDoc.content
    && Array.isArray(mainDoc.projectOrder),
  );

  if (isV2) {
    const projectOrder: string[] = mainDoc.projectOrder;
    if (projectOrder.length > 0 && projectDocs.length === 0) {
      return null;
    }

    const projectsById = new Map(projectDocs.map((doc) => [String(doc.id), doc]));
    const flowsByKey = new Map(flowDocs.map((doc) => [`${doc.projectId}::${doc.id}`, doc]));
    const screensByKey = new Map<string, Array<{ chunkIndex: number; screens: ScreenRecord[] }>>();

    screenDocs.forEach((doc) => {
      const key = `${doc.projectId}::${doc.flowId}`;
      const bucket = screensByKey.get(key) || [];
      bucket.push({
        chunkIndex: typeof doc.chunkIndex === 'number' ? doc.chunkIndex : 0,
        screens: Array.isArray(doc.screens) ? doc.screens : [],
      });
      screensByKey.set(key, bucket);
    });

    const orderedProjects = projectOrder
      .map((projectId) => projectsById.get(String(projectId)))
      .filter((doc): doc is Record<string, any> => Boolean(doc));

    const projects = orderedProjects.map((projectDoc) => {
      const flowIds: string[] = Array.isArray(projectDoc.flowOrder)
        ? projectDoc.flowOrder
        : sortByOrder(flowDocs.filter((doc) => doc.projectId === projectDoc.id)).map((doc) => String(doc.id));

      const flows = flowIds
        .map((flowId) => {
          const flowDoc = flowsByKey.get(`${projectDoc.id}::${flowId}`);
          if (!flowDoc) {
            return null;
          }
          const chunks = screensByKey.get(`${projectDoc.id}::${flowId}`) || [];
          const screens = [...chunks]
            .sort((left, right) => left.chunkIndex - right.chunkIndex)
            .flatMap((chunk) => chunk.screens);
          return {
            id: flowDoc.id,
            nameEn: flowDoc.nameEn || '',
            nameAr: flowDoc.nameAr || '',
            screens,
          };
        })
        .filter((flow): flow is { id: string; nameEn: string; nameAr: string; screens: ScreenRecord[] } => Boolean(flow));

      return {
        ...(projectDoc.payload || {}),
        id: projectDoc.id,
        flows,
        screens: flows.flatMap((flow) => flow.screens),
      };
    });

    return {
      ...mainDoc.content,
      projects,
    };
  }

  if (mainDoc.payload) {
    return mainDoc.payload as PortfolioRecord;
  }

  return null;
}
