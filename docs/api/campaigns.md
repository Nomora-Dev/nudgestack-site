# Campaigns

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List campaigns

`GET /v1/campaigns` · operation `listCampaigns` · scope `campaigns:read` · agent class R (read) · MCP tool `campaign_list`

Lists the Business's campaigns, newest first, with cursor pagination. Poll with `updated_after` for status changes.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `status` | query | string | no | Only campaigns with this status. (One of `scheduled`, `running`, `paused`, `completed`, `cancelled`) |
| `updated_after` | query | string (date-time) | no | Only campaigns changed after this time (RFC 3339): poll with the newest updated_at you saw. |

**Response 200**: a page of [`CampaignView`](#campaignview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create a campaign

`POST /v1/campaigns` · operation `createCampaign` · scope `campaigns:write` · agent class A (write; may wait for a person's approval) · MCP tool `campaign_create`

Sends one approved template to many End customers (1–10,000 per request; add more later). Before anything is stored or sent, NudgeStack checks the campaign once: the Sender can send, the template language is approved for it, marketing is enabled, a shared media link works, and the customer count fits Meta's daily messaging limit for the Sender. Each recipient row is checked too: invalid rows (bad numbers, duplicates, variables that do not fit) are listed in `checks.invalid` and not stored; if more than 20% of the rows are invalid the whole request is refused. Customers who stopped offers (marketing) are stored as `skipped`. Use `dry_run: true` to see the checks without creating anything. Messages then go out at a steady pace; follow progress with GET /v1/campaigns/{campaign_id} or the `campaign.*` and `message.status_updated` Events. Send an `Idempotency-Key` so a retried request never creates two campaigns.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `campaign_too_large`, `catalog_not_connected`, `commerce_unavailable_on_phone_app`, `flow_not_sendable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `marketing_not_enabled`, `media_unavailable`, `message_quota_exhausted`, `messaging_limit_exceeded`, `no_valid_recipients`, `origin_not_allowed`, `payment_amount_over_upi_limit`, `payment_setup_not_found`, `payment_setup_not_ready`, `permission_denied`, `rate_limited`, `sender_cannot_send`, `sender_not_found`, `template_not_found`, `template_not_ready`, `too_many_active_campaigns`, `too_many_invalid_recipients`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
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
| `dry_run` | boolean | no | Run every check and report, store and send nothing. |
| `form` | CampaignFormRequest or null | no | Only for templates with a form button: values every recipient's form opens with. Each recipient gets its own send; answers arrive as flow_response.received. |
| `form.data` | object | no | Values the form's opening screen receives, the same for every recipient; a non-empty JSON object, at most 4 KB. |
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
| `recipients` | array of RecipientRequest | yes | End customers, 1–10,000 per request; add more with POST /v1/campaigns/{campaign_id}/recipients. (min items 1; max items 10000) |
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
| `sender_id` | string | no | Sender to send from; omit to let NudgeStack pick the oldest Sender where Meta approved the template in this language. Fixed for the campaign. (max length 64) |
| `template_id` | string | no | Template to send (tpl_ ID). Give template_id or template_name. (max length 64) |
| `template_name` | string | no | Template to send, by name. Give template_id or template_name. (max length 512) |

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

## Cancel a campaign

`POST /v1/campaigns/{campaign_id}/cancel` · operation `cancelCampaign` · scope `campaigns:write` · agent class W (write) · MCP tool `campaign_cancel`

Ends a scheduled, running or paused campaign: queued recipients become cancelled. Messages already handed over continue.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `campaign_not_found`, `campaign_not_modifiable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Response 200**: [`CampaignView`](#campaignview).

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

Adds 1–10,000 End customers to a scheduled, running or paused campaign, with the same checks as creating it (customers already in the campaign are refused as duplicates). `dry_run: true` reports without storing.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `campaign_not_found`, `campaign_not_modifiable`, `campaign_too_large`, `catalog_not_connected`, `commerce_unavailable_on_phone_app`, `flow_not_sendable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `marketing_not_enabled`, `media_unavailable`, `message_quota_exhausted`, `messaging_limit_exceeded`, `no_valid_recipients`, `origin_not_allowed`, `payment_amount_over_upi_limit`, `payment_setup_not_found`, `payment_setup_not_ready`, `permission_denied`, `rate_limited`, `sender_cannot_send`, `sender_not_found`, `template_not_found`, `template_not_ready`, `too_many_invalid_recipients`, `validation_failed`.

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

## Resume a campaign

`POST /v1/campaigns/{campaign_id}/resume` · operation `resumeCampaign` · scope `campaigns:write` · agent class A (write; may wait for a person's approval) · MCP tool `campaign_resume`

Continues a paused campaign after checking again that the Sender can send, the template is approved and any shared media link works. A campaign paused before its start returns to scheduled.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `campaign_not_found`, `campaign_not_modifiable`, `flow_not_sendable`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `marketing_not_enabled`, `media_unavailable`, `message_quota_exhausted`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_cannot_send`, `template_not_ready`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `campaign_id` | path | string | yes | Campaign ID. |

**Response 200**: [`CampaignView`](#campaignview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Objects

### CampaignView

| Field | Type | Required | Description |
|---|---|---|---|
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
| `paused_reason` | string or null | yes | Why the campaign is paused; null otherwise. business: you paused it. template_unavailable: Meta paused, disabled or no longer has the template for this Sender. template_changed: the template's variables or header changed; cancel and create a new campaign. sender_unavailable: the Sender cannot send (see its status, e.g. payment method). marketing_not_enabled: the Sender's account must accept Meta's Marketing Messages terms. media_unavailable: WhatsApp could not download the shared media link. payment_setup_unavailable: a Buy-now campaign's Sender has no active payment setup (see its payment setups). catalog_unavailable: a product campaign's Sender has no catalog connected, or is a WhatsApp Business app number (see GET /v1/senders/{sender_id}/commerce). plan_limit_reached: your plan stopped sending (message quota used up; see GET /v1/billing/usage); resume after the period resets or a move to a larger plan. Fix the cause, then resume. Extensible: new reasons may be added; treat an unknown one as a reason to check the campaign before resuming. |
| `products` | MessageProducts or null | yes | Products every recipient gets (catalog, single- and multi-product templates); null if none or once cleared. |
| `products.product_id` | string | no | Single-product templates: the product's ID in the Sender's catalog (its content ID / retailer ID). (min length 1; max length 100) |
| `products.sections` | array of MessageProductSection or null | no | Multi-product templates: 1–10 sections, at most 30 products in all, no product twice. (max items 10) |
| `products.sections[].product_ids` | array of string | yes | Product IDs in the Sender's catalog, in order. (min items 1; max items 30) |
| `products.sections[].title` | string | yes | Section title. (min length 1; max length 24) |
| `products.thumbnail_product_id` | string | no | Catalog and multi-product templates: the product shown as the picture. Catalog: omit for the catalog's first product. Multi-product: omit for the first product of the first section. (min length 1; max length 100) |
| `scheduled_at` | string (date-time) | yes | When sending starts (UTC): creation time unless scheduled. |
| `sender_id` | string | yes | Sender every message goes out from. |
| `started_at` | string (date-time) or null | yes | When sending started (UTC). |
| `status` | string | yes | scheduled: waits for scheduled_at. running: messages are being handed to WhatsApp at a steady pace. paused: nothing new is handed over (see paused_reason); resume or cancel it. completed: every recipient was handed over or skipped; delivery updates continue per message. cancelled: stopped; recipients still queued were cancelled. (One of `scheduled`, `running`, `paused`, `completed`, `cancelled`) |
| `template_id` | string | yes | Template sent. |
| `template_name` | string | yes | Template name at creation. |
| `updated_at` | string (date-time) | yes | Last change of the campaign itself (UTC), not of its counts: poll campaigns with the newest updated_at you saw. |

### CampaignResultView

| Field | Type | Required | Description |
|---|---|---|---|
| `campaign` | object | yes | The campaign after this request (a preview with an empty id for a dry run). |
| `campaign.cards` | array of MessageCard or null | yes | Carousel cards every recipient gets; null if none or once cleared. |
| `campaign.cards[].media` | MediaView or null | no | Buy-now carousels: the card's image or video (public HTTPS link, as the template's card header type). |
| `campaign.cards[].order` | MessageOrder or null | no | Buy-now carousels: the card's order, paid with its Buy now button. |
| `campaign.cards[].product_id` | string | no | Product carousels: the card's product ID in the Sender's catalog. (min length 1; max length 100) |
| `campaign.cards[].variables` | object | no | Values for the card's own variables (its text and link), by name; same rules as variables. |
| `campaign.category` | string | yes | Template category at creation. (One of `utility`, `marketing`) |
| `campaign.channel` | string | yes | Delivery channel. (One of `whatsapp`) |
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
| `campaign.paused_reason` | string or null | yes | Why the campaign is paused; null otherwise. business: you paused it. template_unavailable: Meta paused, disabled or no longer has the template for this Sender. template_changed: the template's variables or header changed; cancel and create a new campaign. sender_unavailable: the Sender cannot send (see its status, e.g. payment method). marketing_not_enabled: the Sender's account must accept Meta's Marketing Messages terms. media_unavailable: WhatsApp could not download the shared media link. payment_setup_unavailable: a Buy-now campaign's Sender has no active payment setup (see its payment setups). catalog_unavailable: a product campaign's Sender has no catalog connected, or is a WhatsApp Business app number (see GET /v1/senders/{sender_id}/commerce). plan_limit_reached: your plan stopped sending (message quota used up; see GET /v1/billing/usage); resume after the period resets or a move to a larger plan. Fix the cause, then resume. Extensible: new reasons may be added; treat an unknown one as a reason to check the campaign before resuming. |
| `campaign.products` | MessageProducts or null | yes | Products every recipient gets (catalog, single- and multi-product templates); null if none or once cleared. |
| `campaign.products.product_id` | string | no | Single-product templates: the product's ID in the Sender's catalog (its content ID / retailer ID). (min length 1; max length 100) |
| `campaign.products.sections` | array of MessageProductSection or null | no | Multi-product templates: 1–10 sections, at most 30 products in all, no product twice. (max items 10) |
| `campaign.products.thumbnail_product_id` | string | no | Catalog and multi-product templates: the product shown as the picture. Catalog: omit for the catalog's first product. Multi-product: omit for the first product of the first section. (min length 1; max length 100) |
| `campaign.scheduled_at` | string (date-time) | yes | When sending starts (UTC): creation time unless scheduled. |
| `campaign.sender_id` | string | yes | Sender every message goes out from. |
| `campaign.started_at` | string (date-time) or null | yes | When sending started (UTC). |
| `campaign.status` | string | yes | scheduled: waits for scheduled_at. running: messages are being handed to WhatsApp at a steady pace. paused: nothing new is handed over (see paused_reason); resume or cancel it. completed: every recipient was handed over or skipped; delivery updates continue per message. cancelled: stopped; recipients still queued were cancelled. (One of `scheduled`, `running`, `paused`, `completed`, `cancelled`) |
| `campaign.template_id` | string | yes | Template sent. |
| `campaign.template_name` | string | yes | Template name at creation. |
| `campaign.updated_at` | string (date-time) | yes | Last change of the campaign itself (UTC), not of its counts: poll campaigns with the newest updated_at you saw. |
| `checks` | object | yes | What the upfront checks found in this request's recipients. |
| `checks.accepted` | integer (int64) | yes | Recipients that will be sent. |
| `checks.invalid` | array of InvalidRecipientView | yes | Rows refused and not stored. Fix and add them with POST /v1/campaigns/{campaign_id}/recipients. |
| `checks.invalid[].errors` | array of ProblemField | yes | What is wrong, by field. |
| `checks.invalid[].index` | integer (int64) | yes | Position of the row in the request's recipients (from 0). (min 0) |
| `checks.invalid[].reason` | string | yes | invalid_phone_number: not E.164. own_number: the Sender's own number. duplicate: earlier in this request or already in the campaign. invalid_content: variables, media, location or coupon code do not fit the template (see errors). (One of `invalid_phone_number`, `own_number`, `duplicate`, `invalid_content`) |
| `checks.skipped` | object | yes | Recipients stored but never sent, by reason: recipient_opted_out (the customer chose "Stop offers"; marketing only). |
| `checks.warnings` | array of WarningView | yes | Findings that do not stop the campaign. |
| `checks.warnings[].code` | string | yes | sender_limited: Meta reports the Sender's number can send only with restrictions; messages may be slowed down or refused. (One of `sender_limited`) |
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
| `operation_id` | string | yes | The operation that waits. (One of `deleteTemplate`, `createCampaign`, `addCampaignRecipients`, `resumeCampaign`, `eraseContact`) |
| `portal_url` | string (uri) | yes | Portal page where a person approves or rejects it. Hand it to a person; an API key can never approve. |
| `preview` | object | yes | Details for the approver, counted when the request was made. Everything is checked again when it runs. |
| `preview.campaign_id` | string or null | yes | Campaign involved (cmp_ ID). |
| `preview.campaign_name` | string or null | yes | Its label. |
| `preview.contact_id` | string or null | yes | Contact involved (ctc_ ID). |
| `preview.contact_phone_masked` | string or null | yes | The contact's number with the middle digits hidden. |
| `preview.invalid_count` | integer (int64) or null | yes | Rows refused by the checks (bad numbers, duplicates): never stored. (min 0) |
| `preview.language` | string or null | yes | Template language the action uses. |
| `preview.recipient_count` | integer (int64) or null | yes | End customers who would be messaged (checks passed, offers not stopped), as counted when the request was made. (min 0) |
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

