import { useEffect, useState } from 'react'
import './App.css'

const filters = ['all', 'active', 'completed']
const storageKey = 'focus-todo-tasks'

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey))
    return Array.isArray(savedTasks) ? savedTasks : []
  } catch {
    return []
  }
}

function createTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [newTask, setNewTask] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(tasks))
  }, [tasks])

  const remainingTasks = tasks.filter((task) => !task.completed).length
  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  function addTask(event) {
    event.preventDefault()
    const title = newTask.trim()
    if (!title) return

    setTasks((currentTasks) => [
      ...currentTasks,
      { id: createTaskId(), title, completed: false },
    ])
    setNewTask('')
  }

  function toggleTask(id) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    )
  }

  function deleteTask(id) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id))
  }

  function clearCompleted() {
    setTasks((currentTasks) => currentTasks.filter((task) => !task.completed))
  }

  return (
    <main className="page">
      <section className="todo-card" aria-labelledby="page-title">
        <header className="todo-header">
          <div className="brand-mark" aria-hidden="true">✓</div>
          <p className="eyebrow">YOUR DAY, IN FOCUS</p>
          <h1 id="page-title">My tasks</h1>
          <p className="subtitle">A little progress adds up.</p>
        </header>

        <form className="add-form" onSubmit={addTask}>
          <label className="visually-hidden" htmlFor="new-task">
            Add a task
          </label>
          <input
            id="new-task"
            type="text"
            placeholder="What needs to get done?"
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
          />
          <button className="add-button" type="submit" disabled={!newTask.trim()}>
            Add task
          </button>
        </form>

        <div className="list-toolbar">
          <p className="task-count">
            {remainingTasks === 1 ? '1 task' : `${remainingTasks} tasks`} left
          </p>
          <nav className="filters" aria-label="Filter tasks">
            {filters.map((filterName) => (
              <button
                className={filter === filterName ? 'filter-button selected' : 'filter-button'}
                type="button"
                key={filterName}
                aria-pressed={filter === filterName}
                onClick={() => setFilter(filterName)}
              >
                {filterName[0].toUpperCase() + filterName.slice(1)}
              </button>
            ))}
          </nav>
        </div>

        {visibleTasks.length > 0 ? (
          <ul className="task-list">
            {visibleTasks.map((task) => (
              <li className="task-item" key={task.id}>
                <label className={task.completed ? 'task-label completed' : 'task-label'}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                  />
                  <span className="custom-checkbox" aria-hidden="true">
                    {task.completed ? '✓' : ''}
                  </span>
                  <span className="task-title">{task.title}</span>
                </label>
                <button
                  className="delete-button"
                  type="button"
                  aria-label={`Delete ${task.title}`}
                  onClick={() => deleteTask(task.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">✦</div>
            <p>{tasks.length === 0 ? 'Nothing on your list yet' : `No ${filter} tasks`}</p>
            <span>
              {tasks.length === 0
                ? 'Add a task above and make today count.'
                : 'Try another filter to see your tasks.'}
            </span>
          </div>
        )}

        <footer className="list-footer">
          <span>You’ve got this.</span>
          {tasks.some((task) => task.completed) && (
            <button className="clear-button" type="button" onClick={clearCompleted}>
              Clear completed
            </button>
          )}
        </footer>
      </section>
      <p className="page-note">One thing at a time.</p>
    </main>
  )
}

export default App
