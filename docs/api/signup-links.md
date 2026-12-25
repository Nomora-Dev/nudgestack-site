# Signup links

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## Check Meta's marketing terms for opt-in links

`GET /v1/senders/{sender_id}/signup-terms` · operation `getSignupTerms` · scope `sources:read` · agent class R (read) · MCP tool `signup_terms_get`

Tells whether the Sender's WhatsApp account accepted Meta's marketing messages terms through NudgeStack, so a form knows whether to ask for accept_marketing_terms on the next signup link.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `signup_links_sender_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`SignupTermsView`](#signuptermsview).

## List opt-in links

`GET /v1/signup-links` · operation `listSignupLinks` · scope `sources:read` · agent class R (read) · MCP tool `signup_link_list`

Lists a Sender's signup links, newest first, each with its link and how many customers joined, with cursor pagination.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | yes | Sender whose signup links to list. (max length 64) |
| `status` | query | string | no | Only links in this status. (One of `creating`, `active`, `paused`, `failed`) |
| `include_failed` | query | boolean | no | Also list failed links. |

**Response 200**: a page of [`SignupLinkView`](#signuplinkview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create an opt-in link

`POST /v1/signup-links` · operation `createSignupLink` · scope `sources:write` · agent class W (write) · MCP tool `signup_link_create`

Creates a signup link (WhatsApp In-App Signup): a link that lets customers join your marketing list with explicit consent. Share the link anywhere (Instagram bio, website, SMS, printed QR code). The customer opens it on their phone: WhatsApp shows your invite text with a consent button and your privacy policy link. A tap joins them to your marketing list, WhatsApp sends your confirmation text (with the promo code), NudgeStack records an opt-in (opt_in.created) and an arrival (source signup_link). Find who joined through a link with GET /v1/opt-ins?signup_link_id=… and send them a campaign; customers who later chose "Stop offers" are skipped by campaigns automatically. The first link of a WhatsApp account needs Meta's marketing messages terms: read them and set accept_marketing_terms (signup_terms_not_accepted otherwise). WhatsApp cannot delete links; pause one to stop new joins. If WhatsApp does not answer in time the link is returned with status creating and settles within minutes (get it again).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `signup_link_limit_reached`, `signup_link_name_in_use`, `signup_links_channel_access_denied`, `signup_links_channel_error`, `signup_links_channel_rejected`, `signup_links_sender_unavailable`, `signup_links_unavailable`, `signup_terms_not_accepted`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `accept_marketing_terms` | boolean | no | Set to true once you have read and accept Meta's marketing messages terms (https://www.facebook.com/legal/ads-manager-marketing-messages-terms). Needed for the first signup link of a WhatsApp account (see GET /v1/senders/{sender_id}/signup-terms); NudgeStack records who accepted and when. Ignored once accepted. |
| `confirmation_text` | string | yes | Sent by WhatsApp after the customer joins; line breaks allowed. {{promo_code}} (the only placeholder) becomes promo_code. (min length 1; max length 300) |
| `invite_text` | string | yes | Shown above the consent button; line breaks allowed. (min length 1; max length 300) |
| `name` | string | yes | Your name for the link (customers do not see it); different from your other links on this Sender (case ignored). (min length 1; max length 100) |
| `privacy_policy_url` | string | yes | Your privacy policy (https), linked on the consent screen. Fixed once created: WhatsApp keeps the first value. (min length 9; max length 2048) |
| `promo_code` | string or null | no | Code sent with the confirmation: letters and digits. Once set it can be changed but not removed (WhatsApp). (min length 1; max length 50) |
| `sender_id` | string | yes | Sender (your WhatsApp number) the link opens. (max length 64) |
| `website_url` | string or null | no | Your website (https). Once set it can be changed but not removed (WhatsApp). (min length 9; max length 2048) |

Minimal example (required fields only):

```json
{
  "confirmation_text": "Welcome to the VIP list! Your code: {{promo_code}}",
  "invite_text": "Join our WhatsApp VIP list for early sale access and 10% off.",
  "name": "Instagram bio VIP list",
  "privacy_policy_url": "https://example.com/privacy",
  "sender_id": "snd_01jdz3k5f8e9t7q2w4r6y8u0p1"
}
```

**Response 201**: [`SignupLinkView`](#signuplinkview).

## Get an opt-in link

`GET /v1/signup-links/{signup_link_id}` · operation `getSignupLink` · scope `sources:read` · agent class R (read) · MCP tool `signup_link_get`

Returns a signup link with its link and how many customers joined.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `signup_link_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `signup_link_id` | path | string | yes | Signup link ID. (max length 64) |

