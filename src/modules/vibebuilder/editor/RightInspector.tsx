import React from 'react';
import { useEditorStore } from './store';
import { vibeTheme } from '../theme';
import { Trash2 } from 'lucide-react';

export const RightInspector = () => {
  const selectedElementId = useEditorStore(state => state.selectedElementId);
  const layout = useEditorStore(state => state.layout);
  const updateElementProps = useEditorStore(state => state.updateElementProps);
  const removeElement = useEditorStore(state => state.removeElement);

  const selectedElement = layout.find(el => el.id === selectedElementId);

  if (!selectedElement) {
    return (
      <div className="w-72 h-full border-l border-border bg-surface flex flex-col items-center justify-center p-4 text-center">
        <p className="text-muted-foreground text-sm">Select an element to edit its properties.</p>
      </div>
    );
  }

  const { type, props } = selectedElement;

  const handleChange = (key: string, value: any) => {
    updateElementProps(selectedElement.id, { [key]: value });
  };

  const renderField = (label: string, key: string, type: 'text' | 'color' | 'number' = 'text', defaultValue: string = '') => (
    <div className="mb-4">
      <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">{label}</label>
      <input
        type={type}
        value={props[key] ?? defaultValue}
        onChange={(e) => handleChange(key, e.target.value)}
        className={`w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${type === 'color' ? 'h-10 p-1' : ''}`}
      />
    </div>
  );

  return (
    <div className="w-72 h-full border-l border-border bg-surface flex flex-col">
      <div className="p-4 border-b border-border flex justify-between items-center">
        <div>
          <h2 className="font-semibold text-lg capitalize" style={{ fontFamily: vibeTheme.typography.headingFont }}>
            {type} Props
          </h2>
          <p className="text-xs text-muted-foreground mt-1 font-mono">ID: {selectedElement.id.split('-')[0]}</p>
        </div>
        <button 
          onClick={() => removeElement(selectedElement.id)}
          className="text-muted-foreground hover:text-destructive transition-colors p-2 rounded-md hover:bg-destructive/10"
          title="Delete Element"
        >
          <Trash2 size={16} />
        </button>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto">
        {/* Render fields based on component type */}
        {type === 'text' && (
          <>
            <div className="mb-4">
              <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Content</label>
              <textarea
                value={props.content ?? 'Enter text here'}
                onChange={(e) => handleChange('content', e.target.value)}
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary min-h-[100px]"
              />
            </div>
            {renderField('Color', 'color', 'color', vibeTheme.colors.text)}
            {renderField('Font Size', 'fontSize', 'text', vibeTheme.typography.baseSize)}
            <div className="mb-4">
              <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Align</label>
              <select 
                value={props.textAlign || 'left'} 
                onChange={e => handleChange('textAlign', e.target.value)}
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
          </>
        )}

        {type === 'image' && (
          <>
            {renderField('Image URL', 'url', 'text', 'https://via.placeholder.com/150')}
            {renderField('Alt Text', 'alt', 'text', 'Placeholder')}
            {renderField('Width', 'width', 'text', '100%')}
            {renderField('Border Radius', 'borderRadius', 'text', '0px')}
          </>
        )}

        {type === 'button' && (
          <>
            {renderField('Label', 'label', 'text', 'Click Me')}
            {renderField('Background Color', 'backgroundColor', 'color', vibeTheme.colors.primary)}
            {renderField('Text Color', 'color', 'color', '#ffffff')}
            {renderField('Padding', 'padding', 'text', '8px 16px')}
            {renderField('Border Radius', 'borderRadius', 'text', '4px')}
            
            <div className="mt-4 mb-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Link to Page</label>
              <select 
                value={useEditorStore.getState().pages.some(p => p.id === props.linkTo) ? props.linkTo : ''} 
                onChange={e => handleChange('linkTo', e.target.value)}
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">-- None --</option>
                {useEditorStore.getState().pages.map(page => (
                  <option key={page.id} value={page.id}>{page.name}</option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 mt-4 text-sm cursor-pointer">
              <input 
                type="checkbox" 
                checked={props.fullWidth || false} 
                onChange={(e) => handleChange('fullWidth', e.target.checked)}
                className="rounded text-primary focus:ring-primary"
              />
              Full Width Button
            </label>
          </>
        )}

        {type === 'section' && (
          <>
            {renderField('Background Color', 'backgroundColor', 'color', '#ffffff')}
            {renderField('Padding', 'padding', 'text', '24px')}
            {renderField('Min Height', 'minHeight', 'text', '50px')}
          </>
        )}
      </div>
    </div>
  );
};
