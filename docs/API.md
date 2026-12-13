# REST API reference

Base URL: `/api`. All operational routes require a valid session cookie; mutations require `X-QN-Request: 1`. JSON responses use normal HTTP status codes: 200/201, 400 validation, 401 unauthenticated, 403 forbidden, 404 missing, 409 conflict, 429 rate limit, 503 provider unavailable. Errors return `{ "error": "message" }`. Collection lists accept page and limit (default 50, max 100). Search/date/status filters are supported on relevant endpoints. The UI uses the first page for most views.

| Route | Methods | Scope |
|---|---|---|
| /health | GET | public status |
| /auth/register, /auth/login, /auth/forgot, /auth/resend, /auth/verify, /auth/reset, /auth/accept-invite | POST | public with validation/rate limit |
| /auth/me | GET | signed-in account and membership |
| /auth/logout, /auth/password | POST | signed-in account |
| /auth/profile | PATCH | own profile and preferences |
| /organizations | GET | active centers or own organization |
| /organizations/:id | PATCH | own admin organization |
| /vehicles | GET, POST | customer-owned records |
| /vehicles/:id | PATCH | customer edit/archive |
| /vehicles/:id/preferred | POST | customer preference |
| /services | GET, POST | scoped list, admin create |
| /services/:id | PATCH | admin edit/archive |
| /queues | GET | staff/admin scope |
| /queues/state | POST | assigned staff; serviceId, status |
| /tokens | GET, POST | scoped list; customer issues token with organizationId, serviceId, vehicleId |
| /tokens/walk-in | POST | assigned staff; serviceId, vehicle, vehicleType, optional name/phone |
| /tokens/:id/status | PATCH | customer eligible cancel, assigned staff state transition |
| /appointments | GET, POST | scoped list; customer books with slotId, vehicleId |
| /appointments/:id/reschedule | PATCH | owner, future confirmed, slotId |
| /appointments/:id/status | PATCH | owner cancellation or assigned staff operation |
| /slots | GET, POST | available/scoped slots; admin publish serviceId,bayId,startTime |
| /slots/:id | PATCH | admin block/unblock |
| /bays | GET, POST | staff assigned bays/admin own center, admin create |
| /bays/:id | PATCH | admin edit eligible idle bay |
| /staff | GET, POST | admin list/invite |
| /staff/:id | PATCH | admin edit/assign/suspend |
| /staff/:id/invite | POST | admin resend invitation |
| /customers | GET | organization-associated admin customers |
| /service-records | GET | scoped history; serviceId/from/to |
| /service-records/:id/pdf | GET | authorized PDF record |
| /feedback | GET, POST | scoped reviews; customer rating/comment/serviceRecordId |
| /notifications | GET | recipient only; unread=true |
| /notifications/:id, /notifications/read-all | PATCH | recipient mark read |
| /passes/:kind/:id | GET | scoped QR pass; kind=token or appointment |
| /passes/verify | POST | assigned staff, code |
| /analytics | GET | admin, days/from/to/serviceId/staffId |
| /reports | GET | admin, analytics filters, format=pdf or csv, kind=operations/queues/appointments/services/staff/revenue/feedback |
| /audit | GET | organization admin |
| /ai/conversations | GET, POST | own conversation list/create |
| /ai/conversations/:id | GET, DELETE | own messages/delete |
| /ai/conversations/:id/messages | POST | own chat; text |
| /ai/conversations/:id/confirm/:messageId | POST | customer explicit confirmation; confirm=true |

Token transitions: WAITING→CALLED→SERVING→COMPLETED, WAITING/CALLED→CANCELLED, CALLED→NO_SHOW. Appointment transitions: CONFIRMED→CHECKED_IN→SERVING→COMPLETED; eligible cancellation/no-show. Calling requires bayId; completing optionally accepts notes and odometer. A proposal is one-time; failed proposals require new confirmation.
