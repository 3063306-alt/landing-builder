import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjectsStore } from '../store/projectsStore';

interface Page {
  id: string;
  slug: string;
  title: string;
  is_published: boolean;
}

export default function ProjectEditor() {
  const { projectId } = useParams<{ projectId: string }>();
  const { currentProject, fetchPages, createPage } = useProjectsStore();
  const [pages, setPages] = useState<Page[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newPageSlug, setNewPageSlug] = useState('');
  const [newPageTitle, setNewPageTitle] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    if (projectId) {
      loadPages();
    }
  }, [projectId]);

  const loadPages = async () => {
    if (!projectId) return;
    try {
      const pagesData = await fetchPages(projectId);
      setPages(pagesData);
    } catch (err) {
      console.error('Failed to load pages:', err);
    }
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;
    
    try {
      const page = await createPage(projectId, newPageSlug, newPageTitle);
      setPages([...pages, page]);
      setShowModal(false);
      setNewPageSlug('');
      setNewPageTitle('');
      navigate(`/page/${page.id}/edit`);
    } catch (err) {
      console.error('Failed to create page:', err);
    }
  };

  return (
    <>
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            ← Назад
          </button>
          <h1>{currentProject?.name || 'Проект'}</h1>
        </div>
      </header>

      <main className="main-content">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Страницы проекта</h2>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Новая страница
            </button>
          </div>

          {pages.length === 0 ? (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>
              В проекте пока нет страниц. Создайте первую!
            </p>
          ) : (
            <div className="projects-list">
              {pages.map((page) => (
                <div key={page.id} className="project-card">
                  <div className="project-info">
                    <h3>{page.title}</h3>
                    <p>/{page.slug}</p>
                    <span style={{
                      fontSize: '0.75rem',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      background: page.is_published ? '#10b981' : '#6b7280',
                      color: 'white'
                    }}>
                      {page.is_published ? 'Опубликовано' : 'Черновик'}
                    </span>
                  </div>
                  <div className="project-actions">
                    <button
                      className="btn btn-primary"
                      onClick={() => navigate(`/page/${page.id}/edit`)}
                    >
                      Редактировать
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Новая страница</h3>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleCreatePage}>
              <div className="form-group">
                <label className="form-label">Название страницы</label>
                <input
                  type="text"
                  className="form-input"
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">URL slug</label>
                <input
                  type="text"
                  className="form-input"
                  value={newPageSlug}
                  onChange={(e) => setNewPageSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                  required
                  placeholder="my-page"
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Создать
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
