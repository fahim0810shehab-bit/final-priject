import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEditorStore } from '../store';
import { vibeTheme } from '../../theme';

export const TextComponent = ({ id, props, readOnly }: { id: string; props: Record<string, any>; readOnly?: boolean }) => {
  return (
    <div 
      className="p-2 w-full"
      style={{
        color: props.color || vibeTheme.colors.text,
        fontSize: props.fontSize || vibeTheme.typography.baseSize,
        fontFamily: vibeTheme.typography.fontFamily,
        textAlign: props.textAlign || 'left'
      }}
    >
      {props.content || 'Enter text here'}
    </div>
  );
};

export const ImageComponent = ({ id, props, readOnly }: { id: string; props: Record<string, any>; readOnly?: boolean }) => {
  return (
    <div className="w-full flex justify-center p-2">
      <img 
        src={props.url || 'https://via.placeholder.com/150'} 
        alt={props.alt || 'Placeholder'} 
        style={{
          width: props.width || '100%',
          borderRadius: props.borderRadius || '0px'
        }}
        className="max-w-full h-auto object-cover"
      />
    </div>
  );
};

export const ButtonComponent = ({ id, props, readOnly }: { id: string; props: Record<string, any>; readOnly?: boolean }) => {
  // Safe navigation hook call
  let navigate: any = null;
  let location: any = null;
  try {
    navigate = useNavigate();
    location = useLocation();
  } catch (e) {
    // ignore
  }

  const handleClick = () => {
    if (readOnly && props.linkTo && navigate && location) {
      const isSite = location.pathname.includes('/site');
      const basePath = isSite ? '/site' : '/preview';
      const pathParts = location.pathname.split('/');
      const idParam = pathParts[2]; // projectId or userId
      navigate(`${basePath}/${idParam}/${props.linkTo}`);
    }
  };

  return (
    <div className="p-2 w-full flex justify-center">
      <button 
        onClick={handleClick}
        style={{
          backgroundColor: props.backgroundColor || vibeTheme.colors.primary,
          color: props.color || '#fff',
          padding: props.padding || '8px 16px',
          borderRadius: props.borderRadius || '4px',
          fontFamily: vibeTheme.typography.fontFamily,
          border: 'none',
          cursor: readOnly && props.linkTo ? 'pointer' : 'default',
          width: props.fullWidth ? '100%' : 'auto'
        }}
      >
        {props.label || 'Click Me'}
      </button>
    </div>
  );
};

export const SectionComponent = ({ id, props, children, readOnly }: { id: string; props: Record<string, any>, children?: React.ReactNode; readOnly?: boolean }) => {
  return (
    <section 
      style={{
        backgroundColor: props.backgroundColor || 'transparent',
        padding: props.padding || '24px',
        minHeight: props.minHeight || '50px',
        border: readOnly ? 'none' : '1px dashed #333',
        width: '100%'
      }}
    >
      {children || (!readOnly && <div className="text-muted-foreground text-center text-sm p-4">Empty Section</div>)}
    </section>
  );
};

export const componentMap: Record<string, React.FC<any>> = {
  text: TextComponent,
  image: ImageComponent,
  button: ButtonComponent,
  section: SectionComponent
};
