# Quick replies

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List quick replies

`GET /v1/quick-replies` · operation `listQuickReplies` · scope `conversations:read` · agent class R (read) · MCP tool `quick_reply_list`

Lists your Business's quick replies (saved answers the whole team shares), ordered by shortcut, with cursor pagination. `q` searches shortcut, title and text.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `q` | query | string | no | Only quick replies whose shortcut, title or text contains this, case-insensitive. (max length 100) |

**Response 200**: a page of [`TeamQuickReplyView`](#teamquickreplyview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Add a quick reply

`POST /v1/quick-replies` · operation `createQuickReply` · scope `conversations:write` · agent class W (write) · MCP tool `quick_reply_create`

Adds a saved answer the whole team can insert in the composer by typing "/" and its shortcut. `{{name}}` in the text becomes the customer's WhatsApp profile name (renderQuickReply); any other `{{…}}` is refused so a typo never reaches a customer.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `quick_reply_limit_reached`, `quick_reply_shortcut_taken`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `shortcut` | string | yes | What agents type after "/": lower-case letters, digits, _ and -; unique in your Business. (min length 1; max length 32) |
| `text` | string | yes | The message. {{name}} becomes the customer's WhatsApp profile name; no other variable exists yet, and any other {{…}} is refused. (min length 1; max length 4096) |
| `title` | string | no | Optional label shown in the picker. (min length 1; max length 60) |

Minimal example (required fields only):

```json
{
  "shortcut": "hours",
  "text": "Hi {{name}}, we are open 9 am to 7 pm, Monday to Saturday."
}
```

**Response 201**: [`TeamQuickReplyView`](#teamquickreplyview).

## Get a quick reply

`GET /v1/quick-replies/{quick_reply_id}` · operation `getQuickReply` · scope `conversations:read` · agent class R (read) · MCP tool `quick_reply_get`

Returns one quick reply.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `quick_reply_not_found`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `quick_reply_id` | path | string | yes | Quick reply ID. (max length 64) |

**Response 200**: [`TeamQuickReplyView`](#teamquickreplyview).

## Change a quick reply

`PATCH /v1/quick-replies/{quick_reply_id}` · operation `updateQuickReply` · scope `conversations:write` · agent class W (write) · MCP tool `quick_reply_update`

Changes the fields given; the others stay. An empty `title` removes the title. A change that leaves everything as it was emits no Event.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `quick_reply_not_found`, `quick_reply_shortcut_taken`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `quick_reply_id` | path | string | yes | Quick reply ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `shortcut` | string | no | New shortcut. (min length 1; max length 32) |
| `text` | string | no | New message (same rules as on create). (min length 1; max length 4096) |
| `title` | string | no | New label; an empty string removes it. (max length 60) |

**Response 200**: [`TeamQuickReplyView`](#teamquickreplyview).

## Delete a quick reply

`DELETE /v1/quick-replies/{quick_reply_id}` · operation `deleteQuickReply` · scope `conversations:write` · agent class W (write) · MCP tool `quick_reply_delete`

Deletes a quick reply for the whole team and returns it as it was. Messages already sent with it stay.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `quick_reply_not_found`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `quick_reply_id` | path | string | yes | Quick reply ID. (max length 64) |

**Response 200**: [`TeamQuickReplyView`](#teamquickreplyview).

## Fill a quick reply for a conversation

`GET /v1/quick-replies/{quick_reply_id}/rendered` · operation `renderQuickReply` · scope `conversations:read` · agent class R (read) · MCP tool `quick_reply_render`

Returns the quick reply's text with its variables filled for one conversation's customer, ready to send as a text reply. A variable with no value (a customer without a WhatsApp profile name) stays in the text and is listed in `unfilled_variables`.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `quick_reply_not_found`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `quick_reply_id` | path | string | yes | Quick reply ID. (max length 64) |
| `conversation_id` | query | string | yes | Conversation whose customer fills the variables. (max length 64) |

**Response 200**: [`RenderedQuickReplyView`](#renderedquickreplyview).

## Objects

### TeamQuickReplyView

| Field | Type | Required | Description |
|---|---|---|---|
| `created_at` | string (date-time) | yes | When it was added (UTC). |
| `created_by` | object | yes | Who added it. |
| `created_by.id` | string | yes | Membership ID (mbr_) or API key ID (key_). |
| `created_by.name` | string | yes | The member's or API key's name; empty if it can no longer be found. |
| `created_by.type` | string | yes | A member (portal) or an API key. (One of `member`, `api_key`) |
| `id` | string | yes | Quick reply ID. |
| `shortcut` | string | yes | What agents type after "/" in the composer; unique in your Business. |
| `text` | string | yes | The message, with variables as {{name}}. |
| `title` | string or null | yes | Optional label shown in the picker. |
| `updated_at` | string (date-time) | yes | When it was changed last (UTC). |
| `updated_by` | object | yes | Who changed it last (the creator until then). |
| `updated_by.id` | string | yes | Membership ID (mbr_) or API key ID (key_). |
| `updated_by.name` | string | yes | The member's or API key's name; empty if it can no longer be found. |
| `updated_by.type` | string | yes | A member (portal) or an API key. (One of `member`, `api_key`) |
| `variables` | array of string | yes | Variables the text uses, in order of first use. name: the customer's WhatsApp profile name. |

### RenderedQuickReplyView

| Field | Type | Required | Description |
|---|---|---|---|
| `text` | string | yes | The message for this customer; variables without a value stay as {{…}}. |
| `unfilled_variables` | array of string | yes | Variables with no value for this customer (e.g. name when they have no profile name): ask the agent before sending. |

