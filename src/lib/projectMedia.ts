// Project media helpers.
//
// The CMS can store screens in one of two shapes:
//   1. The canonical `flows` (or legacy alias `sections`) array with nested screens.
//   2. The original flat `screens` array used before flow grouping existed.
//
// Everything in the UI reads through these helpers so both shapes behave the
// same and there is no artificial cap on the number of flows or screens.

export type ProjectScreen = {
  id?: string;
  label?: string;
  url?: string;
};

export type NormalizedScreen = {
  id: string;
  label: string;
  url: string;
};

export type ProjectFlow = {
  id?: string;
  nameEn?: string;
  nameAr?: string;
  titleEn?: string;
  titleAr?: string;
  name?: string;
  title?: string;
  screens?: ProjectScreen[] | null;
};

export type NormalizedFlow = {
  id: string;
  nameEn: string;
  nameAr: string;
  screens: NormalizedScreen[];
};

export type ProjectWithMedia = {
  id?: string;
  screens?: ProjectScreen[] | null;
  flows?: ProjectFlow[] | null;
  sections?: ProjectFlow[] | null;
};

export type StepTarget = {
  flowIndex: number;
  screenIndex: number;
};

function firstNonEmpty(...values: Array<string | undefined | null>): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return '';
}

function isValidScreen(screen: ProjectScreen | null | undefined): screen is ProjectScreen & { url: string } {
  return Boolean(screen && typeof screen.url === 'string' && screen.url.trim().length > 0);
}

function normalizeFlow(
  flow: ProjectFlow,
  index: number,
  projectId: string,
  preserveEmptyNames: boolean,
): NormalizedFlow {
  const flowId = flow.id || `${projectId}_flow_${index}`;
  const screens = (Array.isArray(flow.screens) ? flow.screens : [])
    .filter(isValidScreen)
    .map((screen, screenIndex) => ({
      id: screen.id || `${flowId}_screen_${screenIndex}`,
      label: typeof screen.label === 'string' ? screen.label : '',
      url: screen.url,
    }));

  const nameEn = preserveEmptyNames
    ? firstNonEmpty(flow.nameEn, flow.titleEn, flow.name, flow.title)
    : firstNonEmpty(flow.nameEn, flow.titleEn, flow.name, flow.title, `Flow ${index + 1}`);
  const nameAr = preserveEmptyNames
    ? firstNonEmpty(flow.nameAr, flow.titleAr, flow.name, flow.title)
    : firstNonEmpty(flow.nameAr, flow.titleAr, flow.name, flow.title, `التدفق ${index + 1}`);

  return {
    id: flowId,
    nameEn,
    nameAr,
    screens,
  };
}

/**
 * Returns every flow in project order.
 *
 * Explicit `flows` win, then the `sections` alias, then a single fallback flow
 * built from the legacy flat `screens` array. By default, empty flows are
 * removed because the inspection modal only navigates real screens; the CMS
 * passes `{ includeEmpty: true }` so newly created flows remain editable.
 */
export function getProjectFlows(
  project: ProjectWithMedia | null | undefined,
  options: { includeEmpty?: boolean; preserveEmptyNames?: boolean } = {},
): NormalizedFlow[] {
  if (!project) {
    return [];
  }

  const includeEmpty = options.includeEmpty ?? false;
  const preserveEmptyNames = options.preserveEmptyNames ?? false;
  const projectId = project.id || 'project';
  const explicitFlows = Array.isArray(project.flows) && project.flows.length > 0
    ? project.flows
    : Array.isArray(project.sections) && project.sections.length > 0
      ? project.sections
      : null;
  const legacyScreens = Array.isArray(project.screens)
    ? project.screens.filter(isValidScreen)
    : [];

  const rawFlows: ProjectFlow[] = explicitFlows ?? (legacyScreens.length > 0
    ? [{
        id: `${projectId}_default_flow`,
        nameEn: 'Screens',
        nameAr: 'الواجهات',
        screens: legacyScreens,
      }]
    : []);

  const normalized = rawFlows.map((flow, index) => normalizeFlow(flow, index, projectId, preserveEmptyNames));
  return includeEmpty ? normalized : normalized.filter((flow) => flow.screens.length > 0);
}

/** Flows that contain at least one screen, ready for inspection/navigation. */
export function getInspectableFlows(project: ProjectWithMedia | null | undefined): NormalizedFlow[] {
  return getProjectFlows(project);
}

/** Total screens across every flow, with no cap. */
export function getProjectScreenCount(project: ProjectWithMedia | null | undefined): number {
  return getProjectFlows(project).reduce((total, flow) => total + flow.screens.length, 0);
}

/** Bilingual flow tab label. */
export function getFlowLabel(flow: NormalizedFlow, isArabic: boolean): string {
  const preferred = isArabic ? flow.nameAr : flow.nameEn;
  const fallback = isArabic ? flow.nameEn : flow.nameAr;
  return preferred || fallback || (isArabic ? 'التدفق' : 'Flow');
}

/**
 * Resolves the next/previous screen across flow boundaries.
 *
 * Stepping forward from the last screen of a flow moves to the first screen of
 * the next flow. Stepping backward from the first screen moves to the last
 * screen of the previous flow. The project wraps at both ends, matching the
 * existing carousel behaviour.
 *
 * `flows` must be inspectable flows (all contain at least one screen).
 */
export function getStepTarget(
  flows: NormalizedFlow[],
  flowIndex: number,
  screenIndex: number,
  direction: 1 | -1,
): StepTarget | null {
  if (!Array.isArray(flows) || flows.length === 0) {
    return null;
  }

  const safeFlowIndex = Math.min(Math.max(0, flowIndex), flows.length - 1);
  const currentScreens = flows[safeFlowIndex]?.screens || [];
  if (currentScreens.length === 0) {
    return null;
  }
  const safeScreenIndex = Math.min(Math.max(0, screenIndex), currentScreens.length - 1);

  if (direction > 0) {
    if (safeScreenIndex < currentScreens.length - 1) {
      return { flowIndex: safeFlowIndex, screenIndex: safeScreenIndex + 1 };
    }
    if (safeFlowIndex < flows.length - 1) {
      return { flowIndex: safeFlowIndex + 1, screenIndex: 0 };
    }
    return { flowIndex: 0, screenIndex: 0 };
  }

  if (safeScreenIndex > 0) {
    return { flowIndex: safeFlowIndex, screenIndex: safeScreenIndex - 1 };
  }
  if (safeFlowIndex > 0) {
    const previousFlow = flows[safeFlowIndex - 1];
    return {
      flowIndex: safeFlowIndex - 1,
      screenIndex: Math.max(0, previousFlow.screens.length - 1),
    };
  }

  const lastFlow = flows[flows.length - 1];
  return {
    flowIndex: flows.length - 1,
    screenIndex: Math.max(0, lastFlow.screens.length - 1),
  };
}

/** Flat screen list used to keep the legacy `screens` field in sync on save. */
export function flattenFlowScreens(flows: NormalizedFlow[]): NormalizedScreen[] {
  return flows.flatMap((flow) => flow.screens);
}
