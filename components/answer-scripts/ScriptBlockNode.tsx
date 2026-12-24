'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  File,
  FileText,
  Image as ImageIcon,
  Pencil,
  Trash2,
  Type,
  Video,
} from 'lucide-react';
import type { AnswerScriptBlock } from '@/lib/answer-scripts/types';

export interface BlockNodeData extends Record<string, unknown> {
  block: AnswerScriptBlock;
  stepIndex: number;
  totalSteps: number;
  previewText: string;
  simulationActive?: boolean;
  simulationMatched?: boolean;
  onEdit: (block: AnswerScriptBlock) => void;
  onDelete: (block: AnswerScriptBlock) => void;
  onMove: (block: AnswerScriptBlock, direction: -1 | 1) => void;
}

const VARIABLE_TOKEN_SPLIT =
  /(\{\{\s*[a-zA-Z0-9_.]+(?:\|[a-z]+)?\s*\}\})/g;
const VARIABLE_TOKEN_TEST =
  /^\{\{\s*[a-zA-Z0-9_.]+(?:\|[a-z]+)?\s*\}\}$/;

export function ScriptBlockNode({ data }: NodeProps) {
  const nodeData = data as BlockNodeData;
  const {
    block,
    stepIndex,
    totalSteps,
    previewText,
    simulationActive,
    simulationMatched,
  } = nodeData;

  const isTextBlock = block.block_type === 'text';
  const isImage = block.media_content_type?.startsWith('image/');
  const isVideo = block.media_content_type?.startsWith('video/');
  const isPdf = block.media_content_type === 'application/pdf';
  const mediaSrc = block.media_preview_url || block.media_url || '';

  return (
    <div
      className={`relative w-80 select-none rounded-2xl border bg-white/95 p-4 shadow-lg shadow-blue-500/5 backdrop-blur transition-all duration-200 hover:shadow-xl dark:bg-slate-900/95 ${
        simulationActive && simulationMatched
          ? 'border-emerald-500 ring-2 ring-emerald-500/30'
          : simulationActive && !simulationMatched
            ? 'border-slate-200 opacity-45 dark:border-slate-800'
            : 'border-blue-500/35 hover:border-blue-500'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3.5 !w-3.5 !rounded-full !border-2 !border-white !bg-blue-600 transition-transform hover:!scale-125 dark:!border-slate-900"
      />

      {/* Top Accent Bar */}
      <div
        className={`absolute inset-x-0 -top-px h-1 rounded-t-2xl ${
          isTextBlock
            ? 'bg-gradient-to-r from-blue-500 via-teal-400 to-blue-500'
            : 'bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500'
        }`}
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/10 text-[11px] font-bold text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
            {stepIndex}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isTextBlock
                ? 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400'
                : 'bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300'
            }`}
          >
            {isTextBlock ? (
              <Type className="h-3 w-3" />
            ) : (
              <ImageIcon className="h-3 w-3" />
            )}
            {isTextBlock ? 'Text' : 'Media'}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          {totalSteps > 1 && (
            <>
              <button
                type="button"
                disabled={stepIndex <= 1}
                onClick={e => {
                  e.stopPropagation();
                  nodeData.onMove?.(block, -1);
                }}
                title="Alih ke kiri"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={stepIndex >= totalSteps}
                onClick={e => {
                  e.stopPropagation();
                  nodeData.onMove?.(block, 1);
                }}
                title="Alih ke kanan"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              nodeData.onDelete?.(block);
            }}
            title="Padam blok"
            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div
        onClick={() => nodeData.onEdit?.(block)}
        className="mt-3 cursor-pointer space-y-2"
      >
        {isTextBlock ? (
          <>
            {block.content && block.content.trim() ? (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 text-xs text-slate-800 transition-colors hover:border-blue-500/40 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200">
                <p className="line-clamp-4 whitespace-pre-line leading-relaxed">
                  {block.content
                    .split(VARIABLE_TOKEN_SPLIT)
                    .map((part, idx) =>
                      VARIABLE_TOKEN_TEST.test(part) ? (
                        <span
                          key={idx}
                          className="inline-block rounded bg-blue-500/15 px-1 py-px font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400"
                        >
                          {part}
                        </span>
                      ) : (
                        <React.Fragment key={idx}>{part}</React.Fragment>
                      )
                    )}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-3 text-center text-xs text-slate-400 hover:border-blue-500/50 dark:border-slate-700 dark:bg-slate-800/40">
                Klik untuk mengisi teks mesej...
              </div>
            )}

            {previewText && previewText !== block.content && (
              <div className="rounded-lg border border-dashed border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Preview:{' '}
                </span>
                <span className="line-clamp-2">{previewText}</span>
              </div>
            )}
          </>
        ) : (
          <>
            {block.media_missing ? (
              <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-2.5 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-400">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Media tidak ditemui</span>
              </div>
            ) : mediaSrc || block.media_filename ? (
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800/50">
                {isImage && mediaSrc && (
                  <div className="relative h-28 w-full overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
                    <img
                      src={mediaSrc}
                      alt={block.media_filename}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {isImage ? (
                    <ImageIcon className="h-4 w-4 shrink-0 text-blue-500" />
                  ) : isVideo ? (
                    <Video className="h-4 w-4 shrink-0 text-blue-500" />
                  ) : isPdf ? (
                    <FileText className="h-4 w-4 shrink-0 text-rose-500" />
                  ) : (
                    <File className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                      {block.media_filename || 'Media dipilih'}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">
                      {block.media_content_type}
                    </p>
                  </div>
                </div>

                {block.content && (
                  <p className="line-clamp-2 border-t border-slate-200 pt-1.5 text-[11px] text-slate-600 dark:border-slate-700 dark:text-slate-300">
                    {block.content}
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-3 text-center text-xs text-slate-400 hover:border-blue-500/50 dark:border-slate-700 dark:bg-slate-800/40">
                Klik untuk memilih media...
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-800">
        <span className="text-[11px] font-medium text-slate-400">
          Step #{stepIndex}
        </span>
        <button
          type="button"
          onClick={() => nodeData.onEdit?.(block)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Pencil className="h-3 w-3" />
          Edit Block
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
