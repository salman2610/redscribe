'use client';

import { useState, useEffect } from 'react';
import { api } from '../app/lib/api';

const SEV_COLOR: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#3b82f6',
  info: '#6b7280',
};

export default function TemplateGallery({ onSelect, onClose }: any) {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const res = await api.get('/templates');
      setTemplates(res.data);
    } catch (err) {
      console.error('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'all' 
    ? templates 
    : templates.filter(t => t.severity === filter);

  return (
    <>
      <style>{`
        .gallery-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(20,20,19,0.45); display: flex; align-items: center;
          justify-content: center; z-index: 1000; backdrop-filter: blur(4px);
        }

        .gallery-modal {
          background: #faf8f3; border: 1px solid rgba(20,20,19,0.16); border-radius: 6px;
          width: 90%; max-width: 900px; max-height: 80vh; overflow: hidden;
          display: flex; flex-direction: column; color: #141413;
          box-shadow: 0 24px 60px rgba(20,20,19,0.18);
        }

        .gallery-header {
          padding: 20px 24px; border-bottom: 1px solid rgba(20,20,19,0.1);
          display: flex; justify-content: space-between; align-items: center;
        }

        .gallery-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 20px; font-weight: 600; color: #141413;
        }

        .gallery-close {
          background: none; border: none; color: #6e6c67; font-size: 24px;
          cursor: pointer; transition: color 0.15s;
        }
        .gallery-close:hover { color: #b81d24; }

        .gallery-filters {
          padding: 14px 24px; border-bottom: 1px solid rgba(20,20,19,0.1);
          display: flex; gap: 8px; flex-wrap: wrap; background: #f2ede4;
        }

        .filter-btn {
          padding: 6px 12px; border-radius: 3px; border: 1px solid rgba(20,20,19,0.16);
          background: #ffffff; color: #6e6c67; font-size: 11px; cursor: pointer;
          transition: all 0.2s; font-family: 'JetBrains Mono', monospace;
        }
        .filter-btn:hover { border-color: #141413; color: #141413; }

        .filter-btn.active {
          background: #b81d24; color: #fff; border-color: #b81d24;
        }

        .gallery-content {
          overflow-y: auto; flex: 1; padding: 20px 24px;
          display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 14px;
        }

        .template-card {
          background: #ffffff; border: 1px solid rgba(20,20,19,0.14); border-radius: 4px;
          padding: 16px; cursor: pointer; transition: all 0.2s cubic-bezier(0.22,1,0.36,1);
        }

        .template-card:hover {
          border-color: #141413; transform: translate(-2px,-2px);
          box-shadow: 3px 3px 0 #141413;
        }

        .template-severity {
          display: inline-block; padding: 3px 8px; border-radius: 3px;
          font-size: 9px; font-weight: 700; text-transform: uppercase;
          margin-bottom: 8px; font-family: 'JetBrains Mono', monospace;
        }

        .template-title {
          font-size: 14px; font-weight: 600; color: #141413; margin-bottom: 6px;
        }

        .template-meta {
          font-size: 10px; color: #6e6c67; display: flex; gap: 8px; flex-wrap: wrap;
          font-family: 'JetBrains Mono', monospace;
        }

        .template-select {
          margin-top: 12px; padding: 8px 12px; background: #b81d24;
          color: #fff; border: none; border-radius: 3px; font-size: 10px;
          cursor: pointer; width: 100%; font-weight: 600;
          font-family: 'JetBrains Mono', monospace; transition: background 0.15s;
        }
        .template-select:hover { background: #99171d; }
      `}</style>

      <div className="gallery-overlay" onClick={onClose}>
        <div className="gallery-modal" onClick={e => e.stopPropagation()}>
          <div className="gallery-header">
            <div className="gallery-title">📋 Finding Templates</div>
            <button className="gallery-close" onClick={onClose}>×</button>
          </div>

          <div className="gallery-filters">
            <button 
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({templates.length})
            </button>
            {['critical', 'high', 'medium', 'low'].map(sev => (
              <button
                key={sev}
                className={`filter-btn ${filter === sev ? 'active' : ''}`}
                onClick={() => setFilter(sev)}
                style={filter === sev ? { background: SEV_COLOR[sev] } : {}}
              >
                {sev}
              </button>
            ))}
          </div>

          <div className="gallery-content">
            {loading ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#666' }}>
                Loading templates...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#666' }}>
                No templates found
              </div>
            ) : (
              filtered.map(template => (
                <div key={template.id} className="template-card">
                  <div
                    className="template-severity"
                    style={{
                      color: SEV_COLOR[template.severity],
                      background: `${SEV_COLOR[template.severity]}20`,
                      borderColor: SEV_COLOR[template.severity]
                    }}
                  >
                    {template.severity}
                  </div>
                  <div className="template-title">{template.title}</div>
                  <div className="template-meta">
                    {template.cwe && <span>{template.cwe}</span>}
                    {template.cvss_score && <span>CVSS {template.cvss_score}</span>}
                  </div>
                  <button
                    className="template-select"
                    onClick={() => onSelect(template)}
                  >
                    Use Template
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
