
import { useEffect, useState } from 'react';

function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activePage, setActivePage] = useState('dashboard');
  // Search and Filter States
const [searchTerm, setSearchTerm] = useState('');
const [statusFilter, setStatusFilter] = useState('all');
const [priorityFilter, setPriorityFilter] = useState('all');
const [sortBy, setSortBy] = useState('newest');

  // Add Task States
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskMessage, setTaskMessage] = useState('');
  const [savingTask, setSavingTask] = useState(false);

  // Update Status States
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  // Edit Task States
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState('medium');
  const [editDueDate, setEditDueDate] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const filteredTasks = tasks.filter((task) => {
  const matchesSearch =
    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (task.description || '').toLowerCase().includes(searchTerm.toLowerCase());

  const matchesStatus =
    statusFilter === 'all' || task.status === statusFilter;

  const matchesPriority =
    priorityFilter === 'all' || task.priority === priorityFilter;

  return matchesSearch && matchesStatus && matchesPriority;
});

const sortedTasks = [...filteredTasks].sort((a, b) => {
  if (sortBy === 'newest') {
    return new Date(b.created_at) - new Date(a.created_at);
  }

  if (sortBy === 'oldest') {
    return new Date(a.created_at) - new Date(b.created_at);
  }

  if (sortBy === 'due_date') {
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;
    return new Date(a.due_date) - new Date(b.due_date);
  }

  if (sortBy === 'priority') {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  }

  return 0;
});

  // Fetch Tasks
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem('taskflow_token');

        const response = await fetch(
          'https://taskflow-backend-uk8x.onrender.com/api/tasks',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load tasks.');
        }

        setTasks(data.tasks || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // Add New Task
  const handleAddTask = async (e) => {
    e.preventDefault();
    setTaskMessage('');
    setSavingTask(true);

    try {
      const token = localStorage.getItem('taskflow_token');

      const response = await fetch(
        'https://taskflow-backend-uk8x.onrender.com/api/tasks',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: taskTitle.trim(),
            description: taskDescription,
            priority: taskPriority,
            due_date: taskDueDate || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create task.');
      }

      setTasks((previousTasks) => [
        data.task,
        ...previousTasks,
      ]);

      setTaskTitle('');
      setTaskDescription('');
      setTaskPriority('medium');
      setTaskDueDate('');
      setTaskMessage('Task created successfully!');
      setShowTaskForm(false);
    } catch (err) {
      setTaskMessage(err.message);
    } finally {
      setSavingTask(false);
    }
  };

  // Update Task Status
  const handleUpdateStatus = async (taskId, newStatus) => {
    setUpdatingTaskId(taskId);
    setStatusMessage('');

    try {
      const token = localStorage.getItem('taskflow_token');

      const response = await fetch(
        `https://taskflow-backend-uk8x.onrender.com/api/tasks/${taskId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update task status.');
      }

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === taskId
            ? data.task
            : task
        )
      );

      setStatusMessage('Task status updated successfully!');
    } catch (err) {
      setStatusMessage(err.message);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem('taskflow_token');

      const response = await fetch(
        `https://taskflow-backend-uk8x.onrender.com/api/tasks/${taskId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete task.');
      }

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task.id !== taskId)
      );

      if (editingTaskId === taskId) {
        setEditingTaskId(null);
      }

      setStatusMessage('Task deleted successfully!');
    } catch (err) {
      setStatusMessage(err.message);
    }
  };

  // Open Edit Task Form
  const handleOpenEdit = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditPriority(task.priority || 'medium');
    setEditDueDate(
      task.due_date
        ? String(task.due_date).slice(0, 10)
        : ''
    );
    setStatusMessage('');
  };

  // Save Edited Task
  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!editTitle.trim()) {
      setStatusMessage('Task title cannot be empty.');
      return;
    }

    setSavingEdit(true);
    setStatusMessage('');

    try {
      const token = localStorage.getItem('taskflow_token');

      const response = await fetch(
        `https://taskflow-backend-uk8x.onrender.com/api/tasks/${editingTaskId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: editTitle.trim(),
            description: editDescription,
            priority: editPriority,
            due_date: editDueDate || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update task.');
      }

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === editingTaskId
            ? data.task
            : task
        )
      );

      setEditingTaskId(null);
      setStatusMessage('Task updated successfully!');
    } catch (err) {
      setStatusMessage(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  // Task Statistics
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === 'completed'
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'in_progress'
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === 'todo'
  ).length;

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="tf-logo">TF</div>
          <span>TaskFlow</span>
        </div>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={`nav-item ${activePage === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActivePage('dashboard')}
          >
            Dashboard
          </button>

          <button
            type="button"
            className={`nav-item ${activePage === 'tasks' ? 'active' : ''}`}
            onClick={() => setActivePage('tasks')}
          >
            My Tasks
          </button>

          <button
            type="button"
            className={`nav-item ${activePage === 'settings' ? 'active' : ''}`}
            onClick={() => setActivePage('settings')}
          >
            Settings
          </button>
        </nav>

        <button className="logout-btn" onClick={onLogout}>
          Log out ↗
        </button>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">
              YOUR WORKSPACE
            </p>

            <h1>
              {activePage === 'dashboard'
                ? 'Dashboard'
                : activePage === 'tasks'
                  ? 'My Tasks'
                  : 'Settings'}
            </h1>
          </div>

          <div className="user-info">
            <span>{user?.name || 'User'}</span>
          </div>
        </header>

        {activePage === 'dashboard' && (
          <>
        {/* WELCOME SECTION */}
        <section className="welcome-section">
          <p>WELCOME BACK</p>

          <h2>Let's get things done.</h2>

          <span>
            Your productivity journey continues here.
          </span>
        </section>

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <p>Total Tasks</p>
            <h2>{loading ? '...' : totalTasks}</h2>
          </div>

          <div className="stat-card">
            <p>Completed</p>
            <h2>{loading ? '...' : completedTasks}</h2>
          </div>

          <div className="stat-card">
            <p>In Progress</p>
            <h2>{loading ? '...' : inProgressTasks}</h2>
          </div>

          <div className="stat-card">
            <p>Pending</p>
            <h2>{loading ? '...' : pendingTasks}</h2>
          </div>

        </section>
          </>
        )}

        {activePage === 'settings' ? (
          <section className="settings-panel">
            <div className="settings-panel-heading">
              <p className="dashboard-eyebrow">ACCOUNT PREFERENCES</p>
              <h2>Workspace Settings</h2>
              <span>Manage your TaskFlow account information.</span>
            </div>

            <div className="settings-item">
              <div>
                <h3>Profile name</h3>
                <p>The name shown in your workspace.</p>
              </div>
              <strong>{user?.name || 'User'}</strong>
            </div>

            <div className="settings-item">
              <div>
                <h3>Email address</h3>
                <p>Your registered account email.</p>
              </div>
              <strong>{user?.email || 'Not available'}</strong>
            </div>

            <div className="settings-item">
              <div>
                <h3>Appearance</h3>
                <p>TaskFlow currently uses its dark workspace theme.</p>
              </div>
              <strong>Dark</strong>
            </div>

            <div className="settings-footer">
              <p>Want to leave this account?</p>
              <button type="button" className="settings-logout-btn" onClick={onLogout}>
                LOG OUT
              </button>
            </div>
          </section>
        ) : (
          <>
        {/* LOADING AND ERRORS */}
        {loading && (
          <p className="task-status-message">
            Loading your tasks...
          </p>
        )}

        {error && (
          <p className="task-error-message">
            {error}
          </p>
        )}

        {/* TASK SECTION HEADER */}
        <section className="tasks-section">
          <div>
            <h2>{activePage === 'dashboard' ? 'My Tasks' : 'Your Tasks'}</h2>
            <p>Your personal task workspace.</p>
          </div>

          <button
            className="add-task-btn"
            onClick={() => {
              setShowTaskForm(!showTaskForm);
              setTaskMessage('');
            }}
          >
            {showTaskForm ? 'CANCEL' : '+ ADD TASK'}
          </button>
        </section>

        {/* ADD TASK FORM */}
        {showTaskForm && (
          <form
            className="task-form"
            onSubmit={handleAddTask}
          >
            <h3>Create a New Task</h3>

            <div className="task-form-group">
              <label>Task Title</label>

              <input
                type="text"
                placeholder="What needs to be done?"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                required
                maxLength={150}
              />
            </div>

            <div className="task-form-group">
              <label>Description</label>

              <textarea
                placeholder="Add some details..."
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
              />
            </div>

            <div className="task-form-row">

              <div className="task-form-group">
                <label>Priority</label>

                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="task-form-group">
                <label>Due Date</label>

                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                />
              </div>

            </div>

            {taskMessage && (
              <p className="task-status-message">
                {taskMessage}
              </p>
            )}

            <button
              type="submit"
              className="save-task-btn"
              disabled={savingTask}
            >
              {savingTask ? 'SAVING...' : 'SAVE TASK'}
            </button>
          </form>
        )}

        {/* TASK MESSAGE */}
        {!showTaskForm && taskMessage && (
          <p className="task-status-message">
            {taskMessage}
          </p>
        )}

        {/* STATUS UPDATE MESSAGE */}
        {statusMessage && (
          <p className="task-status-message">
            {statusMessage}
          </p>
        )}

        {/* TASK LIST */}
        <div className="task-list">

          {!loading && !error && tasks.length === 0 && (
            <div className="empty-tasks">
              <h3>No tasks yet.</h3>

              <p>
                Your workspace is ready. Add your first task!
              </p>
            </div>
          )}

          <div className="task-filters">
  <input
    type="text"
    placeholder="Search tasks..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    className="task-search"
  />

  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="filter-select"
  >
    <option value="all">All Status</option>
    <option value="todo">To Do</option>
    <option value="in_progress">In Progress</option>
    <option value="completed">Completed</option>
  </select>

  <select
    value={priorityFilter}
    onChange={(e) => setPriorityFilter(e.target.value)}
    className="filter-select"
  >
    <option value="all">All Priorities</option>
    <option value="low">Low Priority</option>
    <option value="medium">Medium Priority</option>
    <option value="high">High Priority</option>
  </select>

  <select
  value={sortBy}
  onChange={(e) => setSortBy(e.target.value)}
  className="filter-select"
>
  <option value="newest">Newest First</option>
  <option value="oldest">Oldest First</option>
  <option value="due_date">Due Date</option>
  <option value="priority">Priority: High to Low</option>
</select>

</div>

          {sortedTasks.map((task) => (
            <div className="task-card" key={task.id}>

              {/* TASK INFORMATION OR EDIT FORM */}
              <div className="task-card-info">

                {editingTaskId === task.id ? (
                  <form
                    className="task-form"
                    onSubmit={handleSaveEdit}
                  >
                    <h3>Edit Task</h3>

                    <div className="task-form-group">
                      <label>Task Title</label>

                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        required
                        maxLength={150}
                      />
                    </div>

                    <div className="task-form-group">
                      <label>Description</label>

                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                      />
                    </div>

                    <div className="task-form-row">

                      <div className="task-form-group">
                        <label>Priority</label>

                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </div>

                      <div className="task-form-group">
                        <label>Due Date</label>

                        <input
                          type="date"
                          value={editDueDate}
                          onChange={(e) => setEditDueDate(e.target.value)}
                        />
                      </div>

                    </div>

                    <div className="edit-form-actions">
                      <button
                        type="submit"
                        className="save-task-btn"
                        disabled={savingEdit}
                      >
                        {savingEdit ? 'SAVING...' : 'SAVE CHANGES'}
                      </button>

                      <button
                        type="button"
                        className="cancel-edit-btn"
                        onClick={() => setEditingTaskId(null)}
                        disabled={savingEdit}
                      >
                        CANCEL
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h3>{task.title}</h3>

                    <p>
                      {task.description || 'No description provided.'}
                    </p>

                    {task.due_date && (
  <div className="task-due-date">
    <span>📅</span>

    <span>
      Due: {new Date(`${task.due_date.slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN')}
    </span>

    {task.status !== 'completed' && (
      <>
        {new Date(task.due_date.slice(0, 10) + 'T00:00:00') < new Date(new Date().setHours(0, 0, 0, 0)) && (
          <span className="due-badge overdue">OVERDUE</span>
        )}

        {task.due_date.slice(0, 10) === new Date().toLocaleDateString('en-CA') && (
          <span className="due-badge due-today">DUE TODAY</span>
        )}

        {new Date(task.due_date.slice(0, 10) + 'T00:00:00') > new Date(new Date().setHours(0, 0, 0, 0)) && task.due_date.slice(0, 10) !== new Date().toLocaleDateString('en-CA') && (
          <span className="due-badge upcoming">UPCOMING</span>
        )}
      </>
    )}

    {task.status === 'completed' && (
      <span className="due-badge completed-badge">COMPLETED</span>
    )}
  </div>
)}

                  </>
                )}

              </div>

              {/* TASK ACTIONS */}
              {editingTaskId !== task.id && (
                <div className="task-card-meta">

                  <span className={`priority priority-${task.priority}`}>
                    {task.priority}
                  </span>

                  <select
                    className={`task-status-select status-${task.status}`}
                    value={task.status}
                    disabled={updatingTaskId === task.id}
                    onChange={(e) =>
                      handleUpdateStatus(task.id, e.target.value)
                    }
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>

                  {/* EDIT BUTTON */}
                  <button
                    type="button"
                    className="edit-task-btn"
                    onClick={() => handleOpenEdit(task)}
                    title="Edit task"
                    aria-label="Edit task"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                    </svg>
                  </button>

                  {/* DELETE BUTTON */}
                  <button
                    type="button"
                    className="delete-task-btn"
                    onClick={() => handleDeleteTask(task.id)}
                    title="Delete task"
                    aria-label="Delete task"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v5" />
                      <path d="M14 11v5" />
                    </svg>
                  </button>

                </div>
              )}

            </div>
          ))}

        </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
