'use client';

import React, { useState } from 'react';
import { FileText, Sparkles, X } from 'lucide-react';
import type {
  AiMatchingPreset,
  AnswerScript,
  AnswerScriptCategory,
  AnswerScriptSubCategory,
  TriggerTemplateItem,
} from '@/lib/answer-scripts/types';

interface AnswerScriptTriggerModalProps {
  show: boolean;
  draft: AnswerScript;
  subCategories: AnswerScriptSubCategory[];
  packages: { id: string; label: string }[];
  presets: AiMatchingPreset[];
  templates: TriggerTemplateItem[];
  onUpdateDraft: (patch: Partial<AnswerScript>) => void;
  onClose: () => void;
}

export function AnswerScriptTriggerModal({
  show,
  draft,
  subCategories,
  packages,
  presets,
  templates,
  onUpdateDraft,
  onClose,
}: AnswerScriptTriggerModalProps) {
  const [showTemplates, setShowTemplates] = useState(false);

  if (!show) return null;

  const hintsText = (draft.hints || []).join(', ');

  const handleHintsChange = (value: string) => {
    const parsed = value
      .split(',')
      .map(item => item.trim())
      .filter(Boolean);
    onUpdateDraft({ hints: parsed });
  };

  const applyPreset = (preset: AiMatchingPreset) => {
    onUpdateDraft({
      trigger_instruction: preset.triggerInstruction,
      trigger_samples: preset.triggerSamples,
    });
  };

  const appendTemplateSamples = (tpl: TriggerTemplateItem) => {
    const existing = draft.trigger_samples.trim();
    const nextSamples = existing ? `${existing}\n${tpl.samples}` : tpl.samples;
    onUpdateDraft({ trigger_samples: nextSamples });
    setShowTemplates(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Trigger & AI Matching Settings
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Tetapkan identiti skrip, tempoh tangguh awal, serta arahan & contoh untuk AI semantic matching.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 gap-5 overflow-y-auto p-5">
          {/* General Settings */}
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Label Skrip *
                </label>
                <input
                  type="text"
                  value={draft.label}
                  onChange={e => onUpdateDraft({ label: e.target.value })}
                  placeholder="Contoh: Maklumat Harga Pakej Umrah"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid gap-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Kategori
                </label>
                <select
                  value={draft.category}
                  onChange={e =>
                    onUpdateDraft({
                      category: e.target.value as AnswerScriptCategory,
                    })
                  }
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="faq">FAQ</option>
                  <option value="greeting">Greeting</option>
                  <option value="objection">Objection</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Sub-Kategori
                </label>
                <select
                  value={draft.answer_script_sub_category_id}
                  onChange={e =>
                    onUpdateDraft({
                      answer_script_sub_category_id: e.target.value
                        ? Number(e.target.value)
                        : '',
                    })
                  }
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">Pilih sub-kategori...</option>
                  {subCategories.map(sc => (
                    <option key={sc.id} value={sc.id}>
                      {sc.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Pakej Berkaitan
                </label>
                <select
                  value={draft.package_id}
                  onChange={e => onUpdateDraft({ package_id: e.target.value })}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">Global (Semua Pakej)</option>
                  {packages.map(pkg => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tempoh Tangguh Awal (minit)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.delay_minutes}
                  onChange={e =>
                    onUpdateDraft({
                      delay_minutes: Math.max(0, parseInt(e.target.value, 10) || 0),
                    })
                  }
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* AI Matching Section */}
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                AI Semantic Matching
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Medan di bawah digabungkan menjadi embedding vector untuk memadankan mesej masuk.
              </p>
            </div>

            <div className="grid gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Kata Kunci / Hints (asingkan dengan koma)
              </label>
              <input
                type="text"
                defaultValue={hintsText}
                onBlur={e => handleHintsChange(e.target.value)}
                placeholder="harga, biaya, dp, cicilan"
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="grid gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Trigger Instruction
              </label>
              <textarea
                rows={3}
                value={draft.trigger_instruction}
                onChange={e =>
                  onUpdateDraft({ trigger_instruction: e.target.value })
                }
                placeholder="Jelaskan bila AI perlu memilih skrip ini..."
                className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="grid gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Trigger Samples (1 contoh setiap baris)
                </label>
                <button
                  type="button"
                  onClick={() => setShowTemplates(prev => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <FileText className="h-3 w-3" />
                  {showTemplates ? 'Tutup Template Library' : 'Pilih daripada Template Library'}
                </button>
              </div>

              {showTemplates && (
                <div className="grid gap-2 rounded-xl border border-blue-500/20 bg-blue-50/50 p-3 dark:bg-blue-950/20">
                  <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                    Klik templat untuk menambah contoh soalan:
                  </p>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {templates.map(tpl => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => appendTemplateSamples(tpl)}
                        className="rounded-lg border border-slate-200 bg-white p-2.5 text-left transition-colors hover:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
                      >
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {tpl.title}
                        </p>
                        <p className="mt-1 line-clamp-2 whitespace-pre-line text-[10px] text-slate-500">
                          {tpl.samples}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <textarea
                rows={4}
                value={draft.trigger_samples}
                onChange={e => onUpdateDraft({ trigger_samples: e.target.value })}
                placeholder={'Berapa harga pakejnya?\nDeposit berapa ya?'}
                className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Quick Fill Presets */}
            <div className="grid gap-2.5 rounded-xl border border-dashed border-slate-300 bg-white/70 p-3.5 dark:border-slate-700 dark:bg-slate-900/50">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Quick-Fill Presets
              </p>
              <div className="grid gap-2.5 md:grid-cols-3">
                {presets.map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="grid gap-1 rounded-xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-blue-500 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-blue-500"
                  >
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {preset.label}
                    </p>
                    <p className="text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                      {preset.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50/60 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
