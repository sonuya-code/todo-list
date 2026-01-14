import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PortableText } from '@portabletext/react';
import { client } from '../../lib/sanityClient.js';
import './Blog.css';

function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedPosts, setRelatedPosts] = useState([]);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        // Fetch the specific post
        const postQuery = `*[_type == "post" && slug.current == $slug][0] {
          _id,
          title,
          slug,
          body,
          publishedAt,
          "author": author->{
            name,
            bio,
            image
          },
          "category": category->title,
          mainImage {
            asset-> {
              url,
              metadata {
                dimensions
              }
            }
          },
          estimatedReadTime,
          tags,
          metaDescription
        }`;
        
        const postData = await client.fetch(postQuery, { slug });
        setPost(postData);

        // Fetch related posts
        if (postData?.category) {
          const relatedQuery = `*[_type == "post" && category->title == $category && slug.current != $slug] | order(publishedAt desc)[0...3] {
            _id,
            title,
            slug,
            excerpt,
            publishedAt,
            "category": category->title,
            mainImage {
              asset-> {
                url
              }
            }
          }`;
          
          const relatedData = await client.fetch(relatedQuery, { 
            category: postData.category,
            slug 
          });
          setRelatedPosts(relatedData);
        }
      } catch (error) {
        console.error('Error fetching post:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="post-loading">
        <div className="loading-spinner"></div>
        <p>Loading article...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="post-not-found">
        <h1>Article Not Found</h1>
        <p>The A/B testing article you're looking for doesn't exist.</p>
        <Link to="/blog" className="back-btn">
          ← Back to Insights
        </Link>
      </div>
    );
  }

  const portableTextComponents = {
    types: {
      image: ({ value }) => (
        <img 
          src={value.asset.url} 
          alt={value.alt || 'Blog image'} 
          className="content-image"
        />
      ),
      code: ({ value }) => (
        <pre className="code-block">
          <code>{value.code}</code>
        </pre>
      )
    },
    marks: {
      link: ({ children, value }) => (
        <a href={value.href} className="content-link" target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ),
      strong: ({ children }) => <strong className="content-strong">{children}</strong>
    },
    block: {
      h2: ({ children }) => <h2 className="content-h2">{children}</h2>,
      h3: ({ children }) => <h3 className="content-h3">{children}</h3>,
      blockquote: ({ children }) => <blockquote className="content-blockquote">{children}</blockquote>,
      normal: ({ children }) => <p className="content-p">{children}</p>
    }
  };

  return (
    <div className="blog-post-page">
      {/* Article Header */}
      <article className="post-article">
        <header className="post-header">
          <Link to="/blog" className="back-link">
            ← All Insights
          </Link>
          
          <div className="post-meta">
            <span className="post-category">{post.category || 'A/B Testing'}</span>
            <span className="post-read-time">📖 {post.estimatedReadTime || '5'} min read</span>
          </div>
          
          <h1 className="post-title">{post.title}</h1>
          
          <div className="author-section">
            {post.author?.image && (
              <img 
                src={post.author.image.asset.url} 
                alt={post.author.name} 
                className="author-avatar"
              />
            )}
            <div className="author-info">
              <span className="author-name">{post.author?.name || 'Builder Team'}</span>
              <span className="post-date">
                Published on {new Date(post.publishedAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {post.mainImage && (
          <div className="post-featured-image">
            <img src={post.mainImage.asset.url} alt={post.title} />
          </div>
        )}

        {/* Article Content */}
        <div className="post-content">
          {post.body ? (
            <PortableText 
              value={post.body} 
              components={portableTextComponents}
            />
          ) : (
            <p>Content coming soon...</p>
          )}
        </div>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="post-tags">
            <span className="tags-label">Topics:</span>
            {post.tags.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        )}

        {/* CTA for Todo Integration */}
        <div className="post-cta">
          <h3>Want to implement this A/B test?</h3>
          <p>Add it to your testing pipeline with our todo system</p>
          <Link to="/todos" className="cta-button">
            Add to Test Pipeline →
          </Link>
        </div>
      </article>

      {/* Sidebar */}
      <aside className="post-sidebar">
        {/* Table of Contents (simplified) */}
        <div className="toc-section">
          <h3>In this article</h3>
          <ul className="toc-list">
            <li><a href="#hypothesis">Hypothesis</a></li>
            <li><a href="#implementation">Implementation Steps</a></li>
            <li><a href="#results">Results & Analysis</a></li>
            <li><a href="#takeaways">Key Takeaways</a></li>
          </ul>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="related-posts">
            <h3>More on {post.category}</h3>
            {relatedPosts.map(related => (
              <Link 
                key={related._id} 
                to={`/blog/${related.slug.current}`}
                className="related-post"
              >
                {related.mainImage && (
                  <img src={related.mainImage.asset.url} alt={related.title} />
                )}
                <div className="related-content">
                  <h4>{related.title}</h4>
                  <span className="related-date">
                    {new Date(related.publishedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Newsletter Widget */}
        <div className="sidebar-newsletter">
          <h3>Weekly Testing Tips</h3>
          <p>Get actionable A/B testing insights delivered weekly</p>
          <input type="email" placeholder="Your email" className="sidebar-email" />
          <button className="sidebar-subscribe">Subscribe</button>
        </div>
      </aside>

      {/* Bottom Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="bottom-related">
          <h2>Continue Reading</h2>
          <div className="related-grid">
            {relatedPosts.map(related => (
              <Link 
                key={related._id} 
                to={`/blog/${related.slug.current}`}
                className="related-card"
              >
                <h3>{related.title}</h3>
                <p>{related.excerpt}</p>
                <span className="read-link">Read article →</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default BlogPost;