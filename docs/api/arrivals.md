# Arrivals

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List arrivals

`GET /v1/arrivals` · operation `listArrivals` · scope `sources:read` · agent class R (read) · MCP tool `arrival_list`

Lists arrivals newest first, with cursor pagination: which customers came from which ad, post or link, and when. Filter by Sender, contact, conversation, source type, ad, the ad's reference parameter or time range. Each arrival names its contact and conversation, so this also finds the customers and chats of one source. A customer who clicks an ad again arrives again.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | no | Only arrivals at this Sender. (max length 64) |
| `contact_id` | query | string | no | Only this customer's arrivals. (max length 64) |
| `conversation_id` | query | string | no | Only arrivals in this conversation. (max length 64) |
| `source_type` | query | string | no | Only this source type. (One of `ad`, `post`, `link`, `signup_link`, `other`) |
| `link_id` | query | string | no | Only arrivals through this chat link (QR code or short link). (max length 64) |
| `signup_link_id` | query | string | no | Only arrivals through this signup link (opt-in link). (max length 64) |
| `ad_id` | query | string | no | Only arrivals from this ad or post (ad.source_id). (min length 1; max length 1024) |
| `ref` | query | string | no | Only arrivals whose ad carried this reference parameter (ad.ref). (min length 1; max length 1024) |
| `occurred_after` | query | string (date-time) | no | Only arrivals at or after this time (RFC 3339). |
| `occurred_before` | query | string (date-time) | no | Only arrivals before this time (RFC 3339). |

**Response 200**: a page of [`ArrivalView`](#arrivalview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Get an arrival

`GET /v1/arrivals/{arrival_id}` · operation `getArrival` · scope `sources:read` · agent class R (read) · MCP tool `arrival_get`

Returns one arrival: a time an End customer reached your Sender through a known source, with the ad or post details WhatsApp reported.

Error codes: `ambiguous_credentials`, `arrival_not_found`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `arrival_id` | path | string | yes | Arrival ID. (max length 64) |

**Response 200**: [`ArrivalView`](#arrivalview).

## Objects

### ArrivalView

| Field | Type | Required | Description |
|---|---|---|---|
| `ad` | Referral or null | yes | The ad or post as WhatsApp reported it, including click_id for conversion reporting; null for your own links. |
| `ad.body` | string | no | Ad text. (max length 1024) |
| `ad.click_id` | string | no | Click ID for conversion reporting (WhatsApp ctwa_clid). (max length 1024) |
| `ad.headline` | string | no | Ad headline. (max length 1024) |
| `ad.image_url` | string | no | Ad image link. (max length 1024) |
| `ad.media_type` | string | no | image or video. (max length 1024) |
| `ad.ref` | string | no | Your own reference parameter on the ad. (max length 1024) |
| `ad.source_id` | string | no | ID of the ad or post. (max length 1024) |
| `ad.source_type` | string | no | ad or post. (max length 1024) |
| `ad.source_url` | string | no | Link of the ad or post. (max length 1024) |
| `ad.thumbnail_url` | string | no | Ad video thumbnail link. (max length 1024) |
| `ad.video_url` | string | no | Ad video link. (max length 1024) |
| `channel` | string | yes | Channel. (One of `whatsapp`) |
| `contact` | object | yes | The End customer. |
| `contact.id` | string | yes | Contact ID. |
| `contact.phone_number` | string or null | yes | Customer's phone number, E.164; null when the channel has not shared it. |
| `contact.profile_name` | string or null | yes | Name the customer set in the app. |
| `contact.user_id` | string or null | yes | Customer's user ID on the channel. |
| `contact.username` | string or null | yes | Customer's username, if set. |
| `conversation_id` | string | yes | Conversation the customer arrived in. |
| `created_at` | string (date-time) | yes | When NudgeStack recorded it (UTC). |
| `id` | string | yes | Arrival ID. |
| `link_id` | string or null | yes | Chat link (QR code or short link) the customer came through, for source_type link; null otherwise. |
| `message_id` | string or null | yes | Customer message that carried the source; null after that message passed its retention period. |
| `occurred_at` | string (date-time) | yes | When the customer arrived: their message's send time (UTC). |
| `sender_id` | string | yes | Sender (your number) the customer reached. |
| `signup_link_id` | string or null | yes | Signup link (opt-in link) the customer joined through, for source_type signup_link; null otherwise, and for a link made outside NudgeStack. |
| `source_type` | string | yes | What brought the customer: ad (Click-to-WhatsApp ad), post (Facebook or Instagram post), link (your QR code or short link), signup_link (your opt-in link), other (a referral WhatsApp named differently). New values may be added: treat unknown ones as other. (One of `ad`, `post`, `link`, `signup_link`, `other`) |

