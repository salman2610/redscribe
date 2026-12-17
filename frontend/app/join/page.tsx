'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '../lib/api';

function JoinPageContent() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token');

  const [status, setStatus] = useState<'loading' | 'ready' | 'joining' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [orgName, setOrgName] = useState('');

  useEffect(() => {
    if (!token) { setStatus('error'); setMessage('Invalid invite link — no token found.'); return; }
    const authToken = localStorage.getItem('token');
    if (!authToken) {
      localStorage.setItem('pending_invite', token);
      router.push('/login?redirect=/join?token=' + token);
      return;
    }
    setStatus('ready');
  }, [token]);

  const handleJoin = async () => {
    setStatus('joining');
    try {
      const res = await api.post('/orgs/invites/accept', { token });
      setOrgName(res.data.org_name || 'the workspace');
      setStatus('success');
    } catch (e: any) {
      setMessage(e?.response?.data?.detail || 'Failed to join. The link may be expired or already used.');
      setStatus('error');
    }
  };

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f2ede4; color: #141413; font-family: 'Inter', sans-serif; }
        .wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: #f2ede4; }
        .card { background: #faf8f3; border: 1px solid rgba(20,20,19,0.18); border-radius: 2px; padding: 48px; max-width: 440px; width: 100%; text-align: center; box-shadow: 8px 8px 0px rgba(20,20,19,0.12); }
        .logo { height: 38px; margin: 0 auto 32px; object-fit: contain; }
        .eyebrow { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; font-weight: 600; color: #b81d24; letter-spacing: 3px; text-transform: uppercase; margin-bottom: 14px; }
        .title { font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-size: 32px; font-weight: 700; letter-spacing: -0.5px; color: #141413; margin-bottom: 10px; }
        .sub { font-family: 'JetBrains Mono', monospace; font-size: 12.5px; color: #57534b; line-height: 1.65; margin-bottom: 32px; }
        .btn { width: 100%; background: #b81d24; color: #fff; border: none; padding: 15px; font-size: 14px; font-weight: 600; cursor: pointer; border-radius: 2px; transition: all 0.2s; box-shadow: 4px 4px 0px rgba(20,20,19,0.18); }
        .btn:hover { background: #981219; transform: translateY(-1px); }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .success-icon { font-size: 40px; margin-bottom: 16px; }
        .error-msg { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #981219; background: rgba(184,29,36,0.08); border: 1px solid rgba(184,29,36,0.3); border-radius: 2px; padding: 12px 16px; margin-bottom: 24px; line-height: 1.5; }
        .link-btn { background: none; border: none; color: #57534b; font-family: 'JetBrains Mono', monospace; font-size: 12px; cursor: pointer; margin-top: 16px; transition: color 0.2s; text-decoration: underline; }
        .link-btn:hover { color: #b81d24; }
        .spinner { display: inline-block; width: 22px; height: 22px; border: 2px solid rgba(20,20,19,0.15); border-top-color: #b81d24; border-radius: 50%; animation: spin 0.7s linear infinite; margin-bottom: 20px; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="wrap">
        <div className="card">
          <img src="/logo_light_trim.png" alt="RedScribe" className="logo" />

          {status === 'loading' && (
            <>
              <div className="spinner" />
              <div className="sub">Validating invite link...</div>
            </>
          )}

          {status === 'ready' && (
            <>
              <div className="eyebrow">You've been invited</div>
              <div className="title">Join a RedScribe Workspace</div>
              <div className="sub">Click below to accept the invite and join the team.</div>
              <button className="btn" onClick={handleJoin}>Accept Invite & Join →</button>
              <br />
              <button className="link-btn" onClick={() => router.push('/dashboard')}>Not now</button>
            </>
          )}

          {status === 'joining' && (
            <>
              <div className="spinner" />
              <div className="sub">Joining workspace...</div>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="success-icon">🎉</div>
              <div className="eyebrow">Welcome aboard</div>
              <div className="title">You're in!</div>
              <div className="sub">You've successfully joined <strong>{orgName}</strong>.</div>
              <button className="btn" onClick={() => router.push('/dashboard')}>Go to Dashboard →</button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="eyebrow" style={{ color: 'rgba(255,23,68,0.7)' }}>Invalid Invite</div>
              <div className="title">Link not valid</div>
              <div className="error-msg">{message}</div>
              <button className="btn" style={{ background: 'rgba(255,255,255,0.06)', boxShadow: 'none' }} onClick={() => router.push('/dashboard')}>Back to Dashboard</button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f2ede4', color: '#57534b', fontFamily: 'JetBrains Mono, monospace', fontSize: '12px' }}>
        Loading...
      </div>
    }>
      <JoinPageContent />
    </Suspense>
  );
}
