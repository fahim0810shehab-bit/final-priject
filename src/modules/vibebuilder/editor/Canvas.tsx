import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useEditorStore } from './store';
import { Renderer } from './components/Renderer';

export const Canvas = () => {
  const layout = useEditorStore(state => state.layout);
  const selectElement = useEditorStore(state => state.selectElement);

  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas-droppable',
    data: {
      type: 'canvas'
    }
  });

  return (
    <div 
      className="flex-1 h-full bg-background overflow-y-auto p-8 flex justify-center"
      onClick={() => selectElement(null)}
    >
      <div 
        ref={setNodeRef}
        className={`w-full max-w-4xl min-h-[800px] bg-white text-black shadow-lg transition-colors ${isOver ? 'ring-2 ring-primary ring-offset-4 ring-offset-background' : ''}`}
        style={{
          // Forcing a white canvas for standard web building feel despite dark mode
          backgroundColor: '#ffffff'
        }}
      >
        {layout.length === 0 ? (
          <div className="w-full h-full min-h-[800px] flex items-center justify-center border-2 border-dashed border-gray-300 text-gray-400">
            Drop components here
          </div>
        ) : (
          <SortableContext items={layout.map(el => el.id)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col w-full h-full min-h-[800px]">
              {layout.map((element) => (
                <Renderer key={element.id} element={element} />
              ))}
            </div>
          </SortableContext>
        )}
      </div>
    </div>
  );
};
