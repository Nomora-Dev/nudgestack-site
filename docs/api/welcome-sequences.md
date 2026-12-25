# Welcome sequences

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List ad greetings

`GET /v1/welcome-sequences` · operation `listWelcomeSequences` · scope `auto_replies:read` · agent class R (read) · MCP tool `welcome_sequence_list`

Lists a Sender's welcome sequences, newest first, with whether an ad uses each (read from WhatsApp now), and cursor pagination.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | yes | Sender whose welcome sequences to list. (max length 64) |
| `include_inactive` | query | boolean | no | Also list failed and deleted sequences. |

**Response 200**: a page of [`WelcomeSequenceView`](#welcomesequenceview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create an ad greeting

`POST /v1/welcome-sequences` · operation `createWelcomeSequence` · scope `auto_replies:write` · agent class W (write) · MCP tool `welcome_sequence_create`

Creates a welcome sequence: the greeting WhatsApp shows when a customer taps your Click-to-WhatsApp ad, with exactly one reply option: a ready-typed reply or up to four quick-reply buttons. WhatsApp shows it, not NudgeStack. To use it in an ad: in Ads Manager, create or edit a Click-to-WhatsApp ad; in the ad's Message template section choose Partner app, pick NudgeStack in the Partner app list, pick the sequence by name under Message sequence, preview and save. Advertisers using the Marketing API set the sequence_id as asset_feed_spec.additional_data.partner_app_welcome_message_flow_id on the ad creative. When a customer arrives from an ad, your welcome auto-reply rule stays silent (the ad greeted them already; auto_reply_reason ad_greeting); keyword rules still answer quick-reply taps. If WhatsApp does not answer in time the sequence is returned with status creating and settles within minutes (get it again).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`, `welcome_sequence_limit_reached`, `welcome_sequence_name_in_use`, `welcome_sequences_channel_access_denied`, `welcome_sequences_channel_error`, `welcome_sequences_channel_rejected`, `welcome_sequences_sender_unavailable`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `greeting` | object | yes | What the customer sees after tapping the ad. |
| `greeting.prefilled_message` | string or null | no | Reply ready-typed in the customer's message box (one line). Provide this or quick_replies, exactly one. (min length 1; max length 80) |
| `greeting.quick_replies` | array of QuickReplyView or null | no | Up to four quick-reply buttons with different titles, in display order. Provide these or prefilled_message, exactly one. (max items 4) |
| `greeting.quick_replies[].title` | string | yes | Button text; tapping it sends this text to you as the customer's message, so a keyword auto-reply rule can answer it. (min length 1; max length 80) |
| `greeting.text` | string | yes | Greeting shown in the chat after the ad tap; line breaks allowed. (min length 1; max length 500) |
| `name` | string | yes | Name Ads Manager lists under Message sequence; different from your other live sequences on this Sender (case ignored). (min length 1; max length 100) |
| `sender_id` | string | yes | Sender (your WhatsApp number) whose ads use the sequence. (max length 64) |

Minimal example (required fields only):

```json
{
  "greeting": {
    "text": "Hi! Interested in 2BHK flats at Hinjewadi? Tap a question below."
  },
  "name": "2BHK Hinjewadi ad",
  "sender_id": "snd_01jdz3k5f8e9t7q2w4r6y8u0p1"
}
```

**Response 201**: [`WelcomeSequenceView`](#welcomesequenceview).

## Get an ad greeting

`GET /v1/welcome-sequences/{welcome_sequence_id}` · operation `getWelcomeSequence` · scope `auto_replies:read` · agent class R (read) · MCP tool `welcome_sequence_get`

Returns a welcome sequence with whether an ad uses it (read from WhatsApp now).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `welcome_sequence_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `welcome_sequence_id` | path | string | yes | Welcome sequence ID. (max length 64) |

**Response 200**: [`WelcomeSequenceView`](#welcomesequenceview).

## Change an ad greeting

`PATCH /v1/welcome-sequences/{welcome_sequence_id}` · operation `updateWelcomeSequence` · scope `auto_replies:write` · agent class W (write) · MCP tool `welcome_sequence_update`

Renames an active welcome sequence and / or replaces its greeting, on WhatsApp first. WhatsApp does not allow changes while an active ad uses the sequence (welcome_sequence_in_use_by_ad): pause the ad or pick another sequence for it in Ads Manager first, or create a new sequence for the next ad. If WhatsApp fails temporarily, send the same change again.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `welcome_sequence_in_use_by_ad`, `welcome_sequence_missing_at_channel`, `welcome_sequence_name_in_use`, `welcome_sequence_not_found`, `welcome_sequence_state_conflict`, `welcome_sequences_channel_access_denied`, `welcome_sequences_channel_error`, `welcome_sequences_channel_rejected`, `welcome_sequences_sender_unavailable`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `welcome_sequence_id` | path | string | yes | Welcome sequence ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `greeting` | GreetingRequest or null | no | New greeting; replaces the whole greeting (fields left out are removed). |
| `greeting.prefilled_message` | string or null | no | Reply ready-typed in the customer's message box (one line). Provide this or quick_replies, exactly one. (min length 1; max length 80) |
| `greeting.quick_replies` | array of QuickReplyView or null | no | Up to four quick-reply buttons with different titles, in display order. Provide these or prefilled_message, exactly one. (max items 4) |
| `greeting.quick_replies[].title` | string | yes | Button text; tapping it sends this text to you as the customer's message, so a keyword auto-reply rule can answer it. (min length 1; max length 80) |
| `greeting.text` | string | yes | Greeting shown in the chat after the ad tap; line breaks allowed. (min length 1; max length 500) |
| `name` | string | no | New name. (min length 1; max length 100) |

**Response 200**: [`WelcomeSequenceView`](#welcomesequenceview).

## Delete an ad greeting

`DELETE /v1/welcome-sequences/{welcome_sequence_id}` · operation `deleteWelcomeSequence` · scope `auto_replies:write` · agent class W (write) · MCP tool `welcome_sequence_delete`

Deletes an active welcome sequence on WhatsApp (final). WhatsApp does not allow it while an active ad uses the sequence (welcome_sequence_in_use_by_ad). Deleting a deleted sequence returns it unchanged.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `welcome_sequence_in_use_by_ad`, `welcome_sequence_not_found`, `welcome_sequence_state_conflict`, `welcome_sequences_channel_access_denied`, `welcome_sequences_channel_error`, `welcome_sequences_channel_rejected`, `welcome_sequences_sender_unavailable`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `welcome_sequence_id` | path | string | yes | Welcome sequence ID. (max length 64) |

**Response 200**: [`WelcomeSequenceView`](#welcomesequenceview).

## Objects

### WelcomeSequenceView

| Field | Type | Required | Description |
|---|---|---|---|
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `deleted_at` | string (date-time) or null | yes | Deletion time (UTC); null unless deleted. |
| `failure_reason` | string or null | yes | Why the sequence failed; null otherwise. |
| `greeting` | object | yes | What the customer sees after tapping the ad. |
| `greeting.prefilled_message` | string or null | yes | Reply ready-typed in the customer's message box; null for none. |
| `greeting.quick_replies` | array of QuickReplyView | yes | Quick-reply buttons, in display order; empty for none. |
| `greeting.quick_replies[].title` | string | yes | Button text; tapping it sends this text to you as the customer's message, so a keyword auto-reply rule can answer it. (min length 1; max length 80) |
| `greeting.text` | string | yes | Greeting shown in the chat after the ad tap. |
| `id` | string | yes | Welcome sequence ID. |
| `in_use_by_ad` | boolean or null | yes | Whether an ad uses the sequence, read from WhatsApp now. While an active ad uses it, WhatsApp does not allow changing or deleting it (welcome_sequence_in_use_by_ad). Null when not active, or when WhatsApp could not be asked just now (read again). |
| `name` | string | yes | Name Ads Manager lists under Message sequence. |
| `sender_id` | string | yes | Sender (your WhatsApp number) whose ads use the sequence. WhatsApp keeps sequences on the number's WhatsApp account: ads of any number in that account can pick it. |
| `sequence_id` | string or null | yes | WhatsApp's ID for the sequence; null until active. Marketing API users set it as partner_app_welcome_message_flow_id. |
| `status` | string | yes | creating: WhatsApp has not confirmed it yet (resolved within minutes). active: ads can use it. failed: WhatsApp did not create it (see failure_reason; final). deleted: you deleted it (final). (One of `creating`, `active`, `failed`, `deleted`) |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

