'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { ImagePlus, Plus, Type } from 'lucide-react';
import type { AnswerScriptBlockType } from '@/lib/answer-scripts/types';

export interface AddBlockNodeData extends Record<string, unknown> {
  onAdd: (type: AnswerScriptBlockType) => void;
}

export function ScriptAddBlockNode({ data }: NodeProps) {
  const nodeData = data as AddBlockNodeData;

  return (
    <div className="relative flex w-64 select-none flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/70 p-5 text-center shadow-sm backdrop-blur transition-all duration-200 hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-blue-500">
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3.5 !w-3.5 !rounded-full !border-2 !border-white !bg-blue-600 transition-transform hover:!scale-125 dark:!border-slate-900"
      />

      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
        <Plus className="h-5 w-5" />
      </div>

      <h4 className="mt-2.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
        Tambah Block Balasan
      </h4>
      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
        Pilih tipe block untuk langkah berikutnya
      </p>

      <div className="mt-3 flex w-full items-center justify-center gap-2">
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            nodeData.onAdd?.('text');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Type className="h-3.5 w-3.5" />
          Text
        </button>

        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            nodeData.onAdd?.('media');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:border-purple-500 hover:text-purple-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          Media
        </button>
      </div>
    </div>
  );
}
