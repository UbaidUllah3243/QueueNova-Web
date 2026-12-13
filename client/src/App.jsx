import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as C from './core.jsx';
import { renderPublic, authPage } from './public.jsx';
import { menus, state, renderPage, refresh, dispatch, sendChat, stopScanner, verifyCode, bindPageListener, invalidatePage, renderCharts } from './workspace.jsx';
import { WorkspaceShell } from './WorkspaceShell.jsx';
const { $, api, toast, theme, values, closeModal, isModalOpen, resetTransient } = C;
const publicPages = ['home', 'features', 'how', 'about', 'contact', 'faq', 'privacy', 'terms'];
const authPages = ['login', 'register', 'forgot', 'resend', 'verify', 'reset', 'invite'];
const roleNames = ['Customer', 'Staff', 'Admin'];
const noLiveRefresh = ['ai', 'settings', 'scan'];
const destroyCharts = () => { state.charts.forEach(c => c.destroy()); state.charts = []; };
// Remove emailed action tokens from the address bar, while retaining them for submission.
const mailParams = new URLSearchParams(location.search);
const mailAction = mailParams.get('action');
const mailToken = ['verify', 'reset', 'invite'].includes(mailAction) ? mailParams.get('token') || '' : '';
if (['verify', 'reset', 'invite'].includes(mailAction))
    history.replaceState(null, '', '/#/' + mailAction);
