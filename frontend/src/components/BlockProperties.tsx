import { useState } from 'react';

interface Block {
  id: string;
  type: string;
  content: Record<string, any>;
  order: number;
}

interface BlockPropertiesProps {
  block: Block;
  onUpdate: (data: { content: Record<string, any> }) => void;
}

export default function BlockProperties({ block, onUpdate }: BlockPropertiesProps) {
  const [content, setContent] = useState(block.content);

  const handleChange = (key: string, value: any) => {
    const newContent = { ...content, [key]: value };
    setContent(newContent);
    onUpdate({ content: newContent });
  };

  const handleArrayItemChange = (arrayKey: string, index: number, key: string, value: any) => {
    const newArray = [...(content[arrayKey] || [])];
    newArray[index] = { ...newArray[index], [key]: value };
    handleChange(arrayKey, newArray);
  };

  const addArrayItem = (arrayKey: string, defaultItem: any) => {
    const newArray = [...(content[arrayKey] || []), defaultItem];
    handleChange(arrayKey, newArray);
  };

  const removeArrayItem = (arrayKey: string, index: number) => {
    const newArray = (content[arrayKey] || []).filter((_: any, i: number) => i !== index);
    handleChange(arrayKey, newArray);
  };

  const renderFields = () => {
    switch (block.type) {
      case 'hero':
        return (
          <>
            <div className="form-group">
              <label className="form-label">Заголовок</label>
              <input
                type="text"
                className="form-input"
                value={content.title || ''}
                onChange={(e) => handleChange('title', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Подзаголовок</label>
              <input
                type="text"
                className="form-input"
                value={content.subtitle || ''}
                onChange={(e) => handleChange('subtitle', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Текст кнопки</label>
              <input
                type="text"
                className="form-input"
                value={content.buttonText || ''}
                onChange={(e) => handleChange('buttonText', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Ссылка кнопки</label>
              <input
                type="text"
                className="form-input"
                value={content.buttonUrl || ''}
                onChange={(e) => handleChange('buttonUrl', e.target.value)}
              />
            </div>
          </>
        );

      case 'text':
        return (
          <div className="form-group">
            <label className="form-label">Текст</label>
            <textarea
              className="form-input"
              value={content.text || ''}
              onChange={(e) => handleChange('text', e.target.value)}
              rows={6}
            />
          </div>
        );

      case 'image':
        return (
          <>
            <div className="form-group">
              <label className="form-label">URL изображения</label>
              <input
                type="text"
                className="form-input"
                value={content.src || ''}
                onChange={(e) => handleChange('src', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Alt текст</label>
              <input
                type="text"
                className="form-input"
                value={content.alt || ''}
                onChange={(e) => handleChange('alt', e.target.value)}
              />
            </div>
          </>
        );

      case 'features':
        return (
          <>
            <label className="form-label">Преимущества</label>
            {(content.items || []).map((item: any, index: number) => (
              <div key={index} style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 500 }}>Пункт {index + 1}</span>
                  <button
                    onClick={() => removeArrayItem('items', index)}
                    className="btn btn-danger"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                  >
                    Удалить
                  </button>
                </div>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Заголовок"
                  value={item.title || ''}
                  onChange={(e) => handleArrayItemChange('items', index, 'title', e.target.value)}
                  style={{ marginBottom: '0.5rem' }}
                />
                <textarea
                  className="form-input"
                  placeholder="Описание"
                  value={item.description || ''}
                  onChange={(e) => handleArrayItemChange('items', index, 'description', e.target.value)}
                  rows={2}
                />
              </div>
            ))}
            <button
              onClick={() => addArrayItem('items', { title: '', description: '' })}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              + Добавить преимущество
            </button>
          </>
        );

      case 'cta':
        return (
          <>
            <div className="form-group">
              <label className="form-label">Текст</label>
              <input
                type="text"
                className="form-input"
                value={content.text || ''}
                onChange={(e) => handleChange('text', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Текст кнопки</label>
              <input
                type="text"
                className="form-input"
                value={content.buttonText || ''}
                onChange={(e) => handleChange('buttonText', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">URL</label>
              <input
                type="text"
                className="form-input"
                value={content.buttonUrl || ''}
                onChange={(e) => handleChange('buttonUrl', e.target.value)}
              />
            </div>
          </>
        );

      case 'pricing':
        return (
          <>
            <label className="form-label">Тарифы</label>
            {(content.plans || []).map((plan: any, index: number) => (
              <div key={index} style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 500 }}>Тариф {index + 1}</span>
                  <button
                    onClick={() => removeArrayItem('plans', index)}
                    className="btn btn-danger"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                  >
                    Удалить
                  </button>
                </div>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Название"
                  value={plan.name || ''}
                  onChange={(e) => handleArrayItemChange('plans', index, 'name', e.target.value)}
                  style={{ marginBottom: '0.5rem' }}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Цена"
                  value={plan.price || ''}
                  onChange={(e) => handleArrayItemChange('plans', index, 'price', e.target.value)}
                  style={{ marginBottom: '0.5rem' }}
                />
              </div>
            ))}
            <button
              onClick={() => addArrayItem('plans', { name: '', price: '', features: [] })}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              + Добавить тариф
            </button>
          </>
        );

      case 'contacts':
        return (
          <>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                value={content.email || ''}
                onChange={(e) => handleChange('email', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Телефон</label>
              <input
                type="tel"
                className="form-input"
                value={content.phone || ''}
                onChange={(e) => handleChange('phone', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Адрес</label>
              <input
                type="text"
                className="form-input"
                value={content.address || ''}
                onChange={(e) => handleChange('address', e.target.value)}
              />
            </div>
          </>
        );

      case 'footer':
        return (
          <div className="form-group">
            <label className="form-label">Текст</label>
            <input
              type="text"
              className="form-input"
              value={content.text || ''}
              onChange={(e) => handleChange('text', e.target.value)}
            />
          </div>
        );

      default:
        return <p>Настройки для этого блока недоступны</p>;
    }
  };

  return (
    <div style={{ padding: '0.5rem' }}>
      {renderFields()}
    </div>
  );
}
