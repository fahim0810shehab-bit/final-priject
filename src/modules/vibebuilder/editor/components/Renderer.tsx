import React from 'react';
import { LayoutElement } from '../../types';
import { componentMap } from './registry';
import { useEditorStore } from '../store';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface RendererProps {
  element: LayoutElement;
}

export const Renderer: React.FC<RendererProps> = ({ element }) => {
  const selectElement = useEditorStore(state => state.selectElement);
  const selectedElementId = useEditorStore(state => state.selectedElementId);
  const isSelected = selectedElementId === element.id;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: element.id, data: { type: 'element', element } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    cursor: 'grab'
  };

  const Component = componentMap[element.type];

  if (!Component) {
    return <div className="p-2 border border-red-500 text-red-500">Unknown Component: {element.type}</div>;
  }

  return (
    <div 
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        e.stopPropagation();
        selectElement(element.id);
      }}
      className={`relative w-full group hover:outline hover:outline-2 hover:outline-primary/50 transition-all ${isSelected ? 'outline outline-2 outline-primary z-10' : ''}`}
    >
      {isSelected && (
        <div className="absolute -top-3 left-0 bg-primary text-primary-foreground text-[10px] px-2 py-0.5 rounded-t-sm">
          {element.type.toUpperCase()}
        </div>
      )}
      <Component id={element.id} props={element.props} />
    </div>
  );
};
