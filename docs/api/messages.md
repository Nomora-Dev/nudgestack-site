# Messages

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List messages

`GET /v1/messages` · operation `listMessages` · scope `messages:read` · agent class R (read) · MCP tool `message_list`

Lists the Business's template messages, newest first, with cursor pagination. Poll with `updated_after` to fetch only changes. Filter by `phone_number` and `created_after` / `created_before` to see what was sent to one End customer in a time range.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `status` | query | string | no | Only messages with this status. (One of `queued`, `sending`, `accepted`, `held`, `sent`, `delivered`, `read`, `failed`, `undelivered`, `unknown`, `skipped`, `cancelled`) |
| `campaign_id` | query | string | no | Only recipients of this campaign. (max length 64) |
| `template_id` | query | string | no | Only messages of this template. (max length 64) |
| `sender_id` | query | string | no | Only messages from this Sender. (max length 64) |
| `updated_after` | query | string (date-time) | no | Only messages changed after this time (RFC 3339), including status changes: poll with the newest updated_at you saw. |
| `phone_number` | query | string | no | Only messages to this End customer phone number, E.164. |
| `created_after` | query | string (date-time) | no | Only messages created at or after this time (RFC 3339). |
| `created_before` | query | string (date-time) | no | Only messages created before this time (RFC 3339); must be later than created_after. |

