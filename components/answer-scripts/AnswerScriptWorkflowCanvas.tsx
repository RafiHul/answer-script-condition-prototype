'use client';

import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Edge,
  type Node,
  type OnNodesChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowDownUp, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import type { SimulationTrace } from '@/lib/answer-scripts/condition-evaluator';
import type {
  AnswerScript,
  AnswerScriptBlock,
  AnswerScriptBlockType,
  BlockBranchType,
} from '@/lib/answer-scripts/types';
import { ScriptAddBlockNode } from './ScriptAddBlockNode';
import { ScriptBlockNode } from './ScriptBlockNode';
import { ScriptConditionNode } from './ScriptConditionNode';
import { ScriptTriggerNode } from './ScriptTriggerNode';

const nodeTypes = {
  trigger: ScriptTriggerNode,
  block: ScriptBlockNode,
  condition: ScriptConditionNode,
  addBlock: ScriptAddBlockNode,
};

const X_STEP = 400;
const Y_UNIT = 320;

interface AnswerScriptWorkflowCanvasProps {
  script: AnswerScript;
  subCategoryLabel: string;
  simulationTrace?: SimulationTrace | null;
  renderPreview: (content: string) => string;
  onEditTrigger: () => void;
  onAddBlock: (
    type: AnswerScriptBlockType,
    parentUid: string,
    branch: BlockBranchType
  ) => void;
  onEditBlock: (block: AnswerScriptBlock) => void;
  onDeleteBlock: (block: AnswerScriptBlock) => void;
  onMoveBlock: (block: AnswerScriptBlock, direction: -1 | 1) => void;
}

function normalizeTreeBlocks(blocks: AnswerScriptBlock[]): AnswerScriptBlock[] {
  const active = blocks
    .filter(b => !b._destroy)
    .sort((a, b) => a.position - b.position);

  const hasExplicitLinks = active.some(b => Boolean(b.metadata?.parent_uid));
  if (hasExplicitLinks) return active;

  // Fallback for legacy linear blocks without metadata.parent_uid
  return active.map((b, idx) => ({
    ...b,
    metadata: {
      ...b.metadata,
      parent_uid: idx === 0 ? 'trigger' : active[idx - 1]._uid,
      branch: 'next' as const,
    },
  }));
}

