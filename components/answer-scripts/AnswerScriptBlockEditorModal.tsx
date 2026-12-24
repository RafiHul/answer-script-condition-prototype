'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Trash2,
  X,
} from 'lucide-react';
import {
  renderTemplatePreview,
  SUPPORTED_MODIFIERS,
} from '@/lib/answer-scripts/template-modifier';
import type {
  AnswerScriptBlock,
  AnswerScriptBlockType,
  PackageVariableDefinition,
} from '@/lib/answer-scripts/types';

interface AnswerScriptBlockEditorModalProps {
  block: AnswerScriptBlock | null;
  stepNumber: number;
  variableDefinitions: PackageVariableDefinition[];
  variableSamples: Record<string, string>;
  onUpdateBlock: (uid: string, patch: Partial<AnswerScriptBlock>) => void;
  onRemoveBlock: (uid: string) => void;
  onOpenMediaBank: (uid: string) => void;
  onClose: () => void;
}

export function AnswerScriptBlockEditorModal({
  block,
  stepNumber,
  variableDefinitions,
  variableSamples,
  onUpdateBlock,
  onRemoveBlock,
  onOpenMediaBank,
  onClose,
}: AnswerScriptBlockEditorModalProps) {
  const [pendingSwitchType, setPendingSwitchType] =
    useState<AnswerScriptBlockType | null>(null);
  const [variablesExpanded, setVariablesExpanded] = useState(true);
  const [selectedModifierVar, setSelectedModifierVar] = useState<string | null>(
    null
  );

  if (!block) return null;

  const groupedVariables = variableDefinitions.reduce(
    (acc, item) => {
      if (!acc[item.group]) acc[item.group] = [];
      acc[item.group].push(item);
      return acc;
    },
    {} as Record<string, PackageVariableDefinition[]>
  );

  const handleRequestTypeChange = (targetType: AnswerScriptBlockType) => {
    if (block.block_type === targetType) return;
    const hasData =
      (block.block_type === 'text' && block.content.trim().length > 0) ||
      (block.block_type === 'media' &&
        (block.media_url || block.media_bank_item_id));

    if (hasData) {
      setPendingSwitchType(targetType);
      return;
    }

    onUpdateBlock(block._uid, { block_type: targetType });
  };

  const confirmTypeSwitch = () => {
    if (!pendingSwitchType) return;
    if (pendingSwitchType === 'media') {
      onUpdateBlock(block._uid, {
        block_type: 'media',
        content: '',
      });
    } else {
      onUpdateBlock(block._uid, {
        block_type: 'text',
        media_bank_item_id: null,
        media_url: '',
        media_filename: '',
        media_content_type: '',
        media_missing: false,
      });
    }
    setPendingSwitchType(null);
  };

  const insertVariable = (key: string, modifier?: string) => {
    const token = modifier ? `{{${key}|${modifier}}}` : `{{${key}}}`;
    const current = block.content || '';
    const separator = current.length > 0 && !current.endsWith(' ') ? ' ' : '';
    onUpdateBlock(block._uid, { content: `${current}${separator}${token}` });
    setSelectedModifierVar(null);
  };

  const previewText = renderTemplatePreview(block.content, variableSamples);
  const isImage = block.media_content_type?.startsWith('image/');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-xs font-bold text-blue-600 dark:text-blue-400">
              {stepNumber}
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Edit Block #{stepNumber}
            </h3>

            <div className="flex overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleRequestTypeChange('text')}
                className={`px-3 py-1 text-xs font-medium transition-colors ${
                  block.block_type === 'text'
                    ? 'bg-blue-600 text-white'
                    : 'bg-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                Text
              </button>
              <button
                type="button"
                onClick={() => handleRequestTypeChange('media')}
                className={`border-l border-slate-200 px-3 py-1 text-xs font-medium transition-colors dark:border-slate-700 ${
                  block.block_type === 'media'
                    ? 'bg-blue-600 text-white'
                    : 'bg-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                Media
              </button>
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

        {/* Confirm switch banner */}
        {pendingSwitchType && (
          <div className="flex items-start gap-3 border-b border-amber-300 bg-amber-50 px-5 py-3 dark:border-amber-700/60 dark:bg-amber-950/30">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Tukar kepada jenis {pendingSwitchType === 'media' ? 'Media' : 'Text'}?
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                {pendingSwitchType === 'media'
                  ? 'Kandungan teks semasa akan dikosongkan.'
                  : 'Lampiran media semasa akan dipadam.'}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={confirmTypeSwitch}
                  className="rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                >
                  Ya, Tukar
                </button>
                <button
                  type="button"
                  onClick={() => setPendingSwitchType(null)}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="grid flex-1 gap-4 overflow-y-auto p-5">
          {block.block_type === 'text' ? (
            <>
              <div className="grid gap-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Isi Mesej (menyokong template variable)
                </label>
                <textarea
                  rows={5}
                  value={block.content}
                  onChange={e =>
                    onUpdateBlock(block._uid, { content: e.target.value })
                  }
                  placeholder="Tulis mesej balasan di sini... Gunakan {{panggilan}} atau {{package.name}}"
                  className="rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {/* Variable Picker */}
              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/30">
                <button
                  type="button"
                  onClick={() => setVariablesExpanded(prev => !prev)}
                  className="flex items-center justify-between text-left"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Insert Template Variable
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 transition-transform ${
                      variablesExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {variablesExpanded && (
                  <div className="grid gap-3">
                    {Object.entries(groupedVariables).map(([group, defs]) => (
                      <div key={group} className="grid gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          {group}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {defs.map(v => (
                            <div key={v.key} className="relative">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedModifierVar(
                                    selectedModifierVar === v.key ? null : v.key
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                              >
                                <span>{v.label}</span>
                                <code className="text-[10px] text-blue-600 dark:text-blue-400">
                                  {`{{${v.key}}}`}
                                </code>
                              </button>

                              {selectedModifierVar === v.key && (
                                <div className="absolute left-0 top-full z-20 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                                  <button
                                    type="button"
                                    onClick={() => insertVariable(v.key)}
                                    className="w-full rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                                  >
                                    Default ({`{{${v.key}}}`})
                                  </button>
                                  {SUPPORTED_MODIFIERS.map(mod => (
                                    <button
                                      key={mod}
                                      type="button"
                                      onClick={() => insertVariable(v.key, mod)}
                                      className="w-full rounded-lg px-2.5 py-1.5 text-left text-[11px] text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                                    >
                                      |{mod}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Live Preview */}
              {block.content.trim() && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/40">
                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Pratonton (dengan data contoh):
                  </p>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                    {previewText}
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Media Block Editor */}
              {block.media_url || block.media_filename ? (
                <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                  {isImage && block.media_url ? (
                    <img
                      src={block.media_url}
                      alt={block.media_filename}
                      className="h-44 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                      <FileText className="h-6 w-6 text-rose-500" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {block.media_filename}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {block.media_content_type}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenMediaBank(block._uid)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      Tukar daripada Media Bank
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBlock(block._uid, {
                          media_bank_item_id: null,
                          media_url: '',
                          media_filename: '',
                          media_content_type: '',
                        })
                      }
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-400"
                    >
                      Padam Media
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenMediaBank(block._uid)}
                  className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-8 text-center transition-colors hover:border-blue-500 hover:bg-blue-50/30 dark:border-slate-700 dark:bg-slate-800/30"
                >
                  <ImageIcon className="h-8 w-8 text-blue-500" />
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Pilih Media daripada Media Bank
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Menyokong gambar risalah, foto hotel, atau dokumen PDF
                  </p>
                </button>
              )}

              <div className="grid gap-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Kapsyen Media (pilihan)
                </label>
                <textarea
                  rows={3}
                  value={block.content}
                  onChange={e =>
                    onUpdateBlock(block._uid, { content: e.target.value })
                  }
                  placeholder="Tulis kapsyen untuk media ini..."
                  className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <button
            type="button"
            onClick={() => {
              onRemoveBlock(block._uid);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:bg-slate-900 dark:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Padam Blok
          </button>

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
