'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { GitBranch, Pencil, Trash2 } from 'lucide-react';
import { OPERATOR_LABELS } from '@/lib/answer-scripts/condition-evaluator';
import type { AnswerScriptBlock } from '@/lib/answer-scripts/types';

export interface ConditionNodeData extends Record<string, unknown> {
  block: AnswerScriptBlock;
  stepIndex: number;
  simulationActive?: boolean;
  simulationMatched?: boolean;
  simulationBranchResult?: boolean;
  onEdit: (block: AnswerScriptBlock) => void;
  onDelete: (block: AnswerScriptBlock) => void;
}

export function ScriptConditionNode({ data }: NodeProps) {
  const nodeData = data as ConditionNodeData;
  const {
    block,
    simulationActive,
    simulationMatched,
    simulationBranchResult,
  } = nodeData;

  const condition = block.metadata?.condition || {
    label: 'Syarat Baharu',
    logic: 'AND' as const,
    rules: [],
  };

  const rules = condition.rules || [];

  return (
    <div
      onClick={() => nodeData.onEdit?.(block)}
      className={`relative w-80 cursor-pointer select-none rounded-2xl border bg-white/95 p-4 shadow-lg backdrop-blur transition-all duration-200 hover:shadow-xl dark:bg-slate-900/95 ${
        simulationActive && simulationMatched
          ? 'border-emerald-500 ring-2 ring-emerald-500/30'
          : simulationActive && !simulationMatched
            ? 'border-slate-200 opacity-50 dark:border-slate-800'
            : 'border-amber-500/50 hover:border-amber-500'
      }`}
    >
      {/* Left Input Handle */}
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3.5 !w-3.5 !rounded-full !border-2 !border-white !bg-amber-500 transition-transform hover:!scale-125 dark:!border-slate-900"
      />

      {/* Top Accent Bar */}
      <div className="absolute inset-x-0 -top-px h-1 rounded-t-2xl bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500" />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <GitBranch className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            If / Else
          </span>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {condition.logic}
          </span>
        </div>

        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            nodeData.onDelete?.(block);
          }}
          title="Padam syarat & cabangnya"
          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="mt-3 space-y-2 pr-10">
        <h4 className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
          {condition.label || 'Penilaian Syarat'}
        </h4>

        {rules.length > 0 ? (
          <div className="space-y-1">
            {rules.slice(0, 3).map(rule => (
              <div
                key={rule.id}
                className="truncate rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-1 text-[11px] text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-300"
              >
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                  {rule.field}
                </span>{' '}
                <span className="text-slate-500">
                  {OPERATOR_LABELS[rule.operator]?.split(' ')[0] ||
                    rule.operator}
                </span>
                {rule.operator !== 'is_empty' &&
                  rule.operator !== 'is_not_empty' && (
                    <>
                      {' '}
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        &ldquo;{rule.value || '...'}&rdquo;
                      </span>
                    </>
                  )}
              </div>
            ))}
            {rules.length > 3 && (
              <p className="text-[10px] text-slate-400">
                +{rules.length - 3} syarat lagi...
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/50 p-2 text-center text-[11px] text-slate-400 dark:border-slate-700 dark:bg-slate-800/40">
            Klik untuk tambah syarat
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-800">
        <span className="text-[10px] font-medium text-slate-400">
          {rules.length} rule{rules.length === 1 ? '' : 's'}
        </span>
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            nodeData.onEdit?.(block);
          }}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Pencil className="h-3 w-3" />
          Edit Rules
        </button>
      </div>

      {/* Right Branch Indicators + Output Handles */}
      <div
        className={`absolute right-3 top-[34%] flex -translate-y-1/2 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
          simulationActive && simulationMatched && simulationBranchResult === true
            ? 'bg-emerald-500 text-white shadow'
            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
        }`}
      >
        True
      </div>
      <Handle
        id="true"
        type="source"
        position={Position.Right}
        style={{ top: '34%' }}
        className="!h-3.5 !w-3.5 !rounded-full !border-2 !border-white !bg-emerald-500 transition-transform hover:!scale-125 dark:!border-slate-900"
      />

      <div
        className={`absolute right-3 top-[68%] flex -translate-y-1/2 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
          simulationActive &&
          simulationMatched &&
          simulationBranchResult === false
            ? 'bg-rose-500 text-white shadow'
            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
        }`}
      >
        False
      </div>
      <Handle
        id="false"
        type="source"
        position={Position.Right}
        style={{ top: '68%' }}
        className="!h-3.5 !w-3.5 !rounded-full !border-2 !border-white !bg-rose-500 transition-transform hover:!scale-125 dark:!border-slate-900"
      />
    </div>
  );
}
