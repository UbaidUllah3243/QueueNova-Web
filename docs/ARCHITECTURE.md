# Architecture and database

Browser (React JSX, React Router, Vite build and existing CSS design system) → same-origin REST API (Express) → authorized business services (Mongoose) → MongoDB replica set. Socket.IO carries non-sensitive change invalidations, prompting permitted clients to fetch fresh records. AI uses a server-side Gemini adapter and structured scoped context. JWT session cookies are HttpOnly and session records permit revocation; the API requires a custom request header and rejects conflicting origins. Passwords are bcrypt-hashed. Password reset/verification/invitation secrets are stored as SHA-256 digests with expiration. Development email links are logged only if explicitly enabled.

## Collections

- Users: identity, role, password hash, account status, preferences, preferred vehicle.
- Organizations: service center identity, business hours, working days, timezone, active status, revision lock.
- Memberships: user + organization role and assigned services. One active workspace membership is selected at login in this version.
- Vehicles: customer owner and vehicle details; unique customer/registration pair.
- Services: organization, category, price minor units, durations, booking methods, capacity, compatible vehicle types.
- Queues: organization/service/local date unique key, queue status, sequential counter.
- Tokens: queue, sequence, customer or guest, service, bay, assigned staff, lifecycle timestamps and pass reference. Queue/sequence uniqueness enforced.
- Appointments: owner, service, vehicle, reserved slot/bay, time range, status and pass reference.
- AppointmentSlots: organization, service, bay, start/end, availability and associated booking. Unique bay/start; transactions reject interval overlap.
- ServiceBays: organization, staff and service assignments, compatibility and current operation.
- ServiceRecords: completed immutable service snapshots, notes, price, staff, vehicle, bay, booking reference; unique sparse token and appointment references.
- Feedback: one review per completed service record.
- Notifications: per-recipient persisted messages and read state; deduplicated reminders.
- AIConversations and AIMessages: user-scoped history and validated action proposals.
- AuditLogs: organization and actor-scoped operational changes.
- Sessions, VerificationTokens, PasswordResetTokens, StaffInvitations: hashed references with TTL expiration.

## Concurrency

Core write paths run transactions. An organization revision write serializes competing requests within a center. Vehicle updates additionally coordinate active token and booking creation across centers. A slot cannot be booked twice; overlaps are checked before publishing and booking. Queue sequence, capacity, FIFO, status transitions, service/vehicle compatibility, bay ownership, and automatic release are checked server-side. An available bay can be reserved for a called token; starting changes it to occupied. Completion writes one service record and releases the bay in the same transaction. Appointment reservation blocks the slot; actual bay occupancy starts when checked-in service starts. The wait estimate uses compatible available/occupied bays and remaining estimated service durations, not random values. Estimates may differ from actual wait.

## Security and limits

Same-origin frontend, private backend and configuration directories, explicit endpoint role and ownership checks, sanitized request keys, Mongoose validation, rate limiting and Helmet headers. Socket.IO rooms receive invalidation messages, not personal records. This single-server implementation is designed for university demonstration; multi-instance production deployment would require distributed sockets/rate limits, stronger operational monitoring, secure email and load/security testing. Initial UI uses Pakistan time. The database supports multiple centers, but each staff/admin session uses one active membership. No payment gateway; revenue is estimated service value, not actual payments.
