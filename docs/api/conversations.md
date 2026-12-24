# Conversations

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List conversations

`GET /v1/conversations` · operation `listConversations` · scope `conversations:read` · agent class R (read) · MCP tool `conversation_list`

Lists conversations, newest first (by when the customer first wrote), with cursor pagination. Filter by Sender, contact, archived or unread. Keep an inbox current by polling with `updated_after` (every new message changes its conversation) or by subscribing to `conversation.message_received`.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | no | Only conversations with this Sender. (max length 64) |
| `contact_id` | query | string | no | Only conversations with this contact. (max length 64) |
| `archived` | query | string | no | true: only archived; false: only not archived; omit for both. (One of `true`, `false`) |
| `unread` | query | string | no | true: only with unread customer messages; false: only fully read; omit for both. (One of `true`, `false`) |
| `updated_after` | query | string (date-time) | no | Only conversations changed after this time (RFC 3339), including new messages: poll with the newest updated_at you saw. |

**Response 200**: a page of [`ConversationView`](#conversationview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Get a conversation

`GET /v1/conversations/{conversation_id}` · operation `getConversation` · scope `conversations:read` · agent class R (read) · MCP tool `conversation_get`

Returns one conversation: a Sender's chat with one End customer, with its unread count and reply window (free-form replies only within 24 hours of the customer's newest message).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |

