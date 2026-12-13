import React from "react";
import * as C from './core.jsx';
const { $, esc, I, brand, tile, btn, link, iconbtn, heading, section, empty, metric, table, badge, field, area, select, check, options, oid, name, vehicle, money, date, day, today, types, api, toast, modal, combine, mapViews, markdown, bookingFields, setScanResult, scanResultView, setChatPending, clearChatPending, chatPendingView } = C;
export const menus = { Customer: [['home', 'home', 'Overview'], ['services', 'wrench', 'Browse Services'], ['tokens', 'ticket', 'My Queue'], ['appointments', 'calendar', 'Appointments'], ['garage', 'car', 'My Garage'], ['history', 'list', 'Service History'], ['ai', 'spark', 'Nova AI'], ['notifications', 'bell', 'Notifications'], ['settings', 'settings', 'Settings']], Staff: [['home', 'home', 'Operations'], ['queues', 'list', 'Live Queues'], ['appointments', 'calendar', 'Appointments'], ['bays', 'layers', 'Service Bays'], ['scan', 'qr', 'QR Scanner'], ['history', 'list', 'Service History'], ['ai', 'spark', 'Nova AI'], ['notifications', 'bell', 'Notifications'], ['settings', 'settings', 'Settings']], Admin: [['home', 'home', 'Overview'], ['services', 'wrench', 'Services'], ['staff', 'users', 'Staff'], ['customers', 'user', 'Customers'], ['bays', 'layers', 'Service Bays'], ['slots', 'calendar', 'Schedule'], ['queues', 'ticket', 'Queue Activity'], ['appointments', 'calendar', 'Appointments'], ['analytics', 'chart', 'Business Analytics'], ['history', 'list', 'Service Records'], ['feedback', 'inbox', 'Feedback'], ['audit', 'shield', 'Audit Log'], ['organization', 'pin', 'Organization'], ['ai', 'spark', 'Nova AI'], ['notifications', 'bell', 'Notifications'], ['settings', 'settings', 'Settings']] };
export const state = { user: null, membership: null, cache: {}, page: 'home', filter: {}, convo: null, online: false, charts: [] };
const role = () => state.user.role;
const admin = () => role() === 'Admin';
const staff = () => role() === 'Staff';
const customer = () => role() === 'Customer';
const org = () => state.membership?.organizationId;
const get = async (key, path = key) => { const cache = state.cache; return cache[key] = await api('/' + path); };
const arr = k => state.cache[k] || [];
const find = (k, id) => arr(k).find(x => oid(x) === id);
const action = (label, k, id, style = 'secondary') => btn(label, `${k}:${id}`, style + ' smallbtn');
const escName = x => esc(name(x));
const carLabel = x => `${vehicle(x)} · ${x.registrationNumber || ''}`;
const isActive = t => ['WAITING', 'CALLED', 'SERVING'].includes(t.status);
const safe = async (fn) => { try {
    await fn();
}
catch (e) {
    toast(e.message, true);
} };
function timeline(status) { const labels = ['Waiting', 'Called', 'In service', 'Completed'], n = ['WAITING', 'CALLED', 'SERVING', 'COMPLETED'].indexOf(status); return (<><div className={"timeline"}>{mapViews(labels, (l, i) => (<><div className={(i <= n ? 'on' : '')}><i />{l}</div></>), item => item, '')}</div></>); }
function tokenHero(t) { if (!t)
    return (<><div className={"hero"}><div className={"eyebrow"}>{"Your next service"}</div><h2 style={{ "margin": "16px 0 8px" }}>{"Ready when you are."}</h2><p>{"Join an open queue or book an appointment."}</p><div className={"row wrap"} style={{ "marginTop": "20px" }}>{link('Browse Services', '#/workspace/services', '')}{link('Appointments', '#/workspace/appointments', 'secondary')}</div></div></>); return (<><div className={"hero"}><div className={"row between"}><div className={"eyebrow"}>{"Active digital token"}</div>{badge(t.status)}</div><div className={"token-number"}>{esc(t.tokenNumber)}</div><h2>{escName(t.serviceId)}</h2><p>{escName(t.organizationId)}{" · "}{esc(vehicle(t.vehicleId))}</p>{timeline(t.status)}<div className={"hero-stats"}><div><div className={"value"}>{t.peopleAhead ?? '—'}</div><span className={"small"}>{"People ahead"}</span></div><div><div className={"value"}>{t.estimatedWait === null ? 'Unavailable' : (t.estimatedWait ?? '—') + ' min'}</div><span className={"small"}>{"Estimated wait"}</span></div><div><div className={"value"}>{escName(t.bayId)}</div><span className={"small"}>{"Service bay"}</span></div></div><p className={"small"} style={{ "margin": "12px 0" }}>{"Now serving: "}{esc(t.currentServing?.join(', ') || '—')}</p><div className={"row wrap"}>{action('QR Pass', 'pass-token', t._id, '')}{link('Track service', '#/workspace/tokens', 'secondary')}</div></div></>); }
