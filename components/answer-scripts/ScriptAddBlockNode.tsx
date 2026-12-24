'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { GitBranch, ImagePlus, Plus, Type } from 'lucide-react';
import type {
  AnswerScriptBlockType,
  BlockBranchType,
} from '@/lib/answer-scripts/types';

export interface AddBlockNodeData extends Record<string, unknown> {
  parentUid: string;
  branch: BlockBranchType;
  onAdd: (
    type: AnswerScriptBlockType,
    parentUid: string,
    branch: BlockBranchType
  ) => void;
}

export function ScriptAddBlockNode({ data }: NodeProps) {
  const nodeData = data as AddBlockNodeData;

  return (
    <div className="relative flex w-68 select-none flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/75 p-4 text-center shadow-sm backdrop-blur transition-all duration-200 hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-blue-500">
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3.5 !w-3.5 !rounded-full !border-2 !border-white !bg-blue-600 transition-transform hover:!scale-125 dark:!border-slate-900"
      />

      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
        <Plus className="h-4 w-4" />
      </div>

      <h4 className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
        Tambah Langkah
      </h4>
      <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
        {nodeData.branch === 'true'
          ? 'Cabang True'
          : nodeData.branch === 'false'
            ? 'Cabang False'
            : 'Langkah seterusnya'}
      </p>

      <div className="mt-3 flex w-full flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            nodeData.onAdd?.('text', nodeData.parentUid, nodeData.branch);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm transition-colors hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Type className="h-3 w-3" />
          Text
        </button>

        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            nodeData.onAdd?.('media', nodeData.parentUid, nodeData.branch);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm transition-colors hover:border-purple-500 hover:text-purple-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <ImagePlus className="h-3 w-3" />
          Media
        </button>

        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            nodeData.onAdd?.('condition', nodeData.parentUid, nodeData.branch);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 shadow-sm transition-colors hover:border-amber-500 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300"
        >
          <GitBranch className="h-3 w-3" />
          If / Else
        </button>
      </div>
    </div>
  );
}
