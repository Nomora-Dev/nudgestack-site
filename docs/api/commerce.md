# Commerce

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List your business's catalogs

`GET /v1/senders/{sender_id}/catalogs` · operation `listSenderCatalogs` · scope `products:read` · agent class R (read) · MCP tool `catalog_list`

Lists the product catalogs your business portfolio owns, read live from Meta, and marks the one connected to the Sender's WhatsApp account. Your catalogs belong to your business portfolio (Meta Business Suite); WhatsApp connects one of them to a WhatsApp account, shared by all its numbers. These operations need catalog access in your WhatsApp connection; without it they answer catalog_access_not_granted and you connect the catalog in WhatsApp Manager instead.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `catalog_access_not_granted`, `commerce_channel_access_denied`, `commerce_channel_error`, `commerce_sender_unavailable`, `commerce_unavailable_on_phone_app`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`CatalogListView`](#cataloglistview).

## Connect a catalog to WhatsApp

`POST /v1/senders/{sender_id}/catalogs/{catalog_id}/connect` · operation `connectSenderCatalog` · scope `products:write` · agent class A (write; may wait for a person's approval) · MCP tool `catalog_connect`

Connects one of your portfolio's catalogs to the Sender's WhatsApp account, replacing the connected one for all numbers of the account, and returns the Sender's catalog and shopping settings read back from WhatsApp. Your catalogs belong to your business portfolio (Meta Business Suite); WhatsApp connects one of them to a WhatsApp account, shared by all its numbers. These operations need catalog access in your WhatsApp connection; without it they answer catalog_access_not_granted and you connect the catalog in WhatsApp Manager instead.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `catalog_access_not_granted`, `commerce_channel_access_denied`, `commerce_channel_error`, `commerce_channel_rejected`, `commerce_sender_unavailable`, `commerce_unavailable_on_phone_app`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |
| `catalog_id` | path | string | yes | ID of one of your portfolio's catalogs (listSenderCatalogs). (max length 20) |

**Response 200**: [`SenderCommerceView`](#sendercommerceview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Get the Sender's catalog and shopping settings

`GET /v1/senders/{sender_id}/commerce` · operation `getSenderCommerce` · scope `products:read` · agent class R (read) · MCP tool `shop_settings_get`

Reads the catalog connected to the Sender's WhatsApp account and the number's cart and storefront switches live from WhatsApp. WhatsApp connects one product catalog (made in Meta Commerce Manager) to a WhatsApp account; all its numbers share it. NudgeStack reads the connected catalog from WhatsApp; until WhatsApp allows that read for your account, enter the catalog's ID once (catalog_id) and NudgeStack confirms it from the first accepted product message or customer cart. The catalog is then used by product messages (interactive kinds product, product_list, catalog, product_carousel).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `commerce_channel_access_denied`, `commerce_channel_error`, `commerce_sender_unavailable`, `commerce_unavailable_on_phone_app`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`SenderCommerceView`](#sendercommerceview).

## Update the Sender's catalog and shopping settings

`PATCH /v1/senders/{sender_id}/commerce` · operation `updateSenderCommerce` · scope `products:write` · agent class A (write; may wait for a person's approval) · MCP tool `shop_settings_update`

Enters the catalog ID (while WhatsApp refuses the catalog read) and turns the cart and the storefront on or off for the Sender's number, and sets how customers' carts are priced into Review and pay (cart_payment). Only the fields given change. WhatsApp connects one product catalog (made in Meta Commerce Manager) to a WhatsApp account; all its numbers share it. NudgeStack reads the connected catalog from WhatsApp; until WhatsApp allows that read for your account, enter the catalog's ID once (catalog_id) and NudgeStack confirms it from the first accepted product message or customer cart. The catalog is then used by product messages (interactive kinds product, product_list, catalog, product_carousel).

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `catalog_mismatch`, `catalog_not_connected`, `commerce_channel_access_denied`, `commerce_channel_error`, `commerce_channel_rejected`, `commerce_sender_unavailable`, `commerce_unavailable_on_phone_app`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `cart_enabled` | boolean | no | Let customers build and send a cart. |
| `cart_payment` | CartPaymentRequest or null | no | How customers' carts are priced into Review and pay, and whether NudgeStack sends it automatically. Replaces the whole setting: fields you leave out become null (auto: required). |
| `cart_payment.auto` | boolean | yes | Send Review and pay automatically for every cart. Needs prices_include_tax. |
| `cart_payment.close_unpaid_after_hours` | integer (int32) | no | Close (expire) a new order nobody asked payment for after this many hours; omit for the platform default. Within the platform's bounds. (min 1; max 8760) |
| `cart_payment.expires_in_minutes` | integer (int32) | no | How long the request can be paid; omit to use the Sender's payment settings. (min 6; max 43200) |
| `cart_payment.free_shipping_from` | string | no | No shipping from this items' subtotal on, in rupees; needs shipping_fee. |
| `cart_payment.prices_include_tax` | boolean | no | Whether your catalog prices include tax. Required for auto; false needs tax_percent. |
| `cart_payment.shipping_fee` | string | no | Shipping charged per order, in rupees. |
| `cart_payment.tax_percent` | string | no | Tax in percent (0-100, at most 2 decimals) added on the items' subtotal; only with prices_include_tax false. |
| `catalog_id` | string | no | The catalog's ID (Commerce Manager). Accepted while catalog_read is not_allowed; with the read allowed it must be the connected catalog (catalog_mismatch otherwise). (min length 1; max length 20) |
| `catalog_visible` | boolean | no | Show the catalog on the business profile (storefront icon). |

**Response 200**: [`SenderCommerceView`](#sendercommerceview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Objects

### CatalogListView

| Field | Type | Required | Description |
|---|---|---|---|
| `checked_at` | string (date-time) | yes | When NudgeStack read this from Meta (UTC). |
| `data` | array of PortfolioCatalogView | yes | Catalogs your business portfolio owns, in Meta's order (at most 100). |
| `data[].connected` | boolean | yes | This catalog is connected to the Sender's WhatsApp account (product messages and carts use it). |
| `data[].id` | string | yes | Catalog ID (Meta Commerce Manager). |
| `data[].name` | string | yes | Catalog name as Meta has it. |
| `sender_id` | string | yes | Sender (WhatsApp number) the list was read for. |

### SenderCommerceView

| Field | Type | Required | Description |
|---|---|---|---|
| `cart_enabled` | boolean | yes | Customers can add products to a cart and send it to you (an order). WhatsApp's default true. |
| `cart_payment` | object | yes | How a customer's cart is priced into a payment request (Review and pay), and whether NudgeStack sends it automatically. Yours to set: NudgeStack never assumes whether your catalog prices include tax. |
| `cart_payment.auto` | boolean | yes | NudgeStack sends Review and pay automatically for every cart a customer sends to this Sender. Off by default; needs prices_include_tax. |
| `cart_payment.close_unpaid_after_hours` | integer (int32) or null | yes | A new order nobody asked payment for closes (expired) after this many hours; null: the platform default (platform_close_unpaid_after_hours). |
| `cart_payment.currency` | string | yes | Currency of the amounts (WhatsApp payments: INR). Extensible. |
| `cart_payment.expires_in_minutes` | integer (int32) or null | yes | How long the request can be paid; null: the Sender's payment settings decide. |
| `cart_payment.free_shipping_from` | string or null | yes | No shipping when the items' subtotal is at least this (rupees); null: shipping always charged. |
| `cart_payment.platform_close_unpaid_after_hours` | integer (int32) | yes | NudgeStack's default close time in hours, used while close_unpaid_after_hours is null (read-only). |
| `cart_payment.prices_include_tax` | boolean or null | yes | Whether your catalog prices include tax: true adds no tax, false adds tax_percent. null: not stated yet (auto stays off). |
| `cart_payment.shipping_fee` | string or null | yes | Shipping charged per order (rupees); null: no shipping. |
| `cart_payment.tax_percent` | string or null | yes | Tax added on the items' subtotal when prices exclude tax, rounded half up to the paisa; null otherwise. |
| `catalog` | CatalogView or null | yes | The account's catalog; null with catalog_status none. |
| `catalog.changed_at` | string (date-time) | yes | When the catalog or its status last changed (UTC). |
| `catalog.confirmed_at` | string (date-time) or null | yes | When WhatsApp first confirmed it (UTC); null while unconfirmed. |
| `catalog.id` | string | yes | Catalog ID (Meta Commerce Manager). |
| `catalog.seen_catalog_id` | string or null | yes | Status mismatch: the catalog the customer used; null otherwise. |
| `catalog.source` | string | yes | meta: read from WhatsApp. manual: entered by you (catalog_id). customer: taken from a customer's cart or product question. Extensible. |
| `catalog.status` | string | yes | unconfirmed: entered, not yet seen in WhatsApp traffic. confirmed: WhatsApp lists or used it. mismatch: a customer's cart or product question used another catalog (seen_catalog_id). Extensible. |
| `catalog_read` | string | yes | allowed: WhatsApp lets NudgeStack read the connected catalog, which is then the source of truth (catalog_id must match it). not_allowed: WhatsApp refuses the read for now; enter catalog_id. Extensible. |
| `catalog_status` | string | yes | none: no catalog, product messages are refused (catalog_not_connected). Otherwise catalog.status. Extensible. |
| `catalog_visible` | boolean | yes | Your catalog shows on the business profile (storefront icon). WhatsApp's default false; catalog links need it. |
| `checked_at` | string (date-time) | yes | When NudgeStack read this from WhatsApp (UTC). |
| `next_action` | string or null | yes | What to do next, in words; null when the catalog is confirmed. |
| `sender_id` | string | yes | Sender (WhatsApp number). |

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

