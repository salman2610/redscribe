'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';

const ROLE_COLORS: Record<string, string> = {
  admin: '#b81d24',
  tester: '#6d28d9',
  client_viewer: '#1d4ed8',
};

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  tester: 'Tester',
  client_viewer: 'Client Viewer',
};

export default function TeamSettings() {
  const router = useRouter();
  const [orgs, setOrgs] = useState<any[]>([]);
  const [activeOrg, setActiveOrg] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [invites, setInvites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [inviteRole, setInviteRole] = useState('tester');
  const [inviteExpiry, setInviteExpiry] = useState(7);
  const [generatingInvite, setGeneratingInvite] = useState(false);
  const [copiedToken, setCopiedToken] = useState('');
  const [showNewOrg, setShowNewOrg] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/login'); return; }
    loadOrgs();
  }, []);

  const loadOrgs = async () => {
    try {
      const res = await api.get('/orgs/me');
      setOrgs(res.data);
      if (res.data.length > 0) {
        setActiveOrg(res.data[0]);
        await loadOrgDetails(res.data[0].org_id);
      }
    } catch { router.push('/login'); }
    finally { setLoading(false); }
  };

  const loadOrgDetails = async (orgId: string) => {
    const [membersRes, invitesRes] = await Promise.all([
      api.get(`/orgs/${orgId}/members`),
      api.get(`/orgs/${orgId}/invites`).catch(() => ({ data: [] })),
    ]);
    setMembers(membersRes.data);
    setInvites(invitesRes.data);
  };

  const switchOrg = async (org: any) => {
    setActiveOrg(org);
    await loadOrgDetails(org.org_id);
  };

  const createOrg = async () => {
    if (!newOrgName.trim()) return;
    setCreating(true);
    try {
      const res = await api.post('/orgs/', { name: newOrgName.trim() });
      const newOrg = { org_id: res.data.org_id, name: newOrgName.trim(), role: 'admin', is_owner: true };
      setOrgs([...orgs, newOrg]);
      setActiveOrg(newOrg);
      await loadOrgDetails(newOrg.org_id);
      setNewOrgName('');
      setShowNewOrg(false);
    } catch { alert('Failed to create workspace'); }
    finally { setCreating(false); }
  };

  const copyToClipboard = async (text: string): Promise<boolean> => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // fall through to legacy method
      }
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.top = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
      return success;
    } catch {
      return false;
    }
  };

  const generateInvite = async () => {
    if (!activeOrg) return;
    setGeneratingInvite(true);
    try {
      const res = await api.post(`/orgs/${activeOrg.org_id}/invites`, {
        role: inviteRole,
        expires_in_days: inviteExpiry,
      });
      await loadOrgDetails(activeOrg.org_id);
      const url = `${window.location.origin}/join?token=${res.data.token}`;
      const copied = await copyToClipboard(url);
      if (copied) {
        setCopiedToken(res.data.token);
        setTimeout(() => setCopiedToken(''), 3000);
      }
    } catch { alert('Failed to generate invite'); }
    finally { setGeneratingInvite(false); }
  };

  const copyInviteLink = async (token: string) => {
    const url = `${window.location.origin}/join?token=${token}`;
    const copied = await copyToClipboard(url);
    if (copied) {
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(''), 2000);
    } else {
      alert('Could not copy automatically. Link:\n' + url);
    }
  };

  const revokeInvite = async (token: string) => {
    if (!confirm('Revoke this invite link?')) return;
    try {
      await api.delete(`/orgs/invites/${token}`);
      await loadOrgDetails(activeOrg.org_id);
    } catch { alert('Failed to revoke invite'); }
  };

  const changeRole = async (userId: string, role: string) => {
    try {
      await api.put(`/orgs/${activeOrg.org_id}/members/${userId}/role?role=${role}`);
      await loadOrgDetails(activeOrg.org_id);
    } catch { alert('Failed to change role'); }
  };

  const removeMember = async (userId: string, name: string) => {
    if (!confirm(`Remove ${name} from this workspace?`)) return;
    try {
      await api.delete(`/orgs/${activeOrg.org_id}/members/${userId}`);
      await loadOrgDetails(activeOrg.org_id);
    } catch (e: any) { alert(e?.response?.data?.detail || 'Failed to remove member'); }
  };

  const isAdmin = activeOrg?.role === 'admin';

  if (loading) return (
    <div style={{ background: '#f2ede4', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#57534b', fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', letterSpacing: '2px' }}>
      LOADING...
    </div>
  );

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f2ede4; color: #141413; font-family: 'Inter', sans-serif; }
        .page { min-height: 100vh; background: #f2ede4; color: #141413; }
        .topbar { background: rgba(247,244,238,0.88); border-bottom: 1px solid rgba(20,20,19,0.12); padding: 14px 32px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; backdrop-filter: blur(18px); }
        .topbar-logo { display: flex; align-items: center; gap: 12px; cursor: pointer; }
        .topbar-logo img { height: 34px; width: auto; }
        .topbar-back { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #3a3731; background: #faf8f3; border: 1px solid rgba(20,20,19,0.2); padding: 8px 14px; border-radius: 2px; cursor: pointer; letter-spacing: 0.5px; transition: all 0.2s; }
        .topbar-back:hover { border-color: #b81d24; color: #b81d24; }
        .layout { display: grid; grid-template-columns: 270px 1fr; min-height: calc(100vh - 63px); }
        .sidebar { border-right: 1px solid rgba(20,20,19,0.12); padding: 28px 20px; background: #ece7dc; }
        .sidebar-label { font-family: 'JetBrains Mono', monospace; font-size: 10px; font-weight: 600; color: #6d6961; letter-spacing: 2.5px; text-transform: uppercase; margin-bottom: 12px; padding-left: 10px; }
        .org-item { padding: 10px 12px; border-radius: 2px; cursor: pointer; transition: all 0.15s; display: flex; align-items: center; gap: 10px; margin-bottom: 6px; border: 1px solid transparent; }
        .org-item:hover { background: #faf8f3; border-color: rgba(20,20,19,0.12); }
        .org-item.active { background: #faf8f3; border: 1px solid #b81d24; box-shadow: 3px 3px 0px rgba(184,29,36,0.15); }
        .org-avatar { width: 32px; height: 32px; border-radius: 2px; background: #b81d24; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: #fff; flex-shrink: 0; }
        .org-name { font-size: 13.5px; font-weight: 600; color: #141413; }
        .org-role { font-size: 10px; font-family: 'JetBrains Mono', monospace; letter-spacing: 0.5px; color: #6d6961; margin-top: 1px; }
        .new-org-btn { width: 100%; margin-top: 16px; padding: 10px 12px; border: 1px dashed rgba(20,20,19,0.25); border-radius: 2px; background: #faf8f3; color: #3a3731; font-family: 'JetBrains Mono', monospace; font-size: 11px; cursor: pointer; transition: all 0.2s; text-align: left; }
        .new-org-btn:hover { border-color: #b81d24; color: #b81d24; }
        .new-org-form { margin-top: 12px; padding: 12px; background: #faf8f3; border: 1px solid rgba(20,20,19,0.15); border-radius: 2px; }
        .field-input { width: 100%; background: #ffffff; border: 1px solid rgba(20,20,19,0.2); color: #141413; padding: 8px 12px; border-radius: 2px; font-size: 13px; margin-bottom: 8px; }
        .field-input:focus { outline: none; border-color: #b81d24; }
        .main { padding: 40px 48px; max-width: 900px; }
        .page-title { font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-size: 38px; font-weight: 700; letter-spacing: -0.5px; color: #141413; margin-bottom: 6px; }
        .page-sub { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #57534b; margin-bottom: 36px; }
        .section { margin-bottom: 40px; }
        .section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; padding-bottom: 10px; border-bottom: 1px solid rgba(20,20,19,0.12); }
        .section-title { font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: #b81d24; }
        .section-count { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; color: #6d6961; letter-spacing: 1px; }
        .member-row { display: flex; align-items: center; gap: 14px; padding: 14px 18px; background: #faf8f3; border: 1px solid rgba(20,20,19,0.14); border-radius: 2px; margin-bottom: 8px; box-shadow: 3px 3px 0px rgba(20,20,19,0.06); }
        .member-avatar { width: 36px; height: 36px; border-radius: 2px; background: #ece7dc; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: #141413; flex-shrink: 0; border: 1px solid rgba(20,20,19,0.15); }
        .member-info { flex: 1; }
        .member-name { font-size: 14px; font-weight: 600; color: #141413; margin-bottom: 2px; }
        .member-email { font-size: 11.5px; color: #57534b; font-family: 'JetBrains Mono', monospace; }
        .role-badge { font-family: 'JetBrains Mono', monospace; font-size: 9.5px; font-weight: 700; padding: 4px 10px; border-radius: 2px; letter-spacing: 1.5px; text-transform: uppercase; }
        .role-select { background: #ffffff; border: 1px solid rgba(20,20,19,0.2); color: #141413; padding: 6px 10px; border-radius: 2px; font-size: 11.5px; cursor: pointer; font-family: 'JetBrains Mono', monospace; letter-spacing: 0.5px; }
        .role-select:focus { outline: none; border-color: #b81d24; }
        .remove-btn { background: #ffffff; border: 1px solid rgba(20,20,19,0.18); color: #57534b; padding: 6px 12px; border-radius: 2px; font-family: 'JetBrains Mono', monospace; font-size: 10.5px; cursor: pointer; transition: all 0.2s; }
        .remove-btn:hover { border-color: #b81d24; color: #b81d24; }
        .invite-builder { background: #faf8f3; border: 1px solid rgba(20,20,19,0.15); border-radius: 2px; padding: 24px; box-shadow: 4px 4px 0px rgba(20,20,19,0.07); }
        .invite-row { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; }
        .invite-field { display: flex; flex-direction: column; gap: 6px; }
        .invite-label { font-size: 10px; color: #6d6961; font-family: 'JetBrains Mono', monospace; letter-spacing: 1px; text-transform: uppercase; }
        .invite-select { background: #ffffff; border: 1px solid rgba(20,20,19,0.2); color: #141413; padding: 10px 14px; border-radius: 2px; font-family: 'JetBrains Mono', monospace; font-size: 12px; cursor: pointer; min-width: 160px; }
        .invite-select:focus { outline: none; border-color: #b81d24; }
        .generate-btn { background: #b81d24; color: #fff; border: none; padding: 10px 22px; border-radius: 2px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; white-space: nowrap; box-shadow: 3px 3px 0px rgba(20,20,19,0.18); }
        .generate-btn:hover { background: #981219; }
        .generate-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .invite-list { margin-top: 20px; display: flex; flex-direction: column; gap: 10px; }
        .invite-item { background: #ffffff; border: 1px solid rgba(20,20,19,0.14); border-radius: 2px; padding: 12px 16px; display: flex; align-items: center; gap: 12px; }
        .invite-token { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #3a3731; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .invite-meta { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; color: #6d6961; white-space: nowrap; }
        .invite-used { font-size: 10px; color: #15803d; font-family: 'JetBrains Mono', monospace; }
        .invite-expired { font-size: 10px; color: #b81d24; font-family: 'JetBrains Mono', monospace; }
        .copy-btn { background: #faf8f3; border: 1px solid rgba(20,20,19,0.2); color: #141413; padding: 6px 12px; border-radius: 2px; font-size: 11px; cursor: pointer; transition: all 0.2s; white-space: nowrap; font-family: 'JetBrains Mono', monospace; }
        .copy-btn:hover { border-color: #b81d24; color: #b81d24; }
        .copy-btn.copied { background: #f0fdf4; border-color: #16a34a; color: #15803d; }
        .revoke-btn { background: none; border: 1px solid rgba(20,20,19,0.15); color: #6d6961; padding: 6px 10px; border-radius: 2px; font-size: 11px; cursor: pointer; transition: all 0.2s; }
        .revoke-btn:hover { border-color: #b81d24; color: #b81d24; }
        .no-access { padding: 40px; text-align: center; color: #6d6961; font-size: 13px; }
        .btn-sm { padding: 8px 18px; border-radius: 2px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; }
        .btn-red { background: #b81d24; color: #fff; }
        .btn-ghost-sm { background: #fff; border: 1px solid rgba(20,20,19,0.2); color: #57534b; }
        .empty-state { padding: 32px; text-align: center; color: #6d6961; font-size: 13px; }
        .copied-toast { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); background: #141413; color: #faf8f3; padding: 12px 24px; border-radius: 2px; font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 1px; z-index: 9999; box-shadow: 4px 4px 0px #b81d24; }
        @media (max-width: 768px) { .layout { grid-template-columns: 1fr; } .sidebar { border-right: none; border-bottom: 1px solid rgba(20,20,19,0.12); } .main { padding: 28px 20px; } }
      `}</style>

      {copiedToken && <div className="copied-toast">✓ INVITE LINK COPIED</div>}

      <div className="page">
        <div className="topbar">
          <div className="topbar-logo" onClick={() => router.push('/dashboard')}>
            <img src="/logo_light_trim.png" alt="RedScribe" />
          </div>
          <button className="topbar-back" onClick={() => router.push('/dashboard')}>← Back to Dashboard</button>
        </div>

        <div className="layout">
          {/* Sidebar: workspace switcher */}
          <div className="sidebar">
            <div className="sidebar-label">Workspaces</div>
            {orgs.map(org => (
              <div
                key={org.org_id}
                className={`org-item ${activeOrg?.org_id === org.org_id ? 'active' : ''}`}
                onClick={() => switchOrg(org)}
              >
                <div className="org-avatar">{org.name.charAt(0).toUpperCase()}</div>
                <div>
                  <div className="org-name">{org.name}</div>
                  <div className="org-role">{ROLE_LABELS[org.role] || org.role}</div>
                </div>
              </div>
            ))}

            {!showNewOrg && (
              <button className="new-org-btn" onClick={() => setShowNewOrg(true)}>
                + New Workspace
              </button>
            )}

            {showNewOrg && (
              <div className="new-org-form">
                <input
                  className="field-input"
                  placeholder="Workspace name"
                  value={newOrgName}
                  onChange={e => setNewOrgName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && createOrg()}
                  autoFocus
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn-sm btn-red" onClick={createOrg} disabled={creating}>
                    {creating ? '...' : 'Create'}
                  </button>
                  <button className="btn-sm btn-ghost-sm" onClick={() => { setShowNewOrg(false); setNewOrgName(''); }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Main content */}
          <div className="main">
            {activeOrg ? (
              <>
                <div className="page-title">{activeOrg.name}</div>
                <div className="page-sub">
                  {members.length} member{members.length !== 1 ? 's' : ''} · Your role: <span style={{ color: ROLE_COLORS[activeOrg.role] || '#fff' }}>{ROLE_LABELS[activeOrg.role]}</span>
                </div>

                {/* Members */}
                <div className="section">
                  <div className="section-head">
                    <div className="section-title">Members</div>
                    <div className="section-count">{members.length} total</div>
                  </div>
                  {members.length === 0 ? (
                    <div className="empty-state">No members yet</div>
                  ) : (
                    members.map(m => (
                      <div key={m.user_id} className="member-row">
                        <div className="member-avatar">{(m.name || m.email || '?').charAt(0).toUpperCase()}</div>
                        <div className="member-info">
                          <div className="member-name">{m.name || '—'}</div>
                          <div className="member-email">{m.email}</div>
                        </div>
                        {isAdmin ? (
                          <select
                            className="role-select"
                            value={m.role}
                            onChange={e => changeRole(m.user_id, e.target.value)}
                          >
                            <option value="admin">Admin</option>
                            <option value="tester">Tester</option>
                            <option value="client_viewer">Client Viewer</option>
                          </select>
                        ) : (
                          <div
                            className="role-badge"
                            style={{
                              background: `${ROLE_COLORS[m.role] || '#888'}18`,
                              color: ROLE_COLORS[m.role] || '#888',
                              border: `1px solid ${ROLE_COLORS[m.role] || '#888'}30`,
                            }}
                          >
                            {ROLE_LABELS[m.role] || m.role}
                          </div>
                        )}
                        {isAdmin && (
                          <button className="remove-btn" onClick={() => removeMember(m.user_id, m.name || m.email)}>
                            Remove
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Invite links */}
                {isAdmin ? (
                  <div className="section">
                    <div className="section-head">
                      <div className="section-title">Invite Links</div>
                      <div className="section-count">{invites.length} generated</div>
                    </div>

                    <div className="invite-builder">
                      <div className="invite-row">
                        <div className="invite-field">
                          <div className="invite-label">Role</div>
                          <select className="invite-select" value={inviteRole} onChange={e => setInviteRole(e.target.value)}>
                            <option value="tester">Tester</option>
                            <option value="admin">Admin</option>
                            <option value="client_viewer">Client Viewer</option>
                          </select>
                        </div>
                        <div className="invite-field">
                          <div className="invite-label">Expires in</div>
                          <select className="invite-select" value={inviteExpiry} onChange={e => setInviteExpiry(Number(e.target.value))}>
                            <option value={1}>1 day</option>
                            <option value={3}>3 days</option>
                            <option value={7}>7 days</option>
                            <option value={30}>30 days</option>
                          </select>
                        </div>
                        <button className="generate-btn" onClick={generateInvite} disabled={generatingInvite}>
                          {generatingInvite ? 'Generating...' : '+ Generate Invite Link'}
                        </button>
                      </div>

                      {invites.length > 0 && (
                        <div className="invite-list">
                          {invites.map(inv => (
                            <div key={inv.token} className="invite-item">
                              <div
                                className="role-badge"
                                style={{
                                  background: `${ROLE_COLORS[inv.role] || '#888'}18`,
                                  color: ROLE_COLORS[inv.role] || '#888',
                                  border: `1px solid ${ROLE_COLORS[inv.role] || '#888'}30`,
                                  flexShrink: 0,
                                }}
                              >
                                {ROLE_LABELS[inv.role] || inv.role}
                              </div>
                              <div className="invite-token">/join?token={inv.token}</div>
                              <div className="invite-meta">
                                Expires {new Date(inv.expires_at).toLocaleDateString()}
                              </div>
                              {inv.used_by ? (
                                <div className="invite-used">✓ Used</div>
                              ) : inv.is_expired ? (
                                <div className="invite-expired">Expired</div>
                              ) : (
                                <button
                                  className={`copy-btn ${copiedToken === inv.token ? 'copied' : ''}`}
                                  onClick={() => copyInviteLink(inv.token)}
                                >
                                  {copiedToken === inv.token ? '✓ Copied' : 'Copy Link'}
                                </button>
                              )}
                              <button className="revoke-btn" onClick={() => revokeInvite(inv.token)}>✕</button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="no-access">Only admins can manage invites.</div>
                )}
              </>
            ) : (
              <div className="empty-state">Select a workspace from the left, or create a new one.</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
