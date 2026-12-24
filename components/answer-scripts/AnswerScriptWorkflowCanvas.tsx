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
import type {
  AnswerScript,
  AnswerScriptBlock,
  AnswerScriptBlockType,
} from '@/lib/answer-scripts/types';
import { ScriptAddBlockNode } from './ScriptAddBlockNode';
import { ScriptBlockNode } from './ScriptBlockNode';
import { ScriptTriggerNode } from './ScriptTriggerNode';

const nodeTypes = {
  trigger: ScriptTriggerNode,
  block: ScriptBlockNode,
  addBlock: ScriptAddBlockNode,
};

interface AnswerScriptWorkflowCanvasProps {
  script: AnswerScript;
  subCategoryLabel: string;
  renderPreview: (content: string) => string;
  onEditTrigger: () => void;
  onAddBlock: (type: AnswerScriptBlockType) => void;
  onEditBlock: (block: AnswerScriptBlock) => void;
  onDeleteBlock: (block: AnswerScriptBlock) => void;
  onMoveBlock: (block: AnswerScriptBlock, direction: -1 | 1) => void;
}

function WorkflowCanvasInner({
  script,
  subCategoryLabel,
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
  const lastOrderSigRef = useRef<string>('');

  const activeBlocks = useMemo(
    () =>
      (script.blocks || [])
        .filter(b => !b._destroy)
        .sort((a, b) => a.position - b.position),
    [script.blocks]
  );

  const buildGraph = useCallback(
    (shouldFitView = false, resetPositions = false) => {
      if (resetPositions) {
        positionsRef.current.clear();
      }

      const newNodes: Node[] = [];
      const newEdges: Edge[] = [];

      newNodes.push({
        id: 'node-trigger',
        type: 'trigger',
        position: positionsRef.current.get('node-trigger') || { x: 60, y: 140 },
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

      let previousNodeId = 'node-trigger';

      activeBlocks.forEach((block, index) => {
        const nodeId = `node-block-${block._uid}`;
        const defaultPos = { x: 430 + index * 400, y: 140 };
        newNodes.push({
          id: nodeId,
          type: 'block',
          position: resetPositions
            ? defaultPos
            : positionsRef.current.get(nodeId) || defaultPos,
          data: {
            block,
            stepIndex: index + 1,
            totalSteps: activeBlocks.length,
            previewText:
              block.block_type === 'text' ? renderPreview(block.content) : '',
            onEdit: onEditBlock,
            onDelete: onDeleteBlock,
            onMove: onMoveBlock,
          },
        });

        const isFirstBlock = index === 0;
        const delayMins = Number(script.delay_minutes) || 0;
        const edgeLabel =
          isFirstBlock && delayMins > 0 ? `${delayMins}m` : `#${index + 1}`;

        newEdges.push({
          id: `edge-${previousNodeId}-${nodeId}`,
          source: previousNodeId,
          target: nodeId,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#3b82f6', strokeWidth: 2 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#3b82f6',
          },
          label: edgeLabel,
          labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 },
          labelStyle: { fill: '#ffffff', fontSize: 11, fontWeight: 600 },
        });

        previousNodeId = nodeId;
      });

      const addNodeId = 'node-add-block';
      const defaultAddPos = {
        x: 430 + activeBlocks.length * 400,
        y: 165,
      };
      newNodes.push({
        id: addNodeId,
        type: 'addBlock',
        position: resetPositions
          ? defaultAddPos
          : positionsRef.current.get(addNodeId) || defaultAddPos,
        data: {
          onAdd: onAddBlock,
        },
        selectable: false,
      });

      newEdges.push({
        id: `edge-${previousNodeId}-${addNodeId}`,
        source: previousNodeId,
        target: addNodeId,
        type: 'smoothstep',
        animated: false,
        style: {
          stroke: '#94a3b8',
          strokeWidth: 1.5,
          strokeDasharray: '4 4',
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#94a3b8',
        },
      });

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
      subCategoryLabel,
    ]
  );

  useEffect(() => {
    const orderSig = activeBlocks.map(b => b._uid).join(',');
    const orderChanged =
      lastOrderSigRef.current !== '' && lastOrderSigRef.current !== orderSig;
    lastOrderSigRef.current = orderSig;
    buildGraph(orderChanged, orderChanged);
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
        minZoom={0.25}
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
              title="Rapikan Layout"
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
