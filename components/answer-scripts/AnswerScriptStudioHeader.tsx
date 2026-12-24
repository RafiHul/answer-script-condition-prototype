'use client';

import React from 'react';
import {
  ArrowLeft,
  Clock,
  FlaskConical,
  Globe,
  Save,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import type { AnswerScript, AnswerScriptSubCategory } from '@/lib/answer-scripts/types';

interface AnswerScriptStudioHeaderProps {
  draft: AnswerScript;
  subCategories: AnswerScriptSubCategory[];
  hasUnsavedChanges: boolean;
  isSaving?: boolean;
  showSimulator?: boolean;
  onChangeLabel: (label: string) => void;
  onToggleIsOn: (isOn: boolean) => void;
  onOpenSettings: () => void;
  onToggleSimulator: () => void;
  onToggleShare: () => void;
  onSave: () => void;
  onBackToList: () => void;
}

const CATEGORY_LABELS: Record<AnswerScript['category'], string> = {
  faq: 'FAQ',
  greeting: 'Greeting',
  objection: 'Objection',
};

export function AnswerScriptStudioHeader({
  draft,
  subCategories,
  hasUnsavedChanges,
  isSaving = false,
  showSimulator = false,
  onChangeLabel,
  onToggleIsOn,
  onOpenSettings,
  onToggleSimulator,
  onToggleShare,
  onSave,
  onBackToList,
}: AnswerScriptStudioHeaderProps) {
  const selectedSubCategory = subCategories.find(
    s => s.id === draft.answer_script_sub_category_id
  );

  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 md:px-6">
      {/* Left: Back + Inline Editable Title + Metadata Pills */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onBackToList}
          title="Kembali ke senarai skrip"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <input
            type="text"
            value={draft.label}
            onChange={e => onChangeLabel(e.target.value)}
            placeholder="Nama Answer Script..."
            className="h-8 min-w-[160px] max-w-md flex-1 truncate rounded-lg border border-transparent bg-transparent px-2.5 text-sm font-semibold text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-200 focus:border-blue-500 focus:bg-slate-50 focus:outline-none dark:text-slate-100 dark:hover:border-slate-700 dark:focus:bg-slate-800"
          />

          <div className="hidden items-center gap-1.5 lg:flex">
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600 transition-colors hover:bg-blue-500/15 dark:text-blue-400"
            >
              {CATEGORY_LABELS[draft.category] || 'FAQ'}
            </button>

            {selectedSubCategory && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 transition-colors hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {selectedSubCategory.title}
              </button>
            )}

            {draft.delay_minutes > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                <Clock className="h-3 w-3" />
                {draft.delay_minutes}m
              </span>
            )}

            {hasUnsavedChanges && (
              <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                Belum disimpan
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Active Switch, Trigger Config, Share, Save */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onToggleIsOn(!draft.is_on)}
          className={`flex h-8 items-center gap-2 rounded-lg border px-2.5 transition-all ${
            draft.is_on
              ? 'border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          <span
            className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
              draft.is_on ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                draft.is_on ? 'translate-x-3.5' : 'translate-x-0.5'
              }`}
            />
          </span>
          <span className="flex items-center gap-1.5 text-xs font-semibold">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                draft.is_on ? 'animate-pulse bg-teal-500' : 'bg-rose-500'
              }`}
            />
            {draft.is_on ? 'Active' : 'Inactive'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleSimulator}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
            showSimulator
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <FlaskConical className="h-3.5 w-3.5" />
          Test Flow
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Trigger Settings
        </button>

        {draft.id !== null && (
          <button
            type="button"
            onClick={onToggleShare}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
              draft.is_shared
                ? 'border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {draft.is_shared ? (
              <>
                <Globe className="h-3.5 w-3.5" />
                Shared ({draft.clone_count || 0})
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                Share
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {isSaving ? 'Menyimpan...' : draft.id ? 'Kemas Kini Skrip' : 'Simpan Skrip'}
        </button>
      </div>
    </header>
  );
}