**Response 200**: a page of [`MessageView`](#messageview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Send a template message

`POST /v1/messages` · operation `sendMessage` · scope `messages:send` · agent class W (write) · MCP tool `message_send`

Sends an approved Utility or Marketing template to one End customer on WhatsApp, filling its variables. Marketing templates go through Meta's Marketing Messages API, Utility through Cloud API (chosen for you). Returns 201 once Meta accepted or refused the message: check `status` and `error`; delivery updates follow (poll GET /v1/messages/{message_id} or subscribe to `message.status_updated`). Refused before sending (nothing sent, nothing stored): template not approved (`template_not_ready`), Sender unavailable, customer stopped offers (`recipient_opted_out`, marketing only). 429 `message_throttled` means Meta throttled the Sender: nothing was sent; retry after Retry-After with the same Idempotency-Key. A template with a form button opens that form; its answers arrive as `flow_response.received` (409 `flow_not_sendable` if the form cannot be sent now). Send an `Idempotency-Key` so a retried request never sends twice.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `catalog_not_connected`, `commerce_sender_unavailable`, `commerce_unavailable_on_phone_app`, `flow_not_sendable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `message_quota_exhausted`, `message_throttled`, `origin_not_allowed`, `payment_amount_over_upi_limit`, `payment_reference_conflict`, `payment_setup_not_found`, `payment_setup_not_ready`, `payments_sender_unavailable`, `payments_terms_not_accepted`, `permission_denied`, `rate_limited`, `recipient_opted_out`, `send_cap_reached`, `sender_cannot_send`, `sender_not_found`, `template_not_found`, `template_not_ready`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `cards` | array of MessageCard or null | no | Product and Buy-now carousels: 2–10 cards, in order. (max items 10) |
| `cards[].media` | MediaView or null | no | Buy-now carousels: the card's image or video (public HTTPS link, as the template's card header type). |
| `cards[].media.filename` | string | no | File name shown for documents. |
| `cards[].media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `cards[].order` | MessageOrder or null | no | Buy-now carousels: the card's order, paid with its Buy now button. |
| `cards[].order.currency` | string | yes | Currency (WhatsApp payments: INR only). (One of `INR`) |
| `cards[].order.discount` | string | no | Discount; omit for 0. Decimal amount in rupees. (max length 16) |
| `cards[].order.expires_in_minutes` | integer (int32) | no | Minutes the customer can pay; omit: the Sender's default_expiry_minutes. (min 6; max 43200) |
| `cards[].order.goods_type` | string | no | digital or physical goods; omit to use the Sender's item_defaults. (One of `digital`, `physical`) |
| `cards[].order.items` | array of MessageOrderItem | yes | What the customer pays for (names and prices; not catalog products). (min items 1; max items 100) |
| `cards[].order.pay_now` | boolean | no | true: the payment card shows only Pay Now, without item review. |
| `cards[].order.payment_options` | array of string or null | no | Ways to pay, as createPaymentRequest; omit: the Sender's upi_only setting decides. (max items 2) |
| `cards[].order.payment_setup_id` | string | no | Payment setup to use; omit: the Sender's default, else its newest active setup. (max length 64) |
| `cards[].order.preferred_upi_app` | string | no | UPI app listed first; omit: the Sender's setting. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`) |
| `cards[].order.reference` | string | no | Your reference for this payment, unique in your Business forever (as createPaymentRequest). Required on single sends; campaigns take it per recipient (order_reference) or make one (ns-…). (max length 35) |
| `cards[].order.shipping` | string | no | Shipping; omit for 0. Decimal amount in rupees. (max length 16) |
| `cards[].order.shipping_address` | MessageOrderShippingAddress or null | no | Where physical goods go (India). |
| `cards[].order.tax` | string | no | Tax; omit for 0. Decimal amount in rupees. (max length 16) |
| `cards[].order.total` | string | no | Optional check: refused unless it equals items + tax + shipping - discount. (max length 16) |
| `cards[].product_id` | string | no | Product carousels: the card's product ID in the Sender's catalog. (min length 1; max length 100) |
| `cards[].variables` | object | no | Values for the card's own variables (its text and link), by name; same rules as variables. |
| `coupon_code` | string | no | Required when the template has a copy-code button: the code the customer copies, at most 20 characters, no spaces. (max length 20) |
| `form` | SendFormRequest or null | no | Only for templates with a form button: your reference and values the form opens with. Without it the form opens empty. |
| `form.data` | object | no | Values the form's opening screen receives (its data fields), e.g. a name to prefill; a non-empty JSON object, at most 4 KB. Not stored: a retried request must send it again. |
| `form.reference` | string | no | Your ID for this send (e.g. a lead or booking ID); the form's answers carry it back. (max length 128) |
| `language` | string | no | Template language; required only when the template has several languages. |
| `location` | LocationView or null | no | Required when the template has a location header. |
| `location.address` | string | no | Address shown with the pin. (max length 400) |
| `location.latitude` | number (double) | yes | Latitude in degrees. (min -90; max 90) |
| `location.longitude` | number (double) | yes | Longitude in degrees. (min -180; max 180) |
| `location.name` | string | no | Place name shown with the pin. (max length 400) |
| `media` | MediaView or null | no | Required when the template has an image, video or document header: a public HTTPS link Meta downloads the file from (image: JPEG/PNG ≤ 5 MB; video: MP4 ≤ 16 MB; document: PDF ≤ 100 MB). |
| `media.filename` | string | no | File name shown for documents. |
| `media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `order` | MessageOrder or null | no | Buy-now templates: the order the Buy now button pays (a payment request, listed under /v1/payment-requests with sent_as buy_now). Needs scope full. |
| `order.currency` | string | yes | Currency (WhatsApp payments: INR only). (One of `INR`) |
| `order.discount` | string | no | Discount; omit for 0. Decimal amount in rupees. (max length 16) |
| `order.expires_in_minutes` | integer (int32) | no | Minutes the customer can pay; omit: the Sender's default_expiry_minutes. (min 6; max 43200) |
| `order.goods_type` | string | no | digital or physical goods; omit to use the Sender's item_defaults. (One of `digital`, `physical`) |
| `order.items` | array of MessageOrderItem | yes | What the customer pays for (names and prices; not catalog products). (min items 1; max items 100) |
| `order.items[].amount` | string | yes | Unit price. Decimal amount in rupees (major units), up to 2 decimals. (max length 16) |
| `order.items[].country_of_origin` | string | no | Where it is made; omit to use the Sender's item_defaults. |
| `order.items[].importer_address` | MessageOrderImporterAddress or null | no | Importer address; omit to use the Sender's item_defaults. |
| `order.items[].importer_name` | string | no | Importer; omit to use the Sender's item_defaults. (min length 1; max length 200) |
| `order.items[].name` | string | yes | What it is, as the customer sees it. (min length 1; max length 60) |
| `order.items[].quantity` | integer (int32) | yes | How many. (min 1; max 100000) |
| `order.pay_now` | boolean | no | true: the payment card shows only Pay Now, without item review. |
| `order.payment_options` | array of string or null | no | Ways to pay, as createPaymentRequest; omit: the Sender's upi_only setting decides. (max items 2) |
| `order.payment_setup_id` | string | no | Payment setup to use; omit: the Sender's default, else its newest active setup. (max length 64) |
| `order.preferred_upi_app` | string | no | UPI app listed first; omit: the Sender's setting. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`) |
| `order.reference` | string | no | Your reference for this payment, unique in your Business forever (as createPaymentRequest). Required on single sends; campaigns take it per recipient (order_reference) or make one (ns-…). (max length 35) |
| `order.shipping` | string | no | Shipping; omit for 0. Decimal amount in rupees. (max length 16) |
| `order.shipping_address` | MessageOrderShippingAddress or null | no | Where physical goods go (India). |
| `order.shipping_address.address_line1` | string | yes | First line. (min length 1; max length 100) |
| `order.shipping_address.address_line2` | string | no | Second line (optional). (max length 100) |
| `order.shipping_address.city` | string | yes | City. (min length 1; max length 100) |
| `order.shipping_address.name` | string | yes | Recipient name. (min length 1; max length 200) |
| `order.shipping_address.postal_code` | string | yes | 6-digit PIN code. |
| `order.shipping_address.state` | string | yes | State. (min length 1; max length 100) |
| `order.tax` | string | no | Tax; omit for 0. Decimal amount in rupees. (max length 16) |
| `order.total` | string | no | Optional check: refused unless it equals items + tax + shipping - discount. (max length 16) |
| `phone_number` | string | no | End customer's phone number, E.164 (with +country code). Give phone_number or user_id. |
| `products` | MessageProducts or null | no | Catalog, single-product and multi-product templates: the products from the Sender's catalog (connect one first: catalog_not_connected otherwise). |
| `products.product_id` | string | no | Single-product templates: the product's ID in the Sender's catalog (its content ID / retailer ID). (min length 1; max length 100) |
| `products.sections` | array of MessageProductSection or null | no | Multi-product templates: 1–10 sections, at most 30 products in all, no product twice. (max items 10) |
| `products.sections[].product_ids` | array of string | yes | Product IDs in the Sender's catalog, in order. (min items 1; max items 30) |
| `products.sections[].title` | string | yes | Section title. (min length 1; max length 24) |
| `products.thumbnail_product_id` | string | no | Catalog and multi-product templates: the product shown as the picture. Catalog: omit for the catalog's first product. Multi-product: omit for the first product of the first section. (min length 1; max length 100) |
| `sender_id` | string | no | Sender to send from; omit to let NudgeStack pick the oldest Sender where Meta approved the template in this language. (max length 64) |
| `template_id` | string | no | Template to send (tpl_ ID). Give template_id or template_name. (max length 64) |
| `template_name` | string | no | Template to send, by name. Give template_id or template_name. (max length 512) |
| `user_id` | string | no | End customer's WhatsApp user ID (a contact's user_id), for customers known only by username. Give phone_number or user_id. Marketing opt-outs are then enforced by WhatsApp. (max length 160) |
| `variables` | object | no | A value for every variable of the template language (header, body and link variables), by name. Values: 1–1024 characters, no line breaks or tabs, at most 4 spaces in a row; link variables take no spaces. |

