# Usernames

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## Get the Sender's username

`GET /v1/senders/{sender_id}/username` · operation `getSenderUsername` · scope `business:read` · agent class R (read) · MCP tool `sender_username_get`

Reads the WhatsApp username of the Sender's number live from WhatsApp. A WhatsApp username lets customers find your business by searching its exact name in WhatsApp, without saving your number (your number stays visible on your profile). WhatsApp is turning usernames on country by country: until it reaches your customers' country, an accepted username is reserved (yours, not yet shown). Each number has one username; WhatsApp allows 2 changes in any 14 days (10 while reserved).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `username_channel_access_denied`, `username_channel_error`, `username_sender_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`UsernameView`](#usernameview).

## Set the Sender's username

`PUT /v1/senders/{sender_id}/username` · operation `setSenderUsername` · scope `senders:write` · agent class A (write; may wait for a person's approval) · MCP tool `sender_username_set`

Claims or changes the WhatsApp username of the Sender's number. Asking for the username it already has changes nothing. The answer's status is reserved until usernames launch in your customers' country, then approved (sender.username_changed). Usernames from getSenderUsernameSuggestions are the easiest to get. A WhatsApp username lets customers find your business by searching its exact name in WhatsApp, without saving your number (your number stays visible on your profile). WhatsApp is turning usernames on country by country: until it reaches your customers' country, an accepted username is reserved (yours, not yet shown). Each number has one username; WhatsApp allows 2 changes in any 14 days (10 while reserved).

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `username_change_limit_reached`, `username_channel_access_denied`, `username_channel_error`, `username_channel_rejected`, `username_link_required`, `username_managed_in_business_app`, `username_not_available`, `username_not_eligible`, `username_on_other_number`, `username_other_reserved`, `username_sender_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `transfer` | boolean | no | Move the username from another WhatsApp number in your Meta business portfolio to this Sender (that number loses it). Needed after username_on_other_number. |
| `username` | string | yes | The username: 3-35 English letters, digits, periods and underscores, with at least one letter; no period at the start or end or two in a row; not starting with www. or ending in a domain (.com, .net, …). Case is ignored when WhatsApp compares usernames; periods and underscores are not. (min length 3; max length 35) |

Minimal example (required fields only):

```json
{
  "username": "chaipoint"
}
```

**Response 200**: [`UsernameView`](#usernameview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Delete the Sender's username

`DELETE /v1/senders/{sender_id}/username` · operation `deleteSenderUsername` · scope `senders:write` · agent class A (write; may wait for a person's approval) · MCP tool `sender_username_delete`

Removes the WhatsApp username from the Sender's number; customers can no longer find it by that name. Deleting does not reset WhatsApp's change limit. A number without a username is returned unchanged.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `username_channel_access_denied`, `username_channel_error`, `username_channel_rejected`, `username_managed_in_business_app`, `username_sender_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`UsernameView`](#usernameview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## List usernames reserved for you

`GET /v1/senders/{sender_id}/username-suggestions` · operation `getSenderUsernameSuggestions` · scope `business:read` · agent class R (read) · MCP tool `sender_username_suggestion_list`

Lists usernames WhatsApp holds for your business (for example your brand name, held for its owner), read live. Claim one with setSenderUsername.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `username_channel_access_denied`, `username_channel_error`, `username_sender_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`UsernameSuggestionsView`](#usernamesuggestionsview).

## Objects

### UsernameView

| Field | Type | Required | Description |
|---|---|---|---|
| `changed_at` | string (date-time) | yes | When the username or its status last changed, as far as NudgeStack knows (UTC). |
| `checked_at` | string (date-time) | yes | When NudgeStack last confirmed this with WhatsApp (UTC). |
| `revoked_at` | string (date-time) or null | yes | When WhatsApp last took a username back from this number (removed it, or replaced it with a generated one); null otherwise. Cleared when you set a new one. |
| `sender_id` | string | yes | Sender (WhatsApp number) the username belongs to. |
| `status` | string | yes | none: no username. reserved: WhatsApp accepted it for this number but does not show it yet (usernames have not launched in the country); it turns approved by itself. approved: customers can find you by searching it. Extensible: treat unknown values as not visible. (One of `none`, `reserved`, `approved`) |
| `username` | string or null | yes | The username; null when the number has none. |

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

### UsernameSuggestionsView

| Field | Type | Required | Description |
|---|---|---|---|
| `data` | array of string | yes | Usernames WhatsApp reserved for your business (for example your brand name); they have a higher chance of approval. Empty when there are none. |
| `sender_id` | string | yes | Sender asked about. |

