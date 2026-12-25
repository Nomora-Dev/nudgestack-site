# Conversions

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List reporting-only detections

`GET /v1/conversion-detections` · operation `listConversionDetections` · scope `sources:read` · agent class R (read) · MCP tool `conversion_detection_list`

List WhatsApp's lead and purchase detections linked to retained conversations. They are not forwarded and do not confirm sales.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | no | Filter by Sender ID. (max length 64) |
| `conversation_id` | query | string | no | Filter by conversation ID. (max length 64) |

**Response 200**: a page of [`ConversionDetectionView`](#conversiondetectionview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## List conversion reports

`GET /v1/conversions` · operation `listConversions` · scope `sources:read` · agent class R (read) · MCP tool `conversion_list`

List reported conversions for the Business, newest first.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | no | Filter by Sender ID. (max length 64) |
| `conversation_id` | query | string | no | Filter by conversation ID. (max length 64) |
| `status` | query | string | no | Filter by delivery status. (One of `queued`, `sending`, `accepted`, `failed`, `outcome_unknown`) |

**Response 200**: a page of [`ConversionView`](#conversionview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Report an ad-attributed conversion

`POST /v1/conversions` · operation `reportConversion` · scope `sources:write` · agent class W (write) · MCP tool `conversion_report`

Queue an event using a retained ad click in the conversation at or before the event. Report a verified NudgeStack purchase using only payment_request_id. To retry an explicit report, send the same event type, key, time and details. NudgeStack reuses its record.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `conversion_click_required`, `conversion_event_key_conflict`, `conversion_payment_not_paid`, `conversion_sender_unavailable`, `conversions_not_connected`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `amount_minor` | integer (int64) | no | Transaction amount in the currency's minor units. Required for an explicit Purchase. (min 1; max 1e+12) |
| `conversation_id` | string | no | Conversation for an explicit event. (min length 1; max length 64) |
| `currency` | string | no | ISO 4217 currency required when an amount is given. |
| `event_key` | string | no | Stable Business event identity such as an order ID. Required for an explicit report. Do not put customer data here. |
| `event_name` | string | no | Required for an explicit report. (One of `Purchase`, `LeadSubmitted`, `QualifiedLead`, `InitiateCheckout`, `AddToCart`, `ViewContent`, `OrderCreated`, `OrderShipped`, `OrderDelivered`, `OrderCanceled`, `OrderReturned`, `CartAbandoned`, `RatingProvided`, `ReviewProvided`) |
| `occurred_at` | string (date-time) | no | Event occurrence in RFC 3339. Required for an explicit report. |
| `payment_request_id` | string | no | Pass this alone to report a verified NudgeStack payment and share identity with automatic reporting. (min length 1; max length 64) |

**Response 202**: [`ConversionView`](#conversionview).

## Read a conversion

`GET /v1/conversions/{conversion_id}` · operation `getConversion` · scope `sources:read` · agent class R (read) · MCP tool `conversion_get`

Read a report's delivery status, attempts and failure reason.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversion_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversion_id` | path | string | yes | Conversion ID. (max length 64) |

**Response 200**: [`ConversionView`](#conversionview).

## Read Sender conversion settings

`GET /v1/senders/{sender_id}/conversions` · operation `getConversionSettings` · scope `sources:read` · agent class R (read) · MCP tool `conversion_settings_get`

Read the dataset connection and this Sender's automatic purchase, cart and checkout reporting.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`ConversionSettingsView`](#conversionsettingsview).

## Update Sender conversion settings

`PATCH /v1/senders/{sender_id}/conversions` · operation `updateConversionSettings` · scope `sources:write` · agent class W (write) · MCP tool `conversion_settings_update`

Turn automatic reporting on or off for this Sender: verified purchases (auto_purchase), customers' carts as AddToCart (auto_add_to_cart) and customers starting to pay as InitiateCheckout (auto_initiate_checkout). Each reports only events for customers who came from an ad, from the moment it is turned on: nothing earlier is backfilled. Turning one on needs the connected dataset; turning one off is always allowed. Fields left out keep their switch.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversions_not_connected`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `auto_add_to_cart` | boolean | no | Report AddToCart for carts sent from now on by customers who came from an ad. Do not also report these carts yourself: Meta does not remove duplicates. |
| `auto_initiate_checkout` | boolean | no | Report InitiateCheckout when customers who came from an ad start paying a NudgeStack payment request from now on. Do not also report these checkouts yourself: Meta does not remove duplicates. |
| `auto_purchase` | boolean | no | Report new ad-attributed confirmed payments automatically. |

**Response 200**: [`ConversionSettingsView`](#conversionsettingsview).

## Connect Conversions API

`POST /v1/senders/{sender_id}/conversions/connect` · operation `connectConversions` · scope `sources:write` · agent class W (write) · MCP tool `conversion_connect`

Connect the single channel dataset shared by Senders on this Messaging account. Repeating the operation returns its connection.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversion_access_required`, `conversion_sender_unavailable`, `conversion_setup_failed`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`ConversionSettingsView`](#conversionsettingsview).

## Objects

### ConversionDetectionView

| Field | Type | Required | Description |
|---|---|---|---|
| `arrival_id` | string or null | yes | Matched arrival, or null when unavailable. |
| `contact_id` | string | yes | Matched contact ID. |
| `conversation_id` | string | yes | Matched conversation ID. |
| `created_at` | string (date-time) | yes | When NudgeStack recorded the detection. |
| `event_name` | string | yes | Detected event. Purchase is an inference and does not confirm that a sale occurred. (One of `LeadSubmitted`, `Purchase`) |
| `id` | string | yes | Detection ID. |
| `occurred_at` | string (date-time) | yes | When Meta detected the event. |
| `sender_id` | string | yes | Sender whose conversation contained the detection. |

### ConversionView

| Field | Type | Required | Description |
|---|---|---|---|
| `amount_minor` | integer (int64) or null | yes | Transaction value in currency minor units, or null. |
| `arrival_id` | string or null | yes | Attributed arrival, or null if it is no longer retained. |
| `attempts` | integer (int32) | yes | Delivery leases claimed for this report. |
| `conversation_id` | string | yes | Existing ad-attributed conversation. |
| `created_at` | string (date-time) | yes | When NudgeStack recorded the report. |
| `currency` | string or null | yes | ISO 4217 currency when an amount was given. |
| `event_key` | string or null | yes | Business-provided stable identity, or null for NudgeStack verified payments. |
| `event_name` | string | yes | Conversion type. (One of `Purchase`, `LeadSubmitted`, `QualifiedLead`, `InitiateCheckout`, `AddToCart`, `ViewContent`, `OrderCreated`, `OrderShipped`, `OrderDelivered`, `OrderCanceled`, `OrderReturned`, `CartAbandoned`, `RatingProvided`, `ReviewProvided`) |
| `failure_reason` | string or null | yes | Stable failure code if the last attempt failed. (One of `rate_limited`, `provider_rejected`, `access_required`, `sender_unavailable`, `expired`, `click_unavailable`, `outcome_unknown`, `<nil>`) |
| `finished_at` | string (date-time) or null | yes | When the report reached its final status. |
| `id` | string | yes | Conversion ID. |
| `next_attempt_at` | string (date-time) or null | yes | Earliest eligible worker time for a queued report. |
| `occurred_at` | string (date-time) | yes | When the event happened. |
| `payment_request_id` | string or null | yes | NudgeStack payment request, or null for a Business-reported event. |
| `sender_id` | string | yes | Sender whose conversation was attributed. |
| `status` | string | yes | Accepted means Meta acknowledged the event, not that it attributed it to an ad. An unknown outcome is never retried. (One of `queued`, `sending`, `accepted`, `failed`, `outcome_unknown`) |

### ConversionSettingsView

| Field | Type | Required | Description |
|---|---|---|---|
| `auto_add_to_cart` | boolean | yes | Report an AddToCart event when a customer who came from an ad sends a cart on this Sender (value: the cart's subtotal before tax and shipping, when its prices can be read). |
| `auto_add_to_cart_since` | string (date-time) or null | yes | Start of the current AddToCart period (only carts from then on are reported), or null when off. |
| `auto_initiate_checkout` | boolean | yes | Report an InitiateCheckout event when a customer who came from an ad starts paying a NudgeStack payment request on this Sender (value: the request's total). |
| `auto_initiate_checkout_since` | string (date-time) or null | yes | Start of the current InitiateCheckout period (only payments started from then on are reported), or null when off. |
| `auto_purchase` | boolean | yes | Report future, verified ad-attributed payments on this Sender. |
| `auto_purchase_since` | string (date-time) or null | yes | Start of the current auto-purchase period, or null when off. |
| `connected_at` | string (date-time) or null | yes | When the dataset was connected. |
| `sender_id` | string | yes | Sender ID. |
| `status` | string | yes | Local dataset connection status. Connected means the channel has confirmed a dataset, but does not guarantee future permission or acceptance. (One of `not_connected`, `connected`, `sender_unavailable`) |

