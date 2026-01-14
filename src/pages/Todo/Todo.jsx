import React, { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";
import "./Todo.css";

function Todos() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Filter states
  const [selectedType, setSelectedType] = useState("all");
  const [selectedExperiment, setSelectedExperiment] = useState("all");
  const [activeTodo, setActiveTodo] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(true);

  // Fetch user and check authentication
  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        
        if (error) {
          console.error("Auth error:", error.message);
          setUser(null);
        } else {
          setUser(user);
        }
      } catch (error) {
        console.error("Error checking user:", error);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user || null);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Fetch todos when user is available
  useEffect(() => {
    if (authLoading) return; // Wait for auth check

    const fetchTodos = async () => {
      try {
        setLoading(true);
        console.log("Fetching todos...");

        let query = supabase
          .from("todos")
          .select("*")
          .order("created_at", { ascending: false });

        // If user exists, filter by user_id
        if (user?.id) {
          query = query.eq("user_id", user.id);
        } else {
          // For non-logged in users, fetch public todos
          // You need to create a public policy for this or handle differently
          console.log("No user, fetching all todos (might be empty due to RLS)");
        }

        const { data, error } = await query;

        if (error) {
          console.error("Supabase error:", error.message);
          // If error is "RLS violation", that's expected for non-users
          if (error.message.includes("policy") || error.message.includes("RLS")) {
            console.log("RLS blocked - showing empty for non-logged in users");
            setTodos([]);
            return;
          }
          throw error;
        }

        console.log("Todos fetched:", data?.length || 0);
        setTodos(data || []);
      } catch (error) {
        console.error("Error fetching todos:", error);
        setTodos([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTodos();
  }, [user, authLoading]); // Depend on user and authLoading

  // Calculations
  const completedTodos = todos.filter((todo) => todo.completed).length;
  const totalTodos = todos.length;
  const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

  // Helper functions
  const getPriorityColor = (priority) => {
    switch (priority) {
      case "urgent": return "#FF4444";
      case "high": return "#FF9500";
      case "medium": return "#FFCC00";
      default: return "#34C759";
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "setup": return "⚙️";
      case "implementation": return "💻";
      case "tracking": return "📊";
      case "analysis": return "🔍";
      case "deployment": return "🚀";
      default: return "📝";
    }
  };

  // Add todo function
  const addTodo = async () => {
    if (!newTodo.trim()) {
      alert("Please enter a todo");
      return;
    }

    if (!user) {
      alert("Please sign in to add todos");
      window.location.href = "/signin";
      return;
    }

    try {
      const newTodoItem = {
        text: newTodo,
        completed: false,
        priority: "medium",
        type: "implementation",
        experiment: "New Experiment",
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        assigned_to: "You",
        tags: ["New"],
        notes: "",
        user_id: user.id,
      };

      const { data, error } = await supabase
        .from("todos")
        .insert([newTodoItem])
        .select();

      if (error) throw error;

      setTodos([data[0], ...todos]);
      setNewTodo("");
    } catch (error) {
      console.error("Error adding todo:", error);
      alert(`Failed to add todo: ${error.message}`);
    }
  };

  // Toggle todo completion
  const toggleTodo = async (id) => {
    if (!user) {
      alert("Please sign in to update todos");
      window.location.href = "/signin";
      return;
    }

    try {
      const todo = todos.find((t) => t.id === id);
      const { error } = await supabase
        .from("todos")
        .update({
          completed: !todo.completed,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("user_id", user.id); // Extra security check

      if (error) throw error;

      setTodos(
        todos.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )
      );
    } catch (error) {
      console.error("Error updating todo:", error);
      alert("Failed to update todo");
    }
  };

  // Delete todo
  const deleteTodo = async (id) => {
    if (!user) {
      alert("Please sign in to delete todos");
      window.location.href = "/signin";
      return;
    }

    if (!window.confirm("Delete this test task?")) return;

    try {
      const { error } = await supabase
        .from("todos")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id); // Extra security check

      if (error) throw error;

      setTodos(todos.filter((todo) => todo.id !== id));
    } catch (error) {
      console.error("Error deleting todo:", error);
      alert("Failed to delete todo");
    }
  };

  // Filtering logic
  const experiments = [
    ...new Set(todos.map((t) => t.experiment).filter(Boolean)),
  ];
  
  const todoTypes = [
    {
      id: "setup",
      label: "Test Setup",
      icon: "⚙️",
      count: todos.filter((t) => t.type === "setup").length,
    },
    {
      id: "implementation",
      label: "Implementation",
      icon: "💻",
      count: todos.filter((t) => t.type === "implementation").length,
    },
    {
      id: "tracking",
      label: "Tracking",
      icon: "📊",
      count: todos.filter((t) => t.type === "tracking").length,
    },
    {
      id: "analysis",
      label: "Analysis",
      icon: "🔍",
      count: todos.filter((t) => t.type === "analysis").length,
    },
    {
      id: "deployment",
      label: "Deployment",
      icon: "🚀",
      count: todos.filter((t) => t.type === "deployment").length,
    },
  ];

  const filteredTodos = todos.filter((todo) => {
    if (selectedType !== "all" && todo.type !== selectedType) return false;
    if (selectedExperiment !== "all" && todo.experiment !== selectedExperiment)
      return false;
    return true;
  });

  // Loading state
  if (authLoading || loading) {
    return (
      <div className="todos-loading">
        <div className="loading-spinner"></div>
        <p>Loading your A/B test pipeline...</p>
        <button 
          onClick={() => {
            setLoading(false);
            setAuthLoading(false);
          }}
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            background: '#0066FF',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Skip Loading (Debug)
        </button>
      </div>
    );
  }

  return (
    <div className="todos-page">
      {/* Header with Stats */}
      <header className="todos-header">
        <div className="header-content">
          <h1>A/B Testing Todos</h1>
          <p className="subtitle">
            Manage your experiment workflow with military precision
          </p>
          
          {!user && (
            <div className="unauth-banner">
              <p>
                You are viewing in read-only mode.{" "}
                <strong>Sign in</strong> to create or manage tasks.
              </p>
              <button
                className="btn-secondary"
                onClick={() => (window.location.href = "/signin")}
              >
                Sign In
              </button>
            </div>
          )}

          <div className="stats-container">
            <div className="stat-card">
              <div className="stat-number">{totalTodos}</div>
              <div className="stat-label">Active Tests</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{completedTodos}</div>
              <div className="stat-label">Tests Completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{completionRate}%</div>
              <div className="stat-label">Completion Rate</div>
            </div>
            <div className="stat-card highlight">
              <div className="stat-number">{user ? "✓" : "?"}</div>
              <div className="stat-label">Status</div>
            </div>
          </div>
        </div>
      </header>

      <div className="todos-container">
        {/* Left Sidebar */}
        <aside className="todos-sidebar">
          <div className="sidebar-section">
            <h3>Quick Actions</h3>
            <button 
              className="quick-action-btn"
              onClick={() => user ? alert("Starting test...") : window.location.href = "/signin"}
            >
              <span className="action-icon">⚡</span>
              {user ? "Start New Test" : "Sign in to Start"}
            </button>
            <button className="quick-action-btn">
              <span className="action-icon">📋</span>
              Use Template
            </button>
            <button className="quick-action-btn">
              <span className="action-icon">📈</span>
              View Analytics
            </button>
          </div>

          <div className="sidebar-section">
            <h3>Filter by Type</h3>
            <div className="type-filters">
              <button
                className={`type-filter ${selectedType === "all" ? "active" : ""}`}
                onClick={() => setSelectedType("all")}
              >
                All Types ({totalTodos})
              </button>
              {todoTypes.map((type) => (
                <button
                  key={type.id}
                  className={`type-filter ${selectedType === type.id ? "active" : ""}`}
                  onClick={() => setSelectedType(type.id)}
                >
                  <span className="type-icon">{type.icon}</span>
                  {type.label} ({type.count})
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Experiments</h3>
            <div className="experiment-filters">
              <button
                className={`experiment-filter ${selectedExperiment === "all" ? "active" : ""}`}
                onClick={() => setSelectedExperiment("all")}
              >
                All Experiments
              </button>
              {experiments.map((exp) => (
                <button
                  key={exp}
                  className={`experiment-filter ${selectedExperiment === exp ? "active" : ""}`}
                  onClick={() => setSelectedExperiment(exp)}
                >
                  {exp}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <div className="analytics-toggle">
              <span>Show Analytics</span>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={showAnalytics}
                  onChange={() => setShowAnalytics(!showAnalytics)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="todos-main">
          {/* Add Todo Section */}
          <div className="add-todo-section">
            <div className="add-todo-header">
              <h2>Add New Test Task</h2>
              <p>Connect todos to specific A/B tests for better tracking</p>
            </div>
            <div className="add-todo-form">
              <input
                type="text"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                placeholder={
                  user
                    ? "What needs to be tested? (e.g., 'Implement hero variation C')"
                    : "Sign in to add test tasks"
                }
                className="todo-input"
                onKeyPress={(e) => e.key === "Enter" && addTodo()}
                disabled={!user}
              />
              <button 
                onClick={addTodo} 
                className="add-btn" 
                disabled={!user}
                style={!user ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
              >
                {user ? "+ Add to Test Pipeline" : "Sign in to Add"}
              </button>
            </div>
          </div>

          {/* Todo List */}
          <div className="todo-list-section">
            <div className="section-header">
              <h2>Test Pipeline</h2>
              <div className="list-info">
                Showing {filteredTodos.length} of {totalTodos} test tasks
                {!user && " (read-only)"}
              </div>
            </div>

            <div className="todo-list">
              {filteredTodos.length > 0 ? (
                filteredTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className={`todo-item ${todo.completed ? "completed" : ""} ${todo.priority}`}
                    onClick={() =>
                      setActiveTodo(todo.id === activeTodo ? null : todo.id)
                    }
                  >
                    <div className="todo-item-main">
                      <div
                        className="todo-checkbox"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (user) {
                            toggleTodo(todo.id);
                          } else {
                            alert("Sign in to update todos");
                          }
                        }}
                      >
                        <div className={`checkbox ${todo.completed ? "checked" : ""}`}>
                          {todo.completed && "✓"}
                        </div>
                      </div>

                      <div className="todo-content">
                        <div className="todo-text">{todo.text}</div>
                        <div className="todo-meta">
                          <span className="todo-type">
                            <span className="type-icon">
                              {getTypeIcon(todo.type)}
                            </span>
                            {todo.type}
                          </span>
                          {todo.experiment && (
                            <span className="todo-experiment">
                              🧪 {todo.experiment}
                            </span>
                          )}
                          <span className="todo-assignee">
                            👤 {todo.assigned_to || "—"}
                          </span>
                          {todo.due_date && (
                            <span className="todo-due">
                              📅 {todo.due_date}
                            </span>
                          )}
                          <span
                            className="todo-priority"
                            style={{ color: getPriorityColor(todo.priority) }}
                          >
                            ● {todo.priority}
                          </span>
                        </div>
                        {todo.tags && todo.tags.length > 0 && (
                          <div className="todo-tags">
                            {todo.tags.map((tag) => (
                              <span key={tag} className="tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {user && (
                        <div className="todo-actions">
                          <button
                            className="action-btn delete-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTodo(todo.id);
                            }}
                          >
                            🗑️
                          </button>
                        </div>
                      )}
                    </div>

                    {activeTodo === todo.id && (
                      <div className="todo-expanded">
                        <div className="expanded-section">
                          <h4>Notes</h4>
                          <p>{todo.notes || "No notes added"}</p>
                        </div>
                        {user && (
                          <div className="expanded-section">
                            <h4>Actions</h4>
                            <div className="expanded-actions">
                              <button className="small-btn">Add Note</button>
                              <button className="small-btn">Reassign</button>
                              <button className="small-btn">Change Due Date</button>
                              <button className="small-btn">Link to Results</button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">📊</div>
                  <h3>No test tasks found</h3>
                  <p>
                    {user 
                      ? "Create your first test task or try different filters"
                      : "Sign in to create test tasks"
                    }
                  </p>
                  {user ? (
                    <button
                      className="cta-button"
                      onClick={() => setSelectedType("all")}
                    >
                      Clear Filters
                    </button>
                  ) : (
                    <button
                      className="cta-button"
                      onClick={() => window.location.href = "/signin"}
                    >
                      Sign In to Create
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Analytics Panel */}
          {showAnalytics && (
            <div className="analytics-panel">
              <div className="analytics-header">
                <h3>Test Analytics</h3>
                <button className="refresh-btn">🔄 Refresh</button>
              </div>
              <div className="analytics-grid">
                <div className="analytics-card">
                  <div className="analytics-title">Completion Rate by Type</div>
                  <div className="completion-chart">
                    {todoTypes.map((type) => {
                      const typeTodos = todos.filter(t => t.type === type.id);
                      const typeCompleted = typeTodos.filter(t => t.completed).length;
                      const rate = typeTodos.length > 0 ? Math.round((typeCompleted / typeTodos.length) * 100) : 0;
                      
                      return (
                        <div key={type.id} className="chart-bar">
                          <div className="bar-label">
                            <span className="bar-icon">{type.icon}</span>
                            {type.label}
                          </div>
                          <div className="bar-container">
                            <div
                              className="bar-fill"
                              style={{ width: `${rate}%` }}
                            ></div>
                          </div>
                          <div className="bar-value">{rate}%</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Bottom CTA */}
      <div className="bottom-cta">
        <div className="cta-content">
          <h3>Ready to streamline your A/B testing?</h3>
          <p>{user ? "Upgrade to Pro for team features" : "Sign up for free to get started"}</p>
          <button 
            className="cta-button primary"
            onClick={() => window.location.href = user ? "/pricing" : "/signup"}
          >
            {user ? "Upgrade to Pro →" : "Get Started Free →"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Todos;