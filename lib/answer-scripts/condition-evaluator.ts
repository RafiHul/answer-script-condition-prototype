import type {
  AnswerScriptBlock,
  ConditionConfig,
  ConditionRule,
  ConditionRuleOperator,
} from './types';

export const OPERATOR_LABELS: Record<ConditionRuleOperator, string> = {
  equals: 'Sama dengan (==)',
  not_equals: 'Tidak sama dengan (!=)',
  contains: 'Mengandungi',
  not_contains: 'Tidak mengandungi',
  is_empty: 'Kosong',
  is_not_empty: 'Tidak kosong',
  gt: 'Lebih daripada (>)',
  gte: 'Lebih daripada / sama (>=)',
  lt: 'Kurang daripada (<)',
  lte: 'Kurang daripada / sama (<=)',
};

export function evaluateRule(
  rule: ConditionRule,
  context: Record<string, string>
): boolean {
  const rawActual = (context[rule.field] ?? '').trim();
  const rawExpected = (rule.value ?? '').trim();

  switch (rule.operator) {
    case 'is_empty':
      return rawActual.length === 0;
    case 'is_not_empty':
      return rawActual.length > 0;
    case 'equals':
      return rawActual.toLowerCase() === rawExpected.toLowerCase();
    case 'not_equals':
      return rawActual.toLowerCase() !== rawExpected.toLowerCase();
    case 'contains':
      return rawActual.toLowerCase().includes(rawExpected.toLowerCase());
    case 'not_contains':
      return !rawActual.toLowerCase().includes(rawExpected.toLowerCase());
    case 'gt':
      return Number(rawActual) > Number(rawExpected);
    case 'gte':
      return Number(rawActual) >= Number(rawExpected);
    case 'lt':
      return Number(rawActual) < Number(rawExpected);
    case 'lte':
      return Number(rawActual) <= Number(rawExpected);
    default:
      return false;
  }
}

export function evaluateConditionConfig(
  condition: ConditionConfig | undefined,
  context: Record<string, string>
): boolean {
  if (!condition || !condition.rules || condition.rules.length === 0) {
    return true;
  }

  if (condition.logic === 'OR') {
    return condition.rules.some(rule => evaluateRule(rule, context));
  }

  return condition.rules.every(rule => evaluateRule(rule, context));
}

export interface SimulationTrace {
  visitedBlockUids: string[];
  visitedEdgeIds: string[];
  emittedBlocks: AnswerScriptBlock[];
  conditionResults: Record<string, boolean>;
}

/**
 * Simulates execution of an AnswerScript block tree starting from 'trigger'.
 * Mirrors how Rails `AnswerScripts::RunService` would traverse `metadata.parent_uid` & `metadata.branch`.
 */
export function simulateScriptFlow(
  blocks: AnswerScriptBlock[],
  context: Record<string, string>
): SimulationTrace {
  const activeBlocks = blocks
    .filter(b => !b._destroy)
    .sort((a, b) => a.position - b.position);

  const visitedBlockUids: string[] = [];
  const visitedEdgeIds: string[] = [];
  const emittedBlocks: AnswerScriptBlock[] = [];
  const conditionResults: Record<string, boolean> = {};

  const findNext = (parentUid: string, branch: 'next' | 'true' | 'false') =>
    activeBlocks.find(
      b =>
        (b.metadata?.parent_uid ?? 'trigger') === parentUid &&
        (b.metadata?.branch ?? 'next') === branch
    );

  let current: AnswerScriptBlock | undefined = findNext('trigger', 'next');
  let prevNodeId = 'node-trigger';
  let safetyCounter = 0;

  while (current && safetyCounter < 100) {
    safetyCounter += 1;
    const currentNodeId = `node-block-${current._uid}`;
    visitedBlockUids.push(current._uid);
    visitedEdgeIds.push(`edge-${prevNodeId}-${currentNodeId}`);
    prevNodeId = currentNodeId;

    if (current.block_type === 'condition') {
      const result = evaluateConditionConfig(
        current.metadata?.condition,
        context
      );
      conditionResults[current._uid] = result;
      current = findNext(current._uid, result ? 'true' : 'false');
    } else {
      emittedBlocks.push(current);
      current = findNext(current._uid, 'next');
    }
  }

  return {
    visitedBlockUids,
    visitedEdgeIds,
    emittedBlocks,
    conditionResults,
  };
}
