'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FolderOpen,
  Layers,
  Plus,
  Sparkles,
} from 'lucide-react';
import {
  simulateScriptFlow,
  type SimulationTrace,
} from '@/lib/answer-scripts/condition-evaluator';
import {
  CONDITION_FIELD_OPTIONS,
  INITIAL_MOCK_SCRIPTS,
  MOCK_AI_PRESETS,
  MOCK_MEDIA_BANK,
  MOCK_PACKAGES,
  MOCK_PACKAGE_VARIABLES,
  MOCK_SUB_CATEGORIES,
  MOCK_TRIGGER_TEMPLATES,
  MOCK_VARIABLE_SAMPLES,
} from '@/lib/answer-scripts/mock-data';
import { renderTemplatePreview } from '@/lib/answer-scripts/template-modifier';
import type {
  AnswerScript,
  AnswerScriptBlock,
  AnswerScriptBlockType,
  BlockBranchType,
  ConditionConfig,
  MediaBankItem,
} from '@/lib/answer-scripts/types';
import { AnswerScriptBlockEditorModal } from './AnswerScriptBlockEditorModal';
import { AnswerScriptStudioHeader } from './AnswerScriptStudioHeader';
import { AnswerScriptTriggerModal } from './AnswerScriptTriggerModal';
import { AnswerScriptWorkflowCanvas } from './AnswerScriptWorkflowCanvas';
import { ConditionRuleEditorModal } from './ConditionRuleEditorModal';
import { FlowSimulatorPanel } from './FlowSimulatorPanel';
import { MediaBankPickerModal } from './MediaBankPickerModal';

let uidCounter = 1000;
const nextUid = () => `block-uid-${uidCounter++}`;

function createEmptyBlock(
  blockType: AnswerScriptBlockType = 'text',
  position = 0,
  parentUid = 'trigger',
  branch: BlockBranchType = 'next'
): AnswerScriptBlock {
  return {
    _uid: nextUid(),
    id: null,
    block_type: blockType,
    position,
    content: '',
    metadata: {
      parent_uid: parentUid,
      branch,
      ...(blockType === 'condition'
        ? {
            condition: {
              label: 'Syarat Baharu',
              logic: 'AND',
              rules: [
                {
                  id: `rule-${Date.now()}`,
                  field: 'contact.current_interest_id',
                  operator: 'is_not_empty',
                  value: '',
                },
              ],
            },
          }
        : {}),
    },
    media_bank_item_id: null,
    media_missing: false,
    media_url: '',
    media_filename: '',
    media_content_type: '',
    media_preview_url: '',
    _destroy: false,
  };
}

function createEmptyScript(): AnswerScript {
  return {
    id: null,
    label: 'Skrip Baharu',
    category: 'faq',
    answer_script_sub_category_id: MOCK_SUB_CATEGORIES[0].id,
    package_id: '',
    answer_script_folder_id: 1,
    hints: [],
    trigger_instruction: '',
    trigger_samples: '',
    metadata: {},
    is_on: true,
    is_archived: false,
    delay_minutes: 0,
    is_shared: false,
    clone_count: 0,
    blocks: [createEmptyBlock('text', 0, 'trigger', 'next')],
  };
}

function cloneScript(script: AnswerScript): AnswerScript {
  return JSON.parse(JSON.stringify(script));
}

export function AnswerScriptEditorWorkspace() {
  const [scripts, setScripts] = useState<AnswerScript[]>(() =>
    INITIAL_MOCK_SCRIPTS.map(cloneScript)
  );
  const [viewMode, setViewMode] = useState<'list' | 'editor'>('editor');
  const [draft, setDraft] = useState<AnswerScript>(() =>
    cloneScript(INITIAL_MOCK_SCRIPTS[0])
  );
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(INITIAL_MOCK_SCRIPTS[0])
  );

  const [showTriggerModal, setShowTriggerModal] = useState(false);
  const [editingBlockUid, setEditingBlockUid] = useState<string | null>(null);
  const [mediaBankTargetUid, setMediaBankTargetUid] = useState<string | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [showSimulator, setShowSimulator] = useState(false);
  const [simContext, setSimContext] = useState<Record<string, string>>({
    'contact.current_interest_id': 'pkg-umroh-reguler',
    'contact.panggilan': 'Tuan',
    'contact.tags': 'vip',
    'package.id': 'pkg-umroh-reguler',
    'package.name': 'Umrah Biasa 9 Hari',
    'date.remaining_seats': '8',
    'message.text': 'Berapa harga pakej umrah?',
  });
  const [simulationTrace, setSimulationTrace] =
    useState<SimulationTrace | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 2600);
  };

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draft) !== savedSnapshot,
    [draft, savedSnapshot]
  );

  const activeBlocks = useMemo(
    () =>
      draft.blocks
        .filter(b => !b._destroy)
        .sort((a, b) => a.position - b.position),
    [draft.blocks]
  );

  const editingBlock = useMemo(
    () => activeBlocks.find(b => b._uid === editingBlockUid) || null,
    [activeBlocks, editingBlockUid]
  );

  const editingBlockStep = useMemo(() => {
    if (!editingBlock) return 1;
    const idx = activeBlocks.findIndex(b => b._uid === editingBlock._uid);
    return idx >= 0 ? idx + 1 : 1;
  }, [activeBlocks, editingBlock]);

  const subCategoryLabel = useMemo(() => {
    return (
      MOCK_SUB_CATEGORIES.find(
        sc => sc.id === draft.answer_script_sub_category_id
      )?.title || ''
    );
  }, [draft.answer_script_sub_category_id]);

  const openScriptInEditor = (script: AnswerScript) => {
    const cloned = cloneScript(script);
    setDraft(cloned);
    setSavedSnapshot(JSON.stringify(cloned));
    setEditingBlockUid(null);
    setShowTriggerModal(false);
    setSimulationTrace(null);
    setViewMode('editor');
  };

  const createNewScript = () => {
    const empty = createEmptyScript();
    setDraft(empty);
    setSavedSnapshot(JSON.stringify(empty));
    setEditingBlockUid(null);
    setShowTriggerModal(false);
    setSimulationTrace(null);
    setViewMode('editor');
  };

  const handleUpdateDraft = (patch: Partial<AnswerScript>) => {
    setDraft(prev => ({ ...prev, ...patch }));
  };

  const handleAddBlock = (
    type: AnswerScriptBlockType,
    parentUid: string,
    branch: BlockBranchType
  ) => {
    const newBlock = createEmptyBlock(
      type,
      activeBlocks.length,
      parentUid,
      branch
    );
    setDraft(prev => ({
      ...prev,
      blocks: [...prev.blocks, newBlock],
    }));
    setEditingBlockUid(newBlock._uid);
    setSimulationTrace(null);
  };

  const handleUpdateBlock = (
    uid: string,
    patch: Partial<AnswerScriptBlock>
  ) => {
    setDraft(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => (b._uid === uid ? { ...b, ...patch } : b)),
    }));
    setSimulationTrace(null);
  };

  const handleUpdateCondition = (uid: string, condition: ConditionConfig) => {
    setDraft(prev => ({
      ...prev,
      blocks: prev.blocks.map(b =>
        b._uid === uid
          ? { ...b, metadata: { ...b.metadata, condition } }
          : b
      ),
    }));
    setSimulationTrace(null);
  };

  const handleDeleteBlock = (block: AnswerScriptBlock) => {
    if (activeBlocks.length <= 1) {
      showToast('Sekurang-kurangnya perlu ada 1 blok dalam skrip.');
      return;
    }

    setDraft(prev => {
      const currentActive = prev.blocks.filter(b => !b._destroy);

      if (block.block_type === 'condition') {
        // Remove the condition node and all descendants in its True/False subtrees
        const toRemove = new Set<string>([block._uid]);
        let added = true;
        while (added) {
          added = false;
          for (const b of currentActive) {
            const p = b.metadata?.parent_uid;
            if (p && toRemove.has(p) && !toRemove.has(b._uid)) {
              toRemove.add(b._uid);
              added = true;
            }
          }
        }
        const remaining = currentActive
          .filter(b => !toRemove.has(b._uid))
          .map((b, idx) => ({ ...b, position: idx }));
        return { ...prev, blocks: remaining };
      }

      // For linear text/media block, bridge its child directly to its parent
      const parentUid = block.metadata?.parent_uid ?? 'trigger';
      const parentBranch = block.metadata?.branch ?? 'next';

      const remaining = currentActive
        .filter(b => b._uid !== block._uid)
        .map((b, idx) => {
          if (b.metadata?.parent_uid === block._uid) {
            return {
              ...b,
              position: idx,
              metadata: {
                ...b.metadata,
                parent_uid: parentUid,
                branch: parentBranch,
              },
            };
          }
          return { ...b, position: idx };
        });

      return { ...prev, blocks: remaining };
    });

    if (editingBlockUid === block._uid) {
      setEditingBlockUid(null);
    }
    setSimulationTrace(null);
  };

  const handleMoveBlock = (block: AnswerScriptBlock, direction: -1 | 1) => {
    const parentUid = block.metadata?.parent_uid ?? 'trigger';
    const branch = block.metadata?.branch ?? 'next';

    if (direction === -1 && parentUid !== 'trigger') {
      const parentBlock = activeBlocks.find(b => b._uid === parentUid);
      if (!parentBlock || parentBlock.block_type === 'condition') return;

      const grandParentUid = parentBlock.metadata?.parent_uid ?? 'trigger';
      const grandParentBranch = parentBlock.metadata?.branch ?? 'next';
      const childBlock = activeBlocks.find(
        b => b.metadata?.parent_uid === block._uid
      );

      setDraft(prev => ({
        ...prev,
        blocks: prev.blocks.map(b => {
          if (b._uid === block._uid) {
            return {
              ...b,
              metadata: {
                ...b.metadata,
                parent_uid: grandParentUid,
                branch: grandParentBranch,
              },
            };
          }
          if (b._uid === parentBlock._uid) {
            return {
              ...b,
              metadata: {
                ...b.metadata,
                parent_uid: block._uid,
                branch: 'next',
              },
            };
          }
          if (childBlock && b._uid === childBlock._uid) {
            return {
              ...b,
              metadata: {
                ...b.metadata,
                parent_uid: parentBlock._uid,
                branch: 'next',
              },
            };
          }
          return b;
        }),
      }));
      return;
    }

    if (direction === 1) {
      const childBlock = activeBlocks.find(
        b =>
          b.metadata?.parent_uid === block._uid &&
          (b.metadata?.branch ?? 'next') === 'next'
      );
      if (!childBlock || childBlock.block_type === 'condition') return;

      const grandChild = activeBlocks.find(
        b => b.metadata?.parent_uid === childBlock._uid
      );

      setDraft(prev => ({
        ...prev,
        blocks: prev.blocks.map(b => {
          if (b._uid === childBlock._uid) {
            return {
              ...b,
              metadata: {
                ...b.metadata,
                parent_uid: parentUid,
                branch,
              },
            };
          }
          if (b._uid === block._uid) {
            return {
              ...b,
              metadata: {
                ...b.metadata,
                parent_uid: childBlock._uid,
                branch: 'next',
              },
            };
          }
          if (grandChild && b._uid === grandChild._uid) {
            return {
              ...b,
              metadata: {
                ...b.metadata,
                parent_uid: block._uid,
                branch: 'next',
              },
            };
          }
          return b;
        }),
      }));
    }
  };

  const handleSelectMedia = (item: MediaBankItem) => {
    if (!mediaBankTargetUid) return;
    handleUpdateBlock(mediaBankTargetUid, {
      media_bank_item_id: item.id,
      media_url: item.url,
      media_filename: item.name,
      media_content_type: item.content_type,
      media_missing: false,
    });
    setMediaBankTargetUid(null);
  };

  const handleSave = () => {
    if (!draft.label.trim()) {
      showToast('Label skrip tidak boleh kosong.');
      return;
    }

    const nowIso = new Date().toISOString();
    const saved: AnswerScript = cloneScript({
      ...draft,
      id: draft.id ?? Date.now(),
      updated_at: nowIso,
    });

    setScripts(prev => {
      const exists = prev.some(s => s.id === saved.id);
      if (exists) {
        return prev.map(s => (s.id === saved.id ? saved : s));
      }
      return [saved, ...prev];
    });

    setDraft(saved);
    setSavedSnapshot(JSON.stringify(saved));
    showToast('Skrip berjaya disimpan ke local state.');
  };

  const handleToggleShare = () => {
    const nextShared = !draft.is_shared;
    handleUpdateDraft({ is_shared: nextShared });
    showToast(
      nextShared
        ? 'Skrip dikongsi ke Shared Library (mock).'
        : 'Skrip dipadam daripada Shared Library (mock).'
    );
  };

  const handleRunSimulation = () => {
    const trace = simulateScriptFlow(draft.blocks, simContext);
    setSimulationTrace(trace);
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-100 dark:bg-slate-950">
      {/* Top Prototype Switcher Bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-4 py-2 text-xs text-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-blue-400" />
          <span className="font-semibold">Answer Script Studio Prototype</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
            Local State · If/Else Branching
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
              viewMode === 'list'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <FolderOpen className="h-3 w-3" />
            Senarai Skrip ({scripts.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('editor')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
              viewMode === 'editor'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Layers className="h-3 w-3" />
            Workflow Editor
          </button>
          <button
            type="button"
            onClick={createNewScript}
            className="inline-flex items-center gap-1 rounded-md bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-700"
          >
            <Plus className="h-3 w-3" />
            Skrip Baharu
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-5xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Senarai Answer Scripts (Mock)
                </h1>
                <p className="text-xs text-slate-500">
                  Pilih salah satu skrip untuk dibuka di Workflow Studio Editor.
                </p>
              </div>
              <button
                type="button"
                onClick={createNewScript}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Cipta Skrip Baharu
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {scripts.map(script => {
                const subCat = MOCK_SUB_CATEGORIES.find(
                  sc => sc.id === script.answer_script_sub_category_id
                );
                const hasCondition = script.blocks.some(
                  b => b.block_type === 'condition'
                );
                return (
                  <button
                    key={script.id}
                    type="button"
                    onClick={() => openScriptInEditor(script)}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:border-blue-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-blue-600 dark:text-blue-400">
                            {script.category}
                          </span>
                          {hasCondition && (
                            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                              If/Else
                            </span>
                          )}
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            script.is_on
                              ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300'
                              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {script.is_on ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <h3 className="mt-2.5 line-clamp-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {script.label}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                        {script.trigger_instruction ||
                          'Tiada arahan trigger lagi.'}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800">
                      <span>{subCat?.title || '-'}</span>
                      <span>{script.blocks.length} nodes</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden">
          <AnswerScriptStudioHeader
            draft={draft}
            subCategories={MOCK_SUB_CATEGORIES}
            hasUnsavedChanges={hasUnsavedChanges}
            showSimulator={showSimulator}
            onChangeLabel={label => handleUpdateDraft({ label })}
            onToggleIsOn={is_on => handleUpdateDraft({ is_on })}
            onOpenSettings={() => setShowTriggerModal(true)}
            onToggleSimulator={() => setShowSimulator(prev => !prev)}
            onToggleShare={handleToggleShare}
            onSave={handleSave}
            onBackToList={() => setViewMode('list')}
          />

          <div className="flex flex-1 overflow-hidden">
            <div className="flex-1 p-3 md:p-4">
              <AnswerScriptWorkflowCanvas
                script={draft}
                subCategoryLabel={subCategoryLabel}
                simulationTrace={simulationTrace}
                renderPreview={content =>
                  renderTemplatePreview(content, MOCK_VARIABLE_SAMPLES)
                }
                onEditTrigger={() => setShowTriggerModal(true)}
                onAddBlock={handleAddBlock}
                onEditBlock={block => setEditingBlockUid(block._uid)}
                onDeleteBlock={handleDeleteBlock}
                onMoveBlock={handleMoveBlock}
              />
            </div>

            <FlowSimulatorPanel
              show={showSimulator}
              fieldOptions={CONDITION_FIELD_OPTIONS}
              context={simContext}
              trace={simulationTrace}
              variableSamples={MOCK_VARIABLE_SAMPLES}
              onChangeContext={(field, value) =>
                setSimContext(prev => ({ ...prev, [field]: value }))
              }
              onRun={handleRunSimulation}
              onReset={() => setSimulationTrace(null)}
              onClose={() => {
                setShowSimulator(false);
                setSimulationTrace(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Modals */}
      <AnswerScriptTriggerModal
        show={showTriggerModal}
        draft={draft}
        subCategories={MOCK_SUB_CATEGORIES}
        packages={MOCK_PACKAGES}
        presets={MOCK_AI_PRESETS}
        templates={MOCK_TRIGGER_TEMPLATES}
        onUpdateDraft={handleUpdateDraft}
        onClose={() => setShowTriggerModal(false)}
      />

      {editingBlock?.block_type === 'condition' ? (
        <ConditionRuleEditorModal
          block={editingBlock}
          fieldOptions={CONDITION_FIELD_OPTIONS}
          onUpdateCondition={handleUpdateCondition}
          onRemoveBlock={uid => {
            const target = activeBlocks.find(b => b._uid === uid);
            if (target) handleDeleteBlock(target);
          }}
          onClose={() => setEditingBlockUid(null)}
        />
      ) : (
        <AnswerScriptBlockEditorModal
          block={editingBlock}
          stepNumber={editingBlockStep}
          variableDefinitions={MOCK_PACKAGE_VARIABLES}
          variableSamples={MOCK_VARIABLE_SAMPLES}
          onUpdateBlock={handleUpdateBlock}
          onRemoveBlock={uid => {
            const target = activeBlocks.find(b => b._uid === uid);
            if (target) handleDeleteBlock(target);
          }}
          onOpenMediaBank={uid => setMediaBankTargetUid(uid)}
          onClose={() => setEditingBlockUid(null)}
        />
      )}

      <MediaBankPickerModal
        show={Boolean(mediaBankTargetUid)}
        items={MOCK_MEDIA_BANK}
        onSelect={handleSelectMedia}
        onClose={() => setMediaBankTargetUid(null)}
      />

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-[70] flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-teal-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
