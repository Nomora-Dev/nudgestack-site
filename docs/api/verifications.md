# Verifications

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List Verifications

`GET /v1/verifications` · operation `listVerifications` · scope `verifications:read` · agent class R (read) · MCP tool `verification_list`

Lists the Business's Verifications newest first, each with its latest delivery, with cursor pagination. Filter by `phone_number` to see the codes sent to one End customer (for example: did this customer verify today?). Codes are never returned.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `phone_number` | query | string | no | Only Verifications for this End customer phone number, E.164. |
| `status` | query | string | no | Only Verifications in this status. (One of `pending`, `approved`, `expired`, `failed`, `canceled`) |
| `sender_id` | query | string | no | Only Verifications sent from this Sender. (max length 64) |
| `created_after` | query | string (date-time) | no | Only Verifications created at or after this time (RFC 3339). |
| `created_before` | query | string (date-time) | no | Only Verifications created before this time (RFC 3339); must be later than created_after. |

**Response 200**: a page of [`VerificationView`](#verificationview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create a Verification (send an OTP)

`POST /v1/verifications` · operation `createVerification` · scope `verifications:write` · agent class W (write) · MCP tool `verification_create`

Generates a one-time code and sends it to `phone_number` on WhatsApp from a ready Sender. NudgeStack keeps only a hash of the code; your backend never sees it. Returns 201 once the code was handed to Meta (or refused): check `delivery.status` and `delivery.error` — a refused or undelivered send is reported there, never as an HTTP error. A pending Verification for the same phone is canceled (one live code per phone). Send an `Idempotency-Key` so a retried request never sends a second code.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `language_not_enabled`, `language_not_ready`, `malformed_request`, `message_quota_exhausted`, `no_ready_sender`, `origin_not_allowed`, `permission_denied`, `plan_required`, `rate_limited`, `send_cap_reached`, `sender_not_found`, `sender_not_ready`, `validation_failed`, `verification_business_limit_reached`, `verification_phone_limit_reached`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `channel` | string | no | Delivery channel; defaults to the Sender's (whatsapp). (One of `whatsapp`) |
| `code_length` | integer (int64) | no | Digits in the code, 4-8; omit for 6. iPhones offer codes of up to 8 digits for one-tap keyboard entry. (min 4; max 8) |
| `language` | string | no | Language of the message: one of the Sender's ready languages (Sender languages[]); omit for the Sender's default. WhatsApp template language code, e.g. hi, ta, pt_BR. |
| `phone_number` | string | yes | End customer's phone number, E.164 (with +country code). |
| `sender_id` | string | no | Sender to send from; omit to use the Business's oldest ready Sender. (max length 64) |

Minimal example (required fields only):

```json
{
  "phone_number": "+919876543210"
}
```

**Response 201**: [`VerificationView`](#verificationview).

## Get a Verification

`GET /v1/verifications/{verification_id}` · operation `getVerification` · scope `verifications:read` · agent class R (read) · MCP tool `verification_get`

Returns the Verification's status and its latest delivery status (updated from Meta's delivery reports).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `verification_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `verification_id` | path | string | yes | Verification ID. |

**Response 200**: [`VerificationView`](#verificationview).

## Check a code

`POST /v1/verifications/{verification_id}/check` · operation `checkVerification` · scope `verifications:write` · agent class W (write) · MCP tool `verification_check`

Checks the code the End customer entered. A correct code approves the Verification (single use). A wrong code uses one attempt; after the last one the Verification fails. A code of the wrong length is rejected (422) without using an attempt.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `verification_expired`, `verification_not_found`, `verification_not_pending`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `verification_id` | path | string | yes | Verification ID. |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `code` | string | yes | Code the End customer entered (digits only). |

Minimal example (required fields only):

```json
{
  "code": "482913"
}
```

**Response 200**: [`CheckVerificationResult`](#checkverificationresult).

## Resend a code

`POST /v1/verifications/{verification_id}/resend` · operation `resendVerification` · scope `verifications:write` · agent class W (write) · MCP tool `verification_resend`

Sends a fresh code from the same Sender; the previous code stops working and the expiry restarts. Wrong-code attempts are not reset. Allowed from `next_resend_at` while `sends_remaining` > 0. The delivery outcome is reported in `delivery`, as for create.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `message_quota_exhausted`, `origin_not_allowed`, `permission_denied`, `plan_required`, `rate_limited`, `send_cap_reached`, `sender_not_found`, `sender_not_ready`, `validation_failed`, `verification_business_limit_reached`, `verification_expired`, `verification_not_found`, `verification_not_pending`, `verification_phone_limit_reached`, `verification_resend_too_soon`, `verification_send_limit_reached`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `verification_id` | path | string | yes | Verification ID. |

**Response 200**: [`VerificationView`](#verificationview).

## Objects

### VerificationView

| Field | Type | Required | Description |
|---|---|---|---|
| `approved_at` | string (date-time) or null | yes | Approval time (UTC); null unless approved. |
| `channel` | string | yes | Delivery channel. (One of `whatsapp`) |
| `check_attempts_remaining` | integer (int32) | yes | Wrong codes still allowed before the Verification fails; 0 when final. |
| `code_length` | integer (int32) | yes | Digits in the code; resends keep it. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `delivery` | object | yes | Latest send attempt; always present. |
| `delivery.accepted_at` | string (date-time) or null | yes | Provider acceptance time (UTC). |
| `delivery.attempt` | integer (int32) | yes | Send number: 1 for the first send, +1 per resend. |
| `delivery.delivered_at` | string (date-time) or null | yes | Delivery time reported by the provider (UTC). |
| `delivery.error` | DeliveryErrorView or null | yes | Why the code did not arrive; null otherwise. |
| `delivery.error.code` | string | yes | Why the code did not arrive. Extensible: handle unknown values as provider_error. recipient_unreachable: the number cannot receive WhatsApp messages (not on WhatsApp, old app); use another channel. recipient_rate_limited: too many messages to this number recently; retry later. provider_declined: Meta declined it (e.g. ecosystem protection); retry later is not guaranteed. sender_unavailable: the Sender cannot send now (see the Sender's status). throughput_limited: sending too fast; resend later. provider_error: Meta failed; resend. internal_error: NudgeStack failed before handing it over; resend. undelivered: not delivered within the message TTL; resend. unknown: the send was interrupted; check the phone or resend. (One of `recipient_unreachable`, `recipient_rate_limited`, `provider_declined`, `sender_unavailable`, `throughput_limited`, `provider_error`, `internal_error`, `undelivered`, `unknown`) |
| `delivery.error.detail` | string | no | Plain-language reason and what to do, specific to provider_code when NudgeStack knows it. For people: wording may change; branch on code. Always present in current responses; absent from Events recorded before 2026-12-09. |
| `delivery.error.provider_code` | integer (int32) or null | yes | Provider's error code (Meta), for support; null if none. |
| `delivery.failed_at` | string (date-time) or null | yes | Failure time (UTC). |
| `delivery.read_at` | string (date-time) or null | yes | Read time reported by the provider (UTC). |
| `delivery.sent_at` | string (date-time) or null | yes | Sent time reported by the provider (UTC). |
| `delivery.status` | string | yes | sending: being handed to the provider. accepted: the provider accepted it. sent: on its way. delivered: on the End customer's phone. read: opened. failed: not delivered (see error). undelivered: not delivered within the message TTL. unknown: the send was interrupted. (One of `sending`, `accepted`, `sent`, `delivered`, `read`, `failed`, `undelivered`, `unknown`) |
| `expires_at` | string (date-time) | yes | The current code expires at this time (UTC); a resend resets it. |
| `id` | string | yes | Verification ID. |
| `language` | string | yes | Language the code is sent in (resends keep it): a WhatsApp template language code. |
| `next_resend_at` | string (date-time) or null | yes | Earliest resend time (UTC); null when no resend remains or the Verification is final. |
| `phone_number` | string | yes | End customer's phone number, E.164. |
| `sender_id` | string | yes | Sender the code was sent from. |
| `sends_remaining` | integer (int32) | yes | Resends still allowed; 0 when final. |
| `status` | string | yes | pending: waiting for the code. approved: the correct code was checked (final). expired: the code expired unchecked (final). failed: too many wrong codes (final). canceled: superseded by a newer Verification for the same phone (final). (One of `pending`, `approved`, `expired`, `failed`, `canceled`) |
| `status_reason` | string or null | yes | Why failed or canceled; null otherwise. (One of `max_attempts_reached`, `superseded`, `<nil>`) |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

### CheckVerificationResult

| Field | Type | Required | Description |
|---|---|---|---|
| `result` | string | yes | approved: the code is correct and the Verification is now approved. incorrect: wrong code; see verification.status (failed when no attempts remain) and check_attempts_remaining. (One of `approved`, `incorrect`) |
| `verification` | object | yes | The Verification after this check. |
| `verification.approved_at` | string (date-time) or null | yes | Approval time (UTC); null unless approved. |
| `verification.channel` | string | yes | Delivery channel. (One of `whatsapp`) |
| `verification.check_attempts_remaining` | integer (int32) | yes | Wrong codes still allowed before the Verification fails; 0 when final. |
| `verification.code_length` | integer (int32) | yes | Digits in the code; resends keep it. |
| `verification.created_at` | string (date-time) | yes | Creation time (UTC). |
| `verification.delivery` | object | yes | Latest send attempt; always present. |
| `verification.delivery.accepted_at` | string (date-time) or null | yes | Provider acceptance time (UTC). |
| `verification.delivery.attempt` | integer (int32) | yes | Send number: 1 for the first send, +1 per resend. |
| `verification.delivery.delivered_at` | string (date-time) or null | yes | Delivery time reported by the provider (UTC). |
| `verification.delivery.error` | DeliveryErrorView or null | yes | Why the code did not arrive; null otherwise. |
| `verification.delivery.failed_at` | string (date-time) or null | yes | Failure time (UTC). |
| `verification.delivery.read_at` | string (date-time) or null | yes | Read time reported by the provider (UTC). |
| `verification.delivery.sent_at` | string (date-time) or null | yes | Sent time reported by the provider (UTC). |
| `verification.delivery.status` | string | yes | sending: being handed to the provider. accepted: the provider accepted it. sent: on its way. delivered: on the End customer's phone. read: opened. failed: not delivered (see error). undelivered: not delivered within the message TTL. unknown: the send was interrupted. (One of `sending`, `accepted`, `sent`, `delivered`, `read`, `failed`, `undelivered`, `unknown`) |
| `verification.expires_at` | string (date-time) | yes | The current code expires at this time (UTC); a resend resets it. |
| `verification.id` | string | yes | Verification ID. |
| `verification.language` | string | yes | Language the code is sent in (resends keep it): a WhatsApp template language code. |
| `verification.next_resend_at` | string (date-time) or null | yes | Earliest resend time (UTC); null when no resend remains or the Verification is final. |
| `verification.phone_number` | string | yes | End customer's phone number, E.164. |
| `verification.sender_id` | string | yes | Sender the code was sent from. |
| `verification.sends_remaining` | integer (int32) | yes | Resends still allowed; 0 when final. |
| `verification.status` | string | yes | pending: waiting for the code. approved: the correct code was checked (final). expired: the code expired unchecked (final). failed: too many wrong codes (final). canceled: superseded by a newer Verification for the same phone (final). (One of `pending`, `approved`, `expired`, `failed`, `canceled`) |
| `verification.status_reason` | string or null | yes | Why failed or canceled; null otherwise. (One of `max_attempts_reached`, `superseded`, `<nil>`) |
| `verification.updated_at` | string (date-time) | yes | Last change (UTC). |

