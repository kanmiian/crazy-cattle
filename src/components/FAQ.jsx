import { releaseFaq } from '../data/crazyCattleRelease.mjs';
import React, { useEffect } from 'react';
import './FAQ.css';
import { Link } from 'react-router-dom';

const faqData = [
  {
    category: 'Essential Player Questions',
    items: releaseFaq
  },
  {
    category: 'Maps, Controls & Tactics',
    items: [
      {
        q: 'What are the three maps in Crazy Cattle 3D?',
        a: 'The game features three distinct battlegrounds: 1) Ireland — rolling grassy hills ideal for downhill momentum strikes; 2) Iceland — volcanic rock terrain with high-risk perimeter drop-offs and narrow footholds; 3) New Zealand — mountainous vertical cliffs that challenge your recovery bounces.'
      },
      {
        q: 'What are the controls for Crazy Cattle 3D?',
        a: 'Use WASD or Arrow Keys for movement and directional steering. Press Spacebar to activate your explosive charge/jump collision. Move your mouse to orient your camera and line up devastating angled rams into rival sheep.'
      },
      {
        q: 'How do I fix WebGL lag or black screen issues?',
        a: 'Ensure Hardware Acceleration is toggled ON in your browser settings (Settings > System > Use graphics acceleration when available). Updating your graphics drivers and closing background memory-heavy tabs will noticeably improve physics framerates.'
      }
    ]
  }
];

const FAQ = () => {
  useEffect(() => {
    // 注入 FAQPage 结构化数据 (JSON-LD)
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqData.flatMap(cat => cat.items).map(item => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a
        }
      }))
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'faq-jsonld';
    script.text = JSON.stringify(faqSchema);
    document.head.appendChild(script);

    return () => {
      const existing = document.getElementById('faq-jsonld');
      if (existing) {
        existing.remove();
      }
    };
  }, []);

  return (
    <div className="faq-page">
      <h1>
        <span role="img" aria-label="question mark">❓</span>
        Crazy Cattle 3D FAQ &amp; Player Guide
      </h1>
      <p className="faq-subtitle" style={{ textAlign: 'center', color: '#64748b', marginBottom: '2rem' }}>
        Honest, verified answers about gameplay, unblocked access, controls, and developer attribution.
      </p>

      <div className="faq-content">
        {faqData.map(category => (
          <section className="faq-section" key={category.category}>
            <h2>{category.category}</h2>
            {category.items.map(item => (
              <div className="faq-item" key={item.q}>
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </div>
            ))}
          </section>
        ))}

        {/* 内部推荐导航 */}
        <div className="faq-related-links" style={{
          marginTop: '3rem',
          padding: '1.5rem',
          background: '#f1f5f9',
          borderRadius: '8px'
        }}>
          <h3 style={{ marginTop: 0 }}>Explore More Guides</h3>
          <p>Want deeper game tactics, unblocked mirrors, or download links?</p>
          <ul style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', listStyle: 'none', padding: 0 }}>
            <li><Link to="/crazy-cattle-3d-unblocked" style={{ color: '#2563eb', fontWeight: 600 }}>Play Unblocked</Link></li>
            <li><Link to="/crazy-cattle-3d-guide" style={{ color: '#2563eb', fontWeight: 600 }}>Complete Map Guide</Link></li>
            <li><Link to="/crazy-cattle-3d-download" style={{ color: '#2563eb', fontWeight: 600 }}>Download PC Version</Link></li>
            <li><Link to="/crazy-cattle-3d-online" style={{ color: '#2563eb', fontWeight: 600 }}>Play Online Free</Link></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