function applySession(me) { state.user = me.user; state.membership = me.membership; state.cache = {}; state.filter = {}; state.convo = null; theme(me.user.preferences?.theme || localStorage.getItem('qn-theme') || 'dark'); }
export default function App() {
    const route = useLocation(), navigate = useNavigate();
    const [ready, setReady] = useState(false), [userId, setUserId] = useState(null), [snapshot, setSnapshot] = useState(null), [online, setOnline] = useState(false), [collapsed, setCollapsed] = useState(localStorage.getItem('qn-sidebar') === 'collapsed'), [sidebarOpen, setSidebarOpen] = useState(false), [search, setSearch] = useState(''), [themeVersion, setThemeVersion] = useState(0), [authError, setAuthError] = useState(''), [showPassword, setShowPassword] = useState(false);
    const socketRef = useRef(null), workspaceRef = useRef(null);
    const [area = 'home', sub] = route.pathname.split('/').filter(Boolean);
    const page = ready && state.user && area === 'workspace' ? (menus[state.user.role]?.some(x => x[0] === sub) ? sub : 'home') : null;
    workspaceRef.current = page;
    useEffect(() => bindPageListener(setSnapshot), []);
    useEffect(() => { let active = true; theme(); const mq = matchMedia('(prefers-color-scheme: dark)'); const change = () => { if (localStorage.getItem('qn-theme') === 'system') {
        theme('system');
        setThemeVersion(x => x + 1);
    } }; mq.addEventListener('change', change); (async () => { try {
        const me = await api('/auth/me');
        if (active) {
            applySession(me);
            setUserId(me.user._id || me.user.id || me.user.email);
        }
    }
    catch (e) {
        if (active && e.status !== 401 && e.status !== 403)
            toast(e.message, true);
    }
    finally {
        if (active)
            setReady(true);
    } })(); return () => { active = false; mq.removeEventListener('change', change); }; }, []);
    useEffect(() => { if (!ready)
        return; if (!state.user && area === 'workspace') {
        navigate('/login', { replace: true });
        return;
    } if (state.user && (area === 'login' || route.pathname === '/')) {
        navigate('/workspace/home', { replace: true });
        return;
    } if (page && sub !== page)
        navigate('/workspace/' + page, { replace: true }); }, [ready, userId, route.pathname, page, navigate]);
    useLayoutEffect(() => { if (!ready)
        return; invalidatePage(); closeModal(); resetTransient(); setAuthError(''); setShowPassword(false); setSidebarOpen(false); setSearch(''); setSnapshot(null); void stopScanner(); if (page)
        void renderPage(page);
    else
        window.scrollTo(0, 0); return () => { invalidatePage(); destroyCharts(); void stopScanner(); }; }, [ready, userId, route.pathname, page]);
    useEffect(() => { if (!userId || !globalThis.io)
        return; const socket = globalThis.io({ transports: ['websocket', 'polling'] }); socketRef.current = socket; let timer; const status = v => { state.online = v; setOnline(v); }; socket.on('connect', () => { status(true); if (workspaceRef.current && !noLiveRefresh.includes(workspaceRef.current) && !isModalOpen())
        void refresh(); }); socket.on('disconnect', () => status(false)); socket.on('connect_error', () => status(false)); socket.on('changed', () => { clearTimeout(timer); timer = setTimeout(() => { if (workspaceRef.current && !noLiveRefresh.includes(workspaceRef.current) && !isModalOpen())
        void refresh(); }, 400); }); return () => { clearTimeout(timer); socket.removeAllListeners(); socket.disconnect(); socketRef.current = null; status(false); }; }, [userId]);
    useLayoutEffect(() => { if (!page || snapshot?.page !== page)
        return; if (['home', 'analytics'].includes(page)) {
        try {
            renderCharts();
        }
        catch (err) {
            toast('Unable to render chart: ' + err.message, true);
        }
    } if (page === 'ai') {
        const chat = $('#chatmessages');
        if (chat)
            chat.scrollTop = chat.scrollHeight;
    } return destroyCharts; }, [page, snapshot, themeVersion]);
    async function signOut() { try {
        await api('/auth/logout', 'POST', {});
    }
    catch (e) {
        if (e.status !== 401)
            throw e;
    } invalidatePage(); socketRef.current?.disconnect(); state.user = null; state.membership = null; state.cache = {}; state.filter = {}; state.convo = null; state.online = false; setUserId(null); navigate('/login'); }
    async function onAction(e) { const b = e.target.closest('[data-action]'); if (!b || b.tagName === 'INPUT')
        return; const action = b.dataset.action; if (action === 'close') {
        closeModal();
        return;
    } if (action === 'theme') {
        theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
        setThemeVersion(x => x + 1);
        return;
    } if (action === 'sidebar') {
        if (innerWidth <= 800)
            setSidebarOpen(x => !x);
        else
            setCollapsed(x => { localStorage.setItem('qn-sidebar', x ? 'expanded' : 'collapsed'); return !x; });
        return;
    } if (b.disabled)
        return; b.disabled = true; try {
        if (action === 'logout' || action === 'switch')
            await signOut();
        else if (action === 'refresh')
            await refresh();
        else
            await dispatch(action);
    }
    catch (err) {
        toast(err.message, true);
    }
    finally {
        b.disabled = false;
    } }
    async function onSubmit(e) { const f = e.target; if (f.id === 'modal-form')
        return; e.preventDefault(); const b = f.querySelector('button[type=submit],button:not([type])'); if (b?.disabled)
        return; if (b)
        b.disabled = true; try {
        if (f.id === 'auth-form') {
            const data = values(f), kind = f.dataset.kind;
            setAuthError('');
            if (kind === 'login') {
                const r = await api('/auth/login', 'POST', { ...data, role: f.dataset.role });
                const me = await api('/auth/me');
                applySession(me);
                setUserId(me.user._id || me.user.id || me.user.email);
                navigate('/workspace/home');
                toast('Welcome, ' + r.user.fullName);
            }
            else {
                const path = kind === 'invite' ? 'accept-invite' : kind;
                const r = await api('/auth/' + path, 'POST', { ...data, token: f.dataset.token });
                toast(r.message);
                navigate('/login');
            }
        }
        else if (f.dataset.filter) {
            state.filter[f.dataset.filter] = values(f);
            await refresh();
        }
        else if (f.id === 'preferences') {
            const preferences = values(f);
            state.user = await api('/auth/profile', 'PATCH', { preferences });
            theme(preferences.theme);
            setThemeVersion(x => x + 1);
            toast('Preferences saved');
            await refresh();
        }
        else if (f.id === 'manual-scan') {
            await verifyCode(values(f).code);
        }
        else if (f.id === 'chat-form') {
            await sendChat(f);
        }
    }
    catch (err) {
        if (f.id === 'auth-form')
            setAuthError(err.message);
        toast(err.message, true);
    }
    finally {
        if (b)
            b.disabled = false;
    } }
    function onChange(e) { if (e.target.dataset.action === 'show-password')
        setShowPassword(e.target.checked); }
    function onKeyDown(e) { if ((e.ctrlKey || e.metaKey) && e.key === 'k' && state.user) {
        e.preventDefault();
        $('#global-search')?.focus();
    } if (e.key === 'Enter' && e.target.id === 'global-search') {
        const q = e.target.value.toLowerCase();
        const item = menus[state.user.role].find(x => x[2].toLowerCase().includes(q));
        if (item)
            navigate('/workspace/' + item[0]);
        else
            toast('No matching workspace page');
    } }
    let view;
    if (!ready || area === 'workspace' && !page || state.user && area === 'login')
        view = <main className="initial"><img src="/assets/logo.svg" alt="QueueNova"/><h1>QueueNova</h1><p>Connecting to your workspace…</p></main>;
    else if (page)
        view = <WorkspaceShell page={page} content={snapshot?.page === page ? snapshot.content : <div className="skeleton"/>} {...{ online, sidebarOpen, collapsed, search, setSearch }}/>;
    else if (authPages.includes(area))
        view = <React.Fragment key={route.pathname}>{authPage(area, area === 'login' ? (roleNames.includes(sub) ? sub : null) : 'Customer', area === mailAction ? mailToken : '', authError, showPassword)}</React.Fragment>;
    else
        view = <React.Fragment key={route.pathname}>{renderPublic(publicPages.includes(area) ? area : 'home')}</React.Fragment>;
    return <div className="react-app" onClick={onAction} onSubmit={onSubmit} onChange={onChange} onKeyDown={onKeyDown}>{view}<C.ModalHost /><C.ToastHost /></div>;
}
