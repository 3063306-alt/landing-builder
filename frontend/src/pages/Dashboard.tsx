import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useProjectsStore } from '../store/projectsStore';

export default function Dashboard() {
  const { user, logout } = useAuthStore();
  const { projects, fetchProjects, createProject, deleteProject, isLoading } = useProjectsStore();
  const [showModal, setShowModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const project = await createProject(newProjectName, newProjectDesc);
      setShowModal(false);
      setNewProjectName('');
      setNewProjectDesc('');
      navigate(`/project/${project.id}`);
    } catch (err) {
      console.error('Failed to create project:', err);
    }
  };

  return (
    <>
      <header className="header">
        <h1>Landing Builder</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span>{user?.email}</span>
          <button className="btn btn-secondary" onClick={logout}>
            Выйти
          </button>
        </div>
      </header>

      <main className="main-content">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Мои проекты</h2>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Новый проект
            </button>
          </div>

          {isLoading ? (
            <p>Загрузка...</p>
          ) : projects.length === 0 ? (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>
              У вас пока нет проектов. Создайте первый!
            </p>
          ) : (
            <div className="projects-list">
              {projects.map((project) => (
                <div key={project.id} className="project-card">
                  <div className="project-info">
                    <h3>{project.name}</h3>
                    <p>{project.description || 'Без описания'}</p>
                    <small style={{ color: '#9ca3af' }}>
                      Создан: {new Date(project.created_at).toLocaleDateString('ru-RU')}
                    </small>
                  </div>
                  <div className="project-actions">
                    <button
                      className="btn btn-primary"
                      onClick={() => navigate(`/project/${project.id}`)}
                    >
                      Открыть
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => deleteProject(project.id)}
                    >
                      Удалить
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
              <h3 className="modal-title">Новый проект</h3>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label className="form-label">Название проекта</label>
                <input
                  type="text"
                  className="form-input"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Описание (необязательно)</label>
                <textarea
                  className="form-input"
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  rows={3}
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