**Response 200**: [`SignupLinkView`](#signuplinkview).

## Change an opt-in link

`PATCH /v1/signup-links/{signup_link_id}` · operation `updateSignupLink` · scope `sources:write` · agent class W (write) · MCP tool `signup_link_update`

Changes an active or paused signup link on WhatsApp first; the link itself stays the same. The privacy policy link is fixed, and a promo code or website can be changed but not removed (WhatsApp). If WhatsApp fails temporarily, send the same change again.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `signup_link_missing_at_channel`, `signup_link_name_in_use`, `signup_link_not_found`, `signup_link_state_conflict`, `signup_links_channel_access_denied`, `signup_links_channel_error`, `signup_links_channel_rejected`, `signup_links_sender_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `signup_link_id` | path | string | yes | Signup link ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `confirmation_text` | string | no | New confirmation text. (min length 1; max length 300) |
| `invite_text` | string | no | New invite text. (min length 1; max length 300) |
| `name` | string | no | New name. (min length 1; max length 100) |
| `promo_code` | string | no | New promo code (cannot be removed). (min length 1; max length 50) |
| `website_url` | string | no | New website (cannot be removed). (min length 9; max length 2048) |

**Response 200**: [`SignupLinkView`](#signuplinkview).

## Pause an opt-in link

`POST /v1/signup-links/{signup_link_id}/pause` · operation `pauseSignupLink` · scope `sources:write` · agent class W (write) · MCP tool `signup_link_pause`

Stops new joins: the link still opens, but WhatsApp does not let customers join. Earlier opt-ins stay. Pausing a paused link returns it unchanged.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `signup_link_missing_at_channel`, `signup_link_not_found`, `signup_link_state_conflict`, `signup_links_channel_access_denied`, `signup_links_channel_error`, `signup_links_channel_rejected`, `signup_links_sender_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `signup_link_id` | path | string | yes | Signup link ID. (max length 64) |

**Response 200**: [`SignupLinkView`](#signuplinkview).

## Resume an opt-in link

`POST /v1/signup-links/{signup_link_id}/resume` · operation `resumeSignupLink` · scope `sources:write` · agent class W (write) · MCP tool `signup_link_resume`

Lets customers join through a paused link again. Resuming an active link returns it unchanged.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `signup_link_missing_at_channel`, `signup_link_not_found`, `signup_link_state_conflict`, `signup_links_channel_access_denied`, `signup_links_channel_error`, `signup_links_channel_rejected`, `signup_links_sender_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `signup_link_id` | path | string | yes | Signup link ID. (max length 64) |

**Response 200**: [`SignupLinkView`](#signuplinkview).

## Objects

### SignupTermsView

| Field | Type | Required | Description |
|---|---|---|---|
| `accepted` | boolean | yes | Whether the Sender's WhatsApp account accepted Meta's marketing messages terms through NudgeStack. False: the next signup link needs accept_marketing_terms (unless accepted elsewhere, which NudgeStack learns on the next create). |
| `accepted_at` | string (date-time) or null | yes | When (UTC); null if not accepted. Who accepted is in your audit log (signup_terms.accepted). |
| `sender_id` | string | yes | Sender asked about. |
| `terms_url` | string | yes | Meta's marketing messages terms. |

### SignupLinkView

| Field | Type | Required | Description |
|---|---|---|---|
| `confirmation_text` | string | yes | WhatsApp sends it after the customer joins; {{promo_code}} becomes the code. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `failure_reason` | string or null | yes | Why the link failed; null otherwise. |
| `id` | string | yes | Signup link ID. |
| `invite_text` | string | yes | Shown above the consent button. |
| `name` | string | yes | Your name for the link; customers do not see it. |
| `opt_ins` | integer (int64) | yes | Customers who joined through the link (kept opt-ins; erased customers are not counted). |
| `privacy_policy_url` | string | yes | Your privacy policy, linked on the consent screen. Fixed once created. |
| `promo_code` | string or null | yes | Code sent with the confirmation; null for none. |
| `sender_id` | string | yes | Sender (your WhatsApp number) the link opens. |
| `signup_id` | string or null | yes | WhatsApp's ID for the link; null until active. |
| `status` | string | yes | creating: WhatsApp has not confirmed it yet (resolved within minutes). active: customers can join. paused: the link opens but nobody can join; resume it any time. failed: WhatsApp did not create it (see failure_reason; final). WhatsApp cannot delete links. (One of `creating`, `active`, `paused`, `failed`) |
| `updated_at` | string (date-time) | yes | Last change (UTC). |
| `url` | string or null | yes | The link to share; null until active. |
| `website_url` | string or null | yes | Your website, shown with the invite; null for none. |

