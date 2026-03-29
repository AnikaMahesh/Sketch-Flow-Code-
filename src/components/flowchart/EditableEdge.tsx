'use client';

import { memo, useState, useCallback, useRef, useEffect } from 'react';
import {
  EdgeProps,
  getSmoothStepPath,
  EdgeLabelRenderer,
} from 'reactflow';

function EditableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  label,
  markerEnd,
  style,
  data,
}: EdgeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(typeof label === 'string' ? label : '');
  const [isHovered, setIsHovered] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(typeof label === 'string' ? label : '');
  }, [label]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  const commit = useCallback(() => {
    setIsEditing(false);
    const trimmed = value.trim();
    if (trimmed !== (label || '')) {
      data?.onEdgeLabelChange?.(id, trimmed);
    }
  }, [value, label, id, data]);

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      data?.onEdgeDelete?.(id);
    },
    [id, data]
  );

  return (
    <>
      <g
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Wider invisible path for easier hover/click */}
        <path
          d={edgePath}
          fill="none"
          stroke="transparent"
          strokeWidth={20}
        />
        <path
          d={edgePath}
          fill="none"
          stroke={style?.stroke as string || '#6366f1'}
          strokeWidth={style?.strokeWidth as number || 2}
          markerEnd={markerEnd}
          className="animated"
          style={{ ...style }}
        />
      </g>
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {isEditing ? (
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commit();
                if (e.key === 'Escape') {
                  setValue(typeof label === 'string' ? label : '');
                  setIsEditing(false);
                }
              }}
              className="bg-white border border-indigo-300 rounded px-1.5 py-0.5 text-xs text-center outline-none focus:border-indigo-500 shadow-sm"
              style={{ width: 80 }}
              placeholder="label"
            />
          ) : (
            <div className="relative flex items-center gap-1">
              <div
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
                className="cursor-text bg-white/90 border border-gray-200 rounded px-1.5 py-0.5 text-xs font-semibold text-gray-700 hover:border-indigo-300 transition-colors shadow-sm"
                title="Double-click to edit label"
              >
                {label || (isHovered ? 'add label' : '\u00A0\u00A0\u00A0')}
              </div>
              {isHovered && (
                <button
                  onClick={handleDelete}
                  className="w-4 h-4 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-[10px] leading-none shadow-sm"
                  title="Delete edge"
                >
                  &times;
                </button>
              )}
            </div>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export default memo(EditableEdge);
