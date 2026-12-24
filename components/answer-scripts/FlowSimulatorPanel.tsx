'use client';

import React from 'react';
import { FlaskConical, Play, RotateCcw, X } from 'lucide-react';
import type { SimulationTrace } from '@/lib/answer-scripts/condition-evaluator';
import { renderTemplatePreview } from '@/lib/answer-scripts/template-modifier';
import type { ConditionFieldOption } from '@/lib/answer-scripts/types';

interface FlowSimulatorPanelProps {
  show: boolean;
  fieldOptions: ConditionFieldOption[];
  context: Record<string, string>;
  trace: SimulationTrace | null;
  variableSamples: Record<string, string>;
  onChangeContext: (field: string, value: string) => void;
  onRun: () => void;
  onReset: () => void;
  onClose: () => void;
}

export function FlowSimulatorPanel({
  show,
  fieldOptions,
  context,
  trace,
  variableSamples,
  onChangeContext,
  onRun,
  onReset,
  onClose,
}: FlowSimulatorPanelProps) {
  if (!show) return null;

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-emerald-500" />
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Test Flow Simulator
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Data Konteks Contoh
          </p>
          {fieldOptions.map(field => (
            <div key={field.key} className="grid gap-1">
              <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                {field.label}
              </label>
              <input
                type={field.valueType === 'number' ? 'number' : 'text'}
                value={context[field.key] ?? ''}
                onChange={e => onChangeContext(field.key, e.target.value)}
                placeholder={field.placeholder || ''}
                className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onRun}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Play className="h-3.5 w-3.5" />
            Jalankan Simulasi
          </button>
          {trace && (
            <button
              type="button"
              onClick={onReset}
              title="Reset highlight"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {trace && (
          <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-slate-800">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Output Mesej ({trace.emittedBlocks.length})
            </p>
            {trace.emittedBlocks.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-3 text-center text-[11px] text-slate-400 dark:border-slate-800">
                Tiada blok mesej pada laluan ini.
              </p>
            ) : (
              <div className="space-y-2">
                {trace.emittedBlocks.map((b, i) => (
                  <div
                    key={b._uid}
                    className="rounded-xl border border-emerald-500/30 bg-emerald-50/50 p-2.5 text-xs text-slate-800 dark:bg-emerald-950/20 dark:text-slate-200"
                  >
                    <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <span>
                        #{i + 1} · {b.block_type.toUpperCase()}
                      </span>
                    </div>
                    {b.block_type === 'media' && b.media_filename && (
                      <p className="mb-1 text-[11px] font-medium text-purple-600 dark:text-purple-300">
                        [Media: {b.media_filename}]
                      </p>
                    )}
                    <p className="whitespace-pre-line text-[11px] leading-relaxed">
                      {renderTemplatePreview(b.content, {
                        ...variableSamples,
                        panggilan:
                          context['contact.panggilan'] ||
                          variableSamples.panggilan,
                        'date.remaining_seats':
                          context['date.remaining_seats'] ||
                          variableSamples['date.remaining_seats'],
                      }) || '(Tiada teks)'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