function appointmentCard(a) { return (<><div className={"card row wrap"}>{tile('calendar', 'cyan')}<div className={"grow"}><h3>{escName(a.serviceId)}</h3><p className={"small"}>{esc(date(a.startTime))}{" · "}{esc(vehicle(a.vehicleId))}</p></div>{badge(a.status)}{action('Pass', 'pass-appointment', a._id)}</div></>); }
async function home() { if (customer()) {
    await Promise.all([get('tokens'), get('appointments'), get('vehicles'), get('notifications')]);
    const t = arr('tokens').find(isActive);
    const a = arr('appointments').filter(a => ['CONFIRMED', 'CHECKED_IN', 'SERVING'].includes(a.status)).slice(0, 3);
    return combine(heading(`Welcome, ${state.user.fullName.split(' ')[0]}.`, 'Here is your vehicle service overview. ' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })), (<><div className={"grid two"}>{tokenHero(t)}<div className={"grid two"}>{metric('Active tokens', arr('tokens').filter(isActive).length, 'ticket')}{metric('Upcoming visits', a.length, 'calendar', 'cyan')}{metric('Registered vehicles', arr('vehicles').filter(x => x.isActive).length, 'car', 'green')}{metric('Unread notifications', arr('notifications').filter(x => !x.isRead).length, 'bell', 'orange')}</div></div>{section('Quick actions')}<div className={"grid four"}>{mapViews([['Join queue', 'ticket', 'services'], ['Book appointment', 'calendar', 'services'], ['My Garage', 'car', 'garage'], ['Ask Nova AI', 'spark', 'ai']], ([l, i, p]) => (<><a className={"card row"} href={"#/workspace/" + (p)}>{tile(i)}<h3>{l}</h3></a></>), item => item[0], '')}</div><div className={"grid two"}><div>{section('Upcoming appointments', link('View all', '#/workspace/appointments', 'ghost smallbtn'))}{a.length ? mapViews(a, appointmentCard, item => item._id, '') : empty('No upcoming appointments', 'Book your next visit from Services.', 'calendar')}</div><div>{section('Recent notifications', link('View all', '#/workspace/notifications', 'ghost smallbtn'))}{mapViews(arr('notifications').slice(0, 3), n => (<><div className={"card row"} style={{ "marginBottom": "10px" }}>{tile('bell')}<div><h3>{esc(n.title)}</h3><p className={"small"}>{esc(n.message)}</p></div></div></>), item => item._id, '') || empty()}</div></div></>));
} if (admin()) {
    const a = await get('analytics', 'analytics?days=7');
    return combine(combine(heading('Business overview', 'Your service center performance · Last 7 days', link('View analytics', '#/workspace/analytics', '')), analyticsCards(a)), (<><div className={"grid two"} style={{ "marginTop": "18px" }}>{chartCard('Service completion trend', 'trend')}{chartCard('Service popularity', 'services')}</div>{section('Manage your operations')}<div className={"grid three"}>{mapViews([['Services', 'wrench', 'services'], ['Staff directory', 'users', 'staff'], ['Service bays', 'layers', 'bays'], ['Appointment schedule', 'calendar', 'slots'], ['Business reports', 'chart', 'analytics'], ['Organization', 'pin', 'organization']], ([t, i, p]) => (<><a className={"card row"} href={"#/workspace/" + (p)}>{tile(i)}<h3>{t}</h3></a></>), item => item[0], '')}</div></>));
} await Promise.all([get('tokens'), get('appointments'), get('bays'), get('organizations')]); const ts = arr('tokens').filter(t => day(t.createdAt) === today()); return combine(heading('Operations overview', `${arr('organizations')[0]?.name || 'Service center'} · Daily workflow`), (<><div className={"grid four"}>{metric('Waiting customers', ts.filter(t => t.status === 'WAITING').length, 'users')}{metric('Called customers', ts.filter(t => t.status === 'CALLED').length, 'ticket', 'orange')}{metric('In service', ts.filter(t => t.status === 'SERVING').length, 'wrench', 'cyan')}{metric('Completed today', ts.filter(t => t.status === 'COMPLETED').length, 'check', 'green')}{metric('Upcoming appointments', arr('appointments').filter(a => a.status === 'CONFIRMED').length, 'calendar')}{metric('Available bays', arr('bays').filter(b => b.status === 'AVAILABLE').length, 'layers', 'green')}{metric('Occupied bays', arr('bays').filter(b => b.status === 'OCCUPIED').length, 'car', 'orange')}</div>{section('Live queue', link('Open queues', '#/workspace/queues', ''))}{tokenTable(ts.filter(isActive).slice(0, 8))}{section('Assigned service bays', link('View bays', '#/workspace/bays', 'secondary'))}<div className={"grid three"}>{mapViews(arr('bays'), bayCard, item => item._id, '')}</div></>)); }
async function services() { const f = state.filter.services || {}; const query = new URLSearchParams(Object.entries(f).filter(([, v]) => v)); await Promise.all([get('services', 'services?' + query), get('organizations'), ...(customer() ? [get('vehicles')] : [])]); const categories = ['', 'Maintenance', 'Diagnostics', 'Mechanical Repair', 'Electrical Repair', 'Inspection', 'Cleaning and Detailing', 'Tire and Wheel Services'].map(v => ({ value: v, label: v || 'All categories' })); return combine(heading(customer() ? 'Browse services' : 'Service management', customer() ? 'Find the right care for your vehicle.' : 'Configure the service catalog and booking rules.', admin() ? btn('Add service', 'new-service', '', 'plus') : ''), (<><form className={"filters"} data-filter={"services"}>{field('Search services', 'search', f.search || '')}{select('Category', 'category', categories, f.category || '')}{customer() ? combine(combine(select('Service center', 'organizationId', [{ value: '', label: 'All centers' }, ...options(arr('organizations'))], f.organizationId || ''), field('Maximum price (PKR)', 'maxPrice', f.maxPrice || '', 'number', 'min="0"')), select('Vehicle type', 'vehicleType', [{ value: '', label: 'All vehicles' }, ...types], f.vehicleType || '')) : ''}<button className={"btn"} type={"submit"}>{"Filter"}</button></form><div className={"grid three"}>{mapViews(arr('services'), s => (<><article className={"card servicecard"}><div className={"row between"}>{tile('wrench')}{badge(s.isActive ? s.queueStatus : 'INACTIVE')}</div><div><div className={"small"}>{esc(s.category)}{" · "}{escName(s.organizationId)}</div><h2>{esc(s.name)}</h2><p>{esc(s.description || 'Automotive service')}</p></div><div className={"row between"}><div className={"price"}>{money(s.priceMinorUnits / 100)}</div><span className={"small"}>{I('clock')}{" "}{s.estimatedDurationMinutes}{" min"}</span></div><p className={"small"}>{esc(s.supportedVehicleTypes.join(', '))}</p><p className={"small"}>{s.availableSlots}{" future appointment slots"}</p><div className={"actions row wrap"}>{customer() ? (<>{s.supportsQueue && s.queueStatus === 'OPEN' ? action('Join Queue', 'join', s._id, '') : ''}{s.supportsAppointments ? action('Book Appointment', 'book', s._id) : ''}</>) : (<>{action('Edit', 'edit-service', s._id, '')}{action(s.isActive ? 'Archive' : 'Activate', 'toggle-service', s._id)}</>)}</div></article></>), item => item._id, '') || empty('No matching services', 'Try different filters.', 'search')}</div></>)); }
function tokenTable(rows) { return table(['Token', 'Customer / vehicle', 'Service', 'Status', 'Bay', 'Actions'], rows.map(t => [(<><strong>{esc(t.tokenNumber)}</strong><div className={"small"}>{esc(date(t.createdAt))}</div></>), (<>{esc(t.userId?.fullName || t.guestDetails?.name || 'Walk-in')}<div className={"small"}>{esc(vehicle(t.vehicleId) === '—' ? t.guestDetails?.vehicle : vehicle(t.vehicleId))}</div></>), escName(t.serviceId), badge(t.status), escName(t.bayId), (<><div className={"row wrap"}>{action('Pass', 'pass-token', t._id)}{staff() && t.status === 'WAITING' ? action('Call', 'call', t._id, '') : ''}{staff() && t.status === 'CALLED' ? combine(action('Start', 'start-token', t._id, ''), action('No-show', 'noshow-token', t._id)) : ''}{staff() && t.status === 'SERVING' ? action('Complete', 'complete-token', t._id, '') : ''}{(customer() && t.status === 'WAITING' || staff() && ['WAITING', 'CALLED'].includes(t.status)) ? action('Cancel', 'cancel-token', t._id, 'danger') : ''}</div></>)]), rows.map(record => record._id)); }
async function tokens() { await get('tokens'); return combine(heading('My queue', 'Track active tokens and review past service requests.'), (<>{mapViews(arr('tokens').filter(isActive), tokenHero, item => item._id, (<><div style={{ "height": "15px" }}/></>)) || empty('No active tokens', 'Join a queue from Browse Services.', 'ticket')}{section('Token history')}{tokenTable(arr('tokens'))}</>)); }
async function queues() { await Promise.all([get('tokens'), get('queues'), get('services'), get('bays')]); const f = state.filter.queues || {}; const rows = arr('tokens').filter(t => (!f.serviceId || oid(t.serviceId) === f.serviceId) && (!f.status || t.status === f.status)); return combine(heading('Live queue operations', 'Manage the service flow in real time.', staff() ? btn('Walk-in token', 'walkin', '', 'plus') : ''), (<><div className={"grid three"}>{mapViews(arr('services'), s => { const q = arr('queues').find(q => oid(q.serviceId) === s._id && q.serviceDate === today()); return (<><div className={"card"}><div className={"row between"}><h3>{esc(s.name)}</h3>{badge(q?.status || 'CLOSED')}</div><p className={"small"}>{rows.filter(t => oid(t.serviceId) === s._id && t.status === 'WAITING').length}{" waiting"}</p>{staff() ? (<><div className={"row wrap"} style={{ "marginTop": "12px" }}>{action('Open / resume', 'queue-OPEN', s._id, '')}{action('Pause', 'queue-PAUSED', s._id)}{action('Close', 'queue-CLOSED', s._id)}</div></>) : ''}</div></>); }, item => item._id, '')}</div>{section('Queue activity')}<form className={"filters"} data-filter={"queues"}>{select('Service', 'serviceId', [{ value: '', label: 'All services' }, ...options(arr('services'))], f.serviceId || '')}{select('Status', 'status', ['', 'WAITING', 'CALLED', 'SERVING', 'COMPLETED', 'CANCELLED', 'NO_SHOW'].map(x => ({ value: x, label: x || 'All statuses' })), f.status || '')}<button className={"btn"}>{"Filter"}</button></form>{tokenTable(rows)}</>)); }
async function appointments() { const f = state.filter.appointments || {}; await get('appointments', 'appointments?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v))); return combine(heading('Appointments', customer() ? 'Reserve, reschedule and manage your vehicle service visits.' : 'Manage scheduled visits and customer check-in.', customer() ? link('Book appointment', '#/workspace/services', '') : ''), (<><form className={"filters"} data-filter={"appointments"}>{field('Date', 'date', f.date || '', 'date')}{select('Status', 'status', ['', 'CONFIRMED', 'CHECKED_IN', 'SERVING', 'COMPLETED', 'CANCELLED', 'NO_SHOW'].map(x => ({ value: x, label: x || 'All statuses' })), f.status || '')}<button className={"btn"}>{"Filter"}</button></form>{table(['Date & time', 'Service', 'Vehicle / customer', 'Bay', 'Status', 'Actions'], arr('appointments').map(a => [esc(date(a.startTime)), escName(a.serviceId), (<>{esc(vehicle(a.vehicleId))}<div className={"small"}>{escName(a.userId)}</div></>), escName(a.bayId), badge(a.status), (<><div className={"row wrap"}>{action('Pass', 'pass-appointment', a._id)}{customer() && a.status === 'CONFIRMED' ? combine(action('Reschedule', 'reschedule', a._id), action('Cancel', 'cancel-appointment', a._id, 'danger')) : ''}{staff() && a.status === 'CONFIRMED' ? combine(action('Check in', 'checkin', a._id, ''), action('No-show', 'noshow-appointment', a._id)) : ''}{staff() && a.status === 'CHECKED_IN' ? combine(action('Start', 'start-appointment', a._id, ''), action('No-show', 'noshow-appointment', a._id)) : ''}{staff() && a.status === 'SERVING' ? action('Complete', 'complete-appointment', a._id, '') : ''}</div></>)]), arr('appointments').map(record => record._id))}</>)); }
async function garage() { await get('vehicles'); return combine(heading('My Garage', 'Manage all your registered vehicles.', btn('Add vehicle', 'new-vehicle', '', 'plus')), (<><div className={"grid three"}>{mapViews(arr('vehicles'), v => (<><div className={"card vehicle-card"}><div className={"vehicle-art"}>{I('car')}</div><div className={"row between"}><h2>{esc(vehicle(v))}</h2>{badge(v.isActive ? 'ACTIVE' : 'INACTIVE')}</div><p>{esc(v.registrationNumber)}{" · "}{v.manufacturingYear}</p><p className={"small"}>{esc(v.vehicleType)}{" · "}{esc(v.fuelType)}{" · "}{esc(v.color)}</p><div className={"row wrap"} style={{ "marginTop": "17px" }}>{action('Edit', 'edit-vehicle', v._id, '')}{action(v.isActive ? 'Archive' : 'Restore', 'toggle-vehicle', v._id)}{v.isActive ? action('Set preferred', 'preferred', v._id) : ''}</div></div></>), item => item._id, '') || empty('Your garage is empty', 'Add your first vehicle to start booking.', 'car')}</div></>)); }
async function history() { const f = state.filter.history || {}; await Promise.all([get('service-records', 'service-records?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v))), get('feedback'), get('services')]); return combine(combine(heading('Service history', 'Review completed services and download records.'), (<><form className={"filters"} data-filter={"history"}>{select('Service', 'serviceId', [{ value: '', label: 'All services' }, ...options(arr('services'))], f.serviceId || '')}{field('From', 'from', f.from || '', 'date')}{field('To', 'to', f.to || '', 'date')}<button className={"btn"}>{"Filter"}</button></form></>)), table(['Completed', 'Service', 'Vehicle', 'Staff / bay', 'Price', 'Actions'], arr('service-records').map(r => [esc(date(r.completedAt)), escName(r.serviceId), esc(vehicle(r.vehicleId) === '—' ? r.guestDetails?.vehicle : vehicle(r.vehicleId)), (<>{escName(r.staffId)}<div className={"small"}>{escName(r.bayId)}</div></>), money(r.priceAtService / 100), (<><div className={"row wrap"}><a className={"btn secondary smallbtn"} href={"/api/service-records/" + (r._id) + "/pdf"}>{"PDF"}</a>{action('Details', 'record', r._id)}{customer() && !arr('feedback').some(f => oid(f.serviceRecordId) === r._id) ? action('Review', 'review', r._id, '') : ''}</div></>)]), arr('service-records').map(record => record._id))); }
function bayCard(b) { return (<><div className={"card bay " + (esc(b.status.toLowerCase()))}><div className={"row between"}><span className={"bayart"}>{I('car')}</span>{badge(b.status)}</div><h2>{esc(b.bayName)}</h2><p className={"small"}>{esc(b.assignedServiceIds.map(name).join(', '))}</p><div className={"divider"}/><p>{"Staff: "}<strong>{escName(b.assignedStaffId)}</strong></p><p className={"small"}>{esc(b.supportedVehicleTypes.join(', '))}</p><p className={"small"}>{"Current: "}{esc(b.currentTokenId?.tokenNumber || (b.currentAppointmentId ? 'Appointment' : 'None'))}</p>{admin() ? (<><div style={{ "marginTop": "12px" }}>{action('Edit bay', 'edit-bay', b._id)}</div></>) : ''}</div></>); }
async function bays() { await Promise.all([get('bays'), get('services'), ...(admin() ? [get('staff')] : [])]); return combine(heading('Service bays', 'Monitor and manage parallel service capacity.', admin() ? btn('Add bay', 'new-bay', '', 'plus') : ''), (<><div className={"grid three"}>{mapViews(arr('bays'), bayCard, item => item._id, '') || empty('No assigned service bays')}</div></>)); }
async function staffPage() { await Promise.all([get('staff'), get('services')]); return combine(heading('Staff directory', 'Manage employee accounts and service assignments.', btn('Invite staff', 'new-staff', '', 'plus')), table(['Name', 'Email', 'Services', 'Membership', 'Actions'], arr('staff').map(m => [escName(m.userId), esc(m.userId.email), esc(m.assignedServiceIds.map(name).join(', ')), badge(m.isActive ? 'ACTIVE' : 'SUSPENDED'), (<><div className={"row wrap"}>{action('Edit', 'edit-staff', m._id, '')}{action(m.isActive ? 'Suspend' : 'Activate', 'toggle-staff', m._id)}{!m.userId.emailVerified ? action('Resend invite', 'invite-staff', m._id) : ''}</div></>)]), arr('staff').map(record => record._id))); }
async function customers() { await Promise.all([get('customers'), get('tokens'), get('appointments'), get('service-records')]); return combine(heading('Customers', 'Customers associated with your service center.'), table(['Name', 'Email', 'Phone', 'Activity'], arr('customers').map(u => [esc(u.fullName), esc(u.email), esc(u.phoneNumber || '—'), action('View activity', 'customer-details', u._id)]), arr('customers').map(record => record._id))); }
async function slots() { await Promise.all([get('slots'), get('bays'), get('services')]); return combine(heading('Appointment schedule', 'Publish time slots and manage service bay capacity.', btn('Publish slot', 'new-slot', '', 'plus')), table(['Start', 'End', 'Service', 'Bay', 'Status', 'Actions'], arr('slots').map(s => [esc(date(s.startTime)), esc(date(s.endTime)), escName(s.serviceId), escName(s.bayId), badge(s.status), s.status !== 'BOOKED' ? action(s.status === 'AVAILABLE' ? 'Block' : 'Unblock', 'toggle-slot', s._id) : 'Reserved']), arr('slots').map(record => record._id))); }
async function orgPage() { await get('organizations'); const o = arr('organizations')[0]; return combine(heading('Organization', 'Manage your service center profile and operating hours.', o ? btn('Edit organization', 'edit-org', '', 'edit') : ''), (o ? (<><div className={"grid two"}><div className={"card"}><div className={"row"}>{tile('pin')}<div><h2>{esc(o.name)}</h2><p>{esc(o.organizationCode)}</p></div></div><div className={"divider"}/><p>{esc(o.description)}</p><p>{esc(o.address)}</p><p>{esc(o.phoneNumber || 'No phone configured')}</p><p>{esc(o.email || 'No email configured')}</p></div><div className={"card"}><h2>{"Operating hours"}</h2><div className={"value"} style={{ "margin": "18px 0" }}>{esc(o.openingTime)}{"–"}{esc(o.closingTime)}</div><p>{"Time zone: "}{esc(o.timeZone)}</p><p>{esc(o.workingDays.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', '))}</p>{badge(o.isActive ? 'ACTIVE' : 'INACTIVE')}</div></div></>) : empty())); }
async function feedback() { await get('feedback'); return combine(heading('Customer feedback', 'Review customer satisfaction and verified service reviews.'), (<><div className={"grid two"}>{mapViews(arr('feedback'), f => (<><div className={"card"}><h3>{escName(f.serviceId)}</h3><div style={{ "color": "var(--warn)", "fontSize": "23px" }}>{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</div><p>{esc(f.comment || 'No comment')}</p><p className={"small"}>{esc(date(f.createdAt))}</p></div></>), item => item._id, '') || empty()}</div></>)); }
async function auditPage() { await get('audit'); return combine(heading('Audit log', 'Review recorded administrative and operational actions.'), table(['Time', 'Actor', 'Action', 'Entity'], arr('audit').map(a => [esc(date(a.createdAt)), escName(a.performedBy), esc(a.action), esc(a.entityType)]), arr('audit').map(record => record._id))); }
async function notifications() { await get('notifications', state.filter.unread ? 'notifications?unread=true' : 'notifications'); return combine(combine(heading('Notifications', 'Stay informed about your service activity.', (<><div className={"row wrap"}>{btn(state.filter.unread ? 'Show all' : 'Unread only', 'unread', 'secondary')}{btn('Mark all as read', 'read-all')}</div></>)), mapViews(arr('notifications'), n => (<><div className={"card row between wrap notif " + (n.isRead ? '' : 'unread')} style={{ "marginBottom": "12px" }}>{tile('bell')}<div className={"grow"}><h3>{esc(n.title)}</h3><p>{esc(n.message)}</p><p className={"small"}>{esc(date(n.createdAt))}</p></div>{!n.isRead ? action('Mark read', 'read', n._id) : badge('READ')}</div></>), item => item._id, '')), (arr('notifications').length ? '' : empty('No notifications'))); }
function settings() { const u = state.user; return combine(heading('Account settings', 'Manage your personal information, privacy and appearance.'), (<><div className={"grid two"}><div className={"card"}><div className={"row"}>{tile('user')}<div><h2>{esc(u.fullName)}</h2><p>{esc(u.email)}</p></div></div><div className={"divider"}/><p>{"Phone: "}{esc(u.phoneNumber || 'Not added')}</p><p>{"Role: "}{esc(u.role)}</p><p>{"Email: "}{u.emailVerified ? 'Verified' : 'Unverified'}</p><div className={"row wrap"} style={{ "marginTop": "15px" }}>{btn('Edit profile', 'edit-profile')}{btn('Change password', 'change-password', 'secondary')}</div></div><div className={"card"}><h2>{"Appearance & privacy"}</h2><p style={{ "margin": "12px 0" }}>{"Select your preferred interface and notification settings."}</p><form id={"preferences"}>{select('Theme', 'theme', ['dark', 'light', 'system'], localStorage.getItem('qn-theme') || 'dark')}{check('Enable notification reminders', 'notifications', u.preferences?.notifications !== false)}<button className={"btn"}>{"Save preferences"}</button></form><div className={"divider"}/><a href={"#/privacy"}>{"Privacy information"}</a></div><div className={"card"}><h2>{"Workspace"}</h2><p>{"Switch to another account using its own credentials."}</p><div className={"row wrap"} style={{ "marginTop": "12px" }}>{btn('Switch Workspace', 'switch')}{btn('Logout', 'logout', 'danger')}</div></div></div></>)); }
function scan() { return combine(heading('QR scanner', 'Verify a customer queue token or appointment pass.'), (<><div className={"grid two"}><div className={"card"}><h2>{"Camera scanner"}</h2><p style={{ "margin": "10px 0" }}>{"Allow camera access to scan a QueueNova pass."}</p><div id={"scanner"} style={{ "minHeight": "180px" }}/>{btn('Start camera', 'start-scan', '', 'qr')}{" "}{btn('Stop camera', 'stop-scan', 'secondary')}</div><div className={"card"}><h2>{"Manual verification"}</h2><p style={{ "margin": "10px 0" }}>{"Enter the code printed below the QR image."}</p><form id={"manual-scan"}>{field('Pass code', 'code', '', 'text', 'required maxlength="100"')}<button className={"btn"}>{"Verify pass"}</button></form><div id={"scan-result"} style={{ "marginTop": "20px" }}>{scanResultView()}</div></div></div></>)); }
function analyticsCards(a) { const m = a.metrics; return (<><div className={"grid four"}>{metric('Customers', m.customers, 'users')}{metric('Staff', m.staff, 'user')}{metric('Active services', m.services, 'wrench')}{metric('Service requests', m.requests, 'ticket')}{metric('Completed services', m.completed, 'check', 'green')}{metric('Waiting customers', m.waiting, 'clock', 'orange')}{metric('Cancelled tokens', m.cancelled, 'x')}{metric('Appointments', m.appointments, 'calendar')}{metric('Average wait', m.averageWait + ' min', 'clock')}{metric('Average service', m.averageDuration + ' min', 'wrench')}{metric('Available bays', m.availableBays, 'layers', 'green')}{metric('Occupied bays', m.occupiedBays, 'car', 'cyan')}{metric('No-show rate', m.noShowRate + '%', 'users')}{metric('Appointment completion', m.appointmentCompletion + '%', 'calendar')}{metric('Customer rating', m.rating === null ? '—' : m.rating.toFixed(1) + '/5', 'spark')}{metric('Estimated service revenue', money(m.estimatedRevenue), 'chart')}</div></>); }
const chartCard = (t, key) => (<><div className={"card"}><h2>{t}</h2><div className={"chartbox"}>{!globalThis.Chart ? empty("Chart library unavailable", "Run npm install and npm run build.") : !state.cache.analytics?.charts?.[key]?.length ? empty("No records", "Try another date range.") : (<><canvas id={"chart-" + (key)} aria-label={(t)}/></>)}</div></div></>);
async function analyticsPage() { const f = state.filter.analytics || { days: '7' }; await Promise.all([get('analytics', 'analytics?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v))), get('services'), get('staff')]); const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v)); return combine(heading('Business analytics', 'Explore performance using actual database records.', (<><div className={"row wrap"}><a className={"btn secondary"} href={"/api/reports?" + (esc(q.toString())) + "&format=csv"}>{"Export CSV"}</a><a className={"btn"} href={"/api/reports?" + (esc(q.toString())) + "&format=pdf"}>{"Export PDF"}</a>{btn('Print', 'print-page', 'ghost')}</div></>)), (<><form className={"filters"} data-filter={"analytics"}>{select('Report type', 'kind', [{ value: 'operations', label: 'Operations' }, { value: 'queues', label: 'Queues' }, { value: 'appointments', label: 'Appointments' }, { value: 'services', label: 'Service records' }, { value: 'staff', label: 'Staff performance' }, { value: 'revenue', label: 'Revenue' }, { value: 'feedback', label: 'Feedback' }], f.kind || 'operations')}{select('Period', 'days', [{ value: '1', label: 'Last 24 hours' }, { value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }], f.days || '7')}{field('From (optional)', 'from', f.from || '', 'date')}{field('To (optional)', 'to', f.to || '', 'date')}{select('Service', 'serviceId', [{ value: '', label: 'All services' }, ...options(arr('services'))], f.serviceId || '')}{select('Staff', 'staffId', [{ value: '', label: 'All staff' }, ...arr('staff').map(m => ({ value: m.userId._id, label: m.userId.fullName }))], f.staffId || '')}<button className={"btn"}>{"Apply"}</button></form>{analyticsCards(state.cache.analytics)}<div className={"grid two"} style={{ "marginTop": "18px" }}>{mapViews([['Completed services', 'trend'], ['Service popularity', 'services'], ['Staff workload', 'staff'], ['Online vs walk-in', 'source'], ['Appointment status', 'appointments'], ['Queue status', 'queues']], ([t, k]) => chartCard(t, k), item => item[1], '')}</div></>)); }
export function renderCharts() { state.charts.forEach(c => c.destroy()); state.charts = []; if (!globalThis.Chart)
    return; const charts = state.cache.analytics?.charts; if (!charts)
    return; const theme = getComputedStyle(document.documentElement); const text = theme.getPropertyValue('--muted').trim(), line = theme.getPropertyValue('--line').trim(); for (const [key, rows] of Object.entries(charts)) {
    const canvas = $('#chart-' + key);
    if (!canvas)
        continue;
    const dough = ['source', 'appointments', 'queues'].includes(key);
    if (!rows.length)
        continue;
    state.charts.push(new Chart(canvas, { type: dough ? 'doughnut' : key === 'trend' ? 'line' : 'bar', data: { labels: rows.map(r => r.label), datasets: [{ label: 'Count', data: rows.map(r => r.value), backgroundColor: dough ? ['#6366f1', '#22d3ee', '#34d399', '#fbbf24', '#fb7185', '#818cf8'] : '#6366f180', borderColor: '#6366f1', borderWidth: 2, borderRadius: 6, tension: .35, fill: key === 'trend' }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: dough, labels: { color: text } } }, scales: dough ? {} : { x: { ticks: { color: text }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: text, precision: 0 }, grid: { color: line } } } } }));
} }
async function aiPage() { await get('conversations', 'ai/conversations'); if (state.convo && !arr('conversations').some(c => c._id === state.convo))
    state.convo = null; if (!state.convo && arr('conversations').length)
    state.convo = arr('conversations')[0]._id; const messages = state.convo ? await get('messages', 'ai/conversations/' + state.convo) : []; return combine(heading('Nova AI', 'Your personalized QueueNova assistant.'), (<><div className={"chat-layout"}><aside className={"card convos"}>{btn('New conversation', 'new-chat', '', 'plus')}<div className={"divider"}/>{mapViews(arr('conversations'), c => (<><button className={"convo " + (c._id === state.convo ? 'active' : '')} data-action={"chat:" + (c._id)}>{esc(c.title)}</button></>), item => item._id, '') || (<><p className={"small"}>{"No conversations yet."}</p></>)}</aside><div className={"card chatpanel"}><div className={"chathead row between"}><div className={"row"}>{tile('spark')}<div><h2>{"Nova AI"}</h2><p className={"small"}>{"Answers grounded in authorized records"}</p></div></div>{state.convo ? btn('Delete conversation', 'delete-chat', 'ghost smallbtn') : ''}</div><div className={"chatmessages"} id={"chatmessages"}>{messages.length ? mapViews(messages, m => message(m), item => item._id, '') : (<><div className={"empty"}>{tile('spark')}<h2>{"How can I help you?"}</h2><p>{"Ask about your "}{customer() ? 'tokens, appointments or vehicles' : staff() ? 'assigned services or bays' : 'business performance'}{"."}</p></div><div className={"row wrap"} style={{ "marginTop": "14px" }}>{mapViews((customer() ? ['What is my token number?', 'Meri appointment kab hai?', 'Which services are available?'] : staff() ? ['How many customers are waiting?', 'Which bays are available?'] : ['Summarize monthly operations', 'Which service is most popular?']), t => btn(t, 'suggest:' + t, 'secondary smallbtn'), item => item, '')}</div></>)}{chatPendingView()}</div><form id={"chat-form"} className={"chatinput"}><input name={"text"} required maxLength={"2000"} placeholder={"Ask Nova AI…"} aria-label={"Message Nova AI"}/><button className={"btn"}>{"Send "}{I('chevron')}</button></form></div></div></>)); }
function formatMarkdown(t) { return markdown(t); }
function message(m) { return (<><div className={"message " + (m.sender === 'user' ? 'user' : 'assistant')}><div className={"small"} style={{ "marginBottom": "5px" }}>{m.sender === 'user' ? 'You' : 'Nova AI'}</div><div>{m.sender === 'assistant' ? formatMarkdown(m.content) : esc(m.content)}</div>{m.proposal && !m.proposal.used ? (<><div className={"notice"}>{esc(m.proposal.details)}<div style={{ "marginTop": "10px" }}>{action('Confirm operation', 'confirm-ai', m._id, '')}</div></div></>) : ''}{m.sender === 'assistant' ? action('Copy', 'copy-msg', m._id, 'ghost') : ''}</div></>); }
const pages = { home, services, tokens, queues, appointments, garage, history, bays, staff: staffPage, customers, slots, organization: orgPage, feedback, audit: auditPage, notifications, settings, scan, analytics: analyticsPage, ai: aiPage };
let renderVersion = 0;
let pageListener = () => { };
export function bindPageListener(listener) { pageListener = listener; return () => { if (pageListener === listener)
    pageListener = () => { }; renderVersion++; }; }
export function invalidatePage() { renderVersion++; }
export async function renderPage(page = state.page, quiet = false) { const version = ++renderVersion; state.page = page; if (!quiet)
    pageListener({ page, content: (<><div className={"skeleton"}/></>) }); try {
    const content = await (pages[page] || home)();
    if (version === renderVersion)
        pageListener({ page, content });
}
catch (e) {
    if (version === renderVersion)
        pageListener({ page, content: (<>{heading('Unable to load this page', e.message)}{btn('Retry', 'refresh')}{e.status === 401 ? btn('Sign in again', 'switch', 'secondary') : ''}</>) });
} }
export const refresh = () => renderPage(state.page, true);
async function mutate(path, method, body) { const v = await api(path, method, body); toast(v.message || 'Changes saved'); await refresh(); return v; }
function confirmAction(title, details, fn) { modal(title, (<><p style={{ "marginBottom": "18px" }}>{esc(details)}</p></>), fn, 'Confirm'); }
function vehicleForm(v = {}) { return combine(combine(combine(combine(combine(combine(field('Manufacturer', 'manufacturer', v.manufacturer || '', 'text', 'required'), field('Model', 'model', v.model || '', 'text', 'required')), field('Manufacturing year', 'manufacturingYear', v.manufacturingYear || new Date().getFullYear(), 'number', 'required min="1900" max="2100"')), field('Registration number', 'registrationNumber', v.registrationNumber || '', 'text', 'required')), select('Vehicle type', 'vehicleType', types, v.vehicleType || 'Car')), select('Fuel type', 'fuelType', ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG', 'Other'], v.fuelType || 'Petrol')), field('Color', 'color', v.color || '', 'text', 'required')); }
function serviceForm(s = {}) { return combine(combine(combine(combine(combine(combine(combine(combine(combine(field('Service name', 'name', s.name || '', 'text', 'required'), select('Category', 'category', ['Maintenance', 'Diagnostics', 'Mechanical Repair', 'Electrical Repair', 'Inspection', 'Cleaning and Detailing', 'Tire and Wheel Services'], s.category || 'Maintenance')), area('Description', 'description', s.description || '')), field('Price (PKR)', 'price', (s.priceMinorUnits || 0) / 100, 'number', 'required min="0" step="0.01"')), field('Duration (minutes)', 'estimatedDurationMinutes', s.estimatedDurationMinutes || 30, 'number', 'required min="5" max="600"')), field('Daily capacity', 'maximumDailyTokens', s.maximumDailyTokens || 80, 'number', 'required min="1" max="1000"')), select('Vehicle types (Ctrl / Cmd to select multiple)', 'supportedVehicleTypes', types, s.supportedVehicleTypes || types, true)), check('Allow online queues', 'supportsQueue', s.supportsQueue !== false)), check('Allow appointments', 'supportsAppointments', s.supportsAppointments !== false)), check('Allow walk-ins', 'supportsWalkIns', s.supportsWalkIns !== false)); }
function compatible(s) { return arr('vehicles').filter(v => v.isActive && s.supportedVehicleTypes.includes(v.vehicleType)); }
function dateSlot(s) { return { value: s._id, label: `${date(s.startTime)} · ${name(s.bayId)}` }; }
function bookingDialog(title, extra, slots, submit, label) { modal(title, bookingFields(extra, slots), body => { delete body.bookingDate; return submit(body); }, label); }
let scanner = null;
export async function stopScanner() { if (scanner) {
    const s = scanner;
    scanner = null;
    try {
        if (s.isScanning)
            await s.stop();
        await s.clear();
    }
    catch { }
} }
export async function verifyCode(code) { const r = await api('/passes/verify', 'POST', { code }); const t = r.record; setScanResult((<><div className={"notice"}><h3>{"Valid "}{esc(r.kind)}</h3><p>{esc(t.tokenNumber || date(t.startTime))}{" · "}{escName(t.serviceId)}</p>{badge(t.status)}<p>{"Use the queue or appointment workspace to process this booking."}</p></div></>)); toast('Pass verified'); }
export async function dispatch(actionText) {
    const [k, ...parts] = actionText.split(':');
    const id = parts.join(':');
    let v, s, m, a, b;
    switch (k) {
        case 'new-vehicle':
        case 'edit-vehicle':
            v = id ? find('vehicles', id) : {};
            return modal(id ? 'Edit vehicle' : 'Add vehicle', vehicleForm(v), body => mutate('/vehicles' + (id ? '/' + id : ''), id ? 'PATCH' : 'POST', body));
        case 'toggle-vehicle':
            v = find('vehicles', id);
            return confirmAction(v.isActive ? 'Archive vehicle' : 'Restore vehicle', carLabel(v), () => mutate('/vehicles/' + id, 'PATCH', { isActive: !v.isActive }));
        case 'preferred': return mutate('/vehicles/' + id + '/preferred', 'POST', {});
        case 'new-service':
        case 'edit-service':
            s = id ? find('services', id) : {};
            return modal(id ? 'Edit service' : 'Create service', serviceForm(s), body => { body.priceMinorUnits = Math.round(body.price * 100); delete body.price; return mutate('/services' + (id ? '/' + id : ''), id ? 'PATCH' : 'POST', body); });
        case 'toggle-service':
            s = find('services', id);
            return confirmAction(s.isActive ? 'Archive service' : 'Activate service', s.name, () => mutate('/services/' + id, 'PATCH', { isActive: !s.isActive }));
        case 'join':
            s = find('services', id);
            if (!compatible(s).length)
                throw Error('Add a compatible vehicle in My Garage first.');
            return modal('Join digital queue', combine((<><div className={"notice"}>{esc(s.name)}{" · "}{money(s.priceMinorUnits / 100)}{" · "}{s.estimatedDurationMinutes}{" min service"}</div></>), select('Vehicle', 'vehicleId', options(compatible(s), carLabel), state.user.preferredVehicleId || '')), async (body) => { await mutate('/tokens', 'POST', { ...body, serviceId: id, organizationId: oid(s.organizationId) }); location.hash = '#/workspace/tokens'; }, 'Generate token');
        case 'book':
            s = find('services', id);
            if (!compatible(s).length)
                throw Error('Add a compatible vehicle in My Garage first.');
            {
                const slots = await api('/slots?serviceId=' + id + '&organizationId=' + oid(s.organizationId));
                if (!slots.length)
                    throw Error('No appointment slots available.');
                return bookingDialog('Book appointment', combine((<><div className={"notice"}>{esc(s.name)}{" · "}{money(s.priceMinorUnits / 100)}</div></>), select('Vehicle', 'vehicleId', options(compatible(s), carLabel), state.user.preferredVehicleId || '')), slots, async (body) => { await mutate('/appointments', 'POST', body); location.hash = '#/workspace/appointments'; }, 'Confirm appointment');
            }
        case 'reschedule':
            a = find('appointments', id);
            {
                const slots = await api('/slots?serviceId=' + oid(a.serviceId) + '&organizationId=' + oid(a.organizationId));
                if (!slots.length)
                    throw Error('No alternative slots available.');
                return bookingDialog('Reschedule appointment', '', slots, body => mutate('/appointments/' + id + '/reschedule', 'PATCH', body), 'Reschedule');
            }
        case 'pass-token':
        case 'pass-appointment': {
            const data = await api('/passes/' + k.slice(5) + '/' + id);
            return modal('QueueNova service pass', (<><div style={{ "textAlign": "center" }}>{brand('Verified service pass')}<div style={{ "fontSize": "32px", "fontWeight": "800", "marginTop": "16px" }}>{esc(data.label)}</div><h3>{esc(data.service)}</h3><p>{esc(data.center)}</p><p>{esc(date(data.date))}</p>{badge(data.status)}<img className={"qr"} src={(esc(data.qr))} alt={"QR code for this pass"}/><div className={"passcode"}>{esc(data.code)}</div><div className={"row wrap"} style={{ "justifyContent": "center", "marginTop": "15px" }}><a className={"btn secondary"} href={(esc(data.qr))} download={"QueueNova-pass.png"}>{"Download QR"}</a>{btn('Print pass', 'print-pass')}</div></div></>));
        }
        case 'walkin': return modal('Register walk-in customer', combine(combine(combine(combine(field('Customer name (optional)', 'name'), field('Phone (optional)', 'phone', '', 'tel')), field('Vehicle description', 'vehicle', '', 'text', 'required')), select('Vehicle type', 'vehicleType', types)), select('Service', 'serviceId', options(arr('services').filter(s => s.supportsWalkIns && s.isActive)))), body => mutate('/tokens/walk-in', 'POST', body), 'Generate token');
        case 'call':
            v = find('tokens', id);
            {
                const all = await api('/bays');
                const choices = all.filter(b => b.status === 'AVAILABLE' && b.assignedServiceIds.some(s => oid(s) === oid(v.serviceId)) && b.supportedVehicleTypes.includes(v.vehicleId?.vehicleType || v.guestDetails?.vehicleType));
                if (!choices.length)
                    throw Error('No available compatible assigned service bays.');
                return modal('Call ' + v.tokenNumber, select('Reserve a compatible bay', 'bayId', options(choices, b => b.bayName)), body => mutate('/tokens/' + id + '/status', 'PATCH', { ...body, status: 'CALLED' }), 'Call customer');
            }
        case 'start-token':
        case 'cancel-token':
        case 'noshow-token':
        case 'start-appointment':
        case 'cancel-appointment':
        case 'noshow-appointment':
        case 'checkin': {
            const kind = k.endsWith('token') ? 'tokens' : 'appointments';
            const status = k.startsWith('start') ? 'SERVING' : k.startsWith('cancel') ? 'CANCELLED' : k.startsWith('noshow') ? 'NO_SHOW' : 'CHECKED_IN';
            return confirmAction('Confirm ' + status.toLowerCase().replaceAll('_', ' '), 'This action updates the live service record.', () => mutate('/' + kind + '/' + id + '/status', 'PATCH', { status }));
        }
        case 'complete-token':
        case 'complete-appointment': return modal('Complete service', combine(area('Service notes', 'notes'), field('Odometer (optional)', 'odometer', '', 'number', 'min="0"')), body => mutate('/' + (k.endsWith('token') ? 'tokens' : 'appointments') + '/' + id + '/status', 'PATCH', { ...body, status: 'COMPLETED' }), 'Complete service');
        case 'queue-OPEN':
        case 'queue-PAUSED':
        case 'queue-CLOSED': return mutate('/queues/state', 'POST', { serviceId: id, status: k.slice(6) });
        case 'new-bay':
        case 'edit-bay':
            b = id ? find('bays', id) : {};
            return modal(id ? 'Edit service bay' : 'Create service bay', combine(combine(combine(combine(field('Bay name', 'bayName', b.bayName || '', 'text', 'required'), select('Assigned services', 'assignedServiceIds', options(arr('services')), b.assignedServiceIds?.map(oid) || [], true)), select('Assigned staff', 'assignedStaffId', [{ value: '', label: 'Unassigned' }, ...arr('staff').filter(m => m.isActive).map(m => ({ value: m.userId._id, label: m.userId.fullName }))], oid(b.assignedStaffId) || '')), select('Supported vehicle types', 'supportedVehicleTypes', types, b.supportedVehicleTypes || types, true)), select('Status', 'status', ['AVAILABLE', 'MAINTENANCE', 'INACTIVE'], ['AVAILABLE', 'MAINTENANCE', 'INACTIVE'].includes(b.status) ? b.status : 'AVAILABLE')), body => { body.isActive = body.status !== 'INACTIVE'; if (!body.assignedStaffId)
                body.assignedStaffId = null; return mutate('/bays' + (id ? '/' + id : ''), id ? 'PATCH' : 'POST', body); });
        case 'new-staff':
        case 'edit-staff':
            m = id ? find('staff', id) : {};
            return modal(id ? 'Edit staff member' : 'Invite staff member', combine(combine(combine(field('Full name', 'fullName', m.userId?.fullName || '', 'text', 'required'), (id ? '' : field('Email address', 'email', '', 'email', 'required'))), field('Phone', 'phoneNumber', m.userId?.phoneNumber || '', 'tel')), select('Assigned services', 'assignedServiceIds', options(arr('services')), m.assignedServiceIds?.map(oid) || [], true)), body => mutate('/staff' + (id ? '/' + id : ''), id ? 'PATCH' : 'POST', body), id ? 'Save' : 'Send invitation');
        case 'toggle-staff':
            m = find('staff', id);
            return confirmAction(m.isActive ? 'Suspend membership' : 'Activate membership', m.userId.fullName, () => mutate('/staff/' + id, 'PATCH', { isActive: !m.isActive }));
        case 'invite-staff': return mutate('/staff/' + id + '/invite', 'POST', {});
        case 'new-slot': return modal('Publish appointment slot', combine(combine(select('Service', 'serviceId', options(arr('services').filter(s => s.isActive && s.supportsAppointments))), select('Service bay', 'bayId', options(arr('bays').filter(b => b.isActive), b => b.bayName))), field('Start time (Pakistan time)', 'startTime', '', 'datetime-local', 'required')), body => { body.startTime = new Date(body.startTime + ':00+05:00').toISOString(); return mutate('/slots', 'POST', body); }, 'Publish');
        case 'toggle-slot':
            s = find('slots', id);
            return mutate('/slots/' + id, 'PATCH', { status: s.status === 'AVAILABLE' ? 'BLOCKED' : 'AVAILABLE' });
        case 'edit-org': {
            const o = arr('organizations')[0];
            return modal('Edit organization', combine(combine(combine(combine(combine(combine(combine(combine(field('Name', 'name', o.name, 'text', 'required'), area('Description', 'description', o.description)), field('Address', 'address', o.address, 'text', 'required')), field('Phone', 'phoneNumber', o.phoneNumber || '', 'tel')), field('Email', 'email', o.email || '', 'email')), field('Opening time', 'openingTime', o.openingTime, 'time', 'required')), field('Closing time', 'closingTime', o.closingTime, 'time', 'required')), select('Working days', 'workingDays', ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => ({ value: String(i), label: d })), o.workingDays.map(String), true)), field('Time zone', 'timeZone', o.timeZone, 'text', 'required')), body => { body.workingDays = body.workingDays.map(Number); return mutate('/organizations/' + o._id, 'PATCH', body); });
        }
        case 'record':
            v = find('service-records', id);
            return modal('Service record', (<><h3>{escName(v.serviceId)}</h3><p>{esc(date(v.completedAt))}</p><div className={"divider"}/><p>{esc(v.serviceNotes || 'No notes recorded.')}</p><p>{"Odometer: "}{esc(v.odometer ?? '—')}</p><p>{"Price: "}{money(v.priceAtService / 100)}</p></>));
        case 'review': return modal('Review completed service', combine(select('Rating', 'rating', ['5', '4', '3', '2', '1'], '5'), area('Your feedback', 'comment')), body => mutate('/feedback', 'POST', { ...body, rating: Number(body.rating), serviceRecordId: id }), 'Submit review');
        case 'customer-details':
            v = find('customers', id);
            return modal(v.fullName, (<><p>{esc(v.email)}</p><p>{esc(v.phoneNumber || '—')}</p><div className={"divider"}/><h3>{"Recent queue / appointment activity"}</h3>{mapViews(arr('tokens').filter(t => oid(t.userId) === id), t => (<><p>{esc(t.tokenNumber)}{" · "}{escName(t.serviceId)}{" · "}{badge(t.status)}</p></>), item => item._id, '')}{mapViews(arr('appointments').filter(a => oid(a.userId) === id), a => (<><p>{esc(date(a.startTime))}{" · "}{escName(a.serviceId)}{" · "}{badge(a.status)}</p></>), item => item._id, '')}<p className={"small"}>{"See Service Records and Feedback for more details."}</p></>));
        case 'read': return mutate('/notifications/' + id, 'PATCH', {});
        case 'read-all': return mutate('/notifications/read-all', 'PATCH', {});
        case 'unread':
            state.filter.unread = !state.filter.unread;
            return refresh();
        case 'edit-profile': return modal('Edit profile', combine(field('Full name', 'fullName', state.user.fullName, 'text', 'required'), field('Phone', 'phoneNumber', state.user.phoneNumber || '', 'tel')), async (body) => { state.user = await api('/auth/profile', 'PATCH', body); toast('Profile updated'); location.hash = '#/workspace/home'; await refresh(); });
        case 'change-password': return modal('Change password', combine(field('Current password', 'current', '', 'password', 'required'), field('New password', 'password', '', 'password', 'required minlength="10"')), body => mutate('/auth/password', 'POST', body), 'Update password');
        case 'start-scan':
            if (scanner)
                return;
            if (!globalThis.Html5Qrcode)
                throw Error('Camera scanner library missing. Run npm install.');
            scanner = new Html5Qrcode('scanner');
            try {
                await scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: 230 }, async (code) => { await stopScanner(); safe(() => verifyCode(code)); }, () => { });
            }
            catch (e) {
                await stopScanner();
                throw Error('Camera unavailable. Use manual pass verification.');
            }
            ;
            return;
        case 'stop-scan': return stopScanner();
        case 'new-chat': {
            const c = await api('/ai/conversations', 'POST', {});
            state.convo = c._id;
            return refresh();
        }
        case 'chat':
            state.convo = id;
            return refresh();
        case 'delete-chat': return confirmAction('Delete conversation', 'This permanently deletes the selected conversation.', async () => { await api('/ai/conversations/' + state.convo, 'DELETE'); state.convo = null; await refresh(); });
        case 'suggest':
            $('#chat-form input').value = id;
            $('#chat-form input').focus();
            return;
        case 'copy-msg': {
            const msg = find('messages', id);
            await navigator.clipboard.writeText(msg.content);
            toast('Copied');
            return;
        }
        case 'confirm-ai': {
            const msg = find('messages', id);
            return confirmAction('Confirm AI-assisted operation', msg.proposal.details, () => mutate('/ai/conversations/' + state.convo + '/confirm/' + id, 'POST', { confirm: true }));
        }
        case 'print-pass':
            window.print();
            return;
        case 'print-page':
            document.body.classList.add('print-report');
            window.print();
            document.body.classList.remove('print-report');
            return;
        default: throw Error('Action not available');
    }
}
export async function sendChat(form) { const text = form.elements.text.value.trim(); if (!text)
    return; const currentPage = state.page; const currentUser = state.user?._id; setChatPending({ content: message({ sender: 'user', content: text }), error: '' }); try {
    if (!state.convo) {
        const created = await api('/ai/conversations', 'POST', {});
        if (state.user?._id !== currentUser || state.page !== currentPage)
            return;
        state.convo = created._id;
    }
    await api('/ai/conversations/' + state.convo + '/messages', 'POST', { text });
    if (state.user?._id === currentUser && state.page === currentPage) {
        form.elements.text.value = '';
        await refresh();
    }
}
catch (e) {
    if (state.user?._id === currentUser && state.page === currentPage) {
        setChatPending({ content: null, error: e.message });
        toast(e.message, true);
    }
}
finally {
    if (state.user?._id === currentUser && state.page === currentPage)
        clearChatPending();
} }
