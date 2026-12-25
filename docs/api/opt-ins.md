# Opt-ins

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List opt-ins

`GET /v1/opt-ins` · operation `listOptIns` · scope `sources:read` · agent class R (read) · MCP tool `opt_in_list`

Lists customers who joined through signup links, newest first: when, which link, which promo code (proof of consent). Filter by link to build a campaign audience; campaigns skip customers who later chose "Stop offers". Opt-ins are kept until the customer's contact is erased.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `signup_link_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | no | Only opt-ins at this Sender. (max length 64) |
| `signup_link_id` | query | string | no | Only opt-ins through this signup link (campaign audiences). (max length 64) |
| `phone_number` | query | string | no | Only this customer's opt-ins (E.164). (max length 16) |
| `user_id` | query | string | no | Only this customer's opt-ins (WhatsApp user ID). (max length 160) |
| `opted_in_after` | query | string (date-time) | no | Only opt-ins at or after this time (RFC 3339). |
| `opted_in_before` | query | string (date-time) | no | Only opt-ins before this time (RFC 3339). |

**Response 200**: a page of [`OptInView`](#optinview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Get an opt-in

`GET /v1/opt-ins/{opt_in_id}` · operation `getOptIn` · scope `sources:read` · agent class R (read) · MCP tool `opt_in_get`

Returns one opt-in: when the customer joined, through which link, with which promo code.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `opt_in_not_found`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `opt_in_id` | path | string | yes | Opt-in ID. (max length 64) |

**Response 200**: [`OptInView`](#optinview).

## Objects

### OptInView

| Field | Type | Required | Description |
|---|---|---|---|
| `channel` | string | yes | Channel the customer joined on. (One of `whatsapp`) |
| `created_at` | string (date-time) | yes | When NudgeStack recorded it (UTC). |
| `id` | string | yes | Opt-in ID. |
| `opted_in_at` | string (date-time) | yes | When the customer joined (UTC, WhatsApp's time). |
| `phone_number` | string or null | yes | Customer's number (E.164); null if WhatsApp sent only a user ID. |
| `promo_code` | string or null | yes | The link's promo code when the customer joined; null for none. |
| `sender_id` | string | yes | Sender (your number) the customer joined. |
| `signup_id` | string | yes | WhatsApp's ID for the link. |
| `signup_link_id` | string or null | yes | The signup link; null for a link made outside NudgeStack (signup_id names it). |
| `user_id` | string or null | yes | Customer's WhatsApp user ID for your Business; null if not sent. |