**Response 201**: [`MessageView`](#messageview).

## Get a message

`GET /v1/messages/{message_id}` · operation `getMessage` · scope `messages:read` · agent class R (read) · MCP tool `message_get`

Returns the message with its delivery status (updated from Meta's delivery reports). Messages are kept 1 year; their variables, media and coupon code 30 days after they finished.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `message_not_found`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `message_id` | path | string | yes | Message ID. |

**Response 200**: [`MessageView`](#messageview).

## Objects

### MessageView

| Field | Type | Required | Description |
|---|---|---|---|
| `accepted_at` | string (date-time) or null | yes | Meta acceptance time (UTC). |
| `campaign_id` | string or null | yes | Campaign the message belongs to; null for single sends. |
| `cards` | array of MessageCard or null | yes | Carousel cards sent; null if none or once cleared. |
| `cards[].media` | MediaView or null | no | Buy-now carousels: the card's image or video (public HTTPS link, as the template's card header type). |
| `cards[].media.filename` | string | no | File name shown for documents. |
| `cards[].media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `cards[].order` | MessageOrder or null | no | Buy-now carousels: the card's order, paid with its Buy now button. |
| `cards[].order.currency` | string | yes | Currency (WhatsApp payments: INR only). (One of `INR`) |
| `cards[].order.discount` | string | no | Discount; omit for 0. Decimal amount in rupees. (max length 16) |
| `cards[].order.expires_in_minutes` | integer (int32) | no | Minutes the customer can pay; omit: the Sender's default_expiry_minutes. (min 6; max 43200) |
| `cards[].order.goods_type` | string | no | digital or physical goods; omit to use the Sender's item_defaults. (One of `digital`, `physical`) |
| `cards[].order.items` | array of MessageOrderItem | yes | What the customer pays for (names and prices; not catalog products). (min items 1; max items 100) |
| `cards[].order.pay_now` | boolean | no | true: the payment card shows only Pay Now, without item review. |
| `cards[].order.payment_options` | array of string or null | no | Ways to pay, as createPaymentRequest; omit: the Sender's upi_only setting decides. (max items 2) |
| `cards[].order.payment_setup_id` | string | no | Payment setup to use; omit: the Sender's default, else its newest active setup. (max length 64) |
| `cards[].order.preferred_upi_app` | string | no | UPI app listed first; omit: the Sender's setting. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`) |
| `cards[].order.reference` | string | no | Your reference for this payment, unique in your Business forever (as createPaymentRequest). Required on single sends; campaigns take it per recipient (order_reference) or make one (ns-…). (max length 35) |
| `cards[].order.shipping` | string | no | Shipping; omit for 0. Decimal amount in rupees. (max length 16) |
| `cards[].order.shipping_address` | MessageOrderShippingAddress or null | no | Where physical goods go (India). |
| `cards[].order.tax` | string | no | Tax; omit for 0. Decimal amount in rupees. (max length 16) |
| `cards[].order.total` | string | no | Optional check: refused unless it equals items + tax + shipping - discount. (max length 16) |
| `cards[].product_id` | string | no | Product carousels: the card's product ID in the Sender's catalog. (min length 1; max length 100) |
| `cards[].variables` | object | no | Values for the card's own variables (its text and link), by name; same rules as variables. |
| `category` | string | yes | Template category at send time: marketing went through Meta's Marketing Messages API. (One of `utility`, `marketing`) |
| `channel` | string | yes | Delivery channel. (One of `whatsapp`) |
| `content_cleared` | boolean | yes | True once variables, media, location, coupon code, products, cards and order were deleted (30 days after the message finished); the record itself is kept 1 year. |
| `coupon_code` | string or null | yes | Coupon code sent; null if none or once cleared. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `delivered_at` | string (date-time) or null | yes | Delivery time reported by Meta (UTC). |
| `error` | MessageError or null | yes | Why the message did not arrive; null otherwise. |
| `error.code` | string | yes | Why the message did not arrive. Extensible: handle unknown values as provider_error. recipient_unreachable: the number cannot receive WhatsApp messages (not on WhatsApp, old app). recipient_rate_limited: too many messages to this number in a short time; retry later. recipient_marketing_limit: Meta limits how many marketing messages a person gets; retry after 24 hours at the earliest. recipient_opted_out: the customer stopped offers from your Business (also recorded as a marketing preference); do not retry. country_restricted: this Sender may not message the customer's country. template_unavailable: Meta paused, disabled or does not have the template in this language (see the template's status). template_parameter_invalid: Meta refused a variable value, media link or coupon code. marketing_not_enabled: the Sender's Messaging account must accept Meta's Marketing Messages terms (see the Sender's marketing_messages). sender_unavailable: the Sender cannot send now (see its status). throughput_limited: sending too fast. provider_declined: Meta declined it (e.g. ecosystem protection). provider_error: Meta failed. internal_error: NudgeStack failed before handing it over; send again. undelivered: not delivered before the template's validity ran out. unknown: the send was interrupted; it may have arrived — check before sending again. payment_not_created: a Buy-now campaign recipient's order was refused when its message was handed over (e.g. its reference is already used); nothing was sent. (One of `recipient_unreachable`, `recipient_rate_limited`, `recipient_marketing_limit`, `recipient_opted_out`, `country_restricted`, `template_unavailable`, `template_parameter_invalid`, `marketing_not_enabled`, `sender_unavailable`, `throughput_limited`, `provider_declined`, `provider_error`, `internal_error`, `undelivered`, `unknown`, `payment_not_created`) |
| `error.detail` | string | no | Plain-language reason and what to do, specific to provider_code when NudgeStack knows it. For people: wording may change; branch on code. Always present in current responses; absent from Events recorded before 2026-12-09. |
| `error.provider_code` | integer (int32) or null | yes | Provider's error code (Meta), for support; null if none. |
| `expires_at` | string (date-time) | yes | Not delivered by this time (UTC) = undelivered: the template's validity, else Meta's default of 30 days. For queued campaign recipients it is provisional: the window starts when the message is handed over. |
| `failed_at` | string (date-time) or null | yes | Failure time (UTC). |
| `id` | string | yes | Message ID. |
| `language` | string | yes | Template language sent. |
| `location` | LocationView or null | yes | Header location sent; null if none or once cleared. |
| `location.address` | string | no | Address shown with the pin. (max length 400) |
| `location.latitude` | number (double) | yes | Latitude in degrees. (min -90; max 90) |
| `location.longitude` | number (double) | yes | Longitude in degrees. (min -180; max 180) |
| `location.name` | string | no | Place name shown with the pin. (max length 400) |
| `media` | MediaView or null | yes | Header file sent; null if none or once cleared. |
| `media.filename` | string | no | File name shown for documents. |
| `media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `order` | MessageOrder or null | yes | Buy-now order sent; null if none or once cleared. |
| `order.currency` | string | yes | Currency (WhatsApp payments: INR only). (One of `INR`) |
| `order.discount` | string | no | Discount; omit for 0. Decimal amount in rupees. (max length 16) |
| `order.expires_in_minutes` | integer (int32) | no | Minutes the customer can pay; omit: the Sender's default_expiry_minutes. (min 6; max 43200) |
| `order.goods_type` | string | no | digital or physical goods; omit to use the Sender's item_defaults. (One of `digital`, `physical`) |
| `order.items` | array of MessageOrderItem | yes | What the customer pays for (names and prices; not catalog products). (min items 1; max items 100) |
| `order.items[].amount` | string | yes | Unit price. Decimal amount in rupees (major units), up to 2 decimals. (max length 16) |
| `order.items[].country_of_origin` | string | no | Where it is made; omit to use the Sender's item_defaults. |
| `order.items[].importer_address` | MessageOrderImporterAddress or null | no | Importer address; omit to use the Sender's item_defaults. |
| `order.items[].importer_name` | string | no | Importer; omit to use the Sender's item_defaults. (min length 1; max length 200) |
| `order.items[].name` | string | yes | What it is, as the customer sees it. (min length 1; max length 60) |
| `order.items[].quantity` | integer (int32) | yes | How many. (min 1; max 100000) |
| `order.pay_now` | boolean | no | true: the payment card shows only Pay Now, without item review. |
| `order.payment_options` | array of string or null | no | Ways to pay, as createPaymentRequest; omit: the Sender's upi_only setting decides. (max items 2) |
| `order.payment_setup_id` | string | no | Payment setup to use; omit: the Sender's default, else its newest active setup. (max length 64) |
| `order.preferred_upi_app` | string | no | UPI app listed first; omit: the Sender's setting. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`) |
| `order.reference` | string | no | Your reference for this payment, unique in your Business forever (as createPaymentRequest). Required on single sends; campaigns take it per recipient (order_reference) or make one (ns-…). (max length 35) |
| `order.shipping` | string | no | Shipping; omit for 0. Decimal amount in rupees. (max length 16) |
| `order.shipping_address` | MessageOrderShippingAddress or null | no | Where physical goods go (India). |
| `order.shipping_address.address_line1` | string | yes | First line. (min length 1; max length 100) |
| `order.shipping_address.address_line2` | string | no | Second line (optional). (max length 100) |
| `order.shipping_address.city` | string | yes | City. (min length 1; max length 100) |
| `order.shipping_address.name` | string | yes | Recipient name. (min length 1; max length 200) |
| `order.shipping_address.postal_code` | string | yes | 6-digit PIN code. |
| `order.shipping_address.state` | string | yes | State. (min length 1; max length 100) |
| `order.tax` | string | no | Tax; omit for 0. Decimal amount in rupees. (max length 16) |
| `order.total` | string | no | Optional check: refused unless it equals items + tax + shipping - discount. (max length 16) |
| `order_reference` | string or null | yes | Campaign recipients of Buy-now templates: the reference of this recipient's payment request (theirs or ns-…); null otherwise (single sends carry it in order.reference). Kept after content is cleared. |
| `phone_number` | string or null | yes | End customer's phone number, E.164; null when sent by user_id. |
| `products` | MessageProducts or null | yes | Products sent; null if none or once cleared. |
| `products.product_id` | string | no | Single-product templates: the product's ID in the Sender's catalog (its content ID / retailer ID). (min length 1; max length 100) |
| `products.sections` | array of MessageProductSection or null | no | Multi-product templates: 1–10 sections, at most 30 products in all, no product twice. (max items 10) |
| `products.sections[].product_ids` | array of string | yes | Product IDs in the Sender's catalog, in order. (min items 1; max items 30) |
| `products.sections[].title` | string | yes | Section title. (min length 1; max length 24) |
| `products.thumbnail_product_id` | string | no | Catalog and multi-product templates: the product shown as the picture. Catalog: omit for the catalog's first product. Multi-product: omit for the first product of the first section. (min length 1; max length 100) |
| `read_at` | string (date-time) or null | yes | Read time reported by Meta (UTC). |
| `sender_id` | string | yes | Sender the message was sent from. |
| `sent_at` | string (date-time) or null | yes | Sent time reported by Meta (UTC). |
| `status` | string | yes | queued: a campaign recipient waiting its turn. sending: being handed to Meta. accepted: Meta accepted it. held: Meta holds it while checking the template's quality on a small audience first (pacing); it is sent later or fails. sent: on its way. delivered: on the customer's phone. read: opened. failed: not delivered (see error). undelivered: not delivered before the template's validity ran out. unknown: the send was interrupted (see error). skipped: a campaign recipient never sent because the customer stopped offers (error: recipient_opted_out). cancelled: a campaign recipient still queued when the campaign was cancelled. (One of `queued`, `sending`, `accepted`, `held`, `sent`, `delivered`, `read`, `failed`, `undelivered`, `unknown`, `skipped`, `cancelled`) |
| `template_id` | string | yes | Template sent. |
| `template_name` | string | yes | Template name at send time. |
| `updated_at` | string (date-time) | yes | Last change (UTC), including status changes: poll with the newest updated_at you saw. |
| `user_id` | string or null | yes | End customer's WhatsApp user ID when sent to a customer known only by username; null when sent by phone number. |
| `variables` | object | yes | Values sent for the template's variables; null once cleared (30 days after the message finished). |

