'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Upload,
  Sparkles,
  FileText,
  FileDown,
  Plus,
  Eye,
  Share2,
} from 'lucide-react';
import { projects, findings, uploads, ai, share } from '../../lib/api';
import FindingModal from '../../../components/FindingModal';
import EngagementMetadata from '../../../components/EngagementMetadata';
import TemplateGallery from '../../../components/TemplateGallery';
import AssetManager from '../../../components/AssetManager';
import AttackChainBuilder from '../../../components/AttackChainBuilder';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SEV_COLOR: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#3b82f6',
  info: '#6b7280',
};

// Same fallback pattern used in settings/team/page.tsx — navigator.clipboard
// requires a secure context and silently fails on plain-HTTP LAN IPs.
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (window.isSecureContext && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    throw new Error('insecure context');
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

function formatShareDate(d: string | null | undefined) {
  if (!d) return null;
  try {
    return new Date(d).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return d;
  }
}


function SortableFinding({ finding, onClick }: { finding: any, onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: finding.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1, cursor: 'grab' };
  const SEV_COLOR: Record<string, string> = { critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#3b82f6', info: '#6b7280' };
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}
      className="finding-card"
      onClick={onClick}>
      <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
        <span style={{color: '#333', fontSize: '14px', cursor: 'grab'}}>⠿</span>
        <div>
          <div className="finding-severity" style={{background: `${SEV_COLOR[finding.severity]}20`, color: SEV_COLOR[finding.severity], border: `1px solid ${SEV_COLOR[finding.severity]}`}}>
            {finding.severity}
          </div>
          <div className="finding-title">{finding.title}</div>
          <div className="finding-meta">
            {finding.cwe && <span>{finding.cwe}</span>}
            {finding.cvss_score && <span>CVSS {finding.cvss_score}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
export default function ProjectDetail() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [findingsList, setFindingsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [enrichingAll, setEnrichingAll] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState<any>(null);
  const [showNewFinding, setShowNewFinding] = useState(false);
  const [showTemplateGallery, setShowTemplateGallery] = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [shareLinks, setShareLinks] = useState<any[]>([]);
  const [loadingShares, setLoadingShares] = useState(false);
  const [creatingShare, setCreatingShare] = useState(false);
  const [expiresInDays, setExpiresInDays] = useState<string>('');
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor));
  const [newFinding, setNewFinding] = useState({
    title: '',
    severity: 'medium',
    cvss_score: null,
    cvss_vector: '',
    cwe: '',
    owasp: '',
    cve: '',
    description: '',
    business_impact: '',
    remediation: '',
    attack_scenario: '',
    affected_hosts: '',
    affected_ports: '',
    evidence: '',
  });

  useEffect(() => {
    loadData();
  }, [projectId]);

  const loadData = async () => {
    try {
      const [projRes, findRes] = await Promise.all([
        projects.get(projectId),
        findings.list(projectId),
      ]);
      setProject(projRes.data);
      setFindingsList(findRes.data);
    } catch (err) {
      console.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: any, type: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      if (type === 'nmap') await uploads.nmap(projectId, file);
      else if (type === 'burp') await uploads.burp(projectId, file);
      else if (type === 'nessus') await uploads.nessus(projectId, file);
      loadData();
    } catch (err) {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleEnrichAll = async () => {
    setEnrichingAll(true);
    try {
      await ai.enrichAll(projectId);
      loadData();
    } finally {
      setEnrichingAll(false);
    }
  };

  const handleSummary = async () => {
    setLoadingSummary(true);
    try {
      await ai.executiveSummary(projectId);
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleSaveFinding = async (e: any) => {
    e.preventDefault();
    try {
      await findings.create(projectId, newFinding);
      setShowNewFinding(false);
      setNewFinding({
        title: '',
        severity: 'medium',
        cvss_score: null,
        cvss_vector: '',
        cwe: '',
        owasp: '',
        cve: '',
        description: '',
        business_impact: '',
        remediation: '',
        attack_scenario: '',
        affected_hosts: '',
        affected_ports: '',
        evidence: '',
      });
      loadData();
    } catch (err) {
      alert('Failed to save finding');
    }
  };

  const handleSelectTemplate = (template: any) => {
    setShowTemplateGallery(false);
    setNewFinding({
      ...newFinding,
      title: template.title,
      severity: template.severity,
      cvss_score: template.cvss_score,
      cvss_vector: template.cvss_vector,
      cwe: template.cwe,
      owasp: template.owasp,
      description: template.description,
    });
  };

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  const handleDownloadPDF = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${apiBase}/reports/pdf/${projectId}`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report.pdf`;
      a.click();
    } catch (err) {
      alert("PDF generation failed");
    }
  };

  const handleDownloadDocx = async () => {
    window.location.href = `${apiBase}/reports/docx/${projectId}`;
  };

  const loadShares = async () => {
    setLoadingShares(true);
    try {
      const res = await share.list(projectId);
      setShareLinks(res.data);
    } catch (err) {
      console.error('Failed to load share links');
    } finally {
      setLoadingShares(false);
    }
  };

  const handleOpenSharePanel = () => {
    setShowSharePanel(true);
    loadShares();
  };

  const handleCreateShare = async () => {
    setCreatingShare(true);
    try {
      const days = expiresInDays.trim() ? parseInt(expiresInDays, 10) : undefined;
      await share.create(projectId, days);
      setExpiresInDays('');
      await loadShares();
    } catch (err) {
      alert('Failed to create share link');
    } finally {
      setCreatingShare(false);
    }
  };

  const handleRevokeShare = async (shareId: string) => {
    if (!confirm('Revoke this share link? Anyone with the link will lose access immediately.')) return;
    try {
      await share.revoke(shareId);
      await loadShares();
    } catch (err) {
      alert('Failed to revoke share link');
    }
  };

  const handleCopyShareLink = async (token: string, shareId: string) => {
    const ok = await copyToClipboard(share.publicUrl(token));
    if (ok) {
      setCopiedShareId(shareId);
      setTimeout(() => setCopiedShareId(null), 2000);
    } else {
      alert('Could not copy automatically — select and copy the link manually.');
    }
  };

  if (loading) return <div style={{ padding: '48px', color: '#57534b', fontFamily: 'JetBrains Mono, monospace', fontSize: '12px' }}>Loading engagement...</div>;
  if (!project) return <div style={{ padding: '48px', color: '#b81d24', fontFamily: 'JetBrains Mono, monospace', fontSize: '12px' }}>Project not found</div>;

  return (
    <>
      <style>{`
        body { background: #f2ede4; color: #141413; font-family: 'Inter', sans-serif; }
        .container { max-width: 1240px; margin: 0 auto; padding: 36px 24px 72px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 36px; gap: 24px; flex-wrap: wrap; border-bottom: 1px solid rgba(20,20,19,0.14); padding-bottom: 28px; }
        .project-info h1 { font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-size: clamp(32px, 4vw, 48px); font-weight: 700; margin: 0; color: #141413; line-height: 1; }
        .project-client { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #57534b; margin-top: 10px; }
        .project-scope { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #6d6961; margin-top: 4px; }
        .actions { display: flex; gap: 9px; flex-wrap: wrap; align-items: center; }
        .action-btn { display: inline-flex; align-items: center; gap: 7px; font-family: 'JetBrains Mono', monospace; font-size: 11px; padding: 9px 14px; border-radius: 2px; cursor: pointer; transition: transform 0.2s cubic-bezier(0.22,1,0.36,1), box-shadow 0.2s, border-color 0.2s, color 0.2s, background 0.2s; border: 1px solid rgba(20,20,19,0.2); background: #faf8f3; color: #141413; font-weight: 500; box-shadow: 2px 2px 0px rgba(20,20,19,0.08); }
        .action-btn:hover { border-color: #b81d24; color: #b81d24; transform: translateY(-2px); box-shadow: 4px 4px 0px rgba(184,29,36,0.16); }
        .action-btn:active { transform: translateY(0); }
        .btn-red { background: #b81d24; border: 1px solid #141413; color: #fff; font-weight: 600; box-shadow: 3px 3px 0px rgba(20,20,19,0.2); }
        .btn-red:hover { background: #141413; border-color: #141413; color: #fff; box-shadow: 5px 5px 0px rgba(184,29,36,0.35); }
        .btn-upload { position: relative; overflow: hidden; }
        .btn-upload input { position: absolute; opacity: 0; width: 100%; height: 100%; cursor: pointer; left: 0; top: 0; }
        .btn-ai { background: #faf8f3; color: #6d28d9; border: 1px solid rgba(109,40,217,0.35); }
        .btn-ai:hover { background: #6d28d9; border-color: #6d28d9; color: #fff; box-shadow: 4px 4px 0px rgba(109,40,217,0.22); }
        .btn-summary { background: #faf8f3; color: #15803d; border: 1px solid rgba(21,128,61,0.35); }
        .btn-summary:hover { background: #15803d; border-color: #15803d; color: #fff; box-shadow: 4px 4px 0px rgba(21,128,61,0.22); }
        .btn-preview { background: #faf8f3; color: #1d4ed8; border: 1px solid rgba(29,78,216,0.35); }
        .btn-preview:hover { background: #1d4ed8; border-color: #1d4ed8; color: #fff; box-shadow: 4px 4px 0px rgba(29,78,216,0.22); }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 32px; }
        .stat-card { background: #faf8f3; border: 1px solid rgba(20,20,19,0.15); border-radius: 2px; padding: 20px; }
        .stat-number { font-family: 'Playfair Display', Georgia, serif; font-size: 32px; font-weight: 700; color: #141413; line-height: 1; }
        .stat-label { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #6d6961; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 10px; }
        .findings-section { margin-top: 32px; }
        .findings-title { font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 16px; color: #b81d24; }
        .finding-card { background: #faf8f3; border: 1px solid rgba(20,20,19,0.14); border-radius: 2px; padding: 16px; margin-bottom: 12px; cursor: pointer; transition: all 0.2s; }
        .finding-card:hover { border-color: #b81d24; background: #fff; }
        .finding-severity { display: inline-block; padding: 3px 8px; border-radius: 2px; font-family: 'JetBrains Mono', monospace; font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
        .finding-title { font-size: 15px; font-weight: 600; color: #141413; margin-bottom: 4px; }
        .finding-meta { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; color: #57534b; display: flex; gap: 16px; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(20,20,19,0.45); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 24px; }
        .modal { background: #faf8f3; border: 1px solid rgba(20,20,19,0.2); border-radius: 2px; padding: 32px; width: 100%; max-width: 680px; max-height: 85vh; overflow-y: auto; color: #141413; }
        .modal-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
        .modal-title { font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-size: 28px; font-weight: 700; color: #141413; }
        .modal-close { background: none; border: none; color: #57534b; font-size: 20px; cursor: pointer; }
        .form-field { margin-bottom: 18px; }
        .form-label { display: block; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #57534b; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 6px; font-weight: 500; }
        .form-input { width: 100%; background: #ffffff; border: 1px solid rgba(20,20,19,0.2); color: #141413; padding: 11px 14px; border-radius: 2px; font-family: 'JetBrains Mono', monospace; font-size: 13px; }
        .form-input:focus { outline: none; border-color: #b81d24; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .submit-btn { width: 100%; background: #b81d24; color: #fff; border: none; padding: 14px; border-radius: 2px; font-size: 14px; font-weight: 600; cursor: pointer; margin-top: 8px; }
        .submit-btn:hover { background: #981219; }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .cancel-btn { background: #fff; border: 1px solid rgba(20,20,19,0.2); color: #57534b; padding: 11px 16px; border-radius: 2px; cursor: pointer; margin-right: 12px; }
        .template-btn { background: #ffffff; color: #6d28d9; border: 1px solid rgba(109,40,217,0.3); padding: 7px 12px; border-radius: 2px; font-family: 'JetBrains Mono', monospace; font-size: 11px; cursor: pointer; margin-top: 12px; }
        .share-modal { max-width: 560px; }
        .share-create-row { display: flex; gap: 12px; align-items: flex-end; margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid rgba(20,20,19,0.12); }
        .share-create-field { flex: 1; }
        .share-create-btn { background: #b81d24; color: #fff; border: none; padding: 12px 18px; border-radius: 2px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
        .share-create-btn:hover { background: #981219; }
        .share-create-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .share-links-title { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #6d6961; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px; }
        .share-link-row { display: flex; align-items: center; gap: 12px; background: #ffffff; border: 1px solid rgba(20,20,19,0.14); border-radius: 2px; padding: 12px 14px; margin-bottom: 10px; }
        .share-link-row.revoked { opacity: 0.45; }
        .share-link-info { flex: 1; min-width: 0; }
        .share-link-token { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #141413; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .share-link-meta { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #6d6961; margin-top: 4px; display: flex; gap: 10px; flex-wrap: wrap; }
        .share-link-actions { display: flex; gap: 6px; flex-shrink: 0; }
        .share-icon-btn { background: #faf8f3; border: 1px solid rgba(20,20,19,0.18); color: #141413; padding: 6px 10px; border-radius: 2px; font-family: 'JetBrains Mono', monospace; font-size: 11px; cursor: pointer; white-space: nowrap; }
        .share-icon-btn:hover { border-color: #b81d24; color: #b81d24; }
        .share-icon-btn.copied { color: #15803d; border-color: #16a34a; background: #f0fdf4; }
        .share-icon-btn.danger:hover { color: #b81d24; border-color: #b81d24; }
        .share-revoked-tag { font-size: 9px; color: #b81d24; text-transform: uppercase; letter-spacing: 1px; }
        .share-empty { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #6d6961; padding: 20px 0; text-align: center; }
      `}</style>

      <div style={{borderBottom: '1px solid rgba(20,20,19,0.12)', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(247,244,238,0.88)', backdropFilter: 'blur(18px)', position: 'sticky', top: 0, zIndex: 40}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer'}} onClick={() => router.push('/dashboard')}>
          <img src="/logo_light_trim.png" alt="RedScribe" style={{height: '34px', width: 'auto'}} />
          <span style={{fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#57534b', borderLeft: '1px solid rgba(20,20,19,0.15)', paddingLeft: '14px'}}>← Dashboard</span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
          <button onClick={() => {localStorage.clear(); router.push('/login');}} style={{background: '#faf8f3', border: '1px solid rgba(20,20,19,0.2)', color: '#141413', cursor: 'pointer', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', padding: '7px 14px', borderRadius: '2px'}}>Sign out</button>
        </div>
      </div>

      <div className="container">
        <div className="header">
          <div className="project-info">
            <h1>{project.name}</h1>
            <p className="project-client">{project.client_name}</p>
            {project.scope && <p className="project-scope">{project.scope}</p>}
          </div>
          <div className="actions">
            <label className="action-btn btn-upload">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Uploading...' : 'Nmap XML'}</span>
              <input type="file" accept=".xml" onChange={e => handleUpload(e, 'nmap')} disabled={uploading} />
            </label>
            <label className="action-btn btn-upload">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Uploading...' : 'Burp XML'}</span>
              <input type="file" accept=".xml" onChange={e => handleUpload(e, 'burp')} disabled={uploading} />
            </label>
            <label className="action-btn btn-upload">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Uploading...' : 'Nessus'}</span>
              <input type="file" accept=".nessus" onChange={e => handleUpload(e, 'nessus')} disabled={uploading} />
            </label>
            <button className="action-btn btn-ai" onClick={handleEnrichAll} disabled={enrichingAll}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>{enrichingAll ? 'Enriching...' : 'AI Enrich All'}</span>
            </button>
            <button className="action-btn btn-summary" onClick={handleSummary} disabled={loadingSummary}>
              <FileText className="h-3.5 w-3.5" />
              <span>{loadingSummary ? 'Drafting...' : 'Exec Summary'}</span>
            </button>
            <button className="action-btn btn-red" onClick={handleDownloadPDF}>
              <FileDown className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>
            <button className="action-btn btn-red" onClick={handleDownloadDocx}>
              <FileDown className="h-3.5 w-3.5" />
              <span>Export DOCX</span>
            </button>
            <button className="action-btn btn-red" onClick={() => setShowNewFinding(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>New Finding</span>
            </button>
            <button className="action-btn btn-preview" onClick={() => router.push(`/projects/${projectId}/preview`)}>
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Report</span>
            </button>
            <button className="action-btn btn-summary" onClick={handleOpenSharePanel}>
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
          </div>
        </div>

        <EngagementMetadata project={project} onSave={loadData} />

        <div className="stats">
          <div className="stat-card">
            <div className="stat-number">{findingsList.length}</div>
            <div className="stat-label">Total Findings</div>
          </div>
          {['critical', 'high', 'medium', 'low'].map(sev => (
            <div key={sev} className="stat-card">
              <div className="stat-number" style={{color: SEV_COLOR[sev]}}>
                {findingsList.filter(f => f.severity === sev).length}
              </div>
              <div className="stat-label">{sev}</div>
            </div>
          ))}
        </div>

        {/* Severity Heatmap */}
        {findingsList.length > 0 && (
        <div style={{background: '#faf8f3', border: '1px solid rgba(20,20,19,0.15)', borderRadius: '2px', padding: '24px', marginBottom: '32px', boxShadow: '4px 4px 0px rgba(20,20,19,0.07)'}}>
          <div style={{fontFamily: 'JetBrains Mono, monospace', fontSize: '10.5px', color: '#b81d24', fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '20px'}}>// risk overview</div>
          <div style={{display: 'flex', gap: '24px', alignItems: 'flex-end', height: '100px', marginBottom: '16px', borderBottom: '1px solid rgba(20,20,19,0.12)', paddingBottom: '8px'}}>
            {['critical','high','medium','low'].map(sev => {
              const count = findingsList.filter(f => f.severity === sev).length;
              const maxCount = Math.max(...['critical','high','medium','low'].map(s => findingsList.filter(f => f.severity === s).length), 1);
              const barH = Math.max((count / maxCount) * 80, count > 0 ? 8 : 2);
              return (
                <div key={sev} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', flex: 1, height: '100%'}}>
                  <div style={{fontSize: '11px', color: SEV_COLOR[sev], fontWeight: '700'}}>{count}</div>
                  <div style={{width: '40px', height: barH + 'px', background: SEV_COLOR[sev], borderRadius: '2px 2px 0 0', opacity: 0.9}}></div>
                  <div style={{fontFamily: 'JetBrains Mono, monospace', fontSize: '9px', color: '#6d6961', textTransform: 'uppercase', letterSpacing: '1px'}}>{sev}</div>
                </div>
              );
            })}
            <div style={{width: '1px', background: 'rgba(20,20,19,0.12)', alignSelf: 'stretch'}}></div>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', flex: 1}}>
              <div style={{fontFamily: 'Playfair Display, Georgia, serif', fontSize: '30px', fontWeight: '700', color: '#141413'}}>{Math.round((findingsList.filter(f=>f.severity==='critical').length*10+findingsList.filter(f=>f.severity==='high').length*7+findingsList.filter(f=>f.severity==='medium').length*4+findingsList.filter(f=>f.severity==='low').length*1)/Math.max(findingsList.length,1)*10)/10}</div>
              <div style={{fontFamily: 'JetBrains Mono, monospace', fontSize: '9px', color: '#6d6961', textTransform: 'uppercase', letterSpacing: '1px'}}>risk score</div>
            </div>
          </div>
        </div>
        )}


        <div className="findings-section">
          <div className="findings-title">Findings ({findingsList.length})</div>
          {findingsList.length === 0 ? (
            <p style={{color: '#666'}}>No findings yet. Upload a scan file or create one manually.</p>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={async (event: any) => {
              const {active, over} = event;
              if (active.id !== over?.id) {
                const oldIndex = findingsList.findIndex(f => f.id === active.id);
                const newIndex = findingsList.findIndex(f => f.id === over.id);
                const newOrder = arrayMove(findingsList, oldIndex, newIndex);
                setFindingsList(newOrder);
                await findings.reorder(projectId, newOrder.map(f => f.id));
              }
            }}>
              <SortableContext items={findingsList.map(f => f.id)} strategy={verticalListSortingStrategy}>
                {findingsList.map(finding => (
                  <SortableFinding key={finding.id} finding={finding} onClick={() => setSelectedFinding(finding)} />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>

      {showNewFinding && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <div style={{fontSize: '10px', color: '#CC0000', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '6px'}}>// manual finding</div>
                <div className="modal-title">Add Finding</div>
                <button type="button" className="template-btn" onClick={() => setShowTemplateGallery(true)}>
                  📋 Use Template
                </button>
              </div>
              <button className="modal-close" onClick={() => setShowNewFinding(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveFinding}>

              {/* Title + Severity */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 180px', gap: '16px'}}>
                <div className="form-field">
                  <label className="form-label">Title *</label>
                  <input className="form-input" value={newFinding.title} onChange={e => setNewFinding({...newFinding, title: e.target.value})} required />
                </div>
                <div className="form-field">
                  <label className="form-label">Severity *</label>
                  <select className="form-input" value={newFinding.severity} onChange={e => setNewFinding({...newFinding, severity: e.target.value})} style={{background: '#fff', border: '1px solid rgba(20,20,19,0.2)', color: '#141413', cursor: 'pointer'}}>
                    <option>critical</option>
                    <option>high</option>
                    <option>medium</option>
                    <option>low</option>
                  </select>
                </div>
              </div>

              {/* CVSS Score + CWE + OWASP */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px'}}>
                <div className="form-field">
                  <label className="form-label">CVSS Score</label>
                  <input className="form-input" type="number" step="0.1" value={newFinding.cvss_score || ''} onChange={e => setNewFinding({...newFinding, cvss_score: e.target.value ? parseFloat(e.target.value) : null as any})} />
                </div>
                <div className="form-field">
                  <label className="form-label">CWE</label>
                  <input className="form-input" value={newFinding.cwe} onChange={e => setNewFinding({...newFinding, cwe: e.target.value})} />
                </div>
                <div className="form-field">
                  <label className="form-label">OWASP</label>
                  <input className="form-input" value={newFinding.owasp} onChange={e => setNewFinding({...newFinding, owasp: e.target.value})} />
                </div>
              </div>

              {/* CVE + CVSS Vector */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
                <div className="form-field">
                  <label className="form-label">CVE ID</label>
                  <input className="form-input" value={newFinding.cve} onChange={e => setNewFinding({...newFinding, cve: e.target.value})} placeholder="CVE-2024-1234" />
                </div>
                <div className="form-field">
                  <label className="form-label">CVSS Vector</label>
                  <input className="form-input" value={newFinding.cvss_vector} onChange={e => setNewFinding({...newFinding, cvss_vector: e.target.value})} />
                </div>
              </div>

              {/* Affected Hosts + Affected Ports */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
                <div className="form-field">
                  <label className="form-label">Affected Hosts/IPs</label>
                  <input className="form-input" value={newFinding.affected_hosts} onChange={e => setNewFinding({...newFinding, affected_hosts: e.target.value})} placeholder="192.168.1.1, app.example.com" />
                </div>
                <div className="form-field">
                  <label className="form-label">Affected Ports</label>
                  <input className="form-input" value={newFinding.affected_ports} onChange={e => setNewFinding({...newFinding, affected_ports: e.target.value})} placeholder="80, 443, 8080" />
                </div>
              </div>

              {/* Description */}
              <div className="form-field">
                <label className="form-label">Description</label>
                <textarea className="form-input" rows={4} value={newFinding.description} onChange={e => setNewFinding({...newFinding, description: e.target.value})} style={{minHeight: '80px', resize: 'vertical'}} />
              </div>

              {/* Evidence */}
              <div className="form-field">
                <label className="form-label">Evidence / Raw Data</label>
                <textarea className="form-input" rows={4} value={newFinding.evidence} onChange={e => setNewFinding({...newFinding, evidence: e.target.value})} placeholder="Raw output, logs, HTTP responses..." style={{minHeight: '80px', resize: 'vertical'}} />
              </div>

              {/* Business Impact */}
              <div className="form-field">
                <label className="form-label">Business Impact</label>
                <textarea className="form-input" rows={3} value={newFinding.business_impact} onChange={e => setNewFinding({...newFinding, business_impact: e.target.value})} style={{minHeight: '60px', resize: 'vertical'}} />
              </div>

              {/* Remediation */}
              <div className="form-field">
                <label className="form-label">Remediation</label>
                <textarea className="form-input" rows={3} value={newFinding.remediation} onChange={e => setNewFinding({...newFinding, remediation: e.target.value})} style={{minHeight: '60px', resize: 'vertical'}} />
              </div>

              {/* Attack Scenario */}
              <div className="form-field">
                <label className="form-label">Attack Scenario</label>
                <textarea className="form-input" rows={3} value={newFinding.attack_scenario} onChange={e => setNewFinding({...newFinding, attack_scenario: e.target.value})} style={{minHeight: '60px', resize: 'vertical'}} />
              </div>

              <div>
                <button type="button" className="cancel-btn" onClick={() => setShowNewFinding(false)}>Cancel</button>
                <button type="submit" className="submit-btn">Save Finding →</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedFinding && <FindingModal finding={selectedFinding} onClose={() => setSelectedFinding(null)} onSave={loadData} />}
      {showTemplateGallery && <TemplateGallery onSelect={handleSelectTemplate} onClose={() => setShowTemplateGallery(false)} />}

      {showSharePanel && (
        <div className="modal-overlay" onClick={() => setShowSharePanel(false)}>
          <div className="modal share-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div style={{fontSize: '10px', color: '#22c55e', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '6px'}}>// client share links</div>
                <div className="modal-title">Share Report</div>
              </div>
              <button className="modal-close" onClick={() => setShowSharePanel(false)}>✕</button>
            </div>

            <div className="share-create-row">
              <div className="share-create-field">
                <label className="form-label">Expires in (days, optional)</label>
                <input
                  className="form-input"
                  type="number"
                  min={1}
                  placeholder="Never expires"
                  value={expiresInDays}
                  onChange={e => setExpiresInDays(e.target.value)}
                />
              </div>
              <button className="share-create-btn" onClick={handleCreateShare} disabled={creatingShare}>
                {creatingShare ? 'Creating…' : '+ New Link'}
              </button>
            </div>

            <div className="share-links-title">Active &amp; past links</div>

            {loadingShares ? (
              <p className="share-empty">Loading…</p>
            ) : shareLinks.length === 0 ? (
              <p className="share-empty">No share links yet. Create one above to give your client a read-only, no-login view of this report.</p>
            ) : (
              shareLinks.map((s: any) => {
                const isRevoked = s.revoked;
                const isExpired = s.expires_at && new Date(s.expires_at) < new Date();
                const dead = isRevoked || isExpired;
                return (
                  <div key={s.id} className={`share-link-row ${dead ? 'revoked' : ''}`}>
                    <div className="share-link-info">
                      <div className="share-link-token">{share.publicUrl(s.token)}</div>
                      <div className="share-link-meta">
                        <span>Created {formatShareDate(s.created_at)}</span>
                        {s.expires_at && <span>Expires {formatShareDate(s.expires_at)}</span>}
                        {isRevoked && <span className="share-revoked-tag">Revoked</span>}
                        {!isRevoked && isExpired && <span className="share-revoked-tag">Expired</span>}
                      </div>
                    </div>
                    <div className="share-link-actions">
                      {!dead && (
                        <button
                          className={`share-icon-btn ${copiedShareId === s.id ? 'copied' : ''}`}
                          onClick={() => handleCopyShareLink(s.token, s.id)}
                        >
                          {copiedShareId === s.id ? '✓ Copied' : '⧉ Copy'}
                        </button>
                      )}
                      {!isRevoked && (
                        <button className="share-icon-btn danger" onClick={() => handleRevokeShare(s.id)}>
                          Revoke
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </>
  );
}