function WorkflowCanvasInner({
  script,
  subCategoryLabel,
  simulationTrace,
  renderPreview,
  onEditTrigger,
  onAddBlock,
  onEditBlock,
  onDeleteBlock,
  onMoveBlock,
}: AnswerScriptWorkflowCanvasProps) {
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges] = useEdgesState<Edge>([]);
  const positionsRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const lastTreeSigRef = useRef<string>('');

  const activeBlocks = useMemo(
    () => normalizeTreeBlocks(script.blocks || []),
    [script.blocks]
  );

  const buildGraph = useCallback(
    (shouldFitView = false, resetPositions = false) => {
      if (resetPositions) {
        positionsRef.current.clear();
      }

      const newNodes: Node[] = [];
      const newEdges: Edge[] = [];
      const simActive = Boolean(simulationTrace);
      const visitedUids = new Set(simulationTrace?.visitedBlockUids || []);
      const visitedEdges = new Set(simulationTrace?.visitedEdgeIds || []);

      const findChild = (parentUid: string, branch: BlockBranchType) =>
        activeBlocks.find(
          b =>
            (b.metadata?.parent_uid ?? 'trigger') === parentUid &&
            (b.metadata?.branch ?? 'next') === branch
        );

      const measureHeight = (
        parentUid: string,
        branch: BlockBranchType,
        seen = new Set<string>()
      ): number => {
        const child = findChild(parentUid, branch);
        if (!child || seen.has(child._uid)) return 1;
        seen.add(child._uid);

        if (child.block_type === 'condition') {
          const trueH = measureHeight(child._uid, 'true', new Set(seen));
          const falseH = measureHeight(child._uid, 'false', new Set(seen));
          return Math.max(1.6, trueH + falseH);
        }
        return measureHeight(child._uid, 'next', seen);
      };

      const placeChain = (
        parentUid: string,
        branch: BlockBranchType,
        x: number,
        yCenter: number,
        sourceNodeId: string,
        isRootFirstEdge: boolean,
        seen = new Set<string>()
      ) => {
        const block = findChild(parentUid, branch);
        const edgeColor =
          branch === 'true'
            ? '#10b981'
            : branch === 'false'
              ? '#f43f5e'
              : '#3b82f6';

        if (!block || seen.has(block._uid)) {
          const addNodeId = `node-add-${parentUid}-${branch}`;
          const defaultAddPos = { x, y: yCenter + 15 };
          newNodes.push({
            id: addNodeId,
            type: 'addBlock',
            position: resetPositions
              ? defaultAddPos
              : positionsRef.current.get(addNodeId) || defaultAddPos,
            data: {
              parentUid,
              branch,
              onAdd: onAddBlock,
            },
            selectable: false,
          });

          newEdges.push({
            id: `edge-${sourceNodeId}-${addNodeId}-${branch}`,
            source: sourceNodeId,
            sourceHandle:
              branch === 'true' || branch === 'false' ? branch : undefined,
            target: addNodeId,
            type: 'smoothstep',
            animated: false,
            style: {
              stroke: branch === 'next' ? '#94a3b8' : edgeColor,
              strokeWidth: 1.5,
              strokeDasharray: '4 4',
              opacity: simActive ? 0.35 : 1,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: branch === 'next' ? '#94a3b8' : edgeColor,
            },
            label:
              branch === 'true'
                ? 'True'
                : branch === 'false'
                  ? 'False'
                  : undefined,
            labelBgStyle: { fill: edgeColor, fillOpacity: 0.9 },
            labelStyle: { fill: '#ffffff', fontSize: 10, fontWeight: 700 },
          });
          return;
        }

        seen.add(block._uid);
        const nodeId = `node-block-${block._uid}`;
        const edgeId = `edge-${sourceNodeId}-${nodeId}`;
        const isEdgeMatched = visitedEdges.has(edgeId);
        const isNodeMatched = visitedUids.has(block._uid);

        const defaultPos = { x, y: yCenter };
        const delayMins = Number(script.delay_minutes) || 0;
        const edgeLabel =
          branch === 'true'
            ? 'True'
            : branch === 'false'
              ? 'False'
              : isRootFirstEdge && delayMins > 0
                ? `${delayMins}m`
                : undefined;

        newEdges.push({
          id: edgeId,
          source: sourceNodeId,
          sourceHandle:
            branch === 'true' || branch === 'false' ? branch : undefined,
          target: nodeId,
          type: 'smoothstep',
          animated: simActive ? isEdgeMatched : true,
          style: {
            stroke: edgeColor,
            strokeWidth: simActive && isEdgeMatched ? 3 : 2,
            opacity: simActive && !isEdgeMatched ? 0.25 : 1,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: edgeColor,
          },
          label: edgeLabel,
          labelBgStyle: {
            fill:
              branch === 'true'
                ? '#059669'
                : branch === 'false'
                  ? '#e11d48'
                  : '#1e293b',
            fillOpacity: 0.9,
          },
          labelStyle: { fill: '#ffffff', fontSize: 10, fontWeight: 700 },
        });

        if (block.block_type === 'condition') {
          newNodes.push({
            id: nodeId,
            type: 'condition',
            position: resetPositions
              ? defaultPos
              : positionsRef.current.get(nodeId) || defaultPos,
            data: {
              block,
              stepIndex: block.position + 1,
              simulationActive: simActive,
              simulationMatched: isNodeMatched,
              simulationBranchResult:
                simulationTrace?.conditionResults?.[block._uid],
              onEdit: onEditBlock,
              onDelete: onDeleteBlock,
            },
          });

          const trueH = measureHeight(block._uid, 'true', new Set(seen));
          const falseH = measureHeight(block._uid, 'false', new Set(seen));
          const totalH = trueH + falseH;

          const trueCenter = yCenter - ((totalH - trueH) / 2) * Y_UNIT;
          const falseCenter = yCenter + ((totalH - falseH) / 2) * Y_UNIT;

          placeChain(
            block._uid,
            'true',
            x + X_STEP,
            trueCenter,
            nodeId,
            false,
            new Set(seen)
          );
          placeChain(
            block._uid,
            'false',
            x + X_STEP,
            falseCenter,
            nodeId,
            false,
            new Set(seen)
          );
        } else {
          newNodes.push({
            id: nodeId,
            type: 'block',
            position: resetPositions
              ? defaultPos
              : positionsRef.current.get(nodeId) || defaultPos,
            data: {
              block,
              stepIndex: block.position + 1,
              totalSteps: activeBlocks.length,
              previewText:
                block.block_type === 'text' ? renderPreview(block.content) : '',
              simulationActive: simActive,
              simulationMatched: isNodeMatched,
              onEdit: onEditBlock,
              onDelete: onDeleteBlock,
              onMove: onMoveBlock,
            },
          });

          placeChain(
            block._uid,
            'next',
            x + X_STEP,
            yCenter,
            nodeId,
            false,
            seen
          );
        }
      };

      const rootY = 180;
      newNodes.push({
        id: 'node-trigger',
        type: 'trigger',
        position: positionsRef.current.get('node-trigger') || {
          x: 60,
          y: rootY,
        },
        data: {
          label: script.label,
          category: script.category,
          subCategoryLabel,
          isOn: script.is_on,
          delayMinutes: script.delay_minutes,
          hints: script.hints,
          triggerInstruction: script.trigger_instruction,
          triggerSamples: script.trigger_samples,
          onEditTrigger,
        },
        selectable: false,
      });

      placeChain('trigger', 'next', 60 + X_STEP, rootY, 'node-trigger', true);

      setNodes(newNodes);
      setEdges(newEdges);

      if (shouldFitView) {
        requestAnimationFrame(() => {
          fitView({ padding: 0.2, duration: 350 });
        });
      }
    },
    [
      activeBlocks,
      fitView,
      onAddBlock,
      onDeleteBlock,
      onEditBlock,
      onEditTrigger,
      onMoveBlock,
      renderPreview,
      script.category,
      script.delay_minutes,
      script.hints,
      script.is_on,
      script.label,
      script.trigger_instruction,
      script.trigger_samples,
      setEdges,
      setNodes,
      simulationTrace,
      subCategoryLabel,
    ]
  );

  useEffect(() => {
    const treeSig = activeBlocks
      .map(
        b =>
          `${b._uid}:${b.block_type}:${b.metadata?.parent_uid ?? ''}:${b.metadata?.branch ?? ''}`
      )
      .join('|');
    const structureChanged =
      lastTreeSigRef.current !== '' && lastTreeSigRef.current !== treeSig;
    lastTreeSigRef.current = treeSig;
    buildGraph(structureChanged, structureChanged);
  }, [activeBlocks, buildGraph]);

  const handleNodesChange: OnNodesChange = useCallback(
    changes => {
      onNodesChange(changes);
      for (const change of changes) {
        if (change.type === 'position' && change.position) {
          positionsRef.current.set(change.id, change.position);
        }
      }
    },
    [onNodesChange]
  );

  return (
    <div className="relative h-full min-h-[540px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-inner dark:border-slate-800 dark:bg-[#0f131c]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={handleNodesChange}
        fitView
        minZoom={0.2}
        maxZoom={2}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.5}
          color="#64748b"
          className="opacity-35 dark:opacity-25"
        />

        <Controls position="bottom-right" showInteractive={false} />

        <Panel position="top-left" className="m-3 flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/90 px-2 py-1 shadow-md backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
            <button
              type="button"
              onClick={() => buildGraph(true, true)}
              title="Susun Layout"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowDownUp className="h-3.5 w-3.5" />
              Auto Layout
            </button>
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
            <button
              type="button"
              onClick={() => fitView({ padding: 0.2, duration: 350 })}
              title="Fit View"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => zoomIn({ duration: 200 })}
              title="Zoom In"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => zoomOut({ duration: 200 })}
              title="Zoom Out"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
}

export function AnswerScriptWorkflowCanvas(
  props: AnswerScriptWorkflowCanvasProps
) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
