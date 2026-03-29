import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjectsStore } from '../store/projectsStore';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SortableBlock from '../components/SortableBlock';
import BlockProperties from '../components/BlockProperties';
import BlockLibrary from '../components/BlockLibrary';

const BLOCK_TYPES = [
  { type: 'hero', label: 'Hero секция', icon: '🎯' },
  { type: 'text', label: 'Текстовый блок', icon: '📝' },
  { type: 'image', label: 'Изображение', icon: '🖼️' },
  { type: 'features', label: 'Преимущества', icon: '✨' },
  { type: 'cta', label: 'CTA кнопка', icon: '👆' },
  { type: 'pricing', label: 'Цены', icon: '💰' },
  { type: 'contacts', label: 'Контакты', icon: '📞' },
  { type: 'footer', label: 'Подвал', icon: '📋' },
];

export default function PageEditor() {
  const { pageId } = useParams<{ pageId: string }>();
  const navigate = useNavigate();
  const { 
    currentPage, 
    fetchPage, 
    updatePage, 
    addBlock, 
    updateBlock, 
    deleteBlock,
    reorderBlocks,
    isLoading 
  } = useProjectsStore();
  
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [showSaveMessage, setShowSaveMessage] = useState(false);

  useEffect(() => {
    if (pageId) {
      fetchPage(pageId);
    }
  }, [pageId]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id && currentPage) {
      const oldIndex = currentPage.blocks.findIndex((b) => b.id === active.id);
      const newIndex = currentPage.blocks.findIndex((b) => b.id === over.id);
      
      const newBlocks = arrayMove(currentPage.blocks, oldIndex, newIndex);
      reorderBlocks(newBlocks);
    }
  };

  const handleAddBlock = (type: string) => {
    const defaultContent: Record<string, any> = {
      hero: { title: 'Заголовок', subtitle: 'Подзаголовок', buttonText: 'Подробнее' },
      text: { text: 'Введите текст...' },
      image: { src: '', alt: '' },
      features: { items: [{ title: 'Преимущество 1', description: 'Описание' }] },
      cta: { text: 'Призыв к действию', buttonText: 'Нажать' },
      pricing: { plans: [{ name: 'Базовый', price: '990', features: ['Функция 1'] }] },
      contacts: { email: '', phone: '', address: '' },
      footer: { text: '© 2026 Все права защищены' },
    };

    addBlock({
      type,
      content: defaultContent[type] || {},
      order: currentPage?.blocks.length || 0,
    });
  };

  const handleSave = async () => {
    if (!pageId || !currentPage) return;
    
    try {
      await updatePage(pageId, {
        blocks: currentPage.blocks,
        title: currentPage.title,
      });
      setShowSaveMessage(true);
      setTimeout(() => setShowSaveMessage(false), 2000);
    } catch (err) {
      console.error('Failed to save:', err);
    }
  };

  const selectedBlock = currentPage?.blocks.find((b) => b.id === selectedBlockId);

  if (isLoading || !currentPage) {
    return <div className="main-content">Загрузка...</div>;
  }

  return (
    <>
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>
            ← Назад
          </button>
          <h1>{currentPage.title}</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {showSaveMessage && (
            <span style={{ color: '#10b981' }}>Сохранено!</span>
          )}
          <button className="btn btn-primary" onClick={handleSave}>
            Сохранить
          </button>
        </div>
      </header>

      <div className="editor-container" style={{ padding: '1rem' }}>
        <div className="editor-sidebar">
          <h3 style={{ marginBottom: '1rem' }}>Блоки</h3>
          <BlockLibrary blocks={BLOCK_TYPES} onAdd={handleAddBlock} />
        </div>

        <div className="editor-main">
          <h3 style={{ marginBottom: '1rem' }}>Canvas</h3>
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={currentPage.blocks.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="canvas">
                {currentPage.blocks.length === 0 ? (
                  <div className="empty-canvas">
                    <p>Перетащите блоки сюда</p>
                  </div>
                ) : (
                  currentPage.blocks.map((block) => (
                    <SortableBlock
                      key={block.id}
                      block={block}
                      isSelected={block.id === selectedBlockId}
                      onSelect={() => setSelectedBlockId(block.id)}
                      onDelete={() => {
                        deleteBlock(block.id);
                        if (selectedBlockId === block.id) {
                          setSelectedBlockId(null);
                        }
                      }}
                    />
                  ))
                )}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        <div className="editor-props">
          <h3 style={{ marginBottom: '1rem' }}>Свойства</h3>
          {selectedBlock ? (
            <BlockProperties
              block={selectedBlock}
              onUpdate={(data) => updateBlock(selectedBlock.id, data)}
            />
          ) : (
            <p style={{ color: '#6b7280' }}>Выберите блок для редактирования</p>
          )}
        </div>
      </div>
    </>
  );
}
