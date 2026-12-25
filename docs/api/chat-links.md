# Chat links

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List QR codes and short links

`GET /v1/chat-links` · operation `listChatLinks` · scope `sources:read` · agent class R (read) · MCP tool `chat_link_list`

Lists a Sender's chat links, newest first, with chat counts and cursor pagination.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | yes | Sender whose links to list. (max length 64) |
| `include_inactive` | query | boolean | no | Also list failed and deleted links. |

**Response 200**: a page of [`ChatLinkView`](#chatlinkview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create a QR code and short link

`POST /v1/chat-links` · operation `createChatLink` · scope `sources:write` · agent class W (write) · MCP tool `chat_link_create`

Creates a WhatsApp short link and its QR code on a Sender. Opening the link or scanning the code starts a chat with your number, with prefilled_message ready-typed: print it on posters, table cards or packaging, or share the link. Download the QR code in any format and size with getChatLinkQRImage. WhatsApp gives no scan counts, so a customer message equal to prefilled_message (case and spacing ignored) counts as a chat through this link: it becomes an arrival with source_type link. If WhatsApp does not answer in time the link is returned with status creating and settles within minutes (get it again).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `chat_link_limit_reached`, `chat_link_message_in_use`, `chat_links_channel_access_denied`, `chat_links_channel_error`, `chat_links_channel_rejected`, `chat_links_sender_unavailable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | Your label, e.g. where the QR code goes. (min length 1; max length 100) |
| `prefilled_message` | string | yes | Message ready-typed in the customer's chat (WhatsApp limit 140 characters). Must differ from your other live links on this Sender (case and spacing ignored): NudgeStack counts a customer message equal to it as a chat through this link, so make it distinctive, e.g. name the place. Very short messages are accepted with attribution_warning short_message. (min length 1; max length 140) |
| `sender_id` | string | yes | Sender (your WhatsApp number) the link opens a chat with. (max length 64) |

Minimal example (required fields only):

```json
{
  "name": "Andheri counter",
  "prefilled_message": "Hi, I want to order (Andheri counter)",
  "sender_id": "snd_01jdz3k5f8e9t7q2w4r6y8u0p1"
}
```

**Response 201**: [`ChatLinkView`](#chatlinkview).

## Get a QR code and short link

`GET /v1/chat-links/{chat_link_id}` · operation `getChatLink` · scope `sources:read` · agent class R (read) · MCP tool `chat_link_get`

Returns a chat link with its chat count.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `chat_link_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `chat_link_id` | path | string | yes | Chat link ID. (max length 64) |

**Response 200**: [`ChatLinkView`](#chatlinkview).

## Rename a link or change its message

`PATCH /v1/chat-links/{chat_link_id}` · operation `updateChatLink` · scope `sources:write` · agent class W (write) · MCP tool `chat_link_update`

Changes an active link's name and / or ready-typed message. A new message is changed on WhatsApp first: the link and the printed QR code stay the same, customers see the new text, and chats are counted by the new text from then on. If WhatsApp fails temporarily, send the same change again.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `chat_link_message_in_use`, `chat_link_not_found`, `chat_link_state_conflict`, `chat_links_channel_access_denied`, `chat_links_channel_error`, `chat_links_channel_rejected`, `chat_links_sender_unavailable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `chat_link_id` | path | string | yes | Chat link ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | no | New label. (min length 1; max length 100) |
| `prefilled_message` | string | no | New ready-typed message. The link and printed QR code stay the same; customers see the new text. (min length 1; max length 140) |

**Response 200**: [`ChatLinkView`](#chatlinkview).

## Delete a QR code and short link

`DELETE /v1/chat-links/{chat_link_id}` · operation `deleteChatLink` · scope `sources:write` · agent class A (write; may wait for a person's approval) · MCP tool `chat_link_delete`

Deletes an active link on WhatsApp (final): customers who open it or scan the printed code are told it expired. Its chat count and arrivals stay. Deleting a deleted link returns it unchanged.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `chat_link_not_found`, `chat_link_state_conflict`, `chat_links_channel_access_denied`, `chat_links_channel_error`, `chat_links_channel_rejected`, `chat_links_sender_unavailable`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `chat_link_id` | path | string | yes | Chat link ID. (max length 64) |

**Response 200**: [`ChatLinkView`](#chatlinkview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Download a link's QR code

`GET /v1/chat-links/{chat_link_id}/qr-image` · operation `getChatLinkQRImage` · scope `sources:read` · agent class R (read) · MCP tool `chat_link_qr`

Returns an active link's QR code (base64 in data) in the format and size you ask for. The code encodes the link's url, so it never changes when you edit the message: print it once. Draw it again whenever you need another size.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `chat_link_not_found`, `chat_link_state_conflict`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `chat_link_id` | path | string | yes | Chat link ID. (max length 64) |
| `format` | query | string | yes | png for documents and print shops; svg scales to any size without loss. (One of `png`, `svg`) |
| `size` | query | integer (int64) | no | Width and height in pixels; the code is square, with the white border scanners need. Omit for 1024. (min 128; max 4096) |

**Response 200**: [`QRImageView`](#qrimageview).

## Objects

### ChatLinkView

| Field | Type | Required | Description |
|---|---|---|---|
| `attribution_warning` | string or null | yes | Why chat_count may be too high; null when there is no known reason. short_message: the ready-typed message is so short (e.g. "Hi there") that customers who type it on their own are counted too; make it longer and distinctive, e.g. name the place. More values may be added. |
| `chat_count` | integer (int64) | yes | Customer messages that matched the ready-typed message (case and spacing ignored), within the arrival retention period. Best effort: a customer can edit the text before sending. Details: listArrivals with link_id. |
| `code` | string or null | yes | WhatsApp's code for the link; null until active. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `deleted_at` | string (date-time) or null | yes | Deletion time (UTC); null unless deleted. |
| `failure_reason` | string or null | yes | Why the link failed; null otherwise. |
| `id` | string | yes | Chat link ID. |
| `name` | string | yes | Your label, e.g. where the QR code is placed. |
| `prefilled_message` | string | yes | Message ready-typed in the customer's chat when they open the link; as WhatsApp stored it. |
| `sender_id` | string | yes | Sender (your WhatsApp number) the link opens a chat with. |
| `status` | string | yes | creating: WhatsApp has not confirmed it yet (resolved within minutes). active: works. failed: WhatsApp did not create it (see failure_reason; final). deleted: you deleted it; the link now tells customers it expired (final). (One of `creating`, `active`, `failed`, `deleted`) |
| `updated_at` | string (date-time) | yes | Last change (UTC). |
| `url` | string or null | yes | The short link to share (wa.me); the QR code encodes it. Null until active. |

### ApprovalRequestView

| Field | Type | Required | Description |
|---|---|---|---|
| `created_at` | string (date-time) | yes | When it was asked (UTC). |
| `decided_at` | string (date-time) or null | yes | When a person approved or rejected it; null otherwise. |
| `decided_by_membership_id` | string or null | yes | Member who decided; null otherwise. |
| `error` | ApprovalErrorView or null | yes | Why it failed; null unless status is failed. |
| `error.code` | string | yes | Stable error code, as the operation itself would return it (see the error catalogue), or approval_execution_gave_up. |
| `error.detail` | string | yes | What went wrong. |
| `expires_at` | string (date-time) | yes | A pending request expires at this time (UTC) unless decided. |
| `finished_at` | string (date-time) or null | yes | When it reached a final status; null while pending or approved. |
| `id` | string | yes | Approval request ID. |
| `note` | string or null | yes | The decider's note, e.g. why it was rejected; null when none. |
| `operation_id` | string | yes | The operation that waits. Extensible: handle unknown operations. |
| `portal_url` | string (uri) | yes | Portal page where a person approves or rejects it. Hand it to a person; an API key can never approve. |
| `preview` | object | yes | Details for the approver, counted when the request was made. Everything is checked again when it runs. |
| `preview.amount` | string or null | yes | Money the action asks for or gives back, in currency. If it would differ when it runs, the request fails and must be made again. |
| `preview.campaign_id` | string or null | yes | Campaign involved (cmp_ ID). |
| `preview.campaign_name` | string or null | yes | Its label. |
| `preview.campaign_updated_at` | string (date-time) or null | yes | Last change of the draft campaign when approval was asked; if it changes before the approval, the request fails and must be made again. |
| `preview.catalog_id` | string or null | yes | Product catalog involved. |
| `preview.contact_id` | string or null | yes | Contact involved (ctc_ ID). |
| `preview.contact_phone_masked` | string or null | yes | The contact's number with the middle digits hidden. |
| `preview.currency` | string or null | yes | Currency of amount. |
| `preview.deleted_product_count` | integer (int64) or null | yes | Products the action deletes. (min 0) |
| `preview.file_name` | string or null | yes | File the action reads (contact import). |
| `preview.invalid_count` | integer (int64) or null | yes | Rows refused by the checks (bad numbers, duplicates): never stored. (min 0) |
| `preview.language` | string or null | yes | Template language the action uses. |
| `preview.order_id` | string or null | yes | Order involved (ord_ ID). |
| `preview.payment_request_id` | string or null | yes | Payment request involved (prq_ ID). |
| `preview.product_count` | integer (int64) or null | yes | Products the action changes, those deleted included. (min 0) |
| `preview.recipient_count` | integer (int64) or null | yes | End customers who would be messaged (checks passed, offers not stopped), as counted when the request was made. (min 0) |
| `preview.reference` | string or null | yes | Your reference of the payment. |
| `preview.row_count` | integer (int64) or null | yes | Data rows in that file, those in invalid_count included. (min 0) |
| `preview.scheduled_at` | string (date-time) or null | yes | Campaign start; null = as soon as approved. |
| `preview.sender_id` | string or null | yes | Sender that would send (snd_ ID). |
| `preview.skipped_count` | integer (int64) or null | yes | Customers who stopped offers: stored as skipped, not messaged. (min 0) |
| `preview.template_id` | string or null | yes | Template involved (tpl_ ID). |
| `preview.template_name` | string or null | yes | Its name. |
| `requested_by` | object | yes | Who asked. |
| `requested_by.api_key_id` | string or null | yes | API key that made the request; it runs as this key once approved. Null for an AI app connection. |
| `requested_by.name` | string | yes | The key's label, or the connected app's name. |
| `requested_by.oauth_grant_id` | string or null | yes | AI app connection that made the request; it runs as this connection once approved. Null for an API key. |
| `requested_by.type` | string | yes | Credential type: api_key, or oauth_grant (an AI app a member connected over OAuth). (One of `api_key`, `oauth_grant`) |
| `requested_by.via` | string | yes | How it asked: rest (the HTTP API or SDK) or mcp (an AI app through the MCP server). (One of `rest`, `mcp`) |
| `result` | ApprovalResultView or null | yes | Outcome of the run; null until it ran. |
| `result.http_status` | integer (int64) | yes | HTTP status the operation answered. (min 200; max 599) |
| `result.resource_id` | string or null | yes | ID of the resource the operation created or changed (template, campaign, contact); null when it names none. Read it with its own GET operation. |
| `status` | string | yes | pending: waits for a person. approved: approved, running or retried after a temporary failure. rejected / expired: never ran. executed: ran successfully (see result). failed: ran and was refused, or gave up (see error). Final: rejected, expired, executed, failed. (One of `pending`, `approved`, `rejected`, `expired`, `executed`, `failed`) |
| `summary` | string | yes | One sentence saying what will happen and to how many customers. |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

### QRImageView

| Field | Type | Required | Description |
|---|---|---|---|
| `content_type` | string | yes | Media type of the decoded data. (One of `image/png`, `image/svg+xml`) |
| `data` | string | yes | The image, base64-encoded; decode it and save as a .png or .svg file. |
| `format` | string | yes | Image format. (One of `png`, `svg`) |
| `size_px` | integer (int64) | yes | Width and height of the image in pixels (the size asked for). |

