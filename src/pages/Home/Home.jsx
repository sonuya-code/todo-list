
import React from 'react';
import './Home.css';

function Home() {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Stop Losing A/B Tests<br/>From Missed Todos
          </h1>
          <p className="hero-subtitle">
            Builder-tested todo management that syncs your experiments,<br/>
            tracks iterations, and never lets a test hypothesis slip through.
          </p>
          <div className="cta-container">
            <button className="cta-button primary">
              Start Free Trial → 
            </button>
            <button className="cta-button secondary">
              See How It Works
            </button>
          </div>
          <div className="social-proof">
            <p className="social-text">Trusted by 500+ builders at</p>
            <div className="company-logos">
              <span className="company-logo">Vercel</span>
              <span className="company-logo">Variant</span>
              <span className="company-logo">Linear</span>
              <span className="company-logo">Supabase</span>
            </div>
          </div>
        </div>
        <div className="hero-image">
          <div className="dashboard-preview">
            {/* Visual representation of the todo dashboard */}
            <div className="dashboard-mockup">
              <div className="mockup-header">
                <div className="mockup-tabs">
                  <span className="mockup-tab active">A/B Tests</span>
                  <span className="mockup-tab">Variations</span>
                  <span className="mockup-tab">Results</span>
                </div>
              </div>
              <div className="mockup-content">
                <div className="todo-list-mockup">
                  <div className="todo-item completed">
                    <span className="todo-check">✓</span>
                    <span className="todo-text">Implement header variation A</span>
                    <span className="todo-tag tag-experiment">Experiment #1</span>
                  </div>
                  <div className="todo-item current">
                    <span className="todo-check">○</span>
                    <span className="todo-text">Track button CTR variation B</span>
                    <span className="todo-tag tag-urgent">48h left</span>
                  </div>
                  <div className="todo-item">
                    <span className="todo-check">○</span>
                    <span className="todo-text">Analyze session duration impact</span>
                    <span className="todo-tag tag-research">Research</span>
                  </div>
                  <div className="todo-item">
                    <span className="todo-check">○</span>
                    <span className="todo-text">Deploy winner variation globally</span>
                    <span className="todo-tag tag-next">Next Week</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pain Points Section */}
      <section className="pain-points">
        <h2 className="section-title">
          Builder Pain Points We Eliminate
        </h2>
        <div className="pain-grid">
          <div className="pain-card">
            <div className="pain-icon">⚠️</div>
            <h3>Lost Hypothesis Tracking</h3>
            <p>Test ideas scattered across Slack, Notion, and your head. We centralize every hypothesis with its todos.</p>
          </div>
          <div className="pain-card">
            <div className="pain-icon">⏰</div>
            <h3>Deadline Misses</h3>
            <p>Running tests on time is critical. Get automated reminders for each test phase and result analysis.</p>
          </div>
          <div className="pain-card">
            <div className="pain-icon">📊</div>
            <h3>Data-Todo Disconnect</h3>
            <p>Todos that don't link to results create blind spots. Connect every task to its experiment outcome.</p>
          </div>
        </div>
      </section>

      {/* Solution Features */}
      <section className="solution-section">
        <h2 className="section-title">
          Built for A/B Testing Workflows
        </h2>
        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-number">01</div>
            <h3>Experiment-Linked Todos</h3>
            <p>Every todo connects to a specific test. See the full context: hypothesis, variations, goals, and deadlines.</p>
          </div>
          <div className="feature-card">
            <div className="feature-number">02</div>
            <h3>Auto-Generated Test Checklists</h3>
            <p>Start with proven templates: landing page tests, pricing experiments, feature rollouts. Never miss a step.</p>
          </div>
          <div className="feature-card">
            <div className="feature-number">03</div>
            <h3>Result-Tracking Sync</h3>
            <p>Mark todos complete with result screenshots. Build a library of what worked and what didn't.</p>
          </div>
          <div className="feature-card">
            <div className="feature-number">04</div>
            <h3>Team Handoff Ready</h3>
            <p>Assign todos to designers, developers, or analysts. Everyone sees their role in the experiment.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="final-cta">
        <h2 className="cta-title">
          Ship More Winning Variations<br/>in Less Time
        </h2>
        <p className="cta-subtitle">
          Start your 14-day free trial. No credit card needed.
        </p>
        <div className="cta-container">
          <button className="cta-button primary large">
            Get Builder Access Now →
          </button>
          <p className="cta-note">
            Free for solo builders. Team plans start at $29/mo.
          </p>
        </div>
      </section>

      {/* Footer CTA */}
      <div className="footer-cta">
        <p>Struggling to manage experiment todos? <strong>Join 500+ builders</strong> who ship faster.</p>
        <button className="cta-button outline">
          See Pricing
        </button>
      </div>
    </div>
  );
}

export default Home;