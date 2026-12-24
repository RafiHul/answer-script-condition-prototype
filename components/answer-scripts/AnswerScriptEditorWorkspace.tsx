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
  MediaBankItem,
} from '@/lib/answer-scripts/types';
import { AnswerScriptBlockEditorModal } from './AnswerScriptBlockEditorModal';
import { AnswerScriptStudioHeader } from './AnswerScriptStudioHeader';
import { AnswerScriptTriggerModal } from './AnswerScriptTriggerModal';
import { AnswerScriptWorkflowCanvas } from './AnswerScriptWorkflowCanvas';
import { MediaBankPickerModal } from './MediaBankPickerModal';

let uidCounter = 1000;
const nextUid = () => `block-uid-${uidCounter++}`;

function createEmptyBlock(
  blockType: AnswerScriptBlockType = 'text',
  position = 0
): AnswerScriptBlock {
  return {
    _uid: nextUid(),
    id: null,
    block_type: blockType,
    position,
    content: '',
    metadata: {},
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
    label: 'Script Baru',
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
    blocks: [createEmptyBlock('text', 0)],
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
    setViewMode('editor');
  };

  const createNewScript = () => {
    const empty = createEmptyScript();
    setDraft(empty);
    setSavedSnapshot(JSON.stringify(empty));
    setEditingBlockUid(null);
    setShowTriggerModal(false);
    setViewMode('editor');
  };

  const handleUpdateDraft = (patch: Partial<AnswerScript>) => {
    setDraft(prev => ({ ...prev, ...patch }));
  };

  const handleAddBlock = (type: AnswerScriptBlockType) => {
    const newBlock = createEmptyBlock(type, activeBlocks.length);
    setDraft(prev => ({
      ...prev,
      blocks: [...prev.blocks, newBlock],
    }));
    setEditingBlockUid(newBlock._uid);
  };

  const handleUpdateBlock = (
    uid: string,
    patch: Partial<AnswerScriptBlock>
  ) => {
    setDraft(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => (b._uid === uid ? { ...b, ...patch } : b)),
    }));
  };

  const handleDeleteBlock = (block: AnswerScriptBlock) => {
    if (activeBlocks.length <= 1) {
      showToast('Minimal harus ada 1 block dalam script.');
      return;
    }

    setDraft(prev => {
      const remaining = prev.blocks
        .filter(b => b._uid !== block._uid)
        .map((b, idx) => ({ ...b, position: idx }));
      return { ...prev, blocks: remaining };
    });

    if (editingBlockUid === block._uid) {
      setEditingBlockUid(null);
    }
  };

  const handleMoveBlock = (block: AnswerScriptBlock, direction: -1 | 1) => {
    const currentIdx = activeBlocks.findIndex(b => b._uid === block._uid);
    const targetIdx = currentIdx + direction;
    if (currentIdx < 0 || targetIdx < 0 || targetIdx >= activeBlocks.length) {
      return;
    }

    const reordered = [...activeBlocks];
    const [moved] = reordered.splice(currentIdx, 1);
    reordered.splice(targetIdx, 0, moved);

    const withNewPositions = reordered.map((b, idx) => ({
      ...b,
      position: idx,
    }));

    setDraft(prev => ({ ...prev, blocks: withNewPositions }));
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
      showToast('Label script tidak boleh kosong.');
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
    showToast('Script berhasil disimpan ke local state.');
  };

  const handleToggleShare = () => {
    const nextShared = !draft.is_shared;
    handleUpdateDraft({ is_shared: nextShared });
    showToast(
      nextShared
        ? 'Script dibagikan ke Shared Library (mock).'
        : 'Script dihapus dari Shared Library (mock).'
    );
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-100 dark:bg-slate-950">
      {/* Top Prototype Switcher Bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-4 py-2 text-xs text-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-blue-400" />
          <span className="font-semibold">Answer Script Studio Prototype</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
            Local State Mock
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
            Daftar Script ({scripts.length})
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
            Script Baru
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-5xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Daftar Answer Scripts (Mock)
                </h1>
                <p className="text-xs text-slate-500">
                  Pilih salah satu script untuk dibuka di Workflow Studio Editor.
                </p>
              </div>
              <button
                type="button"
                onClick={createNewScript}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Buat Script Baru
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {scripts.map(script => {
                const subCat = MOCK_SUB_CATEGORIES.find(
                  sc => sc.id === script.answer_script_sub_category_id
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
                        <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-blue-600 dark:text-blue-400">
                          {script.category}
                        </span>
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
                        {script.trigger_instruction || 'Belum ada instruksi trigger.'}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800">
                      <span>{subCat?.title || '-'}</span>
                      <span>{script.blocks.length} blocks</span>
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
            onChangeLabel={label => handleUpdateDraft({ label })}
            onToggleIsOn={is_on => handleUpdateDraft({ is_on })}
            onOpenSettings={() => setShowTriggerModal(true)}
            onToggleShare={handleToggleShare}
            onSave={handleSave}
            onBackToList={() => setViewMode('list')}
          />

          <div className="flex-1 p-3 md:p-4">
            <AnswerScriptWorkflowCanvas
              script={draft}
              subCategoryLabel={subCategoryLabel}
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