**Response 200**: [`ConversationView`](#conversationview).

## Archive a conversation

`POST /v1/conversations/{conversation_id}/archive` · operation `archiveConversation` · scope `conversations:write` · agent class W (write) · MCP tool `conversation_archive`

Moves the conversation out of the main list (`archived=false`). A new customer message brings it back. Archiving an archived conversation changes nothing.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |

**Response 200**: [`ConversationView`](#conversationview).

## Block the customer

`POST /v1/conversations/{conversation_id}/block` · operation `blockConversation` · scope `conversations:write` · agent class W (write) · MCP tool `conversation_block`

Blocks the conversation's customer on its Sender's WhatsApp number: they can no longer message you or see you online, and you cannot message them. WhatsApp allows it only within 24 hours of the customer's newest message (`block_not_allowed`). Blocking a blocked customer changes nothing.

Error codes: `ambiguous_credentials`, `authentication_required`, `block_not_allowed`, `business_required`, `channel_error`, `conversation_not_found`, `conversation_sender_unavailable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |

**Response 200**: [`ConversationView`](#conversationview).

## List conversation messages

`GET /v1/conversations/{conversation_id}/messages` · operation `listConversationMessages` · scope `conversations:read` · agent class R (read) · MCP tool `conversation_message_list`

Lists a conversation's messages, newest first, with cursor pagination. Messages are kept 1 year from when they were sent (or your shorter retention setting). Poll with `updated_after` for new messages, edits, deletions and stored files.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |
| `updated_after` | query | string (date-time) | no | Only messages changed after this time (RFC 3339), including edits, deletions and stored files: poll with the newest updated_at you saw. |

**Response 200**: a page of [`ConversationMessageView`](#conversationmessageview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Reply in a conversation

`POST /v1/conversations/{conversation_id}/messages` · operation `sendConversationMessage` · scope `conversations:write` · agent class W (write) · MCP tool `conversation_reply`

Sends a message to the conversation's customer from its Sender: text, a file (uploaded with POST /v1/uploads, or by public link), a location, contact cards, an emoji reaction, or an interactive message (reply buttons, a list menu, a link button, a location or delivery address request); optionally quoting a message. Free-form replies are allowed only within 24 hours of the customer's newest message (`conversation_window_closed`). Returns 201 once WhatsApp accepted or refused it: check `status` and `delivery_error`; delivery updates follow (poll the message or subscribe to `conversation.message_updated`). Refused before sending (nothing sent, nothing stored): window closed, customer blocked (`conversation_blocked`), Sender unavailable. Replying does not mark the conversation read. Send an `Idempotency-Key` so a retried request never sends twice.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_blocked`, `conversation_not_found`, `conversation_sender_unavailable`, `conversation_window_closed`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `message_quota_exhausted`, `origin_not_allowed`, `permission_denied`, `plan_required`, `rate_limited`, `send_cap_reached`, `upload_already_used`, `upload_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `contacts` | array of SharedContact or null | no | Type contacts: contact cards; each needs name.formatted_name plus at least one of first_name, last_name, middle_name, prefix, suffix (WhatsApp refuses formatted_name alone). Add phones[].channel_user_id (the WhatsApp ID) so the card offers Message instead of Invite. (max items 100) |
| `contacts[].addresses` | array of ContactAddress or null | no | Postal addresses on the card. (max items 100) |
| `contacts[].addresses[].city` | string | no | City. (max length 1024) |
| `contacts[].addresses[].country` | string | no | Country. (max length 1024) |
| `contacts[].addresses[].country_code` | string | no | Country code. (max length 1024) |
| `contacts[].addresses[].state` | string | no | State. (max length 1024) |
| `contacts[].addresses[].street` | string | no | Street. (max length 1024) |
| `contacts[].addresses[].type` | string | no | Label, e.g. HOME. (max length 1024) |
| `contacts[].addresses[].zip` | string | no | Postal code. (max length 1024) |
| `contacts[].birthday` | string | no | Birthday as the customer's app gave it (usually YYYY-MM-DD). (max length 1024) |
| `contacts[].emails` | array of ContactEmail or null | no | Email addresses on the card. (max items 100) |
| `contacts[].emails[].email` | string | no | Email address. (max length 1024) |
| `contacts[].emails[].type` | string | no | Label, e.g. WORK. (max length 1024) |
| `contacts[].name` | ContactName or null | no | Name on the card. |
| `contacts[].name.first_name` | string | no | First name. (max length 1024) |
| `contacts[].name.formatted_name` | string | no | Full name. (max length 1024) |
| `contacts[].name.last_name` | string | no | Last name. (max length 1024) |
| `contacts[].name.middle_name` | string | no | Middle name. (max length 1024) |
| `contacts[].name.prefix` | string | no | Name prefix. (max length 1024) |
| `contacts[].name.suffix` | string | no | Name suffix. (max length 1024) |
| `contacts[].org` | ContactOrg or null | no | Organisation on the card. |
| `contacts[].org.company` | string | no | Company. (max length 1024) |
| `contacts[].org.department` | string | no | Department. (max length 1024) |
| `contacts[].org.title` | string | no | Job title. (max length 1024) |
| `contacts[].phones` | array of ContactPhone or null | no | Phone numbers on the card, as typed (not checked). (max items 100) |
| `contacts[].phones[].channel_user_id` | string | no | The number's account on the channel (WhatsApp ID), when it has one. (max length 1024) |
| `contacts[].phones[].phone` | string | no | Phone number as typed on the card. (max length 1024) |
| `contacts[].phones[].type` | string | no | Label, e.g. CELL, HOME. (max length 1024) |
| `contacts[].urls` | array of ContactURL or null | no | Web addresses on the card. (max items 100) |
| `contacts[].urls[].type` | string | no | Label, e.g. WORK. (max length 1024) |
| `contacts[].urls[].url` | string | no | Web address. (max length 1024) |
| `interactive` | InteractiveContent or null | no | Type interactive: buttons, a list, a link button, or a location / delivery address request. The customer's tap arrives as a message of type reply (buttons, list), location, or reply with kind form (address). |
| `interactive.address` | InteractiveAddressAction or null | no | Kind address_request: the form. |
| `interactive.address.country` | string | yes | Country of the address form; WhatsApp supports India only. (One of `IN`) |
| `interactive.address.values` | object | no | Prefill the form: name, phone_number, in_pin_code, house_number, floor_number, tower_number, building_name, address, landmark_area, city, state. |
| `interactive.body` | string | yes | Message text: up to 1,024 characters (4,096 for lists). (min length 1; max length 4096) |
| `interactive.buttons` | array of InteractiveButton or null | no | Kind buttons: 1–3 buttons. (max items 3) |
| `interactive.buttons[].id` | string | yes | Your ID for the button; a tap comes back as a reply with this id. (min length 1; max length 256) |
| `interactive.buttons[].title` | string | yes | Button text, up to 20 characters, unique within the message. (min length 1; max length 20) |
| `interactive.carousel` | InteractiveCarouselAction or null | no | Kind product_carousel: the cards. |
| `interactive.carousel.product_ids` | array of string or null | yes | 2–10 product IDs, one card each, in the order shown. (min items 2; max items 10) |
| `interactive.catalog` | InteractiveCatalogAction or null | no | Kind catalog: optional thumbnail. |
| `interactive.catalog.thumbnail_product_id` | string | no | Product whose picture is shown on the message; WhatsApp picks the first product if omitted. (min length 1; max length 100) |
| `interactive.footer` | string | no | Small text under the body, up to 60 characters (all kinds except location_request, address_request and product_carousel). (min length 1; max length 60) |
| `interactive.form` | InteractiveFormAction or null | no | Kind form: the form to open. |
| `interactive.form.button` | string | yes | Text of the button that opens the form, up to 30 characters. (min length 1; max length 30) |
| `interactive.form.data` | object | no | Values the opening screen receives (its data fields), e.g. a name to prefill; a non-empty JSON object, at most 4 KB. |
| `interactive.form.draft` | boolean | no | Send the form's draft to test it (the form must be a draft). Default false. |
| `interactive.form.flow_id` | string | yes | Form to open (published; or a draft with draft: true). It must live on this conversation's WhatsApp account. (min length 1; max length 64) |
| `interactive.form.open_with_live_data` | boolean | no | Open the form through its live data: your URL gives the first screen and its values (the form needs live_data; screen and data are then not allowed). Default false. |
| `interactive.form.reference` | string | no | Your ID for this send (e.g. a booking or lead ID); the answers carry it back. (min length 1; max length 128) |
| `interactive.form.screen` | string | no | Screen the form opens on (WhatsApp: it must be an entry screen); default the first screen. (min length 1; max length 100) |
| `interactive.header` | InteractiveHeader or null | no | Header: optional for buttons, list, link (text or file) and form (text only); a text header is required for product_list; not allowed for product, catalog and product_carousel. |
| `interactive.header.filename` | string | no | Type document: file name the customer sees. (min length 1; max length 240) |
| `interactive.header.link` | string | no | Types image, video, document: public HTTPS link WhatsApp downloads the file from. (min length 1; max length 2000) |
| `interactive.header.text` | string | no | Type text: the header, up to 60 characters. (min length 1; max length 60) |
| `interactive.header.type` | string | yes | text, or a file shown above the body (buttons and link only; lists take text). (One of `text`, `image`, `video`, `document`) |
| `interactive.kind` | string | yes | buttons: up to 3 reply buttons. list: a menu of up to 10 options. link: one button opening a web link. location_request: asks the customer to share a location. address_request: asks for a delivery address (India only). form: a button opening a form (WhatsApp Flow); the answers arrive as a reply (form) and as form answers (flow_response.received). product, product_list, catalog, product_carousel: products of the Sender's connected catalog (GET /v1/senders/{sender_id}/commerce); a cart arrives as an order, a question about a product as a message with product. (One of `buttons`, `list`, `link`, `location_request`, `address_request`, `form`, `product`, `product_list`, `catalog`, `product_carousel`) |
| `interactive.link` | InteractiveLinkAction or null | no | Kind link: the button. |
| `interactive.link.label` | string | yes | Button text, up to 20 characters. (min length 1; max length 20) |
| `interactive.link.url` | string | yes | HTTPS link the button opens. (min length 1; max length 2000) |
| `interactive.list` | InteractiveListAction or null | no | Kind list: the menu. |
| `interactive.list.button` | string | yes | Label of the button that opens the menu, up to 20 characters. (min length 1; max length 20) |
| `interactive.list.sections` | array of InteractiveListSection or null | yes | 1–10 sections; at most 10 options in all. (min items 1; max items 10) |
| `interactive.product` | InteractiveProductAction or null | no | Kind product: the product. |
| `interactive.product.product_id` | string | yes | The product's ID in your catalog (content ID / retailer ID in Commerce Manager). (min length 1; max length 100) |
| `interactive.products` | InteractiveProductsAction or null | no | Kind product_list: the products. |
| `interactive.products.sections` | array of InteractiveProductSection or null | yes | 1–10 sections; at most 30 products in all, each once. (min items 1; max items 10) |
| `location` | ReplyLocationInput or null | no | Type location. |
| `location.address` | string | no | Place address. (min length 1; max length 1024) |
| `location.latitude` | number (double) | yes | Latitude in degrees. (min -90; max 90) |
| `location.longitude` | number (double) | yes | Longitude in degrees. (min -180; max 180) |
| `location.name` | string | no | Place name. (min length 1; max length 1024) |
| `media` | ReplyMediaInput or ReplyUploadMediaInput or null | no | Types image, video, audio, document, sticker: a public link or an upload. |
| `reaction` | ReplyReactionInput or null | no | Type reaction: needs reply_to_message_id (a customer message under 30 days old). |
| `reaction.emoji` | string | yes | One emoji. (min length 1; max length 16) |
| `reply_to_message_id` | string | no | Message of this conversation to quote; for reactions, the customer message you react to. (max length 64) |
| `template` | TemplateReplyInput or null | no | Type template: an approved template, allowed any time (also after the 24-hour window closed). Same fields as POST /v1/messages; the Sender and the customer come from the conversation. |
| `template.coupon_code` | string | no | Required when the template has a copy-code button. (max length 20) |
| `template.language` | string | no | Template language; required when the template has several. |
| `template.location` | ReplyLocationInput or null | no | Required when the template has a location header. |
| `template.location.address` | string | no | Place address. (min length 1; max length 1024) |
| `template.location.latitude` | number (double) | yes | Latitude in degrees. (min -90; max 90) |
| `template.location.longitude` | number (double) | yes | Longitude in degrees. (min -180; max 180) |
| `template.location.name` | string | no | Place name. (min length 1; max length 1024) |
| `template.media` | TemplateReplyMedia or null | no | Required when the template has an image, video or document header. |
| `template.media.filename` | string | no | File name shown for documents. (min length 1; max length 240) |
| `template.media.url` | string | yes | Public HTTPS link Meta downloads the header file from. (min length 1; max length 2000) |
| `template.template_id` | string | no | Template (tpl_ ID). Give template_id or template_name. (max length 64) |
| `template.template_name` | string | no | Template, by name. Give template_id or template_name. (max length 512) |
| `template.variables` | object | no | A value for every variable of the template language, by name. |
| `text` | ReplyTextInput or null | no | Type text. |
| `text.body` | string | yes | The text, up to 4,096 characters. (min length 1; max length 4096) |
| `text.preview_url` | boolean | no | Ask WhatsApp to show a preview of the first link in the text. |
| `type` | string | yes | What to send; give the field of the same name (image, video, audio, document, sticker: media). Extensible: more types are added later. (One of `text`, `image`, `video`, `audio`, `document`, `sticker`, `location`, `contacts`, `reaction`, `interactive`, `template`) |

Minimal example (required fields only):

```json
{
  "type": "text"
}
```

**Response 201**: [`ConversationMessageView`](#conversationmessageview).

## Get a conversation message

`GET /v1/conversations/{conversation_id}/messages/{message_id}` · operation `getConversationMessage` · scope `conversations:read` · agent class R (read) · MCP tool `conversation_message_get`

Returns one message of a conversation with its content.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_message_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |
| `message_id` | path | string | yes | Conversation message ID. (max length 64) |

**Response 200**: [`ConversationMessageView`](#conversationmessageview).

## Mark a conversation read

`POST /v1/conversations/{conversation_id}/read` · operation `markConversationRead` · scope `conversations:write` · agent class W (write) · MCP tool `conversation_mark_read`

Sets the unread count to zero up to the customer's newest message and sends WhatsApp's read receipt for it (blue ticks). With `typing: true` the customer also sees "typing…" until your reply or for 25 seconds. A refused receipt is reported in `read_receipt`; the conversation is read anyway.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `typing` | boolean | no | Also show the customer "typing…" until your reply or for 25 seconds. Only when you are about to reply. |

**Response 200**: [`ConversationReadView`](#conversationreadview).

## Unarchive a conversation

`POST /v1/conversations/{conversation_id}/unarchive` · operation `unarchiveConversation` · scope `conversations:write` · agent class W (write) · MCP tool `conversation_unarchive`

Returns an archived conversation to the main list.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |

**Response 200**: [`ConversationView`](#conversationview).

## Unblock the customer

`POST /v1/conversations/{conversation_id}/unblock` · operation `unblockConversation` · scope `conversations:write` · agent class W (write) · MCP tool `conversation_unblock`

Unblocks the conversation's customer. WhatsApp may refuse it more than 24 hours after the customer's newest message (`block_not_allowed`).

Error codes: `ambiguous_credentials`, `authentication_required`, `block_not_allowed`, `business_required`, `channel_error`, `conversation_not_found`, `conversation_sender_unavailable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |

**Response 200**: [`ConversationView`](#conversationview).

## Objects

### ConversationView

| Field | Type | Required | Description |
|---|---|---|---|
| `archived` | boolean | yes | True when archived; a new customer message unarchives it. |
| `archived_at` | string (date-time) or null | yes | When it was archived (UTC); null if not archived. |
| `blocked` | boolean | yes | True when the customer is blocked: they cannot message this Sender. |
| `blocked_at` | string (date-time) or null | yes | When the customer was blocked (UTC); null if not blocked. |
| `channel` | string | yes | Channel. (One of `whatsapp`) |
| `contact` | object | yes | The End customer. |
| `contact.id` | string | yes | Contact ID. |
| `contact.phone_number` | string or null | yes | Customer's phone number, E.164; null when the channel has not shared it. |
| `contact.profile_name` | string or null | yes | Name the customer set in the app. |
| `contact.user_id` | string or null | yes | Customer's user ID on the channel. |
| `contact.username` | string or null | yes | Customer's username, if set. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `id` | string | yes | Conversation ID. |
| `last_customer_message_at` | string (date-time) or null | yes | Customer's newest message (UTC): the reply window runs from here. |
| `last_message_at` | string (date-time) | yes | Newest message in the conversation (UTC). |
| `latest_arrival` | ArrivalSummaryView or null | yes | Newest source that brought the customer into this conversation (ad, post or link). Null when no source is known (they wrote directly) or it passed the retention period. |
| `latest_arrival.ad` | Referral or null | yes | The ad or post as WhatsApp reported it (ad, post, other); null for your own links. |
| `latest_arrival.ad.body` | string | no | Ad text. (max length 1024) |
| `latest_arrival.ad.click_id` | string | no | Click ID for conversion reporting (WhatsApp ctwa_clid). (max length 1024) |
| `latest_arrival.ad.headline` | string | no | Ad headline. (max length 1024) |
| `latest_arrival.ad.image_url` | string | no | Ad image link. (max length 1024) |
| `latest_arrival.ad.media_type` | string | no | image or video. (max length 1024) |
| `latest_arrival.ad.ref` | string | no | Your own reference parameter on the ad. (max length 1024) |
| `latest_arrival.ad.source_id` | string | no | ID of the ad or post. (max length 1024) |
| `latest_arrival.ad.source_type` | string | no | ad or post. (max length 1024) |
| `latest_arrival.ad.source_url` | string | no | Link of the ad or post. (max length 1024) |
| `latest_arrival.ad.thumbnail_url` | string | no | Ad video thumbnail link. (max length 1024) |
| `latest_arrival.ad.video_url` | string | no | Ad video link. (max length 1024) |
| `latest_arrival.conversation_id` | string | yes | Conversation the customer arrived in. |
| `latest_arrival.id` | string | yes | Arrival ID. |
| `latest_arrival.link_id` | string or null | yes | Chat link (QR code or short link) the customer came through, for source_type link; null otherwise. |
| `latest_arrival.occurred_at` | string (date-time) | yes | When the customer arrived: their message's send time (UTC). |
| `latest_arrival.sender_id` | string | yes | Sender (your number) the customer reached. |
| `latest_arrival.signup_link_id` | string or null | yes | Signup link (opt-in link) the customer joined through, for source_type signup_link; null otherwise, and for a link made outside NudgeStack. |
| `latest_arrival.source_type` | string | yes | What brought the customer: ad (Click-to-WhatsApp ad), post (Facebook or Instagram post), link (your QR code or short link), signup_link (your opt-in link), other (a referral WhatsApp named differently). New values may be added: treat unknown ones as other. (One of `ad`, `post`, `link`, `signup_link`, `other`) |
| `open_case` | OpenCaseView or null | yes | The support case in progress and who holds it; null when none. Its changes do not move updated_at: follow case.* Events. |
| `open_case.id` | string | yes | Case ID. |
| `open_case.owner` | CaseOwnerView or null | yes | Who holds it; null when open. |
| `open_case.owner.display_name` | string | yes | The owner's name. |
| `open_case.owner.member_id` | string | yes | The owner's membership ID. |
| `open_case.owner.type` | string | yes | Kind of owner. member: a person on your team. AI agents may join later: handle unknown types as "someone else". |
| `open_case.status` | string | yes | open: nobody holds it. claimed: owner holds it. (One of `open`, `claimed`) |
| `reply_window` | object | yes | Whether free-form replies are allowed now. |
| `reply_window.closes_at` | string (date-time) or null | yes | When free-form replies stop (UTC), past when closed; null if the customer never wrote. |
| `reply_window.open` | boolean | yes | True while free-form replies are allowed: within 24 hours of the customer's newest message. Closed: only approved templates (POST /v1/messages). |
| `sender_id` | string | yes | Sender (your number) the customer wrote to. |
| `unread_count` | integer (int32) | yes | Customer messages not marked read (reactions and notices not counted). (min 0; max 1e+06) |
| `updated_at` | string (date-time) | yes | Last change (UTC), including new messages and unread count: poll with the newest updated_at you saw. |

### ConversationMessageView

| Field | Type | Required | Description |
|---|---|---|---|
| `accepted_at` | string (date-time) or null | yes | Your replies: when WhatsApp accepted it (UTC). |
| `auto_reply` | AutoReplyOutcomeView or null | yes | Customer messages: what automatic replies did with it; null for outgoing messages, reactions and channel notices. |
| `auto_reply.message_id` | string or null | yes | The auto-reply sent (replied); null otherwise or once it was deleted by retention. |
| `auto_reply.reason` | string or null | yes | Why a skipped auto-reply was not sent; null otherwise. late: NudgeStack reached the message more than 5 minutes after it arrived (set even when no rule would have applied). staff_replied: you replied within the last 30 minutes, or a member holds the conversation's support case. limit_reached: 3 auto-replies to this customer in the last hour. window_closed: the reply window closed. blocked: you blocked the customer. sender_unavailable: the Sender cannot send. customer_deleted: the customer deleted the message. ad_greeting: your welcome rule stayed silent because the customer came from a Click-to-WhatsApp ad, which greeted them already (keyword and away rules still answer). signup_confirmation: no rule answered the customer's join through your signup link: WhatsApp sent the link's confirmation already. form_unavailable: the rule's form can no longer be sent (retired, blocked, or its live data removed); fix or disable the rule. catalog_unavailable: the rule sends products and its Sender has no catalog to send them from (GET /v1/senders/{sender_id}/commerce); connect it or disable the rule. plan_limit_reached: your plan stopped sending (message quota used up; GET /v1/billing/usage). Extensible: handle unknown values. |
| `auto_reply.status` | string | yes | pending: being decided (seconds). replied: an auto-reply was sent (message_id). skipped: a rule applied but was not sent (reason). no_match: no rule applied. (One of `pending`, `replied`, `skipped`, `no_match`) |
| `auto_reply_kind` | string or null | yes | Auto-replies: what answered. keyword, welcome, away: your rule (auto_reply_rule_id). stop_confirmation / start_confirmation: the customer sent a stop / start word and their marketing choice changed. Null otherwise. (One of `keyword`, `welcome`, `away`, `stop_confirmation`, `start_confirmation`, `<nil>`) |
| `auto_reply_rule_id` | string or null | yes | Auto-replies: the rule that answered; null for confirmations or once the rule was deleted. |
| `channel` | string | yes | Channel. (One of `whatsapp`) |
| `contacts` | array of SharedContact or null | yes | Type contacts; null otherwise. |
| `contacts[].addresses` | array of ContactAddress or null | no | Postal addresses on the card. (max items 100) |
| `contacts[].addresses[].city` | string | no | City. (max length 1024) |
| `contacts[].addresses[].country` | string | no | Country. (max length 1024) |
| `contacts[].addresses[].country_code` | string | no | Country code. (max length 1024) |
| `contacts[].addresses[].state` | string | no | State. (max length 1024) |
| `contacts[].addresses[].street` | string | no | Street. (max length 1024) |
| `contacts[].addresses[].type` | string | no | Label, e.g. HOME. (max length 1024) |
| `contacts[].addresses[].zip` | string | no | Postal code. (max length 1024) |
| `contacts[].birthday` | string | no | Birthday as the customer's app gave it (usually YYYY-MM-DD). (max length 1024) |
| `contacts[].emails` | array of ContactEmail or null | no | Email addresses on the card. (max items 100) |
| `contacts[].emails[].email` | string | no | Email address. (max length 1024) |
| `contacts[].emails[].type` | string | no | Label, e.g. WORK. (max length 1024) |
| `contacts[].name` | ContactName or null | no | Name on the card. |
| `contacts[].name.first_name` | string | no | First name. (max length 1024) |
| `contacts[].name.formatted_name` | string | no | Full name. (max length 1024) |
| `contacts[].name.last_name` | string | no | Last name. (max length 1024) |
| `contacts[].name.middle_name` | string | no | Middle name. (max length 1024) |
| `contacts[].name.prefix` | string | no | Name prefix. (max length 1024) |
| `contacts[].name.suffix` | string | no | Name suffix. (max length 1024) |
| `contacts[].org` | ContactOrg or null | no | Organisation on the card. |
| `contacts[].org.company` | string | no | Company. (max length 1024) |
| `contacts[].org.department` | string | no | Department. (max length 1024) |
| `contacts[].org.title` | string | no | Job title. (max length 1024) |
| `contacts[].phones` | array of ContactPhone or null | no | Phone numbers on the card, as typed (not checked). (max items 100) |
| `contacts[].phones[].channel_user_id` | string | no | The number's account on the channel (WhatsApp ID), when it has one. (max length 1024) |
| `contacts[].phones[].phone` | string | no | Phone number as typed on the card. (max length 1024) |
| `contacts[].phones[].type` | string | no | Label, e.g. CELL, HOME. (max length 1024) |
| `contacts[].urls` | array of ContactURL or null | no | Web addresses on the card. (max items 100) |
| `contacts[].urls[].type` | string | no | Label, e.g. WORK. (max length 1024) |
| `contacts[].urls[].url` | string | no | Web address. (max length 1024) |
| `conversation_id` | string | yes | Conversation. |
| `created_at` | string (date-time) | yes | When NudgeStack received it (UTC). |
| `deleted` | boolean | yes | True when the message was deleted and its content and file were removed. |
| `deleted_at` | string (date-time) or null | yes | When the message was deleted (UTC), or null. |
| `delivered_at` | string (date-time) or null | yes | Your replies: delivery time reported by WhatsApp (UTC). |
| `delivery_error` | ReplyErrorView or null | yes | Your replies: why it did not arrive (failed, undelivered, unknown); null otherwise. |
| `delivery_error.code` | string | yes | Why the reply did not arrive. Extensible: handle unknown values as provider_error. recipient_unreachable: the customer cannot receive it (not on WhatsApp, old app). recipient_rate_limited: too many messages to this customer in a short time; retry later. window_closed: WhatsApp says 24 hours passed since the customer's newest message; send a template. recipient_not_supported: WhatsApp cannot send this to a customer known only by username. media_invalid: WhatsApp could not fetch or use the file at your link (type, size, link). parameter_invalid: WhatsApp refused a value (e.g. the quoted message is too old). sender_unavailable: the Sender cannot send now (see its status). throughput_limited: sending too fast; send again shortly. provider_declined: WhatsApp declined it. provider_error: WhatsApp failed. internal_error: NudgeStack failed before handing it over; send again. undelivered: not reported delivered within 30 days. unknown: the send was interrupted; it may have arrived. (One of `recipient_unreachable`, `recipient_rate_limited`, `window_closed`, `recipient_not_supported`, `media_invalid`, `parameter_invalid`, `sender_unavailable`, `throughput_limited`, `provider_declined`, `provider_error`, `internal_error`, `undelivered`, `unknown`) |
| `delivery_error.detail` | string | no | Plain-language reason and what to do, specific to provider_code when NudgeStack knows it. For people: wording may change; branch on code. Always present in current responses; absent from Events recorded before 2026-12-09. |
| `delivery_error.provider_code` | integer (int32) or null | yes | Provider's error code (WhatsApp), for support; null if none. |
| `direction` | string | yes | in: from the customer. out: to the customer. (One of `in`, `out`) |
| `edited_at` | string (date-time) or null | yes | When the message was last edited (UTC), or null. |
| `error` | ConversationMessageErrorView or null | yes | Type unsupported: why; null otherwise. |
| `error.provider_code` | integer (int32) or null | yes | Provider's error code (WhatsApp), for support; null if the reason is NudgeStack's. |
| `error.provider_type` | string or null | yes | Provider's name for the message type, for support. |
| `error.title` | string | yes | Plain reason the message cannot be shown. |
| `failed_at` | string (date-time) or null | yes | Your replies: failure time (UTC). |
| `forwarded` | string or null | yes | Set when the customer forwarded it (frequently: forwarded many times before). (One of `forwarded`, `frequently_forwarded`, `<nil>`) |
| `id` | string | yes | Conversation message ID. |
| `interactive` | InteractiveContent or null | yes | Type interactive (your replies): buttons, list, link button, form, products or request; null otherwise. |
| `interactive.address` | InteractiveAddressAction or null | no | Kind address_request: the form. |
| `interactive.address.country` | string | yes | Country of the address form; WhatsApp supports India only. (One of `IN`) |
| `interactive.address.values` | object | no | Prefill the form: name, phone_number, in_pin_code, house_number, floor_number, tower_number, building_name, address, landmark_area, city, state. |
| `interactive.body` | string | yes | Message text: up to 1,024 characters (4,096 for lists). (min length 1; max length 4096) |
| `interactive.buttons` | array of InteractiveButton or null | no | Kind buttons: 1–3 buttons. (max items 3) |
| `interactive.buttons[].id` | string | yes | Your ID for the button; a tap comes back as a reply with this id. (min length 1; max length 256) |
| `interactive.buttons[].title` | string | yes | Button text, up to 20 characters, unique within the message. (min length 1; max length 20) |
| `interactive.carousel` | InteractiveCarouselAction or null | no | Kind product_carousel: the cards. |
| `interactive.carousel.product_ids` | array of string or null | yes | 2–10 product IDs, one card each, in the order shown. (min items 2; max items 10) |
| `interactive.catalog` | InteractiveCatalogAction or null | no | Kind catalog: optional thumbnail. |
| `interactive.catalog.thumbnail_product_id` | string | no | Product whose picture is shown on the message; WhatsApp picks the first product if omitted. (min length 1; max length 100) |
| `interactive.footer` | string | no | Small text under the body, up to 60 characters (all kinds except location_request, address_request and product_carousel). (min length 1; max length 60) |
| `interactive.form` | InteractiveFormAction or null | no | Kind form: the form to open. |
| `interactive.form.button` | string | yes | Text of the button that opens the form, up to 30 characters. (min length 1; max length 30) |
| `interactive.form.data` | object | no | Values the opening screen receives (its data fields), e.g. a name to prefill; a non-empty JSON object, at most 4 KB. |
| `interactive.form.draft` | boolean | no | Send the form's draft to test it (the form must be a draft). Default false. |
| `interactive.form.flow_id` | string | yes | Form to open (published; or a draft with draft: true). It must live on this conversation's WhatsApp account. (min length 1; max length 64) |
| `interactive.form.open_with_live_data` | boolean | no | Open the form through its live data: your URL gives the first screen and its values (the form needs live_data; screen and data are then not allowed). Default false. |
| `interactive.form.reference` | string | no | Your ID for this send (e.g. a booking or lead ID); the answers carry it back. (min length 1; max length 128) |
| `interactive.form.screen` | string | no | Screen the form opens on (WhatsApp: it must be an entry screen); default the first screen. (min length 1; max length 100) |
| `interactive.header` | InteractiveHeader or null | no | Header: optional for buttons, list, link (text or file) and form (text only); a text header is required for product_list; not allowed for product, catalog and product_carousel. |
| `interactive.header.filename` | string | no | Type document: file name the customer sees. (min length 1; max length 240) |
| `interactive.header.link` | string | no | Types image, video, document: public HTTPS link WhatsApp downloads the file from. (min length 1; max length 2000) |
| `interactive.header.text` | string | no | Type text: the header, up to 60 characters. (min length 1; max length 60) |
| `interactive.header.type` | string | yes | text, or a file shown above the body (buttons and link only; lists take text). (One of `text`, `image`, `video`, `document`) |
| `interactive.kind` | string | yes | buttons: up to 3 reply buttons. list: a menu of up to 10 options. link: one button opening a web link. location_request: asks the customer to share a location. address_request: asks for a delivery address (India only). form: a button opening a form (WhatsApp Flow); the answers arrive as a reply (form) and as form answers (flow_response.received). product, product_list, catalog, product_carousel: products of the Sender's connected catalog (GET /v1/senders/{sender_id}/commerce); a cart arrives as an order, a question about a product as a message with product. (One of `buttons`, `list`, `link`, `location_request`, `address_request`, `form`, `product`, `product_list`, `catalog`, `product_carousel`) |
| `interactive.link` | InteractiveLinkAction or null | no | Kind link: the button. |
| `interactive.link.label` | string | yes | Button text, up to 20 characters. (min length 1; max length 20) |
| `interactive.link.url` | string | yes | HTTPS link the button opens. (min length 1; max length 2000) |
| `interactive.list` | InteractiveListAction or null | no | Kind list: the menu. |
| `interactive.list.button` | string | yes | Label of the button that opens the menu, up to 20 characters. (min length 1; max length 20) |
| `interactive.list.sections` | array of InteractiveListSection or null | yes | 1–10 sections; at most 10 options in all. (min items 1; max items 10) |
| `interactive.product` | InteractiveProductAction or null | no | Kind product: the product. |
| `interactive.product.product_id` | string | yes | The product's ID in your catalog (content ID / retailer ID in Commerce Manager). (min length 1; max length 100) |
| `interactive.products` | InteractiveProductsAction or null | no | Kind product_list: the products. |
| `interactive.products.sections` | array of InteractiveProductSection or null | yes | 1–10 sections; at most 30 products in all, each once. (min items 1; max items 10) |
| `location` | LocationContent or null | yes | Type location; null otherwise. |
| `location.address` | string | no | Place address. (max length 1024) |
| `location.latitude` | number (double) | yes | Latitude in degrees. (min -90; max 90) |
| `location.longitude` | number (double) | yes | Longitude in degrees. (min -180; max 180) |
| `location.name` | string | no | Place name. (max length 1024) |
| `location.url` | string | no | Place link. (max length 1024) |
| `media` | ConversationMediaView or null | yes | Types image, audio, video, document, sticker; null otherwise or when deleted. |
| `media.animated` | boolean | yes | Stickers only: true for an animated sticker. |
| `media.caption` | string or null | yes | Caption under the file. |
| `media.download_url` | string or null | yes | Signed link downloading the file, valid until download_url_expires_at (15 minutes from an API read, 1 hour from an Event); after that, read the message again for a fresh link. Set when status is stored. |
| `media.download_url_expires_at` | string (date-time) or null | yes | When download_url stops working (RFC 3339, UTC). |
| `media.filename` | string or null | yes | File name (documents). |
| `media.link` | string or null | yes | Your replies: the public link WhatsApp fetched the file from; null for customer files. |
| `media.mime_type` | string or null | yes | File type; null for your replies sent by link. |
| `media.size_bytes` | integer (int64) or null | yes | File size; null until stored. |
| `media.status` | string | yes | pending: NudgeStack is copying the customer's file from WhatsApp. stored: kept by NudgeStack (a customer's file once copied, or your reply's uploaded file); download it with download_url. failed: WhatsApp refused it, it is over 100 MB, or repeated copies failed. expired: not copied before WhatsApp deleted it (7 days). linked: your reply's file, sent from link; NudgeStack keeps no copy. (One of `pending`, `stored`, `failed`, `expired`, `linked`) |
| `media.voice` | boolean | yes | Audio only: true for a voice note recorded in the app. |
| `occurred_at` | string (date-time) | yes | When the customer sent it, or when you sent your reply (UTC). Kept until this time plus your retention period. |
| `order` | OrderContent or null | yes | Type order; null otherwise. |
| `order.catalog_id` | string | yes | Catalog the products are from. (max length 256) |
| `order.items` | array of OrderItem or null | yes | Products ordered. (min items 1; max items 100) |
| `order.items[].currency` | string | yes | ISO 4217 currency code. |
| `order.items[].item_price` | string | yes | Unit price as a decimal string (exact). |
| `order.items[].product_id` | string | yes | Product (retailer ID in the catalog). (max length 256) |
| `order.items[].quantity` | integer (int64) | yes | Quantity. (min 1; max 1e+06) |
| `order.text` | string | no | Note the customer added. (max length 4096) |
| `origin` | string | yes | How the message entered this timeline. customer: the End customer. business: your reply through NudgeStack. auto_reply: an automatic reply (your auto-reply rules, or the STOP / START confirmation; see auto_reply_kind). phone_app: a reply copied from the WhatsApp Business app. history: a message imported from app history. Handle unknown origins as other sources. |
| `payment_request` | ConversationPaymentRequestView or null | yes | Type payment_request: the payment request sent to the customer; null otherwise. |
| `payment_request.currency` | string | yes | Currency. |
| `payment_request.delivery_status` | string or null | yes | Delivery of the payment message now; null once the request was deleted. (One of `sending`, `accepted`, `sent`, `delivered`, `read`, `failed`, `unknown`, `<nil>`) |
| `payment_request.payment_request_id` | string or null | yes | The payment request (GET /v1/payment-requests/{payment_request_id}); null once it passed its retention. |
| `payment_request.reference` | string | yes | Your reference. |
| `payment_request.status` | string or null | yes | The request's status now (same values as GET /v1/payment-requests); null once it was deleted. Changes do not move this message's updated_at: follow payment_request.* Events. (One of `sending`, `open`, `pending`, `paid`, `expired`, `cancelled`, `failed`, `<nil>`) |
| `payment_request.total` | string | yes | Amount asked, in major units. |
| `product` | ReferredProduct or null | yes | Customer messages: the catalog product the customer asked about (Message business on a product); null otherwise. |
| `product.catalog_id` | string | yes | Catalog of the product. (min length 1; max length 20) |
| `product.product_id` | string | yes | The product's ID in the catalog (content ID / retailer ID). (min length 1; max length 100) |
| `reaction` | ReactionContent or null | yes | Type reaction; null otherwise. reply_to_message_id names the message reacted to. |
| `reaction.emoji` | string | no | The emoji; absent when the customer removed their reaction. (max length 32) |
| `read_at` | string (date-time) or null | yes | Your replies: read time reported by WhatsApp (UTC). |
| `referral` | Referral or null | yes | The ad the customer tapped to start this chat (Click-to-WhatsApp); null otherwise. |
| `referral.body` | string | no | Ad text. (max length 1024) |
| `referral.click_id` | string | no | Click ID for conversion reporting (WhatsApp ctwa_clid). (max length 1024) |
| `referral.headline` | string | no | Ad headline. (max length 1024) |
| `referral.image_url` | string | no | Ad image link. (max length 1024) |
| `referral.media_type` | string | no | image or video. (max length 1024) |
| `referral.ref` | string | no | Your own reference parameter on the ad. (max length 1024) |
| `referral.source_id` | string | no | ID of the ad or post. (max length 1024) |
| `referral.source_type` | string | no | ad or post. (max length 1024) |
| `referral.source_url` | string | no | Link of the ad or post. (max length 1024) |
| `referral.thumbnail_url` | string | no | Ad video thumbnail link. (max length 1024) |
| `referral.video_url` | string | no | Ad video link. (max length 1024) |
| `reply` | ReplyContent or null | yes | Type reply; null otherwise. reply_to_message_id names the message tapped when NudgeStack holds it. |
| `reply.description` | string | no | Description of the list option. (max length 1024) |
| `reply.form_name` | string | no | Form the customer submitted. (max length 1024) |
| `reply.form_response` | any | no | The customer's answers, as a JSON object (≤ 64 KB). |
| `reply.id` | string | no | ID (or template button payload) you gave the button or option. (max length 1024) |
| `reply.kind` | string | yes | button: a reply button of your interactive message. list: an option of your list message. template_button: a quick-reply button of your template message. form: a form the customer submitted (e.g. delivery address). (One of `button`, `list`, `template_button`, `form`) |
| `reply.title` | string | no | Text of the button or option the customer tapped. (max length 1024) |
| `reply_to_message_id` | string or null | yes | Message this one quotes, answers or reacts to; null if none or not held by NudgeStack. |
| `sent_at` | string (date-time) or null | yes | Your replies: sent time reported by WhatsApp (UTC). |
| `sent_by` | SentByView or null | no | Your replies sent through NudgeStack: the member or API key that sent it. Absent for customer messages, auto-replies, messages from the WhatsApp Business app, templates and payment requests, and in Events recorded before 2026-12-11. |
| `sent_by.api_key_id` | string or null | yes | The API key (api_key); null otherwise. |
| `sent_by.display_name` | string | yes | The member's name or the API key's name. |
| `sent_by.member_id` | string or null | yes | The member (business_user); null otherwise. |
| `sent_by.type` | string | yes | business_user: a member, in the portal or with their session. api_key: your backend, with an API key. |
| `status` | string or null | yes | Your replies: delivery status; null for customer messages. sending: being handed to WhatsApp. accepted: WhatsApp accepted it. sent: on its way. delivered: on the customer's phone. read: opened. failed: not delivered (see delivery_error). undelivered: not reported delivered within 30 days. unknown: the send was interrupted; it may have arrived — check before sending again. Reactions only ever reach sent (WhatsApp reports nothing more). (One of `sending`, `accepted`, `sent`, `delivered`, `read`, `failed`, `undelivered`, `unknown`, `<nil>`) |
| `system` | SystemContent or null | yes | Type system; null otherwise. |
| `system.body` | string | yes | Notice text as the channel wrote it. (max length 4096) |
| `system.kind` | string | yes | number_changed: the customer moved to a new phone number (the contact now has it). user_id_changed: WhatsApp gave the customer a new user ID (the contact now has it). (One of `number_changed`, `user_id_changed`) |
| `template` | ConversationTemplateView or null | yes | Type template: the template message sent to the customer; null otherwise. |
| `template.category` | string | yes | Template category at send time. (One of `utility`, `marketing`) |
| `template.content` | TemplateCard or null | no | Original populated card, when retained. Absent for older sends without a snapshot, after content retention or message deletion, and in durable Events. Never reconstructed from the current template. |
| `template.content.body` | string | yes | Original body with variables filled. (min length 1; max length 66560) |
| `template.content.buttons` | array of TemplateCardButton or null | no | Original button labels and sent values, in order. (max items 10) |
| `template.content.footer` | string | no | Original footer. (min length 1; max length 60) |
| `template.content.header` | TemplateCardHeader or null | no | Header used for the send. |
| `template.error_code` | string or null | yes | The template message's error code when it did not arrive (same values as GET /v1/messages). |
| `template.language` | string | yes | Template language sent. |
| `template.message_id` | string or null | yes | The template message (GET /v1/messages/{message_id}); null once it passed its own retention. |
| `template.name` | string | yes | Template name at send time. |
| `template.status` | string or null | yes | The template message's status now (same values as GET /v1/messages); null once it was deleted. Changes do not move this message's updated_at: follow message.status_updated. (One of `queued`, `sending`, `accepted`, `held`, `sent`, `delivered`, `read`, `failed`, `undelivered`, `unknown`, `skipped`, `cancelled`, `<nil>`) |
| `text` | ConversationTextView or null | yes | Type text; null otherwise or when deleted. |
| `text.body` | string | yes | The text. (max length 65536) |
| `text.preview_url` | boolean | yes | Your replies: true when you asked WhatsApp to preview the first link. |
| `type` | string | yes | What the message carries; the field of the same name holds it (image, audio, video, document and sticker: media). reply: a tap on your button, list option or template quick reply, or a submitted form. system: a notice from the channel (customer changed number). unsupported: see error. interactive: your buttons, list, link button, form, products or location / address request. template: an approved template you sent (also from POST /v1/messages and campaigns). payment_request: a payment request you sent (POST /v1/payment-requests). Extensible: handle unknown types. |
| `updated_at` | string (date-time) | yes | Last change (UTC): poll with the newest updated_at you saw. |

### ConversationReadView

| Field | Type | Required | Description |
|---|---|---|---|
| `conversation` | object | yes | The conversation after the read. |
| `conversation.archived` | boolean | yes | True when archived; a new customer message unarchives it. |
| `conversation.archived_at` | string (date-time) or null | yes | When it was archived (UTC); null if not archived. |
| `conversation.blocked` | boolean | yes | True when the customer is blocked: they cannot message this Sender. |
| `conversation.blocked_at` | string (date-time) or null | yes | When the customer was blocked (UTC); null if not blocked. |
| `conversation.channel` | string | yes | Channel. (One of `whatsapp`) |
| `conversation.contact` | object | yes | The End customer. |
| `conversation.contact.id` | string | yes | Contact ID. |
| `conversation.contact.phone_number` | string or null | yes | Customer's phone number, E.164; null when the channel has not shared it. |
| `conversation.contact.profile_name` | string or null | yes | Name the customer set in the app. |
| `conversation.contact.user_id` | string or null | yes | Customer's user ID on the channel. |
| `conversation.contact.username` | string or null | yes | Customer's username, if set. |
| `conversation.created_at` | string (date-time) | yes | Creation time (UTC). |
| `conversation.id` | string | yes | Conversation ID. |
| `conversation.last_customer_message_at` | string (date-time) or null | yes | Customer's newest message (UTC): the reply window runs from here. |
| `conversation.last_message_at` | string (date-time) | yes | Newest message in the conversation (UTC). |
| `conversation.latest_arrival` | ArrivalSummaryView or null | yes | Newest source that brought the customer into this conversation (ad, post or link). Null when no source is known (they wrote directly) or it passed the retention period. |
| `conversation.latest_arrival.ad` | Referral or null | yes | The ad or post as WhatsApp reported it (ad, post, other); null for your own links. |
| `conversation.latest_arrival.conversation_id` | string | yes | Conversation the customer arrived in. |
| `conversation.latest_arrival.id` | string | yes | Arrival ID. |
| `conversation.latest_arrival.link_id` | string or null | yes | Chat link (QR code or short link) the customer came through, for source_type link; null otherwise. |
| `conversation.latest_arrival.occurred_at` | string (date-time) | yes | When the customer arrived: their message's send time (UTC). |
| `conversation.latest_arrival.sender_id` | string | yes | Sender (your number) the customer reached. |
| `conversation.latest_arrival.signup_link_id` | string or null | yes | Signup link (opt-in link) the customer joined through, for source_type signup_link; null otherwise, and for a link made outside NudgeStack. |
| `conversation.latest_arrival.source_type` | string | yes | What brought the customer: ad (Click-to-WhatsApp ad), post (Facebook or Instagram post), link (your QR code or short link), signup_link (your opt-in link), other (a referral WhatsApp named differently). New values may be added: treat unknown ones as other. (One of `ad`, `post`, `link`, `signup_link`, `other`) |
| `conversation.open_case` | OpenCaseView or null | yes | The support case in progress and who holds it; null when none. Its changes do not move updated_at: follow case.* Events. |
| `conversation.open_case.id` | string | yes | Case ID. |
| `conversation.open_case.owner` | CaseOwnerView or null | yes | Who holds it; null when open. |
| `conversation.open_case.status` | string | yes | open: nobody holds it. claimed: owner holds it. (One of `open`, `claimed`) |
| `conversation.reply_window` | object | yes | Whether free-form replies are allowed now. |
| `conversation.reply_window.closes_at` | string (date-time) or null | yes | When free-form replies stop (UTC), past when closed; null if the customer never wrote. |
| `conversation.reply_window.open` | boolean | yes | True while free-form replies are allowed: within 24 hours of the customer's newest message. Closed: only approved templates (POST /v1/messages). |
| `conversation.sender_id` | string | yes | Sender (your number) the customer wrote to. |
| `conversation.unread_count` | integer (int32) | yes | Customer messages not marked read (reactions and notices not counted). (min 0; max 1e+06) |
| `conversation.updated_at` | string (date-time) | yes | Last change (UTC), including new messages and unread count: poll with the newest updated_at you saw. |
| `read_receipt` | string | yes | sent: the customer sees blue ticks (and typing… when asked). skipped: nothing to acknowledge, the newest message is over 30 days old, or the customer is blocked. failed: WhatsApp refused the receipt; the conversation is read anyway. (One of `sent`, `skipped`, `failed`) |

