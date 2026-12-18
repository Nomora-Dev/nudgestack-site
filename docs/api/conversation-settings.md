# Conversation settings

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## Get conversation settings

`GET /v1/conversation-settings` · operation `getConversationSettings` · scope `conversations:read` · agent class R (read) · MCP tool `conversation_settings_get`

Returns how long your Business keeps conversation messages and files, and the timings of support cases.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`ConversationSettingsView`](#conversationsettingsview).

## Update conversation settings

`PATCH /v1/conversation-settings` · operation `updateConversationSettings` · scope `conversations:write` · agent class W (write) · MCP tool `conversation_settings_update`

Changes the settings you send; omitted ones keep their value. retention_days: how long conversation messages and files are kept (30, 90, 180 or 365 days); shortening it deletes older messages within minutes, lengthening it cannot bring deleted ones back. The case timings set when support cases reopen, auto-resolve and close; they apply from the next customer message and timer run.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `case_auto_resolve_hours` | integer (int32) | no | Hours of customer silence, after your team answered last, before a case is resolved. (min 1; max 720) |
| `case_inactive_close_days` | integer (int32) | no | Days without any activity before a case is closed. (min 1; max 90) |
| `case_reopen_window_minutes` | integer (int32) | no | Minutes after a case is resolved during which a customer message reopens it; 0 never reopens. (min 0; max 1440) |
| `retention_days` | integer (int32) | no | Days to keep conversation messages and files (at most one year). (One of `30`, `90`, `180`, `365`) |

**Response 200**: [`ConversationSettingsView`](#conversationsettingsview).

## Objects

### ConversationSettingsView

| Field | Type | Required | Description |
|---|---|---|---|
| `case_auto_resolve_hours` | integer (int32) | yes | A case your team answered last is resolved (auto_resolved) once the customer stays silent this many hours. (min 1; max 720) |
| `case_inactive_close_days` | integer (int32) | yes | Backstop: a case with no activity for this many days is closed (closed_inactive), even if the customer wrote last. (min 1; max 90) |
| `case_reopen_window_minutes` | integer (int32) | yes | A customer writing within this many minutes of their case being resolved reopens it, back to its last owner if they are still a member; later, a new case opens. 0: never reopen. (min 0; max 1440) |
| `is_default` | boolean | yes | True while retention_days follows NudgeStack's default (you never set it). |
| `retention_days` | integer (int32) | yes | Days conversation messages and files are kept; older ones are deleted automatically. (One of `30`, `90`, `180`, `365`) |
| `updated_at` | string (date-time) or null | yes | Last change to any setting (RFC 3339, UTC); null while you never changed one. |

