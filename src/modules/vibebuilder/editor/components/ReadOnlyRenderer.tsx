import React from 'react';
import { LayoutElement } from '../../types';
import { componentMap } from './registry';

interface ReadOnlyRendererProps {
  element: LayoutElement;
}

export const ReadOnlyRenderer: React.FC<ReadOnlyRendererProps> = ({ element }) => {
  const Component = componentMap[element.type];

  if (!Component) {
    return null;
  }

  return (
    <div className="w-full">
      <Component id={element.id} props={element.props} readOnly={true} />
    </div>
  );
};
