'use client';

import { memo, useState, useCallback, useRef, useEffect } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface EditableNodeData {
  label: string;
  onLabelChange?: (nodeId: string, newLabel: string) => void;
  onDelete?: (nodeId: string) => void;
}

function EditableLabel({
  nodeId,
  label,
  onLabelChange,
  className,
}: {
  nodeId: string;
  label: string;
  onLabelChange?: (nodeId: string, newLabel: string) => void;
  className?: string;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(label);
  }, [label]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const commit = useCallback(() => {
    setIsEditing(false);
    const trimmed = value.trim();
    if (trimmed && trimmed !== label) {
      onLabelChange?.(nodeId, trimmed);
    } else {
      setValue(label);
    }
  }, [value, label, nodeId, onLabelChange]);

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            setValue(label);
            setIsEditing(false);
          }
        }}
        className={`bg-white/80 border border-gray-300 rounded px-1 py-0.5 text-center outline-none focus:border-indigo-400 ${className ?? ''}`}
        style={{ width: '100%', fontSize: 'inherit' }}
      />
    );
  }

  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      className={`cursor-text select-none ${className ?? ''}`}
      title="Double-click to edit"
    >
      {label}
    </div>
  );
}

function DeleteButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="absolute -top-2 -right-2 z-20 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs leading-none opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
      title="Delete node"
    >
      &times;
    </button>
  );
}

export const InputNode = memo(function InputNode({ id, data }: NodeProps<EditableNodeData>) {
  return (
    <div className="group relative px-4 py-3 border-2 border-blue-400 bg-blue-50 rounded-md shadow-md min-w-[160px] text-center">
      {data.onDelete && <DeleteButton onClick={() => data.onDelete!(id)} />}
      <Handle type="target" position={Position.Top} className="!bg-blue-400" />
      <EditableLabel
        nodeId={id}
        label={data.label}
        onLabelChange={data.onLabelChange}
        className="text-sm font-semibold text-blue-800"
      />
      <Handle type="source" position={Position.Bottom} className="!bg-blue-400" />
    </div>
  );
});

export const ProcessNode = memo(function ProcessNode({ id, data }: NodeProps<EditableNodeData>) {
  return (
    <div className="group relative px-4 py-3 border-2 border-gray-400 bg-gray-50 rounded-xl shadow-md min-w-[160px] text-center">
      {data.onDelete && <DeleteButton onClick={() => data.onDelete!(id)} />}
      <Handle type="target" position={Position.Top} className="!bg-gray-400" />
      <EditableLabel
        nodeId={id}
        label={data.label}
        onLabelChange={data.onLabelChange}
        className="text-sm font-medium text-gray-800"
      />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-400" />
    </div>
  );
});

export const DecisionNode = memo(function DecisionNode({ id, data }: NodeProps<EditableNodeData>) {
  return (
    <div className="group relative" style={{ width: 160, height: 120 }}>
      {data.onDelete && <DeleteButton onClick={() => data.onDelete!(id)} />}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-yellow-500"
        style={{ left: '50%', top: -4 }}
      />
      <div
        className="absolute border-2 border-yellow-500 bg-yellow-50 shadow-md"
        style={{
          width: 110,
          height: 110,
          top: 5,
          left: 25,
          transform: 'rotate(45deg)',
          borderRadius: 4,
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center text-center z-10 px-4">
        <EditableLabel
          nodeId={id}
          label={data.label}
          onLabelChange={data.onLabelChange}
          className="text-xs font-semibold text-yellow-800 leading-tight"
        />
      </div>
      <Handle
        type="source"
        position={Position.Left}
        id="no"
        className="!bg-yellow-500"
        style={{ top: '50%', left: -4 }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="yes"
        className="!bg-yellow-500"
        style={{ top: '50%', right: -4 }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="default"
        className="!bg-yellow-500"
        style={{ left: '50%', bottom: -4 }}
      />
    </div>
  );
});

export const OutputNode = memo(function OutputNode({ id, data }: NodeProps<EditableNodeData>) {
  return (
    <div className="group relative px-4 py-3 border-2 border-green-400 bg-green-50 rounded-xl shadow-md min-w-[160px] text-center ring-2 ring-green-200 ring-offset-1">
      {data.onDelete && <DeleteButton onClick={() => data.onDelete!(id)} />}
      <Handle type="target" position={Position.Top} className="!bg-green-400" />
      <EditableLabel
        nodeId={id}
        label={data.label}
        onLabelChange={data.onLabelChange}
        className="text-sm font-semibold text-green-800"
      />
      <Handle type="source" position={Position.Bottom} className="!bg-green-400" />
    </div>
  );
});

export const nodeTypes = {
  inputNode: InputNode,
  processNode: ProcessNode,
  decisionNode: DecisionNode,
  outputNode: OutputNode,
};
