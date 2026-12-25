# Reports

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## Get a source report

`GET /v1/reports/sources` · operation `getSourceReport` · scope `sources:read` · agent class R (read) · MCP tool `source_report`

Reports chats, new customers, leads, purchases, gross revenue, and carts with their value by tracked source. The range applies to each activity's own time. A purchase or lead in the range can be attributed to an earlier retained arrival. Confirmed NudgeStack payments use the latest retained source in the Sender conversation at payment time, and count once even if also reported to Meta. Use payment_request_id when reporting a NudgeStack payment to keep that identity. Meta detections have separate counts and do not contribute revenue. Carts are the customer's WhatsApp carts (orders), attributed to the source stored on the order, and count whether or not AddToCart reporting to Meta is on. Only retained, attributable activity is included.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `occurred_after` | query | string (date-time) | yes | Include activity at or after this time (RFC 3339). |
| `occurred_before` | query | string (date-time) | yes | Include activity before this time (RFC 3339). Must be later than occurred_after. |
| `source_type` | query | string | no | Only this source type. (One of `ad`, `post`, `link`, `signup_link`, `other`) |
| `ad_id` | query | string | no | Only this exact ad or post source ID from the channel. (min length 1; max length 1024) |
| `link_id` | query | string | no | Only this chat link (QR code or short link). (max length 64) |
| `signup_link_id` | query | string | no | Only this signup link. (max length 64) |
| `sender_id` | query | string | no | Only sources reached through this Sender. (max length 64) |

**Response 200**: [`SourceReportOutputBody`](#sourcereportoutputbody).

## Objects

### SourceReportOutputBody

| Field | Type | Required | Description |
|---|---|---|---|
| `data` | array of SourceReportRowView | yes | One row per source with retained activity, ordered by source type then ID. |
| `data[].ad_id` | string or null | yes | Ad or post ID reported by the channel, when available. |
| `data[].cart_value` | array of SourceRevenueView | yes | Value of those carts by currency: catalog prices × quantities, before tax and shipping. Carts whose prices could not be read count in carts but add no value. Empty if none. |
| `data[].cart_value[].amount_minor` | string | yes | Gross value before refunds, expressed exactly as a decimal integer string in the currency's minor units. |
| `data[].cart_value[].currency` | string | yes | ISO 4217 currency code. |
| `data[].carts` | integer (int64) | yes | Carts customers from this source sent in WhatsApp (orders), counted whether or not reporting to Meta is on; cancelled and expired orders still count. AddToCart events your systems report to Meta are not counted. (min 0) |
| `data[].chats` | integer (int64) | yes | Retained entries from this source. Includes repeat visits, with one entry per message. (min 0) |
| `data[].detected_leads` | integer (int64) | yes | Lead events detected by Meta, separate from Business-reported leads. (min 0) |
| `data[].detected_purchases` | integer (int64) | yes | Purchase events detected by Meta, separate from purchases and revenue. (min 0) |
| `data[].leads` | integer (int64) | yes | Distinct customers from this source in the period with a Business-reported LeadSubmitted or QualifiedLead event, or an answer to a form that counts as a lead (counted whether or not reporting to Meta is on). (min 0) |
| `data[].link_id` | string or null | yes | Chat link ID (shared by the QR code and short link), when applicable. |
| `data[].new_customers` | integer (int64) | yes | Customers whose first recorded message to the Business is still retained and came from this source. (min 0) |
| `data[].purchases` | integer (int64) | yes | Confirmed NudgeStack payments and Business-reported purchases, counted independently of Meta delivery. (min 0) |
| `data[].revenue` | array of SourceRevenueView | yes | Gross purchase value by currency. Empty if no purchase value is available. |
| `data[].revenue[].amount_minor` | string | yes | Gross value before refunds, expressed exactly as a decimal integer string in the currency's minor units. |
| `data[].revenue[].currency` | string | yes | ISO 4217 currency code. |
| `data[].signup_link_id` | string or null | yes | Signup link ID, when the link was made in NudgeStack. |
| `data[].source_type` | string | yes | How the customer reached the Business. Handle future values as other. |

