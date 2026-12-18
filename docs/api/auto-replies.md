# Auto-replies

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List auto-reply rules

`GET /v1/auto-reply-rules` · operation `listAutoReplyRules` · scope `auto_replies:read` · agent class R (read) · MCP tool `auto_reply_rule_list`

Lists your auto-reply rules, newest first, with cursor pagination; filter by Sender or kind.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | no | Only this Sender's rules. (max length 64) |
| `kind` | query | string | no | Only rules of this kind. (One of `keyword`, `welcome`, `away`) |

**Response 200**: a page of [`AutoReplyRuleView`](#autoreplyruleview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create an auto-reply rule

`POST /v1/auto-reply-rules` · operation `createAutoReplyRule` · scope `auto_replies:write` · agent class W (write) · MCP tool `auto_reply_rule_create`

Adds a rule to a Sender: keyword (answers matching messages), welcome (a customer's first message) or away (outside business hours or while away is on). At most one auto-reply per customer message, in this order: STOP / START confirmation, keyword, away, welcome. Auto-replies pause for 30 minutes after you reply in the conversation, stop after 3 per customer per hour, and go only while the reply window is open (they are normal replies, no template needed).

Error codes: `ambiguous_credentials`, `authentication_required`, `auto_reply_rule_exists`, `auto_reply_rule_limit_reached`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `enabled` | boolean | no | Omitted: true. |
| `keywords` | array of string or null | no | Keyword rules only (required): 1-20 keywords or phrases, up to 64 characters each. (max items 20) |
| `kind` | string | yes | keyword, welcome or away (see AutoReplyRule). (One of `keyword`, `welcome`, `away`) |
| `match` | string | no | Keyword rules only (required): exact or contains. (One of `exact`, `contains`) |
| `name` | string | yes | Your label for the rule. (min length 1; max length 100) |
| `priority` | integer (int32) | no | Keyword rules only: lower answers first. Omitted: 100. (min 1; max 1000) |
| `reply` | object | yes | What the rule sends. |
| `reply.interactive` | InteractiveContent or null | no | Type interactive: kind buttons, list, link, form, or products (product, product_list, catalog, product_carousel). A form must be published or throttled and on the rule Sender's WhatsApp account (checked on every save; draft not allowed); each auto-reply records its own send, and a form that became unavailable makes the auto-reply skip with reason form_unavailable. Products need a catalog on the rule Sender's WhatsApp account (checked when the reply changes or the rule is switched on); without one the auto-reply skips with reason catalog_unavailable. |
| `reply.interactive.address` | InteractiveAddressAction or null | no | Kind address_request: the form. |
| `reply.interactive.body` | string | yes | Message text: up to 1,024 characters (4,096 for lists). (min length 1; max length 4096) |
| `reply.interactive.buttons` | array of InteractiveButton or null | no | Kind buttons: 1–3 buttons. (max items 3) |
| `reply.interactive.carousel` | InteractiveCarouselAction or null | no | Kind product_carousel: the cards. |
| `reply.interactive.catalog` | InteractiveCatalogAction or null | no | Kind catalog: optional thumbnail. |
| `reply.interactive.footer` | string | no | Small text under the body, up to 60 characters (all kinds except location_request, address_request and product_carousel). (min length 1; max length 60) |
| `reply.interactive.form` | InteractiveFormAction or null | no | Kind form: the form to open. |
| `reply.interactive.header` | InteractiveHeader or null | no | Header: optional for buttons, list, link (text or file) and form (text only); a text header is required for product_list; not allowed for product, catalog and product_carousel. |
| `reply.interactive.kind` | string | yes | buttons: up to 3 reply buttons. list: a menu of up to 10 options. link: one button opening a web link. location_request: asks the customer to share a location. address_request: asks for a delivery address (India only). form: a button opening a form (WhatsApp Flow); the answers arrive as a reply (form) and as form answers (flow_response.received). product, product_list, catalog, product_carousel: products of the Sender's connected catalog (GET /v1/senders/{sender_id}/commerce); a cart arrives as an order, a question about a product as a message with product. (One of `buttons`, `list`, `link`, `location_request`, `address_request`, `form`, `product`, `product_list`, `catalog`, `product_carousel`) |
| `reply.interactive.link` | InteractiveLinkAction or null | no | Kind link: the button. |
| `reply.interactive.list` | InteractiveListAction or null | no | Kind list: the menu. |
| `reply.interactive.product` | InteractiveProductAction or null | no | Kind product: the product. |
| `reply.interactive.products` | InteractiveProductsAction or null | no | Kind product_list: the products. |
| `reply.media` | ReplyMediaInput or null | no | Types image, video, document (public HTTPS link; voice not used). |
| `reply.media.caption` | string | no | Text under the file (image, video, document only). (min length 1; max length 1024) |
| `reply.media.filename` | string | no | File name the customer sees (document only). (min length 1; max length 240) |
| `reply.media.link` | string | yes | Public HTTPS link WhatsApp downloads the file from (no copy is kept). image: JPEG/PNG ≤ 5 MB; video: MP4/3GPP ≤ 16 MB; audio: AAC/AMR/MP3/M4A/OGG ≤ 16 MB; document: PDF, Office or text ≤ 100 MB; sticker: WebP ≤ 100 KB (animated ≤ 500 KB). (min length 1; max length 2000) |
| `reply.media.voice` | boolean | no | Audio only: send as a voice note (OGG/OPUS mono file). |
| `reply.text` | ReplyTextInput or null | no | Type text. |
| `reply.text.body` | string | yes | The text, up to 4,096 characters. (min length 1; max length 4096) |
| `reply.text.preview_url` | boolean | no | Ask WhatsApp to show a preview of the first link in the text. |
| `reply.type` | string | yes | What the rule sends; give the field of the same name (image, video, document: media). (One of `text`, `image`, `video`, `document`, `interactive`) |
| `sender_id` | string | yes | Sender (your number) the rule answers for. (max length 64) |

Minimal example (required fields only):

```json
{
  "kind": "keyword",
  "name": "Opening hours",
  "reply": {
    "type": "text"
  },
  "sender_id": "snd_01jdz3k5f8e9t7q2w4r6y8u0p1"
}
```

**Response 201**: [`AutoReplyRuleView`](#autoreplyruleview).

## Get an auto-reply rule

`GET /v1/auto-reply-rules/{rule_id}` · operation `getAutoReplyRule` · scope `auto_replies:read` · agent class R (read) · MCP tool `auto_reply_rule_get`

Returns one auto-reply rule.

Error codes: `ambiguous_credentials`, `authentication_required`, `auto_reply_rule_not_found`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `rule_id` | path | string | yes | Rule ID. (max length 64) |

**Response 200**: [`AutoReplyRuleView`](#autoreplyruleview).

## Update an auto-reply rule

`PATCH /v1/auto-reply-rules/{rule_id}` · operation `updateAutoReplyRule` · scope `auto_replies:write` · agent class W (write) · MCP tool `auto_reply_rule_update`

Changes a rule's name, on / off, priority, match, keywords or reply; omitted fields stay. The kind and Sender cannot change.

Error codes: `ambiguous_credentials`, `authentication_required`, `auto_reply_rule_not_found`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `rule_id` | path | string | yes | Rule ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `enabled` | boolean | no | Turn the rule on or off. |
| `keywords` | array of string or null | no | Keyword rules only: replaces the list. (max items 20) |
| `match` | string | no | Keyword rules only. (One of `exact`, `contains`) |
| `name` | string | no | Your label for the rule. (min length 1; max length 100) |
| `priority` | integer (int32) | no | Keyword rules only. (min 1; max 1000) |
| `reply` | AutoReplyMessage or null | no | Replaces what the rule sends. |
| `reply.interactive` | InteractiveContent or null | no | Type interactive: kind buttons, list, link, form, or products (product, product_list, catalog, product_carousel). A form must be published or throttled and on the rule Sender's WhatsApp account (checked on every save; draft not allowed); each auto-reply records its own send, and a form that became unavailable makes the auto-reply skip with reason form_unavailable. Products need a catalog on the rule Sender's WhatsApp account (checked when the reply changes or the rule is switched on); without one the auto-reply skips with reason catalog_unavailable. |
| `reply.interactive.address` | InteractiveAddressAction or null | no | Kind address_request: the form. |
| `reply.interactive.body` | string | yes | Message text: up to 1,024 characters (4,096 for lists). (min length 1; max length 4096) |
| `reply.interactive.buttons` | array of InteractiveButton or null | no | Kind buttons: 1–3 buttons. (max items 3) |
| `reply.interactive.carousel` | InteractiveCarouselAction or null | no | Kind product_carousel: the cards. |
| `reply.interactive.catalog` | InteractiveCatalogAction or null | no | Kind catalog: optional thumbnail. |
| `reply.interactive.footer` | string | no | Small text under the body, up to 60 characters (all kinds except location_request, address_request and product_carousel). (min length 1; max length 60) |
| `reply.interactive.form` | InteractiveFormAction or null | no | Kind form: the form to open. |
| `reply.interactive.header` | InteractiveHeader or null | no | Header: optional for buttons, list, link (text or file) and form (text only); a text header is required for product_list; not allowed for product, catalog and product_carousel. |
| `reply.interactive.kind` | string | yes | buttons: up to 3 reply buttons. list: a menu of up to 10 options. link: one button opening a web link. location_request: asks the customer to share a location. address_request: asks for a delivery address (India only). form: a button opening a form (WhatsApp Flow); the answers arrive as a reply (form) and as form answers (flow_response.received). product, product_list, catalog, product_carousel: products of the Sender's connected catalog (GET /v1/senders/{sender_id}/commerce); a cart arrives as an order, a question about a product as a message with product. (One of `buttons`, `list`, `link`, `location_request`, `address_request`, `form`, `product`, `product_list`, `catalog`, `product_carousel`) |
| `reply.interactive.link` | InteractiveLinkAction or null | no | Kind link: the button. |
| `reply.interactive.list` | InteractiveListAction or null | no | Kind list: the menu. |
| `reply.interactive.product` | InteractiveProductAction or null | no | Kind product: the product. |
| `reply.interactive.products` | InteractiveProductsAction or null | no | Kind product_list: the products. |
| `reply.media` | ReplyMediaInput or null | no | Types image, video, document (public HTTPS link; voice not used). |
| `reply.media.caption` | string | no | Text under the file (image, video, document only). (min length 1; max length 1024) |
| `reply.media.filename` | string | no | File name the customer sees (document only). (min length 1; max length 240) |
| `reply.media.link` | string | yes | Public HTTPS link WhatsApp downloads the file from (no copy is kept). image: JPEG/PNG ≤ 5 MB; video: MP4/3GPP ≤ 16 MB; audio: AAC/AMR/MP3/M4A/OGG ≤ 16 MB; document: PDF, Office or text ≤ 100 MB; sticker: WebP ≤ 100 KB (animated ≤ 500 KB). (min length 1; max length 2000) |
| `reply.media.voice` | boolean | no | Audio only: send as a voice note (OGG/OPUS mono file). |
| `reply.text` | ReplyTextInput or null | no | Type text. |
| `reply.text.body` | string | yes | The text, up to 4,096 characters. (min length 1; max length 4096) |
| `reply.text.preview_url` | boolean | no | Ask WhatsApp to show a preview of the first link in the text. |
| `reply.type` | string | yes | What the rule sends; give the field of the same name (image, video, document: media). (One of `text`, `image`, `video`, `document`, `interactive`) |

**Response 200**: [`AutoReplyRuleView`](#autoreplyruleview).

## Delete an auto-reply rule

`POST /v1/auto-reply-rules/{rule_id}/delete` · operation `deleteAutoReplyRule` · scope `auto_replies:write` · agent class W (write) · MCP tool `auto_reply_rule_delete`

Deletes a rule; auto-replies it already sent stay in their conversations (auto_reply_rule_id becomes null). Returns the deleted rule.

Error codes: `ambiguous_credentials`, `authentication_required`, `auto_reply_rule_not_found`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `rule_id` | path | string | yes | Rule ID. (max length 64) |

**Response 200**: [`AutoReplyRuleView`](#autoreplyruleview).

## Get auto-reply settings

`GET /v1/senders/{sender_id}/auto-reply-settings` · operation `getAutoReplySettings` · scope `auto_replies:read` · agent class R (read) · MCP tool `auto_reply_settings_get`

Returns a Sender's business hours, away switch, STOP / START words, confirmation replies, and chat menu sync status. A customer whose whole message is a stop word (STOP, UNSUBSCRIBE or yours) stops marketing messages from your Business; a start word resumes them (see GET /v1/marketing-preferences). Never changed: `is_default` true.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`AutoReplySettingsView`](#autoreplysettingsview).

## Set auto-reply settings

`PUT /v1/senders/{sender_id}/auto-reply-settings` · operation `putAutoReplySettings` · scope `auto_replies:write` · agent class W (write) · MCP tool `auto_reply_settings_update`

Replaces a Sender's auto-reply settings: business hours and time zone, the away switch, extra STOP / START words, and the confirmation replies. Send the whole settings (read them first). The away rule (POST /v1/auto-reply-rules, kind away) answers outside business hours and while away is on, once per customer per closed period. On a number shared with the WhatsApp Business app, the app's own greeting and away messages also fire: turn one of them off. Set both conversation_starters and commands to publish a menu to WhatsApp, send two empty arrays to request a clear, or omit both to keep the menu as is. Poll menu_sync_status to see whether WhatsApp accepted the change. Re-submit a failed menu after fixing the cause. Starter taps and slash commands arrive as text and can match keyword rules.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `away` | object | yes | Away switch. |
| `away.active` | boolean | yes | true: closed now (holidays, emergencies). Keeping it on keeps the same away period; switching it on again starts a new one. |
| `away.until` | string (date-time) | no | Optional end (RFC 3339), in the future, at most a year ahead; only with active true. |
| `business_hours` | BusinessHoursView or null | no | Weekly opening hours; omitted: always open (the away rule then answers only while away is on). |
| `business_hours.friday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.friday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.friday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.monday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.monday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.monday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.saturday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.saturday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.saturday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.sunday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.sunday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.sunday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.thursday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.thursday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.thursday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.tuesday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.tuesday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.tuesday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.wednesday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.wednesday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.wednesday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `commands` | array of MenuCommand or null | no | Up to 30 unique slash commands. Supply a conversation_starters array as well to replace the menu. Null works like omission. Emoji are refused (WhatsApp does not accept them). (max items 30) |
| `commands[].description` | string | yes | Hint shown next to the command; no emoji. (min length 1; max length 256) |
| `commands[].name` | string | yes | Command name without the leading slash: one word, no spaces or emoji. (min length 1; max length 32) |
| `conversation_starters` | array of string or null | no | Up to four conversation starters, each at most 80 characters. Supply a commands array as well to replace the menu. Null works like omission. Emoji are refused (WhatsApp does not accept them). (max items 4) |
| `start_reply` | object | yes | Reply confirming a start. |
| `start_reply.enabled` | boolean | yes | Send the confirmation when the customer's choice changes. |
| `start_reply.text` | string | no | Your text (any language); omitted: NudgeStack's default (English). (min length 1; max length 4096) |
| `start_words` | array of string or null | yes | Your extra start words, up to 10; [] for none. (max items 10) |
| `stop_reply` | object | yes | Reply confirming a stop. |
| `stop_reply.enabled` | boolean | yes | Send the confirmation when the customer's choice changes. |
| `stop_reply.text` | string | no | Your text (any language); omitted: NudgeStack's default (English). (min length 1; max length 4096) |
| `stop_words` | array of string or null | yes | Your extra stop words, up to 10 (on top of default_stop_words); [] for none. (max items 10) |
| `time_zone` | string | no | IANA time zone of business_hours (e.g. Asia/Kolkata); required with business_hours. (max length 64) |

Minimal example (required fields only):

```json
{
  "away": {
    "active": true
  },
  "start_reply": {
    "enabled": true
  },
  "start_words": [
    "शुरू करो"
  ],
  "stop_reply": {
    "enabled": true
  },
  "stop_words": [
    "बंद करो"
  ]
}
```

**Response 200**: [`AutoReplySettingsView`](#autoreplysettingsview).

## Objects

### AutoReplyRuleView

| Field | Type | Required | Description |
|---|---|---|---|
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `enabled` | boolean | yes | Disabled rules never answer. |
| `id` | string | yes | Rule ID. |
| `keywords` | array of string or null | yes | Keyword rules: 1-20 keywords or phrases; null for welcome and away. Checked against text messages and button / list taps (conversation starters and / commands arrive as text). |
| `kind` | string | yes | keyword: answers messages matching keywords. welcome: answers a customer's first message to this Sender. away: answers once per closed period (outside business hours or while away is on; see the Sender's auto-reply settings). One welcome and one away rule per Sender. Order when several apply: STOP / START confirmation, keyword, away, welcome; at most one auto-reply per customer message. (One of `keyword`, `welcome`, `away`) |
| `match` | string or null | yes | Keyword rules: exact: the whole message is a keyword. contains: the message contains a keyword as whole words. Case, accents of Latin letters, punctuation and emoji are ignored; any language. Null for welcome and away. (One of `exact`, `contains`, `<nil>`) |
| `name` | string | yes | Your label for the rule. |
| `priority` | integer (int32) or null | yes | Keyword rules: lower answers first when several match (ties: older first); null for welcome and away. |
| `reply` | object | yes | What the rule sends. |
| `reply.interactive` | InteractiveContent or null | no | Type interactive: kind buttons, list, link, form, or products (product, product_list, catalog, product_carousel). A form must be published or throttled and on the rule Sender's WhatsApp account (checked on every save; draft not allowed); each auto-reply records its own send, and a form that became unavailable makes the auto-reply skip with reason form_unavailable. Products need a catalog on the rule Sender's WhatsApp account (checked when the reply changes or the rule is switched on); without one the auto-reply skips with reason catalog_unavailable. |
| `reply.interactive.address` | InteractiveAddressAction or null | no | Kind address_request: the form. |
| `reply.interactive.body` | string | yes | Message text: up to 1,024 characters (4,096 for lists). (min length 1; max length 4096) |
| `reply.interactive.buttons` | array of InteractiveButton or null | no | Kind buttons: 1–3 buttons. (max items 3) |
| `reply.interactive.carousel` | InteractiveCarouselAction or null | no | Kind product_carousel: the cards. |
| `reply.interactive.catalog` | InteractiveCatalogAction or null | no | Kind catalog: optional thumbnail. |
| `reply.interactive.footer` | string | no | Small text under the body, up to 60 characters (all kinds except location_request, address_request and product_carousel). (min length 1; max length 60) |
| `reply.interactive.form` | InteractiveFormAction or null | no | Kind form: the form to open. |
| `reply.interactive.header` | InteractiveHeader or null | no | Header: optional for buttons, list, link (text or file) and form (text only); a text header is required for product_list; not allowed for product, catalog and product_carousel. |
| `reply.interactive.kind` | string | yes | buttons: up to 3 reply buttons. list: a menu of up to 10 options. link: one button opening a web link. location_request: asks the customer to share a location. address_request: asks for a delivery address (India only). form: a button opening a form (WhatsApp Flow); the answers arrive as a reply (form) and as form answers (flow_response.received). product, product_list, catalog, product_carousel: products of the Sender's connected catalog (GET /v1/senders/{sender_id}/commerce); a cart arrives as an order, a question about a product as a message with product. (One of `buttons`, `list`, `link`, `location_request`, `address_request`, `form`, `product`, `product_list`, `catalog`, `product_carousel`) |
| `reply.interactive.link` | InteractiveLinkAction or null | no | Kind link: the button. |
| `reply.interactive.list` | InteractiveListAction or null | no | Kind list: the menu. |
| `reply.interactive.product` | InteractiveProductAction or null | no | Kind product: the product. |
| `reply.interactive.products` | InteractiveProductsAction or null | no | Kind product_list: the products. |
| `reply.media` | ReplyMediaInput or null | no | Types image, video, document (public HTTPS link; voice not used). |
| `reply.media.caption` | string | no | Text under the file (image, video, document only). (min length 1; max length 1024) |
| `reply.media.filename` | string | no | File name the customer sees (document only). (min length 1; max length 240) |
| `reply.media.link` | string | yes | Public HTTPS link WhatsApp downloads the file from (no copy is kept). image: JPEG/PNG ≤ 5 MB; video: MP4/3GPP ≤ 16 MB; audio: AAC/AMR/MP3/M4A/OGG ≤ 16 MB; document: PDF, Office or text ≤ 100 MB; sticker: WebP ≤ 100 KB (animated ≤ 500 KB). (min length 1; max length 2000) |
| `reply.media.voice` | boolean | no | Audio only: send as a voice note (OGG/OPUS mono file). |
| `reply.text` | ReplyTextInput or null | no | Type text. |
| `reply.text.body` | string | yes | The text, up to 4,096 characters. (min length 1; max length 4096) |
| `reply.text.preview_url` | boolean | no | Ask WhatsApp to show a preview of the first link in the text. |
| `reply.type` | string | yes | What the rule sends; give the field of the same name (image, video, document: media). (One of `text`, `image`, `video`, `document`, `interactive`) |
| `sender_id` | string | yes | Sender (your number) the rule answers for. |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

### AutoReplySettingsView

| Field | Type | Required | Description |
|---|---|---|---|
| `away` | object | yes | Away switch. |
| `away.active` | boolean | yes | While true, the Sender is closed: the away rule answers (once per customer per away period). |
| `away.since` | string (date-time) or null | yes | When away was switched on (UTC); null when off. |
| `away.until` | string (date-time) or null | yes | When away ends by itself (UTC); null: until switched off. |
| `business_hours` | BusinessHoursView or null | yes | Weekly opening hours; outside them the away rule answers. Null: always open. |
| `business_hours.friday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.friday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.friday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.monday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.monday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.monday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.saturday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.saturday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.saturday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.sunday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.sunday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.sunday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.thursday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.thursday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.thursday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.tuesday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.tuesday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.tuesday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `business_hours.wednesday` | array of TimeRangeView or null | no | Up to 2 open ranges. (max items 2) |
| `business_hours.wednesday[].close` | string | yes | Closing time, HH:MM, after open; 24:00 = end of day. Overnight hours: close at 24:00 and open the next day at 00:00. |
| `business_hours.wednesday[].open` | string | yes | Opening time, HH:MM (24-hour). |
| `commands` | array of MenuCommand or null | yes | Desired slash commands in display order. Null while NudgeStack has never managed the menu. (max items 30) |
| `commands[].description` | string | yes | Hint shown next to the command; no emoji. (min length 1; max length 256) |
| `commands[].name` | string | yes | Command name without the leading slash: one word, no spaces or emoji. (min length 1; max length 32) |
| `conversation_starters` | array of string or null | yes | Desired conversation starters in display order. Null while NudgeStack has never managed the menu. (max items 4) |
| `default_start_words` | array of string or null | yes | Words every Sender treats as START (marketing resumed). |
| `default_stop_words` | array of string or null | yes | Words every Sender treats as STOP (marketing stopped when the whole message is the word; case, punctuation and emoji ignored). |
| `is_default` | boolean | yes | True while NudgeStack's defaults apply (never changed). |
| `menu_sync_error` | string | no | Reason the latest menu failed to sync. Present only on failure. (One of `sender_unavailable`, `rejected`, `provider_error`) |
| `menu_sync_status` | string | no | Status of the desired menu on WhatsApp. Omitted for an unmanaged menu. (One of `pending`, `synced`, `failed`) |
| `menu_synced_at` | string (date-time) or null | yes | Last successful menu sync (UTC), even if a newer change is pending or failed. Null if it has never synced. |
| `sender_id` | string | yes | Sender. |
| `start_reply` | object | yes | Reply confirming a start. |
| `start_reply.enabled` | boolean | yes | Send the confirmation when the customer's choice changes. |
| `start_reply.text` | string or null | yes | Your text; null: NudgeStack's default (English). |
| `start_words` | array of string or null | yes | Your own extra start words. |
| `stop_reply` | object | yes | Reply confirming a stop. |
| `stop_reply.enabled` | boolean | yes | Send the confirmation when the customer's choice changes. |
| `stop_reply.text` | string or null | yes | Your text; null: NudgeStack's default (English). |
| `stop_words` | array of string or null | yes | Your own extra stop words (any language). |
| `time_zone` | string or null | yes | IANA time zone of business_hours; null without hours. |
| `updated_at` | string (date-time) or null | yes | Last change (UTC); null while the defaults apply. |

