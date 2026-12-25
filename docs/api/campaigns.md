# Campaigns

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## Get campaign settings

`GET /v1/campaign-settings` · operation `getCampaignSettings` · scope `campaigns:read` · agent class R (read) · MCP tool `campaign_settings_get`

The Business's defaults for new campaigns: marketing consent rule, frequency limit and send window.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`CampaignSettingsView`](#campaignsettingsview).

## Change campaign settings

`PATCH /v1/campaign-settings` · operation `updateCampaignSettings` · scope `campaigns:write` · agent class W (write) · MCP tool `campaign_settings_update`

Changes the defaults for campaigns created from now on; existing campaigns keep theirs.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `clear_send_window` | boolean | no | Remove the default send window. |
| `consent_rule` | string | no | Default marketing consent rule. (One of `skip_opted_out`, `only_opted_in`) |
| `frequency_limit_hours` | integer (int64) | no | Default marketing frequency limit; 0 turns it off. (min 0; max 168) |
| `send_window` | SendWindowView or null | no | Default local hours for sending. |
| `send_window.end` | string | yes | End, HH:MM (24-hour), exclusive; earlier than start wraps past midnight. |
| `send_window.start` | string | yes | Start, HH:MM (24-hour), inclusive. |
| `send_window.time_zone` | string | yes | IANA time zone of start and end. (min length 1; max length 64) |

