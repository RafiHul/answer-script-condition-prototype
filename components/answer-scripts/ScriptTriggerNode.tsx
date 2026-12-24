'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import {
  Clock,
  MessageSquareQuote,
  PauseCircle,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from 'lucide-react';
import type { AnswerScriptCategory } from '@/lib/answer-scripts/types';

export interface TriggerNodeData extends Record<string, unknown> {
  label: string;
  category: AnswerScriptCategory;
  subCategoryLabel: string;
  isOn: boolean;
  delayMinutes: number;
  hints: string[];
  triggerInstruction: string;
  triggerSamples: string;
  onEditTrigger: () => void;
}

const CATEGORY_LABELS: Record<AnswerScriptCategory, string> = {
  faq: 'FAQ',
  greeting: 'Greeting',
  objection: 'Objection',
};

export function ScriptTriggerNode({ data }: NodeProps) {
  const nodeData = data as TriggerNodeData;
  const isOn = nodeData.isOn !== false;
  const delayMinutes = Number(nodeData.delayMinutes) || 0;
  const hints = nodeData.hints || [];
  const samplesCount = (nodeData.triggerSamples || '')
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean).length;

  return (
    <div
      onClick={() => nodeData.onEditTrigger?.()}
      className={`relative w-72 cursor-pointer select-none rounded-2xl border bg-white/95 p-4 shadow-lg backdrop-blur transition-all duration-200 hover:shadow-xl dark:bg-slate-900/95 ${
        isOn
          ? 'border-blue-500/40 hover:border-blue-500'
          : 'border-amber-500/50 hover:border-amber-500'
      }`}
    >
      {/* Top Accent Line */}
      <div
        className={`absolute inset-x-0 -top-px h-1 rounded-t-2xl ${
          isOn
            ? 'bg-gradient-to-r from-blue-500 via-teal-400 to-blue-500'
            : 'bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400'
        }`}
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-lg ${
              isOn
                ? 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            }`}
          >
            {isOn ? (
              <Sparkles className="h-4 w-4" />
            ) : (
              <PauseCircle className="h-4 w-4" />
            )}
          </div>
          <span
            className={`text-xs font-semibold uppercase tracking-wider ${
              isOn
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            AI Trigger
          </span>
        </div>

        {isOn ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/10 px-2 py-0.5 text-[10px] font-medium text-teal-700 dark:text-teal-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" />
            Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Inactive
          </span>
        )}
      </div>

      {/* Body */}
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-md border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
            {CATEGORY_LABELS[nodeData.category] || 'FAQ'}
          </span>

          {nodeData.subCategoryLabel && (
            <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {nodeData.subCategoryLabel}
            </span>
          )}

          {delayMinutes > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
              <Clock className="h-2.5 w-2.5" />
              {delayMinutes}m
            </span>
          )}
        </div>

        <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
          {nodeData.label || 'Untitled Script'}
        </h3>

        {nodeData.triggerInstruction ? (
          <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {nodeData.triggerInstruction}
          </p>
        ) : (
          <p className="text-xs leading-relaxed text-slate-400">
            Klik untuk mengatur instruksi AI dan contoh pertanyaan trigger.
          </p>
        )}

        {(hints.length > 0 || samplesCount > 0) && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {hints.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Tag className="h-2.5 w-2.5" />
                {hints.length} hints
              </span>
            )}
            {samplesCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <MessageSquareQuote className="h-2.5 w-2.5" />
                {samplesCount} samples
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-800">
        <span className="text-[11px] font-medium text-slate-400">
          Trigger Config
        </span>
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            nodeData.onEditTrigger?.();
          }}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <SlidersHorizontal className="h-3 w-3" />
          Configure
        </button>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-3.5 !w-3.5 !rounded-full !border-2 !border-white !bg-blue-600 transition-transform hover:!scale-125 dark:!border-slate-900"
      />
    </div>
  );
}
