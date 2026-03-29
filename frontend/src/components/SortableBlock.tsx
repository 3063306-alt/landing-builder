import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface Block {
  id: string;
  type: string;
  content: Record<string, any>;
  order: number;
}

interface SortableBlockProps {
  block: Block;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

const BLOCK_LABELS: Record<string, string> = {
  hero: 'Hero секция',
  text: 'Текст',
  image: 'Изображение',
  features: 'Преимущества',
  cta: 'CTA',
  pricing: 'Цены',
  contacts: 'Контакты',
  footer: 'Подвал',
};

export default function SortableBlock({ block, isSelected, onSelect, onDelete }: SortableBlockProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const renderPreview = () => {
    switch (block.type) {
      case 'hero':
        return (
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
              {block.content.title || 'Заголовок'}
            </h2>
            <p style={{ color: '#6b7280' }}>{block.content.subtitle || 'Подзаголовок'}</p>
          </div>
        );
      case 'text':
        return (
          <p style={{ padding: '1rem' }}>
            {block.content.text?.substring(0, 100) || 'Текстовый блок'}...
          </p>
        );
      case 'image':
        return (
          <div style={{ padding: '1rem', textAlign: 'center' }}>
            {block.content.src ? (
              <img src={block.content.src} alt={block.content.alt} style={{ maxWidth: '200px', maxHeight: '100px' }} />
            ) : (
              <span style={{ color: '#9ca3af' }}>Изображение не выбрано</span>
            )}
          </div>
        );
      case 'features':
        return (
          <div style={{ padding: '1rem' }}>
            <p>Преимущества: {block.content.items?.length || 0} шт.</p>
          </div>
        );
      case 'cta':
        return (
          <div style={{ padding: '1rem', textAlign: 'center' }}>
            <p>{block.content.text || 'CTA текст'}</p>
            <button style={{ 
              padding: '0.5rem 1rem', 
              background: '#2563eb', 
              color: 'white', 
              border: 'none', 
              borderRadius: '6px',
              cursor: 'pointer'
            }}>
              {block.content.buttonText || 'Кнопка'}
            </button>
          </div>
        );
      case 'pricing':
        return (
          <div style={{ padding: '1rem' }}>
            <p>Тарифы: {block.content.plans?.length || 0} шт.</p>
          </div>
        );
      case 'contacts':
        return (
          <div style={{ padding: '1rem' }}>
            <p>Контакты</p>
          </div>
        );
      case 'footer':
        return (
          <div style={{ padding: '1rem', textAlign: 'center', background: '#f9fafb' }}>
            <small>{block.content.text || 'Footer'}</small>
          </div>
        );
      default:
        return <div style={{ padding: '1rem' }}>Блок</div>;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        border: isSelected ? '2px solid #2563eb' : '1px solid #e5e7eb',
        borderRadius: '8px',
        marginBottom: '0.5rem',
        background: 'white',
        cursor: 'grab',
      }}
      onClick={onSelect}
      {...attributes}
      {...listeners}
    >
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.5rem',
        borderBottom: '1px solid #e5e7eb',
        background: '#f9fafb',
        borderRadius: '8px 8px 0 0'
      }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#6b7280' }}>
          {BLOCK_LABELS[block.type] || block.type}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          style={{
            background: 'none',
            border: 'none',
            color: '#ef4444',
            cursor: 'pointer',
            padding: '0.25rem',
            fontSize: '1rem',
          }}
        >
          🗑️
        </button>
      </div>
      {renderPreview()}
    </div>
  );
}
