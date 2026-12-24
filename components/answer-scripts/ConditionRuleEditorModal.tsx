'use client';

import React from 'react';
import { GitBranch, Plus, Trash2, X } from 'lucide-react';
import { OPERATOR_LABELS } from '@/lib/answer-scripts/condition-evaluator';
import type {
  AnswerScriptBlock,
  ConditionConfig,
  ConditionFieldOption,
  ConditionLogicOperator,
  ConditionRule,
  ConditionRuleOperator,
} from '@/lib/answer-scripts/types';

interface ConditionRuleEditorModalProps {
  block: AnswerScriptBlock | null;
  fieldOptions: ConditionFieldOption[];
  onUpdateCondition: (uid: string, condition: ConditionConfig) => void;
  onRemoveBlock: (uid: string) => void;
  onClose: () => void;
}

export function ConditionRuleEditorModal({
  block,
  fieldOptions,
  onUpdateCondition,
  onRemoveBlock,
  onClose,
}: ConditionRuleEditorModalProps) {
  if (!block || block.block_type !== 'condition') return null;

  const condition: ConditionConfig = block.metadata?.condition || {
    label: '',
    logic: 'AND',
    rules: [],
  };

  const updateCondition = (patch: Partial<ConditionConfig>) => {
    onUpdateCondition(block._uid, {
      ...condition,
      ...patch,
    });
  };

  const handleAddRule = () => {
    const newRule: ConditionRule = {
      id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      field: fieldOptions[0]?.key || 'contact.current_interest_id',
      operator: 'is_not_empty',
      value: '',
    };
    updateCondition({ rules: [...condition.rules, newRule] });
  };

  const handleUpdateRule = (ruleId: string, patch: Partial<ConditionRule>) => {
    updateCondition({
      rules: condition.rules.map(r => (r.id === ruleId ? { ...r, ...patch } : r)),
    });
  };

  const handleRemoveRule = (ruleId: string) => {
    updateCondition({
      rules: condition.rules.filter(r => r.id !== ruleId),
    });
  };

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
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <GitBranch className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                If / Else Condition Rules
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Jika syarat dipenuhi, jalankan cabang True; jika tidak, jalankan cabang False.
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
          {/* Condition Label + AND/OR */}
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30 sm:grid-cols-3">
            <div className="grid gap-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Label Syarat
              </label>
              <input
                type="text"
                value={condition.label || ''}
                onChange={e => updateCondition({ label: e.target.value })}
                placeholder="Contoh: Sudah pilih pakej & tempat terhad?"
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="grid gap-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Gabungan Syarat
              </label>
              <div className="flex h-9 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                {(['AND', 'OR'] as ConditionLogicOperator[]).map(op => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => updateCondition({ logic: op })}
                    className={`flex-1 text-xs font-bold transition-colors ${
                      condition.logic === op
                        ? 'bg-amber-500 text-white'
                        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Rules List */}
          <div className="grid gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Senarai Syarat ({condition.rules.length})
              </p>
              <button
                type="button"
                onClick={handleAddRule}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Syarat
              </button>
            </div>

            {condition.rules.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center text-xs text-slate-400 dark:border-slate-800">
                Tiada syarat lagi. Klik &ldquo;Tambah Syarat&rdquo; untuk mula menetapkan syarat.
              </div>
            ) : (
              <div className="grid gap-2.5">
                {condition.rules.map((rule, idx) => {
                  const needsValue =
                    rule.operator !== 'is_empty' &&
                    rule.operator !== 'is_not_empty';
                  const fieldDef = fieldOptions.find(f => f.key === rule.field);

                  return (
                    <div
                      key={rule.id}
                      className="grid items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                          {idx === 0 ? 'Field' : condition.logic}
                        </label>
                        <select
                          value={rule.field}
                          onChange={e =>
                            handleUpdateRule(rule.id, { field: e.target.value })
                          }
                          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                          {fieldOptions.map(opt => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                          Operator
                        </label>
                        <select
                          value={rule.operator}
                          onChange={e =>
                            handleUpdateRule(rule.id, {
                              operator: e.target.value as ConditionRuleOperator,
                            })
                          }
                          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                          {Object.entries(OPERATOR_LABELS).map(([op, label]) => (
                            <option key={op} value={op}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <label className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                          Value
                        </label>
                        {needsValue ? (
                          <input
                            type={
                              fieldDef?.valueType === 'number'
                                ? 'number'
                                : 'text'
                            }
                            value={rule.value}
                            onChange={e =>
                              handleUpdateRule(rule.id, {
                                value: e.target.value,
                              })
                            }
                            placeholder={fieldDef?.placeholder || 'Nilai...'}
                            className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          />
                        ) : (
                          <div className="flex h-8 items-center rounded-lg border border-dashed border-slate-200 px-2.5 text-[11px] text-slate-400 dark:border-slate-800">
                            (Tiada nilai diperlukan)
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end sm:col-span-1 sm:pt-4">
                        <button
                          type="button"
                          onClick={() => handleRemoveRule(rule.id)}
                          title="Padam syarat"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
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
            Padam Syarat
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-600"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