**Response 200**: [`CampaignSettingsView`](#campaignsettingsview).

## List campaigns

`GET /v1/campaigns` · operation `listCampaigns` · scope `campaigns:read` · agent class R (read) · MCP tool `campaign_list`

Lists the Business's campaigns, newest first, with cursor pagination. Poll with `updated_after` for status changes.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `status` | query | string | no | Only campaigns with this status. (One of `draft`, `scheduled`, `running`, `paused`, `completed`, `cancelled`) |
| `updated_after` | query | string (date-time) | no | Only campaigns changed after this time (RFC 3339): poll with the newest updated_at you saw. |

**Response 200**: a page of [`CampaignView`](#campaignview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create a campaign

`POST /v1/campaigns` · operation `createCampaign` · scope `campaigns:write` · agent class A (write; may wait for a person's approval) · MCP tool `campaign_create`

Sends one approved template to many End customers (1–10,000 per request; add more later). Before anything is stored or sent, NudgeStack checks the campaign once: the Sender can send, the template language is approved for it, marketing is enabled, a shared media link works, and the customer count fits Meta's daily messaging limit for the Sender. Each recipient row is checked too: invalid rows (bad numbers, duplicates, variables that do not fit) are listed in `checks.invalid` and not stored; if more than 20% of the rows are invalid the whole request is refused. Customers who stopped offers (marketing) are stored as `skipped`. Use `dry_run: true` to see the checks without creating anything. Messages then go out at a steady pace; follow progress with GET /v1/campaigns/{campaign_id} or the `campaign.*` and `message.status_updated` Events. Instead of listing recipients, give an `audience` of contact segments and tags, with `variables` filled from contact fields; it becomes recipients when the campaign starts. `draft: true` stores the campaign to edit, test (POST /v1/campaigns/{campaign_id}/test) and schedule later. Marketing campaigns apply the Business's consent rule, frequency limit and send window (GET /v1/campaign-settings) unless overridden. Send an `Idempotency-Key` so a retried request never creates two campaigns.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `audience_grew`, `audience_ref_not_found`, `authentication_required`, `business_required`, `campaign_too_large`, `catalog_not_connected`, `commerce_unavailable_on_phone_app`, `flow_not_sendable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `marketing_not_enabled`, `media_unavailable`, `message_quota_exhausted`, `messaging_limit_exceeded`, `no_audience_contacts`, `no_valid_recipients`, `origin_not_allowed`, `payment_amount_over_upi_limit`, `payment_setup_not_found`, `payment_setup_not_ready`, `permission_denied`, `plan_required`, `rate_limited`, `sender_cannot_send`, `sender_not_found`, `template_not_found`, `template_not_ready`, `too_many_active_campaigns`, `too_many_invalid_recipients`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `audience` | AudienceView or null | no | Send to your contacts instead of a list: those in the segments or with the tags given, minus the excluded ones. Resolved when the campaign starts, so contacts added until then are included. |
| `audience.exclude_segment_ids` | array of string or null | no | Minus contacts in any of these segments (csg_ IDs). (max items 10) |
| `audience.exclude_tag_ids` | array of string or null | no | Minus contacts with any of these tags (ctg_ IDs). (max items 10) |
| `audience.segment_ids` | array of string or null | no | Contacts in any of these segments (csg_ IDs). (max items 10) |
| `audience.tag_ids` | array of string or null | no | Contacts with any of these tags (ctg_ IDs). (max items 10) |
| `cards` | array of MessageCard or null | no | Product and Buy-now carousels: the cards every recipient gets, 2–10. Card variables are the same for every recipient. (max items 10) |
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
| `consent_rule` | string | no | Marketing campaigns: override the Business's consent rule (GET /v1/campaign-settings). (One of `skip_opted_out`, `only_opted_in`) |
| `draft` | boolean | no | Store the campaign as a draft to edit, test and schedule later (scheduleCampaign); sends nothing. scheduled_at is required: its planned start. |
| `dry_run` | boolean | no | Run every check and report, store and send nothing. |
| `form` | CampaignFormRequest or null | no | Only for templates with a form button: values every recipient's form opens with. Each recipient gets its own send; answers arrive as flow_response.received. |
| `form.data` | object | no | Values the form's opening screen receives, the same for every recipient; a non-empty JSON object, at most 4 KB. |
| `frequency_limit_hours` | integer (int64) | no | Marketing campaigns: override the Business's frequency limit; 0 turns it off. (min 0; max 168) |
| `language` | string | no | Template language for every recipient; required only when the template has several languages. One campaign per language. |
| `media` | MediaView or null | no | Media header file for every recipient without its own (image: JPEG/PNG ≤ 5 MB; video: MP4 ≤ 16 MB; document: PDF ≤ 100 MB). NudgeStack downloads it once to check it. |
| `media.filename` | string | no | File name shown for documents. |
| `media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `name` | string | no | Your label for the campaign. (max length 100) |
| `order` | MessageOrder or null | no | Buy-now templates: the order every recipient gets; leave reference empty (each recipient gets order_reference or ns-…). Each recipient's message creates its own payment request. Needs scope full. |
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
| `products` | MessageProducts or null | no | Catalog, single- and multi-product templates: the products every recipient gets (as POST /v1/messages). |
| `products.product_id` | string | no | Single-product templates: the product's ID in the Sender's catalog (its content ID / retailer ID). (min length 1; max length 100) |
| `products.sections` | array of MessageProductSection or null | no | Multi-product templates: 1–10 sections, at most 30 products in all, no product twice. (max items 10) |
| `products.sections[].product_ids` | array of string | yes | Product IDs in the Sender's catalog, in order. (min items 1; max items 30) |
| `products.sections[].title` | string | yes | Section title. (min length 1; max length 24) |
| `products.thumbnail_product_id` | string | no | Catalog and multi-product templates: the product shown as the picture. Catalog: omit for the catalog's first product. Multi-product: omit for the first product of the first section. (min length 1; max length 100) |
| `recipients` | array of RecipientRequest or null | no | End customers, up to 10,000 per request; add more with POST /v1/campaigns/{campaign_id}/recipients. Give recipients or audience (a draft may start with neither). (max items 10000) |
| `recipients[].coupon_code` | string | no | Required when the template has a copy-code button: at most 20 characters, no spaces. (max length 64) |
| `recipients[].form_reference` | string | no | Only for templates with a form button: your ID for this customer's send (1–128 characters); the form's answers carry it back. (max length 256) |
| `recipients[].location` | LocationView or null | no | Required when the template has a location header. |
| `recipients[].location.address` | string | no | Address shown with the pin. (max length 400) |
| `recipients[].location.latitude` | number (double) | yes | Latitude in degrees. (min -90; max 90) |
| `recipients[].location.longitude` | number (double) | yes | Longitude in degrees. (min -180; max 180) |
| `recipients[].location.name` | string | no | Place name shown with the pin. (max length 400) |
| `recipients[].media` | MediaView or null | no | This customer's media header file; omit to use the campaign's media. |
| `recipients[].media.filename` | string | no | File name shown for documents. |
| `recipients[].media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `recipients[].order_reference` | string | no | Only for Buy-now templates (not Buy-now carousels): this customer's payment request reference, unique in your Business (1–35 characters: letters, digits, _ . -). Omit to let NudgeStack make one (ns-…). (max length 64) |
| `recipients[].phone_number` | string | yes | End customer's phone number, E.164 (with +country code). (max length 32) |
| `recipients[].variables` | object | no | A value for every variable of the template language, by name (same rules as POST /v1/messages). |
| `scheduled_at` | string (date-time) | no | Start later (RFC 3339, at most 30 days ahead); omit to start now. |
| `send_window` | SendWindowView or null | no | Override the Business's send window: local hours messages go out in. |
| `send_window.end` | string | yes | End, HH:MM (24-hour), exclusive; earlier than start wraps past midnight. |
| `send_window.start` | string | yes | Start, HH:MM (24-hour), inclusive. |
| `send_window.time_zone` | string | yes | IANA time zone of start and end. (min length 1; max length 64) |
| `sender_id` | string | no | Sender to send from; omit to let NudgeStack pick the oldest Sender where Meta approved the template in this language. Fixed for the campaign. (max length 64) |
| `template_id` | string | no | Template to send (tpl_ ID). Give template_id or template_name. (max length 64) |
| `template_name` | string | no | Template to send, by name. Give template_id or template_name. (max length 512) |
| `tracked_links` | array of TrackedLinkView or null | no | Required when the template has tracked URL buttons (URL exactly tracked_link_prefix from GET /v1/campaign-settings plus one variable): the destination of each. NudgeStack fills each recipient's button with its own code, counts opens by people (not link previews or scanners) and redirects. Leave these variables out of recipients' variables. (max items 10) |
| `tracked_links[].add_utm` | boolean | no | Add utm_source (whatsapp), utm_medium (social, so Google Analytics files visits under Organic Social), utm_campaign (the campaign's name), utm_content (button_N) and utm_id (the campaign ID) when it opens. Default true; a destination that already has any utm_ parameter opens as it is. |
| `tracked_links[].url` | string | yes | Where the button opens: an https address. Customers see NudgeStack's redirect in the message, then land here. (min length 10; max length 1500) |
| `tracked_links[].variable` | string | yes | The URL button's template variable. |
| `variables` | object | no | Audience campaigns: where each template variable comes from (a contact field with a fallback, or a fixed value), one for every variable except tracked URL buttons. |

**Response 201**: [`CampaignResultView`](#campaignresultview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Get a campaign

`GET /v1/campaigns/{campaign_id}` · operation `getCampaign` · scope `campaigns:read` · agent class R (read) · MCP tool `campaign_get`

Returns the campaign with its recipients counted by message status.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `campaign_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Response 200**: [`CampaignView`](#campaignview).

## Edit a draft campaign

`PATCH /v1/campaigns/{campaign_id}` · operation `updateCampaign` · scope `campaigns:write` · agent class W (write) · MCP tool `campaign_update`

Changes a draft's name, planned start, audience, variable sources, consent rule, frequency limit or send window. The template, language, Sender and shared content are fixed: cancel the draft and create another to change them.

Error codes: `ambiguous_credentials`, `audience_ref_not_found`, `authentication_required`, `business_required`, `campaign_not_found`, `campaign_not_modifiable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `template_not_ready`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `audience` | AudienceView or null | no | Replace the audience (only for a draft without listed recipients). |
| `audience.exclude_segment_ids` | array of string or null | no | Minus contacts in any of these segments (csg_ IDs). (max items 10) |
| `audience.exclude_tag_ids` | array of string or null | no | Minus contacts with any of these tags (ctg_ IDs). (max items 10) |
| `audience.segment_ids` | array of string or null | no | Contacts in any of these segments (csg_ IDs). (max items 10) |
| `audience.tag_ids` | array of string or null | no | Contacts with any of these tags (ctg_ IDs). (max items 10) |
| `clear_name` | boolean | no | Remove the label. |
| `clear_send_window` | boolean | no | Send at any time. |
| `consent_rule` | string | no | Marketing consent rule for this campaign. (One of `skip_opted_out`, `only_opted_in`) |
| `frequency_limit_hours` | integer (int64) | no | Marketing frequency limit for this campaign; 0 turns it off. (min 0; max 168) |
| `name` | string | no | New label. (max length 100) |
| `scheduled_at` | string (date-time) | no | New planned start (RFC 3339, at most 30 days ahead). |
| `send_window` | SendWindowView or null | no | Local hours this campaign's messages go out in. |
| `send_window.end` | string | yes | End, HH:MM (24-hour), exclusive; earlier than start wraps past midnight. |
| `send_window.start` | string | yes | Start, HH:MM (24-hour), inclusive. |
| `send_window.time_zone` | string | yes | IANA time zone of start and end. (min length 1; max length 64) |
| `tracked_links` | array of TrackedLinkView or null | no | Replace the tracked links' destinations: one for every tracked URL button. Codes already given to listed recipients stay valid and open the new destinations. (max items 10) |
| `tracked_links[].add_utm` | boolean | no | Add utm_source (whatsapp), utm_medium (social, so Google Analytics files visits under Organic Social), utm_campaign (the campaign's name), utm_content (button_N) and utm_id (the campaign ID) when it opens. Default true; a destination that already has any utm_ parameter opens as it is. |
| `tracked_links[].url` | string | yes | Where the button opens: an https address. Customers see NudgeStack's redirect in the message, then land here. (min length 10; max length 1500) |
| `tracked_links[].variable` | string | yes | The URL button's template variable. |
| `variables` | object | no | Replace the variable sources: one for every template variable. |

**Response 200**: [`CampaignView`](#campaignview).

## Cancel a campaign

`POST /v1/campaigns/{campaign_id}/cancel` · operation `cancelCampaign` · scope `campaigns:write` · agent class W (write) · MCP tool `campaign_cancel`

Ends a draft, scheduled, running or paused campaign: queued recipients become cancelled. Messages already handed over continue.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `campaign_not_found`, `campaign_not_modifiable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Response 200**: [`CampaignView`](#campaignview).

## Copy a campaign as a draft

`POST /v1/campaigns/{campaign_id}/copy` · operation `copyCampaign` · scope `campaigns:write` · agent class W (write) · MCP tool `campaign_copy`

Creates a draft with the campaign's template, language, Sender, shared content, audience, variable sources, consent rule, frequency limit and send window, from a campaign in any status. Listed recipients are not copied: add them to the draft (POST /v1/campaigns/{campaign_id}/recipients) or give it an audience. To follow up on what recipients did, target a contact segment with a `campaign` condition (for example read is_not). Edit, test and schedule the draft as any other; nothing is sent until it is scheduled.

Error codes: `ambiguous_credentials`, `audience_ref_not_found`, `authentication_required`, `business_required`, `campaign_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `template_not_found`, `template_not_ready`, `too_many_active_campaigns`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign to copy. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | no | Name of the copy; omit to keep the original's. (min length 1; max length 100) |
| `scheduled_at` | string (date-time) | yes | The copy's planned start (RFC 3339, in the future, at most 30 days ahead); change it until you schedule the copy. |

Minimal example (required fields only):

```json
{
  "scheduled_at": "2026-12-20T04:30:00Z"
}
```

**Response 201**: [`CampaignView`](#campaignview).

## List what each recipient did

`GET /v1/campaigns/{campaign_id}/engagement` · operation `listCampaignEngagement` · scope `campaigns:read` · agent class R (read) · MCP tool `campaign_engagement_list`

Lists the campaign's recipients that WhatsApp accepted, newest first, with their replies, button taps, form submission, carts and payments counted for this campaign, by the same rules as getCampaignReport.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `campaign_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |

**Response 200**: a page of [`RecipientEngagementView`](#recipientengagementview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Pause a campaign

`POST /v1/campaigns/{campaign_id}/pause` · operation `pauseCampaign` · scope `campaigns:write` · agent class W (write) · MCP tool `campaign_pause`

Stops handing new messages to WhatsApp (scheduled or running campaigns). Messages already handed over continue. Resume or cancel it later; a campaign paused for 30 days is cancelled.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `campaign_not_found`, `campaign_not_modifiable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Response 200**: [`CampaignView`](#campaignview).

## List a campaign's recipients

`GET /v1/campaigns/{campaign_id}/recipients` · operation `listCampaignRecipients` · scope `campaigns:read` · agent class R (read) · MCP tool `campaign_recipient_list`

Lists the campaign's recipients as Messages (one per customer, with status and error), newest first. Poll with `updated_after` to fetch only changes. Invalid rows were never stored and are not listed.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `campaign_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `campaign_id` | path | string | yes | Campaign ID. |
| `status` | query | string | no | Only recipients whose message has this status. (One of `queued`, `sending`, `accepted`, `held`, `sent`, `delivered`, `read`, `failed`, `undelivered`, `unknown`, `skipped`, `cancelled`) |
| `updated_after` | query | string (date-time) | no | Only recipients whose message changed after this time (RFC 3339): poll with the newest updated_at you saw. |

**Response 200**: a page of [`MessageView`](#messageview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Add recipients to a campaign

`POST /v1/campaigns/{campaign_id}/recipients` · operation `addCampaignRecipients` · scope `campaigns:write` · agent class A (write; may wait for a person's approval) · MCP tool `campaign_add_recipients`

Adds 1–10,000 End customers to a draft, scheduled, running or paused campaign of listed recipients, with the same checks as creating it (customers already in the campaign are refused as duplicates). `dry_run: true` reports without storing.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `campaign_not_found`, `campaign_not_modifiable`, `campaign_too_large`, `catalog_not_connected`, `commerce_unavailable_on_phone_app`, `flow_not_sendable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `marketing_not_enabled`, `media_unavailable`, `message_quota_exhausted`, `messaging_limit_exceeded`, `no_valid_recipients`, `origin_not_allowed`, `payment_amount_over_upi_limit`, `payment_setup_not_found`, `payment_setup_not_ready`, `permission_denied`, `plan_required`, `rate_limited`, `sender_cannot_send`, `sender_not_found`, `template_not_found`, `template_not_ready`, `too_many_invalid_recipients`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `dry_run` | boolean | no | Run every check and report, store nothing. |
| `recipients` | array of RecipientRequest | yes | End customers to add, 1–10,000 per request. (min items 1; max items 10000) |
| `recipients[].coupon_code` | string | no | Required when the template has a copy-code button: at most 20 characters, no spaces. (max length 64) |
| `recipients[].form_reference` | string | no | Only for templates with a form button: your ID for this customer's send (1–128 characters); the form's answers carry it back. (max length 256) |
| `recipients[].location` | LocationView or null | no | Required when the template has a location header. |
| `recipients[].location.address` | string | no | Address shown with the pin. (max length 400) |
| `recipients[].location.latitude` | number (double) | yes | Latitude in degrees. (min -90; max 90) |
| `recipients[].location.longitude` | number (double) | yes | Longitude in degrees. (min -180; max 180) |
| `recipients[].location.name` | string | no | Place name shown with the pin. (max length 400) |
| `recipients[].media` | MediaView or null | no | This customer's media header file; omit to use the campaign's media. |
| `recipients[].media.filename` | string | no | File name shown for documents. |
| `recipients[].media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `recipients[].order_reference` | string | no | Only for Buy-now templates (not Buy-now carousels): this customer's payment request reference, unique in your Business (1–35 characters: letters, digits, _ . -). Omit to let NudgeStack make one (ns-…). (max length 64) |
| `recipients[].phone_number` | string | yes | End customer's phone number, E.164 (with +country code). (max length 32) |
| `recipients[].variables` | object | no | A value for every variable of the template language, by name (same rules as POST /v1/messages). |

Minimal example (required fields only):

```json
{
  "recipients": [
    {
      "phone_number": "+919876543210"
    }
  ]
}
```

**Response 200**: [`CampaignResultView`](#campaignresultview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Get a campaign's report

`GET /v1/campaigns/{campaign_id}/report` · operation `getCampaignReport` · scope `campaigns:read` · agent class R (read) · MCP tool `campaign_report`

Reports how far recipients got (handed over, delivered, read, failed and skipped with reasons) and what they did: replies, quick-reply button taps, form submissions, WhatsApp carts and confirmed payments with their value, and opt-outs. Direct outcomes are linked to the campaign message itself; influenced ones happened within the attribution window after it was delivered, and belong to the newest campaign message the customer got from that Sender, so campaigns never share one outcome. Figures are read live and keep changing while customers act. Activity past its retention, or of an erased customer, is no longer counted.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `campaign_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Response 200**: [`CampaignReportView`](#campaignreportview).

## Resume a campaign

`POST /v1/campaigns/{campaign_id}/resume` · operation `resumeCampaign` · scope `campaigns:write` · agent class A (write; may wait for a person's approval) · MCP tool `campaign_resume`

Continues a paused campaign after checking again that the Sender can send, the template is approved and any shared media link works. A campaign paused before its start returns to scheduled.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `audience_grew`, `authentication_required`, `business_required`, `campaign_not_found`, `campaign_not_modifiable`, `campaign_too_large`, `flow_not_sendable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `marketing_not_enabled`, `media_unavailable`, `message_quota_exhausted`, `origin_not_allowed`, `permission_denied`, `plan_required`, `rate_limited`, `sender_cannot_send`, `template_not_ready`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Response 200**: [`CampaignView`](#campaignview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Schedule a draft campaign

`POST /v1/campaigns/{campaign_id}/schedule` · operation `scheduleCampaign` · scope `campaigns:write` · agent class A (write; may wait for a person's approval) · MCP tool `campaign_schedule`

Runs every check of creating a campaign on a draft and schedules it: at `scheduled_at`, or now when omitted. An audience becomes recipients when the campaign starts, so contacts added until then are included. `dry_run: true` reports without changing anything.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `audience_grew`, `audience_ref_not_found`, `authentication_required`, `business_required`, `campaign_changed`, `campaign_not_found`, `campaign_not_modifiable`, `campaign_too_large`, `catalog_not_connected`, `commerce_unavailable_on_phone_app`, `flow_not_sendable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `marketing_not_enabled`, `media_unavailable`, `message_quota_exhausted`, `messaging_limit_exceeded`, `no_audience_contacts`, `no_valid_recipients`, `origin_not_allowed`, `payment_amount_over_upi_limit`, `payment_setup_not_found`, `payment_setup_not_ready`, `permission_denied`, `plan_required`, `rate_limited`, `sender_cannot_send`, `sender_not_found`, `template_not_found`, `template_not_ready`, `too_many_invalid_recipients`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `dry_run` | boolean | no | Run every check and report, change nothing. |
| `scheduled_at` | string (date-time) | no | Start at this time (RFC 3339, at most 30 days ahead); omit to start now. |

**Response 200**: [`CampaignResultView`](#campaignresultview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Send a test of a campaign

`POST /v1/campaigns/{campaign_id}/test` · operation `testCampaign` · scope `campaigns:write` · agent class A (write; may wait for a person's approval) · MCP tool `campaign_test`

Sends the campaign's message to 1–5 numbers as single messages (not part of the campaign, never counted in it), so you see it as customers will. An audience campaign fills variables from each number's contact, or the fallbacks; give `variables` to set them yourself. Works in any status. Each test is a real WhatsApp message and is charged by Meta.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `campaign_not_found`, `campaign_test_not_available`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `marketing_not_enabled`, `message_quota_exhausted`, `origin_not_allowed`, `permission_denied`, `plan_required`, `rate_limited`, `sender_cannot_send`, `template_not_ready`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `phone_numbers` | array of string | yes | Numbers to send the test to, E.164; 1–5. (min items 1; max items 5) |
| `variables` | object | no | Values for the template's variables; omit for an audience campaign to fill them from each number's contact (or the fallbacks). |

Minimal example (required fields only):

```json
{
  "phone_numbers": [
    "+919876543210"
  ]
}
```

**Response 200**: [`TestCampaignOutputBody`](#testcampaignoutputbody).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Get a Sender's daily messaging limit

`GET /v1/senders/{sender_id}/messaging-limit` · operation `getSenderMessagingLimit` · scope `campaigns:read` · agent class R (read) · MCP tool `sender_messaging_limit_get`

Reads the Sender's daily limit of new customers live from the channel and counts the customers the Business reached in the last 24 hours, so you can size a campaign before creating it. Campaigns larger than the limit are refused when they are created or scheduled.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`SenderMessagingLimitView`](#sendermessaginglimitview).

## Objects

### CampaignSettingsView

| Field | Type | Required | Description |
|---|---|---|---|
| `consent_rule` | string | yes | Marketing campaigns: skip_opted_out skips customers who chose Stop offers; only_opted_in also skips contacts without recorded opt-in consent. (One of `skip_opted_out`, `only_opted_in`) |
| `frequency_limit_hours` | integer (int64) | yes | Marketing campaigns skip a customer who got a marketing message from this Business within this many hours; 0 turns it off. (min 0; max 168) |
| `send_window` | SendWindowView or null | yes | Local hours messages go out in; null: any time. |
| `send_window.end` | string | yes | End, HH:MM (24-hour), exclusive; earlier than start wraps past midnight. |
| `send_window.start` | string | yes | Start, HH:MM (24-hour), inclusive. |
| `send_window.time_zone` | string | yes | IANA time zone of start and end. (min length 1; max length 64) |
| `tracked_link_prefix` | string | yes | Read-only. To count who opens a campaign's link, give the template a URL button whose URL is exactly this prefix followed by one variable (e.g. …/l/{{1}}; Meta asks for a sample value: use any 28 letters and digits), then give the real destination in the campaign's tracked_links. Each recipient's button gets its own code; NudgeStack counts the open and redirects. Empty when tracked links are not available. |
| `updated_at` | string (date-time) or null | yes | Last change (UTC); null while NudgeStack's defaults apply. |

### CampaignView

| Field | Type | Required | Description |
|---|---|---|---|
| `audience` | AudienceView or null | yes | The contacts targeted; null for a campaign of listed recipients. |
| `audience.exclude_segment_ids` | array of string or null | no | Minus contacts in any of these segments (csg_ IDs). (max items 10) |
| `audience.exclude_tag_ids` | array of string or null | no | Minus contacts with any of these tags (ctg_ IDs). (max items 10) |
| `audience.segment_ids` | array of string or null | no | Contacts in any of these segments (csg_ IDs). (max items 10) |
| `audience.tag_ids` | array of string or null | no | Contacts with any of these tags (ctg_ IDs). (max items 10) |
| `audience_resolved_at` | string (date-time) or null | yes | When the audience became recipients (UTC): at the start. Null before, and for listed recipients. |
| `cards` | array of MessageCard or null | yes | Carousel cards every recipient gets; null if none or once cleared. |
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
| `category` | string | yes | Template category at creation. (One of `utility`, `marketing`) |
| `channel` | string | yes | Delivery channel. (One of `whatsapp`) |
| `consent_rule` | string | yes | Marketing consent rule this campaign applies. (One of `skip_opted_out`, `only_opted_in`) |
| `counts` | object | yes | Recipients by message status, now. Per-recipient detail: GET /v1/campaigns/{campaign_id}/recipients. |
| `counts.accepted` | integer (int64) | yes | Accepted by Meta, not yet sent. |
| `counts.cancelled` | integer (int64) | yes | Still queued when the campaign was cancelled. |
| `counts.delivered` | integer (int64) | yes | On the customer's phone. |
| `counts.failed` | integer (int64) | yes | Not delivered; see each message's error. |
| `counts.held` | integer (int64) | yes | Held by Meta while it checks the template's quality (pacing). |
| `counts.queued` | integer (int64) | yes | Waiting to be handed to WhatsApp. |
| `counts.read` | integer (int64) | yes | Opened. |
| `counts.sending` | integer (int64) | yes | Being handed over now. |
| `counts.sent` | integer (int64) | yes | On their way. |
| `counts.skipped` | integer (int64) | yes | Never sent: the customer stopped offers, or WhatsApp does not deliver this category to their country. |
| `counts.total` | integer (int64) | yes | Every stored recipient (invalid rows are not stored). |
| `counts.undelivered` | integer (int64) | yes | Not delivered before the template's validity ran out. |
| `counts.unknown` | integer (int64) | yes | Hand-over interrupted; may have arrived. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `finished_at` | string (date-time) or null | yes | When it completed or was cancelled (UTC). |
| `form_data` | object or null | yes | Values every recipient's form opens with (templates with a form button); null if none. |
| `frequency_limit_hours` | integer (int64) | yes | Marketing frequency limit this campaign applies, in hours; 0: off. (min 0; max 168) |
| `id` | string | yes | Campaign ID; empty in a dry run (nothing stored). |
| `language` | string | yes | Template language sent to every recipient. |
| `media` | MediaView or null | yes | Media header file shared by recipients without their own; null if none. |
| `media.filename` | string | no | File name shown for documents. |
| `media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `name` | string or null | yes | Your label for the campaign; null if none. |
| `order` | MessageOrder or null | yes | Buy-now order every recipient gets, each with its own reference and payment request; null if none or once cleared. |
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
| `paused_at` | string (date-time) or null | yes | When it was paused (UTC); null unless paused. A campaign paused for 30 days is cancelled. |
| `paused_reason` | string or null | yes | Why the campaign is paused; null otherwise. business: you paused it. template_unavailable: Meta paused, disabled or no longer has the template for this Sender. template_changed: the template's variables or header changed; cancel and create a new campaign. sender_unavailable: the Sender cannot send (see its status, e.g. payment method). marketing_not_enabled: the Sender's account must accept Meta's Marketing Messages terms. media_unavailable: WhatsApp could not download the shared media link. payment_setup_unavailable: a Buy-now campaign's Sender has no active payment setup (see its payment setups). catalog_unavailable: a product campaign's Sender has no catalog connected, or is a WhatsApp Business app number (see GET /v1/senders/{sender_id}/commerce). plan_limit_reached: your plan stopped sending (message quota used up; see GET /v1/billing/usage); resume after the period resets or a move to a larger plan. messaging_limit_exceeded: the audience grew past the Sender's Meta messaging limit by the start; recipients are stored, and resuming sends them all (Meta may refuse those past the limit). audience_too_large: the audience grew past the most recipients a campaign may have; nothing was stored: narrow its segments, then resume. audience_grew: by the start the audience was more than 10% larger than the number a person approved; nothing was stored: resume to have a person approve the new number, or narrow it. Fix the cause, then resume. Extensible: new reasons may be added; treat an unknown one as a reason to check the campaign before resuming. |
| `products` | MessageProducts or null | yes | Products every recipient gets (catalog, single- and multi-product templates); null if none or once cleared. |
| `products.product_id` | string | no | Single-product templates: the product's ID in the Sender's catalog (its content ID / retailer ID). (min length 1; max length 100) |
| `products.sections` | array of MessageProductSection or null | no | Multi-product templates: 1–10 sections, at most 30 products in all, no product twice. (max items 10) |
| `products.sections[].product_ids` | array of string | yes | Product IDs in the Sender's catalog, in order. (min items 1; max items 30) |
| `products.sections[].title` | string | yes | Section title. (min length 1; max length 24) |
| `products.thumbnail_product_id` | string | no | Catalog and multi-product templates: the product shown as the picture. Catalog: omit for the catalog's first product. Multi-product: omit for the first product of the first section. (min length 1; max length 100) |
| `scheduled_at` | string (date-time) | yes | When sending starts (UTC): creation time unless scheduled. |
| `send_window` | SendWindowView or null | yes | Local hours messages go out in; null: any time. |
| `send_window.end` | string | yes | End, HH:MM (24-hour), exclusive; earlier than start wraps past midnight. |
| `send_window.start` | string | yes | Start, HH:MM (24-hour), inclusive. |
| `send_window.time_zone` | string | yes | IANA time zone of start and end. (min length 1; max length 64) |
| `sender_id` | string | yes | Sender every message goes out from. |
| `started_at` | string (date-time) or null | yes | When sending started (UTC). |
| `status` | string | yes | Extensible: new statuses may be added; treat an unknown one as not sending. draft: being prepared; sends nothing until scheduleCampaign (scheduled_at is its planned start); cancelled if not scheduled within 30 days of creation. scheduled: waits for scheduled_at. running: messages are being handed to WhatsApp at a steady pace. paused: nothing new is handed over (see paused_reason); resume or cancel it. completed: every recipient was handed over or skipped; delivery updates continue per message. cancelled: stopped; recipients still queued were cancelled. |
| `template_id` | string | yes | Template sent. |
| `template_name` | string | yes | Template name at creation. |
| `tracked_links` | array of TrackedLinkView | yes | Destinations of the template's tracked URL buttons; empty if it has none. Opens are in the campaign report (engagement.clicks). |
| `tracked_links[].add_utm` | boolean | no | Add utm_source (whatsapp), utm_medium (social, so Google Analytics files visits under Organic Social), utm_campaign (the campaign's name), utm_content (button_N) and utm_id (the campaign ID) when it opens. Default true; a destination that already has any utm_ parameter opens as it is. |
| `tracked_links[].url` | string | yes | Where the button opens: an https address. Customers see NudgeStack's redirect in the message, then land here. (min length 10; max length 1500) |
| `tracked_links[].variable` | string | yes | The URL button's template variable. |
| `updated_at` | string (date-time) | yes | Last change of the campaign itself (UTC), not of its counts: poll campaigns with the newest updated_at you saw. |
| `variables` | object | yes | Where each template variable comes from for audience contacts; null for listed recipients. |

### CampaignResultView

| Field | Type | Required | Description |
|---|---|---|---|
| `campaign` | object | yes | The campaign after this request (a preview with an empty id for a dry run). |
| `campaign.audience` | AudienceView or null | yes | The contacts targeted; null for a campaign of listed recipients. |
| `campaign.audience.exclude_segment_ids` | array of string or null | no | Minus contacts in any of these segments (csg_ IDs). (max items 10) |
| `campaign.audience.exclude_tag_ids` | array of string or null | no | Minus contacts with any of these tags (ctg_ IDs). (max items 10) |
| `campaign.audience.segment_ids` | array of string or null | no | Contacts in any of these segments (csg_ IDs). (max items 10) |
| `campaign.audience.tag_ids` | array of string or null | no | Contacts with any of these tags (ctg_ IDs). (max items 10) |
| `campaign.audience_resolved_at` | string (date-time) or null | yes | When the audience became recipients (UTC): at the start. Null before, and for listed recipients. |
| `campaign.cards` | array of MessageCard or null | yes | Carousel cards every recipient gets; null if none or once cleared. |
| `campaign.cards[].media` | MediaView or null | no | Buy-now carousels: the card's image or video (public HTTPS link, as the template's card header type). |
| `campaign.cards[].order` | MessageOrder or null | no | Buy-now carousels: the card's order, paid with its Buy now button. |
| `campaign.cards[].product_id` | string | no | Product carousels: the card's product ID in the Sender's catalog. (min length 1; max length 100) |
| `campaign.cards[].variables` | object | no | Values for the card's own variables (its text and link), by name; same rules as variables. |
| `campaign.category` | string | yes | Template category at creation. (One of `utility`, `marketing`) |
| `campaign.channel` | string | yes | Delivery channel. (One of `whatsapp`) |
| `campaign.consent_rule` | string | yes | Marketing consent rule this campaign applies. (One of `skip_opted_out`, `only_opted_in`) |
| `campaign.counts` | object | yes | Recipients by message status, now. Per-recipient detail: GET /v1/campaigns/{campaign_id}/recipients. |
| `campaign.counts.accepted` | integer (int64) | yes | Accepted by Meta, not yet sent. |
| `campaign.counts.cancelled` | integer (int64) | yes | Still queued when the campaign was cancelled. |
| `campaign.counts.delivered` | integer (int64) | yes | On the customer's phone. |
| `campaign.counts.failed` | integer (int64) | yes | Not delivered; see each message's error. |
| `campaign.counts.held` | integer (int64) | yes | Held by Meta while it checks the template's quality (pacing). |
| `campaign.counts.queued` | integer (int64) | yes | Waiting to be handed to WhatsApp. |
| `campaign.counts.read` | integer (int64) | yes | Opened. |
| `campaign.counts.sending` | integer (int64) | yes | Being handed over now. |
| `campaign.counts.sent` | integer (int64) | yes | On their way. |
| `campaign.counts.skipped` | integer (int64) | yes | Never sent: the customer stopped offers, or WhatsApp does not deliver this category to their country. |
| `campaign.counts.total` | integer (int64) | yes | Every stored recipient (invalid rows are not stored). |
| `campaign.counts.undelivered` | integer (int64) | yes | Not delivered before the template's validity ran out. |
| `campaign.counts.unknown` | integer (int64) | yes | Hand-over interrupted; may have arrived. |
| `campaign.created_at` | string (date-time) | yes | Creation time (UTC). |
| `campaign.finished_at` | string (date-time) or null | yes | When it completed or was cancelled (UTC). |
| `campaign.form_data` | object or null | yes | Values every recipient's form opens with (templates with a form button); null if none. |
| `campaign.frequency_limit_hours` | integer (int64) | yes | Marketing frequency limit this campaign applies, in hours; 0: off. (min 0; max 168) |
| `campaign.id` | string | yes | Campaign ID; empty in a dry run (nothing stored). |
| `campaign.language` | string | yes | Template language sent to every recipient. |
| `campaign.media` | MediaView or null | yes | Media header file shared by recipients without their own; null if none. |
| `campaign.media.filename` | string | no | File name shown for documents. |
| `campaign.media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `campaign.name` | string or null | yes | Your label for the campaign; null if none. |
| `campaign.order` | MessageOrder or null | yes | Buy-now order every recipient gets, each with its own reference and payment request; null if none or once cleared. |
| `campaign.order.currency` | string | yes | Currency (WhatsApp payments: INR only). (One of `INR`) |
| `campaign.order.discount` | string | no | Discount; omit for 0. Decimal amount in rupees. (max length 16) |
| `campaign.order.expires_in_minutes` | integer (int32) | no | Minutes the customer can pay; omit: the Sender's default_expiry_minutes. (min 6; max 43200) |
| `campaign.order.goods_type` | string | no | digital or physical goods; omit to use the Sender's item_defaults. (One of `digital`, `physical`) |
| `campaign.order.items` | array of MessageOrderItem | yes | What the customer pays for (names and prices; not catalog products). (min items 1; max items 100) |
| `campaign.order.pay_now` | boolean | no | true: the payment card shows only Pay Now, without item review. |
| `campaign.order.payment_options` | array of string or null | no | Ways to pay, as createPaymentRequest; omit: the Sender's upi_only setting decides. (max items 2) |
| `campaign.order.payment_setup_id` | string | no | Payment setup to use; omit: the Sender's default, else its newest active setup. (max length 64) |
| `campaign.order.preferred_upi_app` | string | no | UPI app listed first; omit: the Sender's setting. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`) |
| `campaign.order.reference` | string | no | Your reference for this payment, unique in your Business forever (as createPaymentRequest). Required on single sends; campaigns take it per recipient (order_reference) or make one (ns-…). (max length 35) |
| `campaign.order.shipping` | string | no | Shipping; omit for 0. Decimal amount in rupees. (max length 16) |
| `campaign.order.shipping_address` | MessageOrderShippingAddress or null | no | Where physical goods go (India). |
| `campaign.order.tax` | string | no | Tax; omit for 0. Decimal amount in rupees. (max length 16) |
| `campaign.order.total` | string | no | Optional check: refused unless it equals items + tax + shipping - discount. (max length 16) |
| `campaign.paused_at` | string (date-time) or null | yes | When it was paused (UTC); null unless paused. A campaign paused for 30 days is cancelled. |
| `campaign.paused_reason` | string or null | yes | Why the campaign is paused; null otherwise. business: you paused it. template_unavailable: Meta paused, disabled or no longer has the template for this Sender. template_changed: the template's variables or header changed; cancel and create a new campaign. sender_unavailable: the Sender cannot send (see its status, e.g. payment method). marketing_not_enabled: the Sender's account must accept Meta's Marketing Messages terms. media_unavailable: WhatsApp could not download the shared media link. payment_setup_unavailable: a Buy-now campaign's Sender has no active payment setup (see its payment setups). catalog_unavailable: a product campaign's Sender has no catalog connected, or is a WhatsApp Business app number (see GET /v1/senders/{sender_id}/commerce). plan_limit_reached: your plan stopped sending (message quota used up; see GET /v1/billing/usage); resume after the period resets or a move to a larger plan. messaging_limit_exceeded: the audience grew past the Sender's Meta messaging limit by the start; recipients are stored, and resuming sends them all (Meta may refuse those past the limit). audience_too_large: the audience grew past the most recipients a campaign may have; nothing was stored: narrow its segments, then resume. audience_grew: by the start the audience was more than 10% larger than the number a person approved; nothing was stored: resume to have a person approve the new number, or narrow it. Fix the cause, then resume. Extensible: new reasons may be added; treat an unknown one as a reason to check the campaign before resuming. |
| `campaign.products` | MessageProducts or null | yes | Products every recipient gets (catalog, single- and multi-product templates); null if none or once cleared. |
| `campaign.products.product_id` | string | no | Single-product templates: the product's ID in the Sender's catalog (its content ID / retailer ID). (min length 1; max length 100) |
| `campaign.products.sections` | array of MessageProductSection or null | no | Multi-product templates: 1–10 sections, at most 30 products in all, no product twice. (max items 10) |
| `campaign.products.thumbnail_product_id` | string | no | Catalog and multi-product templates: the product shown as the picture. Catalog: omit for the catalog's first product. Multi-product: omit for the first product of the first section. (min length 1; max length 100) |
| `campaign.scheduled_at` | string (date-time) | yes | When sending starts (UTC): creation time unless scheduled. |
| `campaign.send_window` | SendWindowView or null | yes | Local hours messages go out in; null: any time. |
| `campaign.send_window.end` | string | yes | End, HH:MM (24-hour), exclusive; earlier than start wraps past midnight. |
| `campaign.send_window.start` | string | yes | Start, HH:MM (24-hour), inclusive. |
| `campaign.send_window.time_zone` | string | yes | IANA time zone of start and end. (min length 1; max length 64) |
| `campaign.sender_id` | string | yes | Sender every message goes out from. |
| `campaign.started_at` | string (date-time) or null | yes | When sending started (UTC). |
| `campaign.status` | string | yes | Extensible: new statuses may be added; treat an unknown one as not sending. draft: being prepared; sends nothing until scheduleCampaign (scheduled_at is its planned start); cancelled if not scheduled within 30 days of creation. scheduled: waits for scheduled_at. running: messages are being handed to WhatsApp at a steady pace. paused: nothing new is handed over (see paused_reason); resume or cancel it. completed: every recipient was handed over or skipped; delivery updates continue per message. cancelled: stopped; recipients still queued were cancelled. |
| `campaign.template_id` | string | yes | Template sent. |
| `campaign.template_name` | string | yes | Template name at creation. |
| `campaign.tracked_links` | array of TrackedLinkView | yes | Destinations of the template's tracked URL buttons; empty if it has none. Opens are in the campaign report (engagement.clicks). |
| `campaign.tracked_links[].add_utm` | boolean | no | Add utm_source (whatsapp), utm_medium (social, so Google Analytics files visits under Organic Social), utm_campaign (the campaign's name), utm_content (button_N) and utm_id (the campaign ID) when it opens. Default true; a destination that already has any utm_ parameter opens as it is. |
| `campaign.tracked_links[].url` | string | yes | Where the button opens: an https address. Customers see NudgeStack's redirect in the message, then land here. (min length 10; max length 1500) |
| `campaign.tracked_links[].variable` | string | yes | The URL button's template variable. |
| `campaign.updated_at` | string (date-time) | yes | Last change of the campaign itself (UTC), not of its counts: poll campaigns with the newest updated_at you saw. |
| `campaign.variables` | object | yes | Where each template variable comes from for audience contacts; null for listed recipients. |
| `checks` | object | yes | What the upfront checks found in this request's recipients. |
| `checks.accepted` | integer (int64) | yes | Recipients that will be sent. |
| `checks.invalid` | array of InvalidRecipientView | yes | Rows refused and not stored. Fix and add them with POST /v1/campaigns/{campaign_id}/recipients. |
| `checks.invalid[].errors` | array of ProblemField | yes | What is wrong, by field. |
| `checks.invalid[].index` | integer (int64) | yes | Position of the row in the request's recipients (from 0). (min 0) |
| `checks.invalid[].reason` | string | yes | invalid_phone_number: not E.164. own_number: the Sender's own number. duplicate: earlier in this request or already in the campaign. invalid_content: variables, media, location or coupon code do not fit the template (see errors). (One of `invalid_phone_number`, `own_number`, `duplicate`, `invalid_content`) |
| `checks.plan` | PlanCheckView or null | yes | The campaign's messages against your NudgeStack plan's monthly quota; null if it could not be read just now (the campaign is unaffected). |
| `checks.plan.messages_left` | integer (int64) | yes | Messages your plan has left this month. Other sends (codes, chats) use the same quota meanwhile. (min 0) |
| `checks.plan.messages_needed` | integer (int64) | yes | Messages the campaign may still send, at most: skips when each message goes out, and messages Meta does not charge, use none. (min 0) |
| `checks.plan.resets_at` | string (date-time) | yes | When the monthly count restarts (UTC). |
| `checks.skipped` | object | yes | Recipients stored but never sent, by reason: recipient_opted_out (the customer chose "Stop offers"; marketing only); recipient_no_consent (no recorded opt-in, under only_opted_in); recipient_frequency_limited (got marketing within the frequency limit; checked again when each message goes out). |
| `checks.warnings` | array of WarningView | yes | Findings that do not stop the campaign. |
| `checks.warnings[].code` | string | yes | Extensible: new codes may be added; show an unknown one by its message. sender_limited: Meta reports the Sender's number can send only with restrictions; messages may be slowed down or refused. plan_quota_short: the campaign may send more messages than your plan has left this month (see plan); it pauses with plan_limit_reached when they run out. |
| `checks.warnings[].message` | string | yes | Plain explanation. |
| `dry_run` | boolean | yes | True when nothing was stored (dry_run request): campaign is a preview. |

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

### RecipientEngagementView

| Field | Type | Required | Description |
|---|---|---|---|
| `button_taps` | array of ButtonTapView | yes | Quick-reply buttons tapped, oldest first. |
| `button_taps[].tapped_at` | string (date-time) | yes | When the customer tapped it (UTC). |
| `button_taps[].title` | string or null | yes | Button text; null if the customer deleted the message. |
| `clicked_at` | string (date-time) or null | yes | First time the recipient opened a tracked link of the campaign message (UTC); null if never. |
| `clicks` | integer (int64) | yes | Opens of the campaign message's tracked links, counting repeats. (min 0) |
| `delivered_at` | string (date-time) or null | yes | When it reached the customer's phone (UTC; the read time when only a read receipt came); the attribution window starts here. Null if not delivered: nothing counts as influenced then. |
| `form_submitted_at` | string (date-time) or null | yes | First submission of the campaign message's form (UTC); null if none. |
| `handed_over_at` | string (date-time) | yes | When WhatsApp accepted the campaign message (UTC). |
| `message_id` | string | yes | The recipient's campaign message (see listCampaignRecipients). |
| `opted_out_at` | string (date-time) or null | yes | When the recipient stopped your marketing, if that counts for this campaign (see the report's opt_outs); null otherwise. |
| `order_value` | array of MoneyView | yes | Their value by currency; empty if none or unpriced. |
| `order_value[].amount_minor` | string | yes | Amount as a decimal integer string in the currency's minor units (paise for INR). |
| `order_value[].currency` | string | yes | ISO 4217 currency code. |
| `orders` | integer (int64) | yes | Carts counted for this campaign, direct and influenced. (min 0) |
| `paid` | array of MoneyView | yes | Amounts paid by currency, before refunds; empty if none. |
| `paid[].amount_minor` | string | yes | Amount as a decimal integer string in the currency's minor units (paise for INR). |
| `paid[].currency` | string | yes | ISO 4217 currency code. |
| `payments` | integer (int64) | yes | Confirmed payments counted for this campaign, direct and influenced. (min 0) |
| `phone_number` | string or null | yes | Recipient's phone number, E.164; null once erased. |
| `replied_at` | string (date-time) or null | yes | First message from the recipient that counts for this campaign (UTC); null if none. |
| `reply_attribution` | string or null | yes | direct: the recipient quoted the campaign message or tapped its button. influenced: they wrote within the attribution window. Null if no reply. |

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
| `error.code` | string | yes | Why the message did not arrive or was skipped. Extensible: new codes may be added; handle unknown values as provider_error. recipient_unreachable: the number cannot receive WhatsApp messages (not on WhatsApp, old app). recipient_rate_limited: too many messages to this number in a short time; retry later. recipient_marketing_limit: Meta limits how many marketing messages a person gets; retry after 24 hours at the earliest. recipient_opted_out: the customer stopped offers from your Business (also recorded as a marketing preference); do not retry. country_restricted: this Sender may not message the customer's country. template_unavailable: Meta paused, disabled or does not have the template in this language (see the template's status). template_parameter_invalid: Meta refused a variable value, media link or coupon code. marketing_not_enabled: the Sender's Messaging account must accept Meta's Marketing Messages terms (see the Sender's marketing_messages). sender_unavailable: the Sender cannot send now (see its status). throughput_limited: sending too fast. provider_declined: Meta declined it (e.g. ecosystem protection). provider_error: Meta failed. internal_error: NudgeStack failed before handing it over; send again. undelivered: not delivered before the template's validity ran out. unknown: the send was interrupted; it may have arrived — check before sending again. payment_not_created: a Buy-now campaign recipient's order was refused when its message was handed over (e.g. its reference is already used); nothing was sent. recipient_frequency_limited: skipped, the customer got marketing from your Business within the campaign's frequency limit. recipient_no_consent: skipped, the campaign sends marketing only to customers who opted in (consent_rule only_opted_in). |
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

### CampaignReportView

| Field | Type | Required | Description |
|---|---|---|---|
| `attribution_window_hours` | integer (int64) | yes | Hours after the campaign message was delivered in which a recipient's activity counts as influenced. (min 1) |
| `campaign_id` | string | yes | Campaign reported. |
| `engagement` | object | yes | What recipients did. Each outcome counts for one campaign at most. |
| `engagement.button_taps` | object | yes | Quick-reply button taps. |
| `engagement.button_taps.buttons` | array of CampaignButtonView | yes | Per button, most tapped first. Taps on a message the customer deleted are counted above but have no title. |
| `engagement.button_taps.recipients` | integer (int64) | yes | Recipients who tapped any quick-reply button of the campaign message. (min 0) |
| `engagement.button_taps.taps` | integer (int64) | yes | Taps, counting repeats. (min 0) |
| `engagement.clicks` | object | yes | Opens of tracked links (URL buttons that point at NudgeStack's redirect; see tracked_links on the campaign). |
| `engagement.clicks.clicks` | integer (int64) | yes | Opens, counting repeats. (min 0) |
| `engagement.clicks.links` | array of CampaignLinkView | yes | Per tracked link, most opened first; empty if the campaign has none or none was opened. |
| `engagement.clicks.recipients` | integer (int64) | yes | Recipients who opened any tracked link of the campaign message in a browser. Crawlers, security scanners and link previews are not counted. (min 0) |
| `engagement.forms` | object | yes | Forms submitted. |
| `engagement.forms.recipients` | integer (int64) | yes | Recipients who submitted the form of the campaign message's form button. (min 0) |
| `engagement.forms.submissions` | integer (int64) | yes | Submissions, counting repeats. (min 0) |
| `engagement.opt_outs` | object | yes | Recipients who stopped your marketing after this campaign: a sign the audience or the message needs a look. |
| `engagement.opt_outs.recipients` | integer (int64) | yes | Recipients who stopped marketing from your Business (WhatsApp's stop button or a stop word) within the attribution window after delivery, with no newer campaign message from the Sender, and have not resumed. Customers who stopped earlier are not counted (they were skipped). (min 0) |
| `engagement.orders` | object | yes | WhatsApp carts (orders), whatever became of them later. |
| `engagement.orders.direct` | object | yes | Linked to the campaign message itself: a cart sent from it, its Buy-now payment, or payment of such a cart. |
| `engagement.orders.influenced` | object | yes | By a recipient within the attribution window after the campaign message was delivered, with no newer campaign message from the same Sender, and not direct for any campaign. |
| `engagement.payments` | object | yes | Confirmed NudgeStack payments. |
| `engagement.payments.buyers` | integer (int64) | yes | Recipients with at least one counted payment. (min 0) |
| `engagement.payments.direct` | object | yes | Linked to the campaign message itself: a cart sent from it, its Buy-now payment, or payment of such a cart. |
| `engagement.payments.influenced` | object | yes | By a recipient within the attribution window after the campaign message was delivered, with no newer campaign message from the same Sender, and not direct for any campaign. |
| `engagement.replies` | object | yes | Recipients who answered. |
| `engagement.replies.direct` | integer (int64) | yes | Of those, recipients who quoted the campaign message or tapped its button, at any time. (min 0) |
| `engagement.replies.influenced` | integer (int64) | yes | The rest: their first message after delivery came within the attribution window, before any newer campaign message. (min 0) |
| `engagement.replies.recipients` | integer (int64) | yes | Recipients who sent any message (text, media, a tap, a form or a cart) that counts for this campaign. (min 0) |
| `failed_reasons` | array of CampaignReasonCount | yes | Failed and undelivered recipients by error code, most common first. |
| `failed_reasons[].code` | string | yes | The message error_code (see the Message schema); new codes may be added. |
| `failed_reasons[].recipients` | integer (int64) | yes | Recipients with this code. (min 1) |
| `funnel` | object | yes | How far recipients got, from each message's own timestamps. |
| `funnel.cancelled` | integer (int64) | yes | Still queued when the campaign was cancelled. (min 0) |
| `funnel.delivered` | integer (int64) | yes | Reached the customer's phone (read messages included). (min 0) |
| `funnel.failed` | integer (int64) | yes | Not delivered (failed or undelivered); reasons in failed_reasons. (min 0) |
| `funnel.handed_over` | integer (int64) | yes | Accepted by WhatsApp: the base for every rate below. (min 0) |
| `funnel.pending` | integer (int64) | yes | Queued or being handed over now. (min 0) |
| `funnel.read` | integer (int64) | yes | Opened, where the customer shares read receipts. (min 0) |
| `funnel.recipients` | integer (int64) | yes | Every stored recipient. (min 0) |
| `funnel.skipped` | integer (int64) | yes | Never sent; reasons in skipped_reasons. (min 0) |
| `funnel.unknown` | integer (int64) | yes | Hand-over interrupted; may have arrived. (min 0) |
| `generated_at` | string (date-time) | yes | When these figures were read (UTC); they keep changing while customers act. |
| `skipped_reasons` | array of CampaignReasonCount | yes | Skipped recipients by reason, most common first. |
| `skipped_reasons[].code` | string | yes | The message error_code (see the Message schema); new codes may be added. |
| `skipped_reasons[].recipients` | integer (int64) | yes | Recipients with this code. (min 1) |

### TestCampaignOutputBody

| Field | Type | Required | Description |
|---|---|---|---|
| `messages` | array of MessageView | yes | The test messages, one per number: single messages, not part of the campaign. |
| `messages[].accepted_at` | string (date-time) or null | yes | Meta acceptance time (UTC). |
| `messages[].campaign_id` | string or null | yes | Campaign the message belongs to; null for single sends. |
| `messages[].cards` | array of MessageCard or null | yes | Carousel cards sent; null if none or once cleared. |
| `messages[].cards[].media` | MediaView or null | no | Buy-now carousels: the card's image or video (public HTTPS link, as the template's card header type). |
| `messages[].cards[].order` | MessageOrder or null | no | Buy-now carousels: the card's order, paid with its Buy now button. |
| `messages[].cards[].product_id` | string | no | Product carousels: the card's product ID in the Sender's catalog. (min length 1; max length 100) |
| `messages[].cards[].variables` | object | no | Values for the card's own variables (its text and link), by name; same rules as variables. |
| `messages[].category` | string | yes | Template category at send time: marketing went through Meta's Marketing Messages API. (One of `utility`, `marketing`) |
| `messages[].channel` | string | yes | Delivery channel. (One of `whatsapp`) |
| `messages[].content_cleared` | boolean | yes | True once variables, media, location, coupon code, products, cards and order were deleted (30 days after the message finished); the record itself is kept 1 year. |
| `messages[].coupon_code` | string or null | yes | Coupon code sent; null if none or once cleared. |
| `messages[].created_at` | string (date-time) | yes | Creation time (UTC). |
| `messages[].delivered_at` | string (date-time) or null | yes | Delivery time reported by Meta (UTC). |
| `messages[].error` | MessageError or null | yes | Why the message did not arrive; null otherwise. |
| `messages[].error.code` | string | yes | Why the message did not arrive or was skipped. Extensible: new codes may be added; handle unknown values as provider_error. recipient_unreachable: the number cannot receive WhatsApp messages (not on WhatsApp, old app). recipient_rate_limited: too many messages to this number in a short time; retry later. recipient_marketing_limit: Meta limits how many marketing messages a person gets; retry after 24 hours at the earliest. recipient_opted_out: the customer stopped offers from your Business (also recorded as a marketing preference); do not retry. country_restricted: this Sender may not message the customer's country. template_unavailable: Meta paused, disabled or does not have the template in this language (see the template's status). template_parameter_invalid: Meta refused a variable value, media link or coupon code. marketing_not_enabled: the Sender's Messaging account must accept Meta's Marketing Messages terms (see the Sender's marketing_messages). sender_unavailable: the Sender cannot send now (see its status). throughput_limited: sending too fast. provider_declined: Meta declined it (e.g. ecosystem protection). provider_error: Meta failed. internal_error: NudgeStack failed before handing it over; send again. undelivered: not delivered before the template's validity ran out. unknown: the send was interrupted; it may have arrived — check before sending again. payment_not_created: a Buy-now campaign recipient's order was refused when its message was handed over (e.g. its reference is already used); nothing was sent. recipient_frequency_limited: skipped, the customer got marketing from your Business within the campaign's frequency limit. recipient_no_consent: skipped, the campaign sends marketing only to customers who opted in (consent_rule only_opted_in). |
| `messages[].error.detail` | string | no | Plain-language reason and what to do, specific to provider_code when NudgeStack knows it. For people: wording may change; branch on code. Always present in current responses; absent from Events recorded before 2026-12-09. |
| `messages[].error.provider_code` | integer (int32) or null | yes | Provider's error code (Meta), for support; null if none. |
| `messages[].expires_at` | string (date-time) | yes | Not delivered by this time (UTC) = undelivered: the template's validity, else Meta's default of 30 days. For queued campaign recipients it is provisional: the window starts when the message is handed over. |
| `messages[].failed_at` | string (date-time) or null | yes | Failure time (UTC). |
| `messages[].id` | string | yes | Message ID. |
| `messages[].language` | string | yes | Template language sent. |
| `messages[].location` | LocationView or null | yes | Header location sent; null if none or once cleared. |
| `messages[].location.address` | string | no | Address shown with the pin. (max length 400) |
| `messages[].location.latitude` | number (double) | yes | Latitude in degrees. (min -90; max 90) |
| `messages[].location.longitude` | number (double) | yes | Longitude in degrees. (min -180; max 180) |
| `messages[].location.name` | string | no | Place name shown with the pin. (max length 400) |
| `messages[].media` | MediaView or null | yes | Header file sent; null if none or once cleared. |
| `messages[].media.filename` | string | no | File name shown for documents. |
| `messages[].media.url` | string | yes | Public HTTPS link Meta fetched the file from. |
| `messages[].order` | MessageOrder or null | yes | Buy-now order sent; null if none or once cleared. |
| `messages[].order.currency` | string | yes | Currency (WhatsApp payments: INR only). (One of `INR`) |
| `messages[].order.discount` | string | no | Discount; omit for 0. Decimal amount in rupees. (max length 16) |
| `messages[].order.expires_in_minutes` | integer (int32) | no | Minutes the customer can pay; omit: the Sender's default_expiry_minutes. (min 6; max 43200) |
| `messages[].order.goods_type` | string | no | digital or physical goods; omit to use the Sender's item_defaults. (One of `digital`, `physical`) |
| `messages[].order.items` | array of MessageOrderItem | yes | What the customer pays for (names and prices; not catalog products). (min items 1; max items 100) |
| `messages[].order.pay_now` | boolean | no | true: the payment card shows only Pay Now, without item review. |
| `messages[].order.payment_options` | array of string or null | no | Ways to pay, as createPaymentRequest; omit: the Sender's upi_only setting decides. (max items 2) |
| `messages[].order.payment_setup_id` | string | no | Payment setup to use; omit: the Sender's default, else its newest active setup. (max length 64) |
| `messages[].order.preferred_upi_app` | string | no | UPI app listed first; omit: the Sender's setting. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`) |
| `messages[].order.reference` | string | no | Your reference for this payment, unique in your Business forever (as createPaymentRequest). Required on single sends; campaigns take it per recipient (order_reference) or make one (ns-…). (max length 35) |
| `messages[].order.shipping` | string | no | Shipping; omit for 0. Decimal amount in rupees. (max length 16) |
| `messages[].order.shipping_address` | MessageOrderShippingAddress or null | no | Where physical goods go (India). |
| `messages[].order.tax` | string | no | Tax; omit for 0. Decimal amount in rupees. (max length 16) |
| `messages[].order.total` | string | no | Optional check: refused unless it equals items + tax + shipping - discount. (max length 16) |
| `messages[].order_reference` | string or null | yes | Campaign recipients of Buy-now templates: the reference of this recipient's payment request (theirs or ns-…); null otherwise (single sends carry it in order.reference). Kept after content is cleared. |
| `messages[].phone_number` | string or null | yes | End customer's phone number, E.164; null when sent by user_id. |
| `messages[].products` | MessageProducts or null | yes | Products sent; null if none or once cleared. |
| `messages[].products.product_id` | string | no | Single-product templates: the product's ID in the Sender's catalog (its content ID / retailer ID). (min length 1; max length 100) |
| `messages[].products.sections` | array of MessageProductSection or null | no | Multi-product templates: 1–10 sections, at most 30 products in all, no product twice. (max items 10) |
| `messages[].products.thumbnail_product_id` | string | no | Catalog and multi-product templates: the product shown as the picture. Catalog: omit for the catalog's first product. Multi-product: omit for the first product of the first section. (min length 1; max length 100) |
| `messages[].read_at` | string (date-time) or null | yes | Read time reported by Meta (UTC). |
| `messages[].sender_id` | string | yes | Sender the message was sent from. |
| `messages[].sent_at` | string (date-time) or null | yes | Sent time reported by Meta (UTC). |
| `messages[].status` | string | yes | queued: a campaign recipient waiting its turn. sending: being handed to Meta. accepted: Meta accepted it. held: Meta holds it while checking the template's quality on a small audience first (pacing); it is sent later or fails. sent: on its way. delivered: on the customer's phone. read: opened. failed: not delivered (see error). undelivered: not delivered before the template's validity ran out. unknown: the send was interrupted (see error). skipped: a campaign recipient never sent because the customer stopped offers (error: recipient_opted_out). cancelled: a campaign recipient still queued when the campaign was cancelled. (One of `queued`, `sending`, `accepted`, `held`, `sent`, `delivered`, `read`, `failed`, `undelivered`, `unknown`, `skipped`, `cancelled`) |
| `messages[].template_id` | string | yes | Template sent. |
| `messages[].template_name` | string | yes | Template name at send time. |
| `messages[].updated_at` | string (date-time) | yes | Last change (UTC), including status changes: poll with the newest updated_at you saw. |
| `messages[].user_id` | string or null | yes | End customer's WhatsApp user ID when sent to a customer known only by username; null when sent by phone number. |
| `messages[].variables` | object | yes | Values sent for the template's variables; null once cleared (30 days after the message finished). |

### SenderMessagingLimitView

| Field | Type | Required | Description |
|---|---|---|---|
| `checked_at` | string (date-time) | yes | When it was read (UTC). |
| `customers_last_24h` | integer (int64) | yes | Unique customers the Business's template messages reached through NudgeStack in the last 24 hours, on all its Senders on this channel. Meta counts only customers outside an open conversation, and also counts messages sent outside NudgeStack, so this is an estimate. (min 0) |
| `estimated_remaining` | integer (int64) or null | yes | limit minus customers_last_24h (at least 0): about how many more customers a campaign can reach now; null when limit is null. (min 0) |
| `limit` | integer (int64) or null | yes | Most unique customers the Business may start messaging (outside a conversation the customer opened) per moving 24 hours, as Meta reports it; null when unlimited or not reported. On WhatsApp the limit is shared by every number in the Business's Meta business portfolio; it rises after business verification and with good quality. (min 1) |
| `limit_known` | boolean | yes | The channel reported its limit; when false, campaigns are not checked against it. |
| `sender_id` | string | yes | The Sender. |
| `state` | string | yes | available: the Sender can send. limited: the channel reports that it slows down or refuses some messages (often low quality). unavailable: the Sender cannot send now; GET /v1/senders/{sender_id} shows its next step. Extensible: new states may be added. |
| `unlimited` | boolean | yes | The channel sets no daily limit. |

