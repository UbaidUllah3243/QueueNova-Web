import React, { useState, useSyncExternalStore, useLayoutEffect, useRef } from 'react';
import { I, L } from './icons.jsx';
export { I, L };
export const $ = (q, root = document) => root.querySelector(q);
// React escapes text and attributes. This helper retains the former null-to-empty semantics.
export const esc = x => String(x ?? '');
export const oid = x => typeof x === 'object' ? x?._id : x;
export const name = x => x?.name || x?.fullName || x?.bayName || '—';
export const vehicle = x => x ? `${x.manufacturer || ''} ${x.model || ''}`.trim() : '—';
export const money = n => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;
export const date = x => x ? new Date(x).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Karachi' }) : '—';
export const day = x => x ? new Date(x).toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' }) : '';
export const today = () => day(new Date());
export const types = ['Car', 'SUV', 'Motorcycle', 'Van', 'Pickup', 'Truck'];
export const combine = (...parts) => parts.map((part, index) => React.createElement(React.Fragment, { key: `part-${index}` }, part));
// Stable identity is assigned from the original data, before rendering a list.
export function mapViews(items, render, keyOf, separator = '') {
    if (!items.length) return '';
    return items.map((item, index) => <React.Fragment key={keyOf(item)}>{index > 0 ? separator : null}{render(item, index)}</React.Fragment>);
}
export async function api(path, method = 'GET', body) { let response; try {
    response = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', 'X-QN-Request': '1' }, credentials: 'same-origin', body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(40000) });
}
catch {
    throw Error('Cannot connect to QueueNova server. Check that it is running.');
} let data; try {
    data = await response.json();
}
catch {
    throw Error('Server response unavailable. Check installation and MongoDB connection.');
} if (!response.ok) {
    const e = Error(data.error || `Request failed (${response.status})`);
    e.status = response.status;
    throw e;
} return data; }
export function Button({ label, action, style = '', icon = '' }) { return <button type="button" className={`btn ${style}`} data-action={action}>{icon && I(icon)}{label}</button>; }
export const btn = (label, action, style = '', icon = '') => <Button {...{ label, action, style, icon }}/>;
export function IconButton({ icon, action, label }) { return <button type="button" className="iconbtn" data-action={action} title={label} aria-label={label}>{I(icon)}</button>; }
export const iconbtn = (icon, action, label) => <IconButton {...{ icon, action, label }}/>;
export const link = (label, path, style = 'secondary') => <a className={`btn ${style}`} href={path}>{label}</a>;
export function Brand({ sub = '' }) { return <a className="brand" href="#/"><img className="logo" src="/assets/logo.svg" alt=""/><div>QueueNova{sub && <span className="sub">{sub}</span>}</div></a>; }
export const brand = (sub = '') => <Brand sub={sub}/>;
export const tile = (icon, color = '') => <span className={`tile ${color}`}>{I(icon)}</span>;
export function Badge({ status: s }) { const color = ['AVAILABLE', 'COMPLETED', 'OPEN', 'CONFIRMED', 'ACTIVE'].includes(s) ? 'good' : ['WAITING', 'PAUSED', 'CALLED', 'CHECKED_IN', 'RESERVED', 'MAINTENANCE'].includes(s) ? 'warn' : ['CANCELLED', 'NO_SHOW', 'INACTIVE', 'CLOSED', 'SUSPENDED', 'BLOCKED'].includes(s) ? 'red' : ''; return <span className={`badge ${color}`}>{String(s || '—').replaceAll('_', ' ')}</span>; }
export const badge = s => <Badge status={s}/>;
export const heading = (title, sub, action = '') => <div className="heading row between wrap"><div><h1>{title}</h1><p>{sub}</p></div>{action}</div>;
export const section = (title, action = '') => <div className="section"><h2>{title}</h2>{action}</div>;
export function EmptyState({ title = 'Nothing here yet', desc = 'Records will appear here when available.', icon = 'inbox' }) { return <div className="empty">{tile(icon)}<h3>{title}</h3><p>{desc}</p></div>; }
export const empty = (title, desc, icon) => <EmptyState {...{ title, desc, icon }}/>;
export function Metric({ label, value, icon = 'chart', color = '' }) { return <div className="card metric"><div className="row between"><span className="small">{label}</span>{tile(icon, color)}</div><div className="value">{esc(value)}</div></div>; }
export const metric = (label, value, icon, color) => <Metric {...{ label, value, icon, color }}/>;
export function DataTable({ headers, rows, rowIds = [] }) { return rows.length ? <div className="tablewrap"><table><thead><tr>{headers.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={rowIds[i] ?? i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div> : empty(); }
export const table = (headers, rows, rowIds) => <DataTable headers={headers} rows={rows} rowIds={rowIds}/>;
function inputAttributes(spec) { const out = {}; const names = { required: 'required', min: 'min', max: 'max', step: 'step', maxlength: 'maxLength', minlength: 'minLength', autocomplete: 'autoComplete', placeholder: 'placeholder', readonly: 'readOnly' }; for (const m of spec.matchAll(/([a-z]+)(?:="([^"]*)")?/g)) {
    if (names[m[1]])
        out[names[m[1]]] = m[2] ?? true;
} return out; }
export function Field({ label, name, type = 'text', value = '', attrs = '' }) { return <label className="field">{label}<input name={name} type={type} defaultValue={value ?? ''} {...inputAttributes(attrs)}/></label>; }
export const field = (label, key, value = '', type = 'text', attrs = '') => <Field key={key} label={label} name={key} {...{ value, type, attrs }}/>;
export const area = (label, key, value = '') => <label key={key} className="field">{label}<textarea name={key} defaultValue={value ?? ''} maxLength={2000}/></label>;
export function SelectField({ label, name, options, value = '', multiple = false, onChange }) { const choices = options.map(o => typeof o === 'string' ? { value: o, label: o } : o); const selected = multiple ? (Array.isArray(value) ? value.map(String) : []) : String(value ?? ''); const initial = multiple ? selected : choices.some(o => String(o.value) === selected) ? selected : choices[0]?.value ?? ''; return <label className="field">{label}<select name={name} multiple={multiple} required={!multiple && !choices.some(o => o.value === '')} defaultValue={initial} onChange={onChange}>{choices.map(o => <option key={String(o.value)} value={o.value}>{o.label}</option>)}</select></label>; }
export const select = (label, key, options, value = '', multiple = false) => <SelectField key={key} label={label} name={key} {...{ options, value, multiple }}/>;
export const check = (label, key, value = true) => <label key={key} className="check"><input type="checkbox" name={key} defaultChecked={Boolean(value)}/>{label}</label>;
export const options = (rows, label = name) => rows.map(x => ({ value: oid(x), label: label(x) }));
export function values(form) { const out = {}; for (const el of form.elements) {
    if (!el.name)
        continue;
    out[el.name] = el.type === 'checkbox' ? el.checked : el.multiple ? [...el.selectedOptions].map(o => o.value) : el.type === 'number' ? (el.value === '' ? undefined : Number(el.value)) : el.value;
} return out; }
export function markdown(t) { return React.Children.toArray(esc(t).split(/(\*\*[^*\n]+\*\*|`[^`\n]+`|^#{1,4} .+$)/gm).map((part, index) => part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : part.startsWith('`') && part.endsWith('`') ? <code key={index}>{part.slice(1, -1)}</code> : /^#{1,4} /.test(part) ? <strong key={index}>{part.replace(/^#{1,4} /, '')}</strong> : part)); }
export function theme(mode = localStorage.getItem('qn-theme') || 'dark') { localStorage.setItem('qn-theme', mode); document.documentElement.dataset.theme = mode === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode; return mode; }
function store(initial) { let value = initial; const listeners = new Set(); return { get: () => value, set(next) { value = next; for (const fn of listeners)
        fn(); }, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); } }; }
const toastStore = store(null), modalStore = store(null), scanStore = store(null), chatStore = store(null);
let toastTimer, modalId = 0;
export function toast(msg, error = false) { toastStore.set({ msg, error }); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastStore.set(null), 5000); }
export function ToastHost() { const t = useSyncExternalStore(toastStore.subscribe, toastStore.get); return <div id="toast" role="status" aria-live="polite" className={t ? `show${t.error ? ' error' : ''}` : ''}>{t?.msg}</div>; }
export function closeModal() { const prev = modalStore.get(); if (!prev)
    return; modalStore.set(null); prev.cleanup?.(); }
export function isModalOpen() { return Boolean(modalStore.get()); }
export function modal(title, body, onSubmit, submit = 'Save', cleanup) { closeModal(); modalStore.set({ id: ++modalId, title, body, onSubmit, submit, cleanup }); }
function ModalContent({ config: c }) { const [busy, setBusy] = useState(false), [error, setError] = useState(''); async function submit(e) { e.preventDefault(); if (busy)
    return; setBusy(true); setError(''); try {
    await c.onSubmit(values(e.currentTarget));
    if (modalStore.get()?.id === c.id)
        closeModal();
}
catch (err) {
    setError(err.message);
    toast(err.message, true);
}
finally {
    setBusy(false);
} } return <><div className="modal-head"><h2 id="modal-title">{c.title}</h2>{iconbtn('x', 'close', 'Close dialog')}</div>{c.onSubmit ? <form id="modal-form" onSubmit={submit}>{c.body}<div className="field-error" role="alert">{error}</div><div className="row wrap"><button className="btn" type="submit" disabled={busy}>{c.submit}</button>{btn('Cancel', 'close', 'secondary')}</div></form> : c.body}</>; }
export function ModalHost() { const c = useSyncExternalStore(modalStore.subscribe, modalStore.get); const ref = useRef(null); useLayoutEffect(() => { const d = ref.current; if (c && !d.open)
    d.showModal(); if (!c && d.open)
    d.close(); }, [c]); return <dialog ref={ref} id="modal" aria-labelledby="modal-title" onCancel={e => { e.preventDefault(); closeModal(); }}><div id="modal-content">{c && <ModalContent key={c.id} config={c}/>}</div></dialog>; }
function BookingFields({ extra, slots }) { const dates = [...new Set(slots.map(s => day(s.startTime)))]; const [selected, setSelected] = useState(dates[0]); const choices = slots.filter(s => day(s.startTime) === selected).map(s => ({ value: s._id, label: `${date(s.startTime)} Â· ${name(s.bayId)}` })); return <>{extra}<SelectField name="bookingDate" label="Available date" options={dates} value={selected} onChange={e => setSelected(e.target.value)}/><SelectField key={selected} name="slotId" label="Time slot" options={choices}/></>; }
export const bookingFields = (extra, slots) => <BookingFields {...{ extra, slots }}/>;
export const setScanResult = v => scanStore.set(v);
function ScanResult() { return useSyncExternalStore(scanStore.subscribe, scanStore.get, scanStore.get); }
export const scanResultView = () => <ScanResult />;
export const setChatPending = v => chatStore.set(v);
export function clearChatPending() { if (chatStore.get()?.content)
    chatStore.set(null); }
function ChatPending() { const p = useSyncExternalStore(chatStore.subscribe, chatStore.get, chatStore.get); useLayoutEffect(() => { const box = $('#chatmessages'); if (box && p)
    box.scrollTop = box.scrollHeight; }, [p]); return p?.content ? <>{p.content}<div id="typing" className="message assistant">Nova AI is thinking…</div></> : p?.error ? <div className="notice">{p.error}. You can retry your message.</div> : null; }
export const chatPendingView = () => <ChatPending />;
export function resetTransient() { scanStore.set(null); chatStore.set(null); }
