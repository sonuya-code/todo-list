import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { client } from "../../lib/sanityClient";
import "./Blog.css";

function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const query = `*[_type == "post"] | order(publishedAt desc) {
          _id,
          title,
          slug,
          excerpt,
          publishedAt,
          "author": author->name,
          "category": category->title,
          mainImage {
            asset-> {
              url,
              metadata {
                dimensions
              }
            }
          },
          estimatedReadTime
        }`;

        const data = await client.fetch(query);
        setPosts(data);
      } catch (error) {
        console.error("Error fetching posts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Get unique categories
  const categories = [
    "all",
    ...new Set(posts.map((post) => post.category).filter(Boolean)),
  ];

  // Filter posts
  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      selectedCategory === "all" || post.category === selectedCategory;
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="blog-loading">
        <div className="loading-spinner"></div>
        <p>Loading A/B Testing Insights...</p>
      </div>
    );
  }

  return (
    <div className="blog-page">
      {/* Hero Section */}
      <header className="blog-hero">
        <div className="hero-content">
          <h1>A/B Testing Insights for Builders</h1>
          <p className="subtitle">
            Actionable guides, case studies, and frameworks to help you run
            better experiments
          </p>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">{posts.length}</span>
              <span className="stat-label">Articles</span>
            </div>
            <div className="stat">
              <span className="stat-number">15+</span>
              <span className="stat-label">Case Studies</span>
            </div>
            <div className="stat">
              <span className="stat-number">500+</span>
              <span className="stat-label">Builder Readers</span>
            </div>
          </div>
        </div>
      </header>

      {/* Search & Filter Bar */}
      <div className="blog-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search A/B testing topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-btn ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category === "all" ? "All Topics" : category}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Post */}
      {posts.length > 0 && (
        <section className="featured-post">
          <div className="featured-content">
            <span className="featured-badge">Featured</span>
            <h2 className="featured-title">{posts[0].title}</h2>
            <p className="featured-excerpt">{posts[0].excerpt}</p>
            <Link
              to={`/blog/${posts[0].slug.current}`}
              className="read-more-btn"
            >
              Read Case Study →
            </Link>
          </div>
          {posts[0].mainImage && (
            <div className="featured-image">
              <img src={posts[0].mainImage.asset.url} alt={posts[0].title} />
            </div>
          )}
        </section>
      )}

      {/* Blog Posts Grid */}
      <section className="blog-grid-section">
        <h2 className="section-title">Latest A/B Testing Insights</h2>

        {filteredPosts.length > 0 ? (
          <div className="blog-grid">
            {filteredPosts.map((post, index) => (
              <article key={post._id} className="blog-card">
                {post.mainImage && (
                  <div className="card-image">
                    <img src={post.mainImage.asset.url} alt={post.title} />
                    {index < 3 && (
                      <span className="trending-badge">🔥 Trending</span>
                    )}
                  </div>
                )}
                <div className="card-content">
                  <div className="card-meta">
                    <span className="card-category">
                      {post.category || "A/B Testing"}
                    </span>
                    <span className="card-read-time">
                      📖 {post.estimatedReadTime || "5"} min read
                    </span>
                  </div>
                  <h3 className="card-title">{post.title}</h3>
                  <p className="card-excerpt">{post.excerpt}</p>
                  <div className="card-footer">
                    <span className="card-author">
                      By {post.author || "Builder Team"}
                    </span>
                    <span className="card-date">
                      {new Date(post.publishedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <Link to={`/blog/${post.slug.current}`} className="card-link">
                    Read Analysis →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="no-results">
            <h3>No articles found</h3>
            <p>Try a different search term or category</p>
            <button
              className="reset-btn"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Newsletter CTA */}
      <section className="newsletter-cta">
        <div className="cta-content">
          <h2>Get Weekly A/B Testing Tips</h2>
          <p>
            Join 500+ builders receiving actionable experiment insights every
            Monday
          </p>
          <div className="newsletter-form">
            <input
              type="email"
              placeholder="Your work email"
              className="email-input"
            />
            <button className="subscribe-btn">Subscribe →</button>
          </div>
          <p className="privacy-note">
            No spam. Unsubscribe anytime. Built for builders.
          </p>
        </div>
      </section>

      {/* Popular Topics */}
      <section className="topics-section">
        <h2 className="section-title">Popular Testing Topics</h2>
        <div className="topics-grid">
          <div className="topic-card">
            <div className="topic-icon">🎯</div>
            <h3>Conversion Rate</h3>
            <p>Landing page optimization techniques</p>
            <span className="topic-count">12 articles</span>
          </div>
          <div className="topic-card">
            <div className="topic-icon">💸</div>
            <h3>Pricing Tests</h3>
            <p>Optimizing pricing pages and plans</p>
            <span className="topic-count">8 articles</span>
          </div>
          <div className="topic-card">
            <div className="topic-icon">📱</div>
            <h3>Mobile UX</h3>
            <p>Mobile-first A/B testing strategies</p>
            <span className="topic-count">15 articles</span>
          </div>
          <div className="topic-card">
            <div className="topic-icon">🚀</div>
            <h3>Deployment</h3>
            <p>Shipping winning variations safely</p>
            <span className="topic-count">6 articles</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Blog;
