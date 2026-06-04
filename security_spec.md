# Security Specification for AI Dost

This document lists the security specification, data invariants, and access control vectors that govern user data isolation and data integrity within the Firetore database for the **AI Dost** platform.

## 1. Data Invariants

1. **User Profile**:
   - Each authenticated user can create, update, and read precisely one document under `/users/{userId}` where `{userId}` strictly matches their authenticated UID.
   - Profile creation requires valid static structures. Users can update `studentName`, `studentAge`, `studentLevel`, and `studentGoal`, but of course, we must enforce `userId` integrity (`userId` cannot be mutated or changed after creation).

2. **Tutoring Sessions**:
   - Tutoring sessions (`/users/{userId}/sessions/{sessionId}`) can only be created, read, updated, or deleted by the user whose UID matches `{userId}` in the path variable.
   - On creation, `sessionId` and `userId` must match the document path and authenticated user ID.
   - `createdAt` and `updatedAt` timestamps are mandatory and must be strictly synced using server timestamps (`request.time`).
   - Socratic dialog `sessions` cannot reference external paths, and they must contain exact schemas.

3. **Session Messages**:
   - Every individual dialogue trace `/users/{userId}/sessions/{sessionId}/messages/{messageId}` is associated with the active tutoring session.
   - Messages are append-only (read and create). They cannot be modified or deleted.
   - Message structures must strictly constrain properties: `role` must be either "user" or "assistant", `content` must be a valid string, and timestamps must match the server-time or creation-time.

---

## 2. The "Dirty Dozen" (Malicious Playloads)

Here are the 12 specific JSON payloads designed to violate system security, which are rejected by our Fortress Rules:

1. **User ID Spoofing Profile Creation**: A user `alice` attempts to write to `/users/bob` with her own name.
2. **Ghost Field User Profile Update**: A user attempts to update `/users/alice` adding an unauthorized high-privilege `isAdmin` key.
3. **Session Highjacking**: Authenticated user `bob` tries to read `/users/alice/sessions/session1`.
4. **Session Creation Identity Spoofing**: `bob` attempts to create `/users/bob/sessions/session1` with `userId = 'alice'`.
5. **Session Field Overwrite**: User attempts to update the immutable `createdAt` parameter of an existing session.
6. **Session Arbitrary Status Injection**: A user tries to set the session status field to an illegal state like `"completed_super_admin"`.
7. **Message Spoofing**: `bob` writes a message into `/users/alice/sessions/session1/messages/msg1`.
8. **Message Modification (Mutable History)**: A user tries to update or delete a message to clear their interaction log or cheat.
9. **Junk character / Denial of Wallet (Project ID Poisoning)**: An attacker attempts to write with a 20KB text string as a `sessionId`.
10. **Role Escalation in Messages**: A user attempts to create a message with `role = "admin_overlord"`.
11. **Malicious Empty Message Injection**: A write payload with missing required fields `content` or `role`.
12. **Future Timestamp Fraud**: Client provides a custom year-3000 timestamp in the payload to position their message first.

---

## 3. Fortress Rule Test Structure & Strategy
Using the validation and sanitization helpers we guarantee that all rules are bulletproof.
We map rules using:
- `isValidUser(data)`
- `isValidSession(data)`
- `isValidMessage(data)`
