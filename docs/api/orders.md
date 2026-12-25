# Orders

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List orders

`GET /v1/orders` · operation `listOrders` · scope `orders:read` · agent class R (read) · MCP tool `order_list`

Lists your orders (customers' carts), newest first, with optional filters and cursor pagination. A customer's cart sent from your catalog becomes an order. Ask the customer to pay with createOrderPaymentRequest (Review and pay: the cart's products, quantities and prices), or let NudgeStack send it automatically (the Sender's cart_payment.auto). The order follows its payment request: awaiting_payment while it can be paid, paid when money arrives, back to new when it ends unpaid. A new order nobody asks payment for closes (expired) after the Sender's close_unpaid_after_hours.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | no | Only orders sent to this Sender. (max length 64) |
| `conversation_id` | query | string | no | Only orders in this conversation. (max length 64) |
| `status` | query | string | no | Only orders with this status. (One of `new`, `awaiting_payment`, `paid`, `cancelled`, `expired`) |
| `phone_number` | query | string | no | Only orders from this number (E.164). (max length 16) |
| `user_id` | query | string | no | Only orders from this WhatsApp user ID. (max length 160) |
| `source_type` | query | string | no | Only orders whose customer came from this source. (One of `ad`, `post`, `link`, `signup_link`, `other`) |
| `created_after` | query | string (date-time) | no | Only orders created at or after this time (RFC 3339). |
| `created_before` | query | string (date-time) | no | Only orders created before this time (RFC 3339); must be later than created_after. |

**Response 200**: a page of [`OrderView`](#orderview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Get an order

`GET /v1/orders/{order_id}` · operation `getOrder` · scope `orders:read` · agent class R (read) · MCP tool `order_get`

Returns an order with a summary of its latest payment request (stored state). A customer's cart sent from your catalog becomes an order. Ask the customer to pay with createOrderPaymentRequest (Review and pay: the cart's products, quantities and prices), or let NudgeStack send it automatically (the Sender's cart_payment.auto). The order follows its payment request: awaiting_payment while it can be paid, paid when money arrives, back to new when it ends unpaid. A new order nobody asks payment for closes (expired) after the Sender's close_unpaid_after_hours.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `order_not_found`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `order_id` | path | string | yes | Order ID. (max length 64) |

**Response 200**: [`OrderView`](#orderview).

## Cancel an order

`POST /v1/orders/{order_id}/cancel` · operation `cancelOrder` · scope `orders:write` · agent class A (write; may wait for a person's approval) · MCP tool `order_cancel`

Cancels a new order, or one whose payment request is open: the request is cancelled first (the customer's card shows it cancelled, see cancelPaymentRequest) and the order with it. A paid, expired or already cancelled order, or one the customer is paying right now, cannot be cancelled. Repeating a done cancel returns the order.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `order_not_cancellable`, `order_not_found`, `origin_not_allowed`, `payment_request_cancel_window_closed`, `payment_request_not_cancellable`, `payments_sender_unavailable`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `order_id` | path | string | yes | Order ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `reason` | string | no | Short reason; with a payment request open, the customer sees it under "cancelled". Omit for none. (min length 1; max length 120) |

**Response 200**: [`OrderView`](#orderview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Ask the customer to pay for an order

`POST /v1/orders/{order_id}/payment-request` · operation `createOrderPaymentRequest` · scope `payments:write` · agent class A (write; may wait for a person's approval) · MCP tool `order_request_payment`

Sends the customer Review and pay for a new order: a payment request with the cart's products, quantities and prices (the customer's card links to your catalog). Product names come from your catalog; where NudgeStack cannot read them, give item_names. Tax and shipping come from the Sender's cart_payment unless you give them; the payment request follows createPaymentRequest's rules (payment setup, conversation window, item defaults for origin, importer and goods type). The order is awaiting_payment while the request can be paid. Returns the order.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `approved_amount_changed`, `authentication_required`, `business_required`, `commerce_channel_error`, `conversation_blocked`, `conversation_window_closed`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `message_quota_exhausted`, `order_not_found`, `order_not_payable`, `order_payment_request_exists`, `order_price_not_supported`, `order_product_names_needed`, `origin_not_allowed`, `payment_amount_over_upi_limit`, `payment_reference_conflict`, `payment_setup_not_ready`, `payment_template_not_ready`, `payments_sender_unavailable`, `permission_denied`, `plan_required`, `rate_limited`, `send_cap_reached`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `order_id` | path | string | yes | Order ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `discount` | string | no | Discount in rupees; omit for none. (max length 16) |
| `expires_in_minutes` | integer (int32) | no | Minutes the customer can pay; omit: the Sender's cart_payment, else its payment settings. (min 6; max 43200) |
| `item_names` | object | no | Product ID → name the customer sees (1-60 characters). Needed for products whose names NudgeStack cannot read from your catalog (order_product_names_needed); given names win over the catalog's. |
| `language` | string | no | Language of NudgeStack's wording (see createPaymentRequest). (max length 6) |
| `payment_options` | array of string or null | no | Ways to pay (see createPaymentRequest); omit: the Sender's settings. (max items 2) |
| `reference` | string | no | Your reference for the payment (unique in your Business forever); omit: ns- and 26 characters NudgeStack makes. Repeating a request with the same reference returns the first one. (min length 1; max length 35) |
| `shipping` | string | no | Shipping in rupees; omit: from the Sender's cart_payment. (max length 16) |
| `shipping_address` | OrderShippingAddress or null | no | Where physical goods go (India). |
| `shipping_address.address_line1` | string | yes | First line. (min length 1; max length 100) |
| `shipping_address.address_line2` | string | no | Second line (optional). (max length 100) |
| `shipping_address.city` | string | yes | City. (min length 1; max length 100) |
| `shipping_address.name` | string | yes | Recipient name. (min length 1; max length 200) |
| `shipping_address.postal_code` | string | yes | 6-digit PIN code. |
| `shipping_address.state` | string | yes | State. (min length 1; max length 100) |
| `tax` | string | no | Tax in rupees; omit: from the Sender's cart_payment (0 when prices include tax, tax_percent otherwise; required while prices_include_tax is not stated). (max length 16) |
| `text` | string | no | Text on the payment card; omit: NudgeStack's standard wording in the request's language. (min length 1; max length 1024) |

**Response 201**: [`OrderView`](#orderview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Tell the customer a paid order's status

`POST /v1/orders/{order_id}/status` · operation `updateOrderStatus` · scope `orders:write` · agent class W (write) · MCP tool `order_status_update`

Sets the fulfilment status the customer sees on the paid order (processing, partially_shipped, shipped, completed), through its paid payment request (same as updatePaymentRequestOrderStatus).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `message_quota_exhausted`, `order_not_found`, `order_not_paid`, `origin_not_allowed`, `payment_request_order_status_not_allowed`, `permission_denied`, `plan_required`, `rate_limited`, `send_cap_reached`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `order_id` | path | string | yes | Order ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `note` | string | no | Line the customer sees with the status; omit for none. (min length 1; max length 120) |
| `status` | string | yes | New fulfilment status. completed is final. (One of `processing`, `partially_shipped`, `shipped`, `completed`) |

Minimal example (required fields only):

```json
{
  "status": "shipped"
}
```

**Response 200**: [`OrderView`](#orderview).

## Objects

### OrderView

| Field | Type | Required | Description |
|---|---|---|---|
| `auto_payment` | OrderAutoPaymentView or null | yes | The automatic payment request; null when the Sender's cart_payment.auto was off when the cart came. |
| `auto_payment.attempts` | integer (int32) | yes | Attempts that did not create the request. |
| `auto_payment.detail` | string or null | yes | More about the reason, in words; null if none. |
| `auto_payment.reason` | string or null | yes | Why it failed or was skipped; null otherwise. Extensible. |
| `auto_payment.status` | string | yes | pending: NudgeStack is sending it. created: sent (payment_request). failed: it could not be sent (reason, detail); ask for payment yourself. skipped: not needed any more (reason). Extensible. |
| `cancel_reason` | string or null | yes | The reason you gave when cancelling; null if none. |
| `cancelled_at` | string (date-time) or null | yes | When it was cancelled (UTC); null otherwise. |
| `catalog_id` | string | yes | Catalog the cart came from. |
| `close_at` | string (date-time) or null | yes | New orders: when it closes (expired) if nobody asks payment (UTC); null otherwise. |
| `contact_id` | string or null | yes | The customer; null once erased. |
| `conversation_id` | string or null | yes | The customer's conversation; null once it is gone (customer erased). |
| `conversion_id` | string or null | yes | The AddToCart conversion reported to Meta for this cart (getConversion); null when none was reported (the Sender's auto_add_to_cart was off, the customer came from no ad click, or no dataset is connected) or after the report was removed. |
| `created_at` | string (date-time) | yes | When the customer sent the cart (UTC). |
| `currency` | string | yes | Currency of the cart's prices, as sent. |
| `customer_erased` | boolean | yes | The customer was erased: the order keeps its amounts and nothing linking it to them. |
| `expired_at` | string (date-time) or null | yes | When it closed unpaid (UTC); null otherwise. |
| `id` | string | yes | Order ID. |
| `items` | array of OrderItemView | yes | The cart's lines. |
| `items[].currency` | string | yes | Currency of the price (ISO 4217), as sent. |
| `items[].price` | string | yes | Unit price as the customer's cart had it (from your catalog). |
| `items[].product_id` | string | yes | The catalog product (retailer ID). |
| `items[].quantity` | integer (int64) | yes | How many. |
| `message_id` | string or null | yes | The cart message in the conversation; null once deleted after its retention. |
| `note` | string or null | yes | The customer's note with the cart; null if none. |
| `paid_at` | string (date-time) or null | yes | When it was paid (UTC); null otherwise. |
| `payment_request` | OrderPaymentRequestView or null | yes | The latest payment request asked for the order; null if none (or deleted after its retention). |
| `payment_request.created_at` | string (date-time) | yes | When it was created (UTC). |
| `payment_request.currency` | string | yes | Currency. |
| `payment_request.discount` | string | yes | Discount, in rupees. |
| `payment_request.expires_at` | string (date-time) | yes | Until when it can be paid (UTC). |
| `payment_request.fulfilment_status` | string or null | yes | Fulfilment status the customer sees (paid only); null: none yet. Extensible. |
| `payment_request.id` | string | yes | Payment request ID (getPaymentRequest for all of it). |
| `payment_request.reference` | string | yes | Its reference. |
| `payment_request.shipping` | string | yes | Shipping, in rupees. |
| `payment_request.status` | string | yes | Its status (stored state). Extensible. |
| `payment_request.subtotal` | string | yes | Items, in rupees. |
| `payment_request.tax` | string | yes | Tax, in rupees. |
| `payment_request.total` | string | yes | What the customer pays, in rupees. |
| `phone_number` | string or null | yes | Customer's number (E.164); null once erased or when known only by user_id. |
| `sender_id` | string | yes | Sender (your number) the cart was sent to. |
| `source` | OrderSourceView or null | yes | What brought the customer (their latest arrival before the cart); null if none recorded. |
| `source.arrival_id` | string or null | yes | The customer's arrival before the cart; null once deleted after its retention. |
| `source.type` | string | yes | What brought the customer (see Arrival.source_type). Extensible. |
| `status` | string | yes | new: no live payment request. awaiting_payment: its payment request can be paid. paid: money arrived. cancelled: you cancelled it. expired: closed after close_at with no payment asked. Extensible. |
| `subtotal` | string or null | yes | Sum of price × quantity, in rupees; null when a price cannot be charged (not INR, more than 2 decimals, not above 0). |
| `updated_at` | string (date-time) | yes | Last change (UTC). |
| `user_id` | string or null | yes | Customer's WhatsApp user ID; null when unknown or erased. |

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

