# Payments

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List refunds

`GET /v1/payment-refunds` · operation `listPaymentRefunds` · scope `payments:read` · agent class R (read) · MCP tool `payment_refund_list`

Lists refunds, newest first, with optional filters and cursor pagination (stored state; get one refund to refresh it).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `payment_request_not_found`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `payment_request_id` | query | string | no | Only this payment request's refunds. (max length 64) |
| `sender_id` | query | string | no | Only refunds of this Sender's requests. (max length 64) |
| `status` | query | string | no | Only refunds with this status. (One of `sending`, `unconfirmed`, `pending`, `succeeded`, `failed`, `unresolved`) |

**Response 200**: a page of [`RefundView`](#refundview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Refund a payment

`POST /v1/payment-refunds` · operation `createPaymentRefund` · scope `payments:refund` · agent class A (write; may wait for a person's approval)

Refunds all or part of a paid payment request through WhatsApp: your gateway returns the money to the customer. API keys need the payments:refund scope, which full does not include (grant it when creating the key). Several partial refunds are possible up to what the customer paid (the request's amount_refundable). Returns 201 with the refund in whatever status it reached: pending (accepted), succeeded, failed (see failure_reason; nothing refunded), or unconfirmed (WhatsApp's answer was lost: NudgeStack never sends it again and confirms it with WhatsApp's payment lookup). Then follow it by Events (payment_refund.*) or GET. Send an Idempotency-Key so a retried call never refunds twice. The customer gets no WhatsApp message from NudgeStack about the refund. Refund through NudgeStack to keep totals right: refunds made in your gateway's dashboard are not seen (WhatsApp does not report them), so amount_refundable does not include them; a refund that would exceed what your gateway still holds fails (failure_reason rejected or gateway_failed).

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `approved_amount_changed`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payment_refund_exceeds_paid`, `payment_request_not_found`, `payment_request_not_refundable`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `amount` | string | no | Amount to refund. Decimal amount in rupees (major units), up to 2 decimals. Omit: everything not yet refunded (the request's amount_refundable). (max length 16) |
| `payment_request_id` | string | yes | Paid payment request to refund. (max length 64) |
| `speed` | string | no | normal (usually free, about 5-7 working days) or instant (minutes; gateways usually charge you a fee). Omit: the Sender's refund_speed setting. The gateway may use the other speed. (One of `normal`, `instant`) |

Minimal example (required fields only):

```json
{
  "payment_request_id": "prq_01jdz3k5f8e9t7q2w4r6y8u0p1"
}
```

**Response 201**: [`RefundView`](#refundview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Get a refund

`GET /v1/payment-refunds/{payment_refund_id}` · operation `getPaymentRefund` · scope `payments:read` · agent class R (read) · MCP tool `payment_refund_get`

Returns a refund. While it can still change (unconfirmed, pending, unresolved) NudgeStack first reads WhatsApp's payment lookup (if WhatsApp does not answer: the stored state).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `payment_refund_not_found`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `payment_refund_id` | path | string | yes | Refund ID. (max length 64) |

**Response 200**: [`RefundView`](#refundview).

## List payment requests

`GET /v1/payment-requests` · operation `listPaymentRequests` · scope `payments:read` · agent class R (read) · MCP tool `payment_request_list`

Lists your payment requests, newest first, with optional filters and cursor pagination (stored state; get one request to refresh its payment).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | no | Only this Sender's requests. (max length 64) |
| `status` | query | string | no | Only requests with this status. (One of `sending`, `open`, `pending`, `paid`, `expired`, `cancelled`, `failed`) |
| `phone_number` | query | string | no | Only requests sent to this number (E.164). (max length 16) |
| `user_id` | query | string | no | Only requests sent to this WhatsApp user ID. (max length 160) |
| `reference` | query | string | no | The request with this reference. (max length 35) |

**Response 200**: a page of [`PaymentRequestView`](#paymentrequestview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Ask a customer to pay

`POST /v1/payment-requests` · operation `createPaymentRequest` · scope `payments:write` · agent class A (write; may wait for a person's approval) · MCP tool `payment_request_create`

Sends a payment card into the customer's WhatsApp chat ("Review and Pay", or only "Pay Now" with pay_now). The customer pays your gateway account in WhatsApp (UPI apps, or cards / netbanking on your gateway's page); NudgeStack never holds money. Within 24 hours of the customer's newest message it is a chat card; otherwise, or for a customer who never wrote, NudgeStack sends its standard payment request template when outside_window is template (request or Sender setting), else refuses (conversation_window_closed); payment_template_not_ready while WhatsApp reviews that template. NudgeStack checks the totals, fills WhatsApp's required item details from the Sender's payment settings and applies the UPI rules. Returns 201 once WhatsApp accepted or refused it: check status (open, or failed with delivery_error). The same reference with the same request returns the existing request with 200 and sends nothing; a different request with a used reference is refused. Then follow status by Events (payment_request.*) or GET: paid is confirmed with WhatsApp's payment lookup, never the notification alone.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `approved_amount_changed`, `authentication_required`, `business_required`, `case_claimed_by_other`, `case_member_unavailable`, `conversation_blocked`, `conversation_window_closed`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `message_quota_exhausted`, `origin_not_allowed`, `payment_amount_over_upi_limit`, `payment_reference_conflict`, `payment_setup_not_found`, `payment_setup_not_ready`, `payment_template_not_ready`, `payments_sender_unavailable`, `permission_denied`, `plan_required`, `rate_limited`, `send_cap_reached`, `sender_not_found`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `currency` | string | yes | Currency (WhatsApp payments: INR only). (One of `INR`) |
| `discount` | string | no | Discount; omit for 0. Decimal amount in rupees. (max length 16) |
| `expires_in_minutes` | integer (int32) | no | Minutes the customer can pay; omit: the Sender's default_expiry_minutes. (min 6; max 43200) |
| `goods_type` | string | no | digital or physical goods (services: digital); omit to use the Sender's item_defaults. (One of `digital`, `physical`) |
| `items` | array of ItemRequest or null | yes | What the customer pays for. (min items 1; max items 100) |
| `items[].amount` | string | yes | Unit price. Decimal amount in rupees (major units), up to 2 decimals. (max length 16) |
| `items[].country_of_origin` | string | no | Where it is made; omit to use the Sender's item_defaults. |
| `items[].importer_address` | AddressView or null | no | Importer address; omit to use the Sender's item_defaults. |
| `items[].importer_address.address_line1` | string | yes | First line. (min length 1; max length 200) |
| `items[].importer_address.address_line2` | string | no | Second line (optional). (max length 200) |
| `items[].importer_address.city` | string | yes | City. (min length 1; max length 100) |
| `items[].importer_address.country_code` | string | yes | ISO 3166-1 alpha-2 country code. |
| `items[].importer_address.postal_code` | string | yes | Postal code. (min length 1; max length 20) |
| `items[].importer_address.zone_code` | string | yes | State or region code. (min length 1; max length 20) |
| `items[].importer_name` | string | no | Importer; omit to use the Sender's item_defaults. (min length 1; max length 200) |
| `items[].name` | string | yes | What it is, as the customer sees it. (min length 1; max length 60) |
| `items[].quantity` | integer (int32) | yes | How many. (min 1; max 100000) |
| `language` | string | no | Language of NudgeStack's wording (template, thank-you, reminder, cancel and expiry notes): en or hi. Omit: the Sender's default language if NudgeStack has wording in it, else en. (max length 6) |
| `outside_window` | string | no | When the customer has not written in the last 24 hours: refuse (conversation_window_closed) or template (send NudgeStack's standard payment request template; WhatsApp charges it, and your text is not shown). Omit: the Sender's outside_window setting. (One of `refuse`, `template`) |
| `pay_now` | boolean | no | true: the card shows only Pay Now, without item review. Default false. |
| `payment_options` | array of string or null | no | Ways to pay: [upi] UPI apps only, [web] your gateway's page (cards, netbanking, wallets as your gateway allows), both or omit: the Sender's upi_only setting decides. Above the UPI limit (₹5,00,000) NudgeStack uses [web] unless you asked for upi only. (max items 2) |
| `payment_setup_id` | string | no | Payment setup to use; omit: the Sender's default, else its newest active setup. (max length 64) |
| `phone_number` | string | no | Customer's number (E.164). Give this or user_id. It goes to the address the customer last wrote from. (max length 16) |
| `preferred_upi_app` | string | no | UPI app listed first; omit: the Sender's setting. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`) |
| `reference` | string | yes | Your reference for this payment (e.g. invoice number): unique in your Business forever. Sending the same request with the same reference again returns the first one and never charges twice. (min length 1; max length 35) |
| `sender_id` | string | yes | Sender (your number) to send from; needs an active payment setup. (max length 64) |
| `shipping` | string | no | Shipping; omit for 0. Decimal amount in rupees. (max length 16) |
| `shipping_address` | ShippingAddressView or null | no | Where physical goods go (India). |
| `shipping_address.address_line1` | string | yes | First line. (min length 1; max length 100) |
| `shipping_address.address_line2` | string | no | Second line (optional). (max length 100) |
| `shipping_address.city` | string | yes | City. (min length 1; max length 100) |
| `shipping_address.name` | string | yes | Recipient name. (min length 1; max length 200) |
| `shipping_address.postal_code` | string | yes | 6-digit PIN code. |
| `shipping_address.state` | string | yes | State. (min length 1; max length 100) |
| `tax` | string | no | Tax; omit for 0. Decimal amount in rupees. (max length 16) |
| `text` | string | yes | Text on the payment card. (min length 1; max length 1024) |
| `total` | string | no | Optional check: refused unless it equals items + tax + shipping - discount. (max length 16) |
| `user_id` | string | no | Customer's WhatsApp user ID (customers known only by username). Give this or phone_number. (max length 160) |

Minimal example (required fields only):

```json
{
  "currency": "INR",
  "items": [
    {
      "amount": "799.00",
      "name": "Cotton kurta, size M",
      "quantity": 2
    }
  ],
  "reference": "INV-2026-0042",
  "sender_id": "snd_01jdz3k5f8e9t7q2w4r6y8u0p1",
  "text": "Your order from Acme Stores"
}
```

**Response 201**: [`PaymentRequestView`](#paymentrequestview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Get a payment request

`GET /v1/payment-requests/{payment_request_id}` · operation `getPaymentRequest` · scope `payments:read` · agent class R (read) · MCP tool `payment_request_get`

Returns a payment request. While it can still change (open, pending, expired) NudgeStack first reads WhatsApp's payment lookup (if WhatsApp does not answer: the stored state; see payment_checked_at).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `payment_request_not_found`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `payment_request_id` | path | string | yes | Payment request ID. (max length 64) |

**Response 200**: [`PaymentRequestView`](#paymentrequestview).

## Cancel a payment request

`POST /v1/payment-requests/{payment_request_id}/cancel` · operation `cancelPaymentRequest` · scope `payments:write` · agent class W (write) · MCP tool `payment_request_cancel`

Cancels an open request: WhatsApp switches the customer's pay button off and shows "cancelled" in the chat, with your reason if given (the customer always sees this). Refused when the customer is paying or has paid (payment_request_not_cancellable, with the current status). Within 24 hours of the customer's newest message the cancellation goes as a chat message, else as NudgeStack's order status template (WhatsApp charges it; cancel_sent_as says which). Refused with payment_request_cancel_window_closed when that template is not approved yet for the Sender (it is then requested) or WhatsApp refuses it: the request stays open until its expiry. If WhatsApp reports the cancellation undelivered after accepting it, the request is open again (cancel_error, Event payment_request.cancel_failed). Cancelling a cancelled request returns it unchanged. Cancels go even when your plan has stopped sending, so a customer cannot pay for a cancelled order.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payment_request_cancel_window_closed`, `payment_request_not_cancellable`, `payment_request_not_found`, `payments_channel_error`, `payments_channel_rejected`, `payments_sender_unavailable`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `payment_request_id` | path | string | yes | Payment request ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `reason` | string | no | Short reason the customer sees under "cancelled"; omit for none. (min length 1; max length 120) |

**Response 200**: [`PaymentRequestView`](#paymentrequestview).

## Update a paid order's status

`POST /v1/payment-requests/{payment_request_id}/order-status` · operation `updatePaymentRequestOrderStatus` · scope `payments:write` · agent class W (write) · MCP tool `payment_request_order_status`

Tells the customer the order's new fulfilment status on the payment card in WhatsApp (processing, partially_shipped, shipped, completed), with an optional note. NudgeStack sets processing automatically once the payment is confirmed; until a status arrives, WhatsApp shows the paid card as pending. Sent within seconds: a chat message when the customer wrote in the last 24 hours, else NudgeStack's order status template (WhatsApp charges it). Follow order_update or the Events payment_request.order_status_sent / payment_request.order_status_failed. Only for paid requests; completed is final (payment_request_order_status_not_allowed). Repeating the current status and note changes nothing. Refused with message_quota_exhausted while your plan has stopped sending.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `message_quota_exhausted`, `origin_not_allowed`, `payment_request_not_found`, `payment_request_order_status_not_allowed`, `permission_denied`, `plan_required`, `rate_limited`, `send_cap_reached`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `payment_request_id` | path | string | yes | Payment request ID. (max length 64) |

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

**Response 200**: [`PaymentRequestView`](#paymentrequestview).

## List payment setups

`GET /v1/payment-setups` · operation `listPaymentSetups` · scope `full` · agent class R (read)

Lists a Sender's payment setups, newest first, with cursor pagination (stored status; get one setup to refresh it).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | yes | Sender whose setups to list. (max length 64) |
| `include_removed` | query | boolean | no | Also list removed setups. |

**Response 200**: a page of [`PaymentSetupView`](#paymentsetupview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Add a payment setup

`POST /v1/payment-setups` · operation `createPaymentSetup` · scope `full` · agent class W (write)

Links a Sender to your payment gateway so customers can pay in chat (India: Razorpay, PayU, Zaakpay, BillDesk). Money goes from the customer straight to your gateway account; NudgeStack never holds it. For Razorpay, PayU and Zaakpay NudgeStack creates the setup on WhatsApp and returns sign_in_link: the gateway account owner opens it, signs in and approves; status then moves to needs_testing (make the test payment in WhatsApp Manager) and active. When WhatsApp does not let NudgeStack create it for your account, or for BillDesk, or when already_linked is true, the setup is manual: link and test it in WhatsApp Manager under the same name, then call confirmPaymentSetup. The sign-in link is returned once and never stored; an Idempotency-Key retry does not replay it (request a new link instead).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_replay_unavailable`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payment_setup_exists`, `payment_setup_limit_reached`, `payments_channel_access_denied`, `payments_channel_error`, `payments_channel_rejected`, `payments_sender_unavailable`, `payments_terms_not_accepted`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `already_linked` | boolean | no | true: you already linked this setup in WhatsApp Manager; NudgeStack records it and reads its status. |
| `gateway` | string | yes | Your payment gateway. BillDesk is linked in WhatsApp Manager only. (One of `razorpay`, `payu`, `zaakpay`, `billdesk`) |
| `name` | string | yes | Setup name: letters, digits, - and _. Unique per Sender. For an already linked setup, give its exact name from WhatsApp Manager. (min length 1; max length 60) |
| `sender_id` | string | yes | Sender (your WhatsApp number) to take payments on. (max length 64) |

Minimal example (required fields only):

```json
{
  "gateway": "razorpay",
  "name": "main-razorpay",
  "sender_id": "snd_01jdz3k5f8e9t7q2w4r6y8u0p1"
}
```

**Response 201**: [`CreatedPaymentSetupView`](#createdpaymentsetupview).

## Get a payment setup

`GET /v1/payment-setups/{setup_id}` · operation `getPaymentSetup` · scope `full` · agent class R (read)

Returns a payment setup, first refreshing its status from WhatsApp (if WhatsApp does not answer, the stored status; see status_checked_at).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `payment_setup_not_found`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `setup_id` | path | string | yes | Payment setup ID. (max length 64) |

**Response 200**: [`PaymentSetupView`](#paymentsetupview).

## Confirm a manual payment setup

`POST /v1/payment-setups/{setup_id}/confirm` · operation `confirmPaymentSetup` · scope `full` · agent class W (write)

Confirms you linked and tested a manual setup in WhatsApp Manager under the setup's name (status unconfirmed → active). Use it only after the test payment succeeded there: WhatsApp's own status, when it reports one, overrides your confirmation.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payment_setup_not_found`, `payment_setup_state_conflict`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `setup_id` | path | string | yes | Payment setup ID. (max length 64) |

**Response 200**: [`PaymentSetupView`](#paymentsetupview).

## Remove a payment setup

`POST /v1/payment-setups/{setup_id}/remove` · operation `removePaymentSetup` · scope `full` · agent class W (write)

Removes a setup (final); it stops being the default. A setup NudgeStack created is also deleted on WhatsApp (if WhatsApp fails temporarily, nothing changes: try again). Manual setups stay in WhatsApp Manager: delete them there if unused. Removing a removed setup returns it unchanged.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payment_setup_not_found`, `payments_channel_access_denied`, `payments_channel_error`, `payments_channel_rejected`, `payments_sender_unavailable`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `setup_id` | path | string | yes | Payment setup ID. (max length 64) |

**Response 200**: [`PaymentSetupView`](#paymentsetupview).

## Get a new gateway sign-in link

`POST /v1/payment-setups/{setup_id}/sign-in-link` · operation `createPaymentSetupSignInLink` · scope `full` · agent class W (write)

Issues a new sign-in link for a setup NudgeStack linked (link_method api), e.g. after the previous one expired, to reconnect, or to finish a setup whose creation was interrupted. If WhatsApp no longer lets NudgeStack do it, the setup turns manual and payments_channel_access_denied says what to do. The link is never stored and not replayed on retry.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_replay_unavailable`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payment_setup_not_found`, `payment_setup_state_conflict`, `payments_channel_access_denied`, `payments_channel_error`, `payments_channel_rejected`, `payments_sender_unavailable`, `payments_terms_not_accepted`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `setup_id` | path | string | yes | Payment setup ID. (max length 64) |

**Response 200**: [`SignInLinkResponse`](#signinlinkresponse).

## Get payment settings

`GET /v1/senders/{sender_id}/payment-settings` · operation `getPaymentSettings` · scope `payments:read` · agent class R (read) · MCP tool `payment_settings_get`

Returns a Sender's payment settings (defaults when never set).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`PaymentSettingsView`](#paymentsettingsview).

## Set payment settings

`PUT /v1/senders/{sender_id}/payment-settings` · operation `putPaymentSettings` · scope `full` · agent class W (write)

Replaces a Sender's payment settings: default setup, UPI only, preferred UPI app, default expiry, the item details WhatsApp requires on every item (filled in for you), requests outside the 24-hour window, thank-you and reminder. Send the whole settings (read them first). Turning on outside_window template, thank_you or reminder starts WhatsApp's review of NudgeStack's standard templates for this Sender (payments-readiness shows it).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `default_expiry_minutes` | integer (int32) | no | Omit or null: NudgeStack's default. (min 6; max 43200) |
| `default_setup_id` | string | no | Payment setup of this Sender to use by default; omit or null: newest active setup. (max length 64) |
| `item_defaults` | ItemDefaultsRequest or null | no | Omit: none set. |
| `item_defaults.country_of_origin` | string | no | ISO 3166-1 alpha-2 code. |
| `item_defaults.goods_type` | string | no | digital or physical goods (services: digital). (One of `digital`, `physical`) |
| `item_defaults.importer_address` | AddressView or null | no | Importer address. |
| `item_defaults.importer_address.address_line1` | string | yes | First line. (min length 1; max length 200) |
| `item_defaults.importer_address.address_line2` | string | no | Second line (optional). (max length 200) |
| `item_defaults.importer_address.city` | string | yes | City. (min length 1; max length 100) |
| `item_defaults.importer_address.country_code` | string | yes | ISO 3166-1 alpha-2 country code. |
| `item_defaults.importer_address.postal_code` | string | yes | Postal code. (min length 1; max length 20) |
| `item_defaults.importer_address.zone_code` | string | yes | State or region code. (min length 1; max length 20) |
| `item_defaults.importer_name` | string | no | Importer name (usually your business). (min length 1; max length 200) |
| `outside_window` | string | no | Omit: refuse. template asks WhatsApp to approve NudgeStack's payment request template for this Sender (see payments-readiness). (One of `refuse`, `template`) |
| `preferred_upi_app` | string | no | UPI app listed first; omit or null: none. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`) |
| `refund_speed` | string | no | Omit: normal. instant asks gateways for instant refunds by default (usually a fee per refund). (One of `normal`, `instant`) |
| `reminder` | boolean | no | Omit: false. true asks WhatsApp to approve NudgeStack's reminder template. |
| `reminder_hours_before` | integer (int32) | no | Omit or null: NudgeStack's default. (min 1; max 168) |
| `thank_you` | boolean | no | Omit: false. true asks WhatsApp to approve NudgeStack's thank-you template (used outside the 24-hour window). |
| `upi_only` | boolean | yes | true: only UPI apps. |

Minimal example (required fields only):

```json
{
  "upi_only": false
}
```

**Response 200**: [`PaymentSettingsView`](#paymentsettingsview).

## Check payments readiness

`GET /v1/senders/{sender_id}/payments-readiness` · operation `getPaymentsReadiness` · scope `payments:read` · agent class R (read) · MCP tool `payment_readiness_get`

Checks what a Sender still needs before customers can pay in chat: connected number, verified business, messaging limit (at least 1,000 customers a day), support contact on the profile, an active payment setup, and WhatsApp's payment terms. Each check says what to do next. Reads WhatsApp live; what it cannot read is unknown.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`ReadinessView`](#readinessview).

## Get the support contact

`GET /v1/senders/{sender_id}/support-contact` · operation `getSupportContact` · scope `full` · agent class R (read)

Reads the support email and websites on the Sender's WhatsApp business profile (live). WhatsApp payments in India need one.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `payments_channel_access_denied`, `payments_channel_error`, `payments_sender_unavailable`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Response 200**: [`SupportContactView`](#supportcontactview).

## Set the support contact

`PUT /v1/senders/{sender_id}/support-contact` · operation `putSupportContact` · scope `full` · agent class W (write)

Sets the support email and websites on the Sender's WhatsApp business profile (other profile fields stay). Give an email, a website or both. If WhatsApp does not let NudgeStack do it, payments_channel_access_denied says where to set it yourself.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `payments_channel_access_denied`, `payments_channel_error`, `payments_channel_rejected`, `payments_sender_unavailable`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | string | yes | Support email shown on your WhatsApp profile; empty: none. (max length 128) |
| `websites` | array of string | yes | Websites shown on your WhatsApp profile (up to 2); replaces the list. (max items 2) |

Minimal example (required fields only):

```json
{
  "email": "help@acme.in",
  "websites": [
    "https://acme.in/support"
  ]
}
```

**Response 200**: [`SupportContactView`](#supportcontactview).

## Objects

### RefundView

| Field | Type | Required | Description |
|---|---|---|---|
| `amount` | string | yes | Refunded amount. Decimal amount in rupees (major units). |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `currency` | string | yes | Currency. (One of `INR`) |
| `failed_at` | string (date-time) or null | yes | When it failed (UTC). |
| `failure_reason` | string or null | yes | Why it failed; null otherwise. rejected: WhatsApp / your gateway refused it (e.g. amount, refund window). not_allowed: WhatsApp does not let NudgeStack refund for this account. sender_unavailable: reconnect the Sender. provider_error: WhatsApp failed temporarily before acting; nothing was refunded, try again. not_confirmed: the answer was lost and WhatsApp never showed the refund. gateway_failed: your gateway reported it failed. internal_error. Extensible. (One of `rejected`, `not_allowed`, `sender_unavailable`, `provider_error`, `not_confirmed`, `gateway_failed`, `internal_error`, `<nil>`) |
| `id` | string | yes | Refund ID. |
| `origin` | string | yes | api: refunded through NudgeStack. detected: WhatsApp reported a refund NudgeStack did not make (e.g. in your gateway dashboard); recorded so amount_refunded stays true. Extensible. (One of `api`, `detected`) |
| `payment_request_id` | string | yes | Payment request refunded. |
| `provider_refund_id` | string or null | yes | WhatsApp's refund ID; match it in your gateway dashboard. Null until WhatsApp accepted it. |
| `reference` | string | yes | The request's reference (your gateway dashboard shows it). |
| `sender_id` | string | yes | Sender the request was sent from. |
| `speed` | string or null | yes | Speed asked of your gateway; null for detected refunds. (One of `normal`, `instant`, `<nil>`) |
| `speed_processed` | string or null | yes | Speed your gateway used (it may differ from speed); null until reported. (One of `normal`, `instant`, `<nil>`) |
| `status` | string | yes | sending: being sent to WhatsApp. unconfirmed: WhatsApp's answer was lost; it may have happened, so NudgeStack never sends it again and confirms it with WhatsApp's payment lookup (failed with not_confirmed if it never shows). pending: accepted, the money is on its way. succeeded: the customer got the money back (final). failed: nothing was refunded (final; see failure_reason). unresolved: no result after the tracking period; check your gateway dashboard (a later result still updates it). Extensible: handle unknown values. (One of `sending`, `unconfirmed`, `pending`, `succeeded`, `failed`, `unresolved`) |
| `succeeded_at` | string (date-time) or null | yes | When it succeeded (UTC). |
| `unresolved_at` | string (date-time) or null | yes | When tracking stopped (UTC). |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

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

### PaymentRequestView

| Field | Type | Required | Description |
|---|---|---|---|
| `accepted_at` | string (date-time) or null | yes | When WhatsApp accepted it (UTC). |
| `amount_refundable` | string | yes | What can still be refunded: total minus refunded minus refunds in progress; 0.00 unless paid. |
| `amount_refunded` | string | yes | Refunded so far (succeeded refunds made through NudgeStack; refunds made in your gateway's dashboard are not seen). Decimal amount in rupees. |
| `cancel_error` | string or null | yes | Why the latest cancellation did not reach the customer (WhatsApp accepted it, then reported it undelivered): the request is open again and payable. Null otherwise. Extensible. (One of `recipient_unreachable`, `recipient_rate_limited`, `window_closed`, `recipient_not_supported`, `parameter_invalid`, `sender_unavailable`, `throughput_limited`, `provider_declined`, `provider_error`, `internal_error`, `unknown`, `<nil>`) |
| `cancel_reason` | string or null | yes | Reason you gave when cancelling; null otherwise. |
| `cancel_sent_as` | string or null | yes | How the cancellation went: message (customer wrote in the last 24 hours) or template (NudgeStack's order status template, outside 24 hours; WhatsApp charges it). Null if never cancelled. (One of `message`, `template`, `<nil>`) |
| `cancelled_at` | string (date-time) or null | yes | When it was cancelled (UTC). |
| `checkout_conversion_id` | string or null | yes | The InitiateCheckout conversion reported to Meta when the customer started paying (getConversion); null when none was reported (the Sender's auto_initiate_checkout was off, the request is outside a chat, the customer came from no ad click, or no dataset is connected) or after the report was removed. The Purchase report is listed under listConversions. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `currency` | string | yes | Currency. (One of `INR`) |
| `customer_erased` | boolean | yes | true: the customer was erased; their address is gone, amounts stay. |
| `delivery_error` | string or null | yes | Why the payment message did not arrive; null otherwise. Same codes as conversation replies (e.g. window_closed: 24 hours passed since the customer's newest message); not_sent: a Buy-now request whose campaign message was never sent (campaign cancelled first). Extensible: handle unknown values as provider_error. (One of `recipient_unreachable`, `recipient_rate_limited`, `window_closed`, `recipient_not_supported`, `parameter_invalid`, `sender_unavailable`, `throughput_limited`, `provider_declined`, `provider_error`, `internal_error`, `unknown`, `not_sent`, `<nil>`) |
| `delivery_error_detail` | string | no | Plain-language reason for delivery_error and what to do, specific to WhatsApp's error when NudgeStack knows it; absent when delivery_error is null. For people: wording may change; branch on delivery_error. |
| `delivery_status` | string | yes | Delivery of the payment message: sending, accepted, sent, delivered, read, failed (see delivery_error), unknown (the hand-over was interrupted; it may have arrived, so the request stays payable). (One of `sending`, `accepted`, `sent`, `delivered`, `read`, `failed`, `unknown`) |
| `discount` | string | yes | Discount. |
| `expired_at` | string (date-time) or null | yes | When it expired (UTC). |
| `expires_at` | string (date-time) | yes | Payable until (UTC). |
| `failed_at` | string (date-time) or null | yes | When it failed (UTC). |
| `gateway` | string | yes | Your gateway receiving the money. (One of `razorpay`, `payu`, `zaakpay`, `billdesk`) |
| `goods_type` | string | yes | digital or physical goods. (One of `digital`, `physical`) |
| `id` | string | yes | Payment request ID. |
| `items` | array of ItemView | yes | Lines as sent. |
| `items[].amount` | string | yes | Unit price. Decimal amount in rupees (major units). |
| `items[].country_of_origin` | string | yes | Where it is made (ISO 3166-1 alpha-2). |
| `items[].importer_address` | object | yes | Importer address. |
| `items[].importer_address.address_line1` | string | yes | First line. (min length 1; max length 200) |
| `items[].importer_address.address_line2` | string | no | Second line (optional). (max length 200) |
| `items[].importer_address.city` | string | yes | City. (min length 1; max length 100) |
| `items[].importer_address.country_code` | string | yes | ISO 3166-1 alpha-2 country code. |
| `items[].importer_address.postal_code` | string | yes | Postal code. (min length 1; max length 20) |
| `items[].importer_address.zone_code` | string | yes | State or region code. (min length 1; max length 20) |
| `items[].importer_name` | string | yes | Importer (usually your business). |
| `items[].name` | string | yes | What it is, as the customer sees it. |
| `items[].product_id` | string or null | yes | Order requests: the catalog product (retailer ID) the line is; null otherwise. |
| `items[].quantity` | integer (int32) | yes | How many. |
| `language` | string | yes | Language of NudgeStack's wording for this request (template, thank-you, reminder, cancel and expiry notes). |
| `message_id` | string or null | yes | Buy-now requests: the template message carrying the Buy now button (GET /v1/messages/{message_id}); null otherwise. |
| `order_id` | string or null | yes | The order (customer's cart) it asks payment for (GET /v1/orders/{order_id}); null otherwise, also once the order was deleted after its retention. |
| `order_note` | string or null | yes | Line shown with order_status; null: none. |
| `order_status` | string or null | yes | Fulfilment status the customer sees on the payment card (paid requests): processing is set automatically after payment; you set the others (updatePaymentRequestOrderStatus). completed is final. Null: none yet. Extensible. (One of `processing`, `partially_shipped`, `shipped`, `completed`, `<nil>`) |
| `order_update` | FollowUpView or null | yes | Delivery of the latest order_status to the customer (same fields as thank_you); null: none yet. |
| `order_update.due_at` | string (date-time) or null | yes | When it goes (UTC); null unless pending. |
| `order_update.reason` | string or null | yes | Why skipped or failed; null otherwise. Skipped: turned_off (setting off when due), customer_erased, blocked, template_not_ready (customer outside the 24 h window and WhatsApp has not approved NudgeStack's template), not_delivered (the payment card never arrived), request_closed, paying (customer paying when the reminder was due), too_short (request lives shorter than the reminder lead), plan_limit_reached (your plan stopped sending: message quota used up; see GET /v1/billing/usage). Failed: a delivery_error code. Extensible. |
| `order_update.sent_as` | string or null | yes | message: chat message (customer wrote in the last 24 hours, no template charge). template: NudgeStack's standard template (WhatsApp charges it). Null until sent. (One of `message`, `template`, `<nil>`) |
| `order_update.sent_at` | string (date-time) or null | yes | When WhatsApp accepted it (UTC); null if never. |
| `order_update.status` | string | yes | pending: due (reminders: at due_at). sent: handed to WhatsApp. failed: not delivered (reason; not sent again). skipped: not sent (reason). Extensible. (One of `pending`, `sent`, `failed`, `skipped`) |
| `paid_at` | string (date-time) or null | yes | When NudgeStack confirmed the payment (UTC). |
| `pay_now` | boolean | yes | true: the card shows only Pay Now (no item review). |
| `payment` | object | yes | Latest payment attempt (refreshed from WhatsApp on GET while the request can change). |
| `payment.failed_attempts` | integer (int32) | yes | Failed attempts so far. |
| `payment.gateway_payment_id` | string or null | yes | Gateway payment ID of the latest attempt, when reported. |
| `payment.last_error` | PaymentAttemptErrorView or null | yes | Why the latest attempt failed; null unless it failed. |
| `payment.last_error.code` | string or null | yes | Gateway / WhatsApp error code, verbatim; null if none given. |
| `payment.last_error.reason` | string or null | yes | Reason, verbatim (e.g. incorrect_pin); null if none given. |
| `payment.method` | string or null | yes | How the customer paid or tried to; null until an attempt. Extensible. (One of `upi`, `card`, `wallet`, `netbanking`, `other`, `<nil>`) |
| `payment.transaction_id` | string or null | yes | Gateway order / transaction ID of the latest attempt; match it in your gateway dashboard. |
| `payment_checked_at` | string (date-time) or null | yes | Last time WhatsApp's payment lookup was read (UTC); null if never. |
| `payment_options` | array of string or null | yes | Ways the customer could pay: [upi] UPI apps only, [web] your gateway's page; null: every method your gateway allows. |
| `payment_setup_id` | string | yes | Payment setup (gateway link) the customer pays through. |
| `phone_number` | string or null | yes | Customer's number it went to (E.164); null when it went to their user ID or after erasure. |
| `preferred_upi_app` | string or null | yes | UPI app listed first; null: none. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`, `<nil>`) |
| `reference` | string | yes | Your reference: unique in your Business; WhatsApp and your gateway show it. |
| `reminder` | FollowUpView or null | yes | Reminder before expiry (Sender setting reminder); null: not scheduled. |
| `reminder.due_at` | string (date-time) or null | yes | When it goes (UTC); null unless pending. |
| `reminder.reason` | string or null | yes | Why skipped or failed; null otherwise. Skipped: turned_off (setting off when due), customer_erased, blocked, template_not_ready (customer outside the 24 h window and WhatsApp has not approved NudgeStack's template), not_delivered (the payment card never arrived), request_closed, paying (customer paying when the reminder was due), too_short (request lives shorter than the reminder lead), plan_limit_reached (your plan stopped sending: message quota used up; see GET /v1/billing/usage). Failed: a delivery_error code. Extensible. |
| `reminder.sent_as` | string or null | yes | message: chat message (customer wrote in the last 24 hours, no template charge). template: NudgeStack's standard template (WhatsApp charges it). Null until sent. (One of `message`, `template`, `<nil>`) |
| `reminder.sent_at` | string (date-time) or null | yes | When WhatsApp accepted it (UTC); null if never. |
| `reminder.status` | string | yes | pending: due (reminders: at due_at). sent: handed to WhatsApp. failed: not delivered (reason; not sent again). skipped: not sent (reason). Extensible. (One of `pending`, `sent`, `failed`, `skipped`) |
| `sender_id` | string | yes | Sender (your number) it was sent from. |
| `sent_as` | string | yes | message: payment card in the chat (customer wrote in the last 24 hours). template: NudgeStack's standard payment request template (outside_window template; WhatsApp charges it; the card's text is not shown). buy_now: the Buy now button of your own template message (see message_id); text is the message's body. Extensible. (One of `message`, `template`, `buy_now`) |
| `shipping` | string | yes | Shipping. |
| `shipping_address` | ShippingAddressView or null | yes | Where physical goods go; null if not given. |
| `shipping_address.address_line1` | string | yes | First line. (min length 1; max length 100) |
| `shipping_address.address_line2` | string | no | Second line (optional). (max length 100) |
| `shipping_address.city` | string | yes | City. (min length 1; max length 100) |
| `shipping_address.name` | string | yes | Recipient name. (min length 1; max length 200) |
| `shipping_address.postal_code` | string | yes | 6-digit PIN code. |
| `shipping_address.state` | string | yes | State. (min length 1; max length 100) |
| `status` | string | yes | sending: being handed to WhatsApp. open: the customer can pay. pending: the customer started paying. paid: WhatsApp's payment lookup confirmed the money reached your gateway account (final). expired: past expires_at unpaid (a payment completing later still turns it paid). cancelled: you cancelled it (final). failed: it never reached the customer (final). Extensible: handle unknown values. (One of `sending`, `open`, `pending`, `paid`, `expired`, `cancelled`, `failed`) |
| `subtotal` | string | yes | Sum of amount × quantity. |
| `tax` | string | yes | Tax. |
| `text` | string | yes | Text on the payment card. |
| `thank_you` | FollowUpView or null | yes | Thank-you after payment (Sender setting thank_you); null: not scheduled. |
| `thank_you.due_at` | string (date-time) or null | yes | When it goes (UTC); null unless pending. |
| `thank_you.reason` | string or null | yes | Why skipped or failed; null otherwise. Skipped: turned_off (setting off when due), customer_erased, blocked, template_not_ready (customer outside the 24 h window and WhatsApp has not approved NudgeStack's template), not_delivered (the payment card never arrived), request_closed, paying (customer paying when the reminder was due), too_short (request lives shorter than the reminder lead), plan_limit_reached (your plan stopped sending: message quota used up; see GET /v1/billing/usage). Failed: a delivery_error code. Extensible. |
| `thank_you.sent_as` | string or null | yes | message: chat message (customer wrote in the last 24 hours, no template charge). template: NudgeStack's standard template (WhatsApp charges it). Null until sent. (One of `message`, `template`, `<nil>`) |
| `thank_you.sent_at` | string (date-time) or null | yes | When WhatsApp accepted it (UTC); null if never. |
| `thank_you.status` | string | yes | pending: due (reminders: at due_at). sent: handed to WhatsApp. failed: not delivered (reason; not sent again). skipped: not sent (reason). Extensible. (One of `pending`, `sent`, `failed`, `skipped`) |
| `total` | string | yes | What the customer pays: subtotal + tax + shipping - discount. |
| `updated_at` | string (date-time) | yes | Last change (UTC). |
| `user_id` | string or null | yes | Customer's WhatsApp user ID it went to; null when it went to their number or after erasure. |

### PaymentSetupView

| Field | Type | Required | Description |
|---|---|---|---|
| `confirmed_by_business` | boolean | yes | Manual setups: you confirmed you linked and tested it. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `gateway` | string | yes | Your payment gateway. Money goes from the customer straight to your gateway account; NudgeStack never holds it. (One of `razorpay`, `payu`, `zaakpay`, `billdesk`) |
| `gateway_account_id` | string or null | yes | Your gateway merchant account ID as WhatsApp reports it, once linked. |
| `id` | string | yes | Payment setup ID. |
| `link_method` | string | yes | api: NudgeStack created the setup on WhatsApp; you sign in to your gateway through sign-in links. manual: you link it in WhatsApp Manager yourself (BillDesk, already linked, or WhatsApp does not let NudgeStack do it for your account yet), then confirm it. (One of `api`, `manual`) |
| `name` | string | yes | Setup name, as shown in WhatsApp Manager (Account tools > Payment configurations). |
| `next_action` | string or null | yes | What to do next; null when nothing (active, removed). (One of `connect_gateway`, `test_in_whatsapp_manager`, `link_in_whatsapp_manager`, `<nil>`) |
| `portal_url` | string (uri) | no | The Sender's payments page in the NudgeStack portal, where setups are connected and confirmed. Always present in current responses; absent from Events recorded before 2026-12-09. |
| `removed_at` | string (date-time) or null | yes | Removal time (UTC); null unless removed. |
| `sender_id` | string | yes | Sender (your number) whose customers pay through this setup. |
| `status` | string | yes | needs_connecting: sign in to your gateway. needs_testing: make the test payment in WhatsApp Manager. active: ready for payments. unconfirmed: link and test it in WhatsApp Manager, then confirm. removed: final. (One of `needs_connecting`, `needs_testing`, `active`, `unconfirmed`, `removed`) |
| `status_checked_at` | string (date-time) or null | yes | When WhatsApp last reported the status (UTC); null if never. |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

### CreatedPaymentSetupView

| Field | Type | Required | Description |
|---|---|---|---|
| `confirmed_by_business` | boolean | yes | Manual setups: you confirmed you linked and tested it. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `gateway` | string | yes | Your payment gateway. Money goes from the customer straight to your gateway account; NudgeStack never holds it. (One of `razorpay`, `payu`, `zaakpay`, `billdesk`) |
| `gateway_account_id` | string or null | yes | Your gateway merchant account ID as WhatsApp reports it, once linked. |
| `id` | string | yes | Payment setup ID. |
| `link_method` | string | yes | api: NudgeStack created the setup on WhatsApp; you sign in to your gateway through sign-in links. manual: you link it in WhatsApp Manager yourself (BillDesk, already linked, or WhatsApp does not let NudgeStack do it for your account yet), then confirm it. (One of `api`, `manual`) |
| `manual_reason` | string or null | yes | Why the setup is manual: gateway_not_in_api (BillDesk), already_linked (you said so), channel_access_denied (WhatsApp does not let NudgeStack link it for your account yet). Null for api. (One of `gateway_not_in_api`, `already_linked`, `channel_access_denied`, `<nil>`) |
| `name` | string | yes | Setup name, as shown in WhatsApp Manager (Account tools > Payment configurations). |
| `next_action` | string or null | yes | What to do next; null when nothing (active, removed). (One of `connect_gateway`, `test_in_whatsapp_manager`, `link_in_whatsapp_manager`, `<nil>`) |
| `portal_url` | string (uri) | no | The Sender's payments page in the NudgeStack portal, where setups are connected and confirmed. Always present in current responses; absent from Events recorded before 2026-12-09. |
| `removed_at` | string (date-time) or null | yes | Removal time (UTC); null unless removed. |
| `sender_id` | string | yes | Sender (your number) whose customers pay through this setup. |
| `sign_in_link` | SignInLinkView or null | yes | API setups: open it to link your gateway. Null for manual setups; follow next_action. |
| `sign_in_link.expires_at` | string (date-time) | yes | When the link stops working (UTC); request a new one after. |
| `sign_in_link.url` | string | yes | Open it to sign in to your gateway and link it to WhatsApp. Works once, until expires_at; never stored by NudgeStack. Share it only with the gateway account owner. |
| `status` | string | yes | needs_connecting: sign in to your gateway. needs_testing: make the test payment in WhatsApp Manager. active: ready for payments. unconfirmed: link and test it in WhatsApp Manager, then confirm. removed: final. (One of `needs_connecting`, `needs_testing`, `active`, `unconfirmed`, `removed`) |
| `status_checked_at` | string (date-time) or null | yes | When WhatsApp last reported the status (UTC); null if never. |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

### SignInLinkResponse

| Field | Type | Required | Description |
|---|---|---|---|
| `payment_setup` | object | yes | The setup. |
| `payment_setup.confirmed_by_business` | boolean | yes | Manual setups: you confirmed you linked and tested it. |
| `payment_setup.created_at` | string (date-time) | yes | Creation time (UTC). |
| `payment_setup.gateway` | string | yes | Your payment gateway. Money goes from the customer straight to your gateway account; NudgeStack never holds it. (One of `razorpay`, `payu`, `zaakpay`, `billdesk`) |
| `payment_setup.gateway_account_id` | string or null | yes | Your gateway merchant account ID as WhatsApp reports it, once linked. |
| `payment_setup.id` | string | yes | Payment setup ID. |
| `payment_setup.link_method` | string | yes | api: NudgeStack created the setup on WhatsApp; you sign in to your gateway through sign-in links. manual: you link it in WhatsApp Manager yourself (BillDesk, already linked, or WhatsApp does not let NudgeStack do it for your account yet), then confirm it. (One of `api`, `manual`) |
| `payment_setup.name` | string | yes | Setup name, as shown in WhatsApp Manager (Account tools > Payment configurations). |
| `payment_setup.next_action` | string or null | yes | What to do next; null when nothing (active, removed). (One of `connect_gateway`, `test_in_whatsapp_manager`, `link_in_whatsapp_manager`, `<nil>`) |
| `payment_setup.portal_url` | string (uri) | no | The Sender's payments page in the NudgeStack portal, where setups are connected and confirmed. Always present in current responses; absent from Events recorded before 2026-12-09. |
| `payment_setup.removed_at` | string (date-time) or null | yes | Removal time (UTC); null unless removed. |
| `payment_setup.sender_id` | string | yes | Sender (your number) whose customers pay through this setup. |
| `payment_setup.status` | string | yes | needs_connecting: sign in to your gateway. needs_testing: make the test payment in WhatsApp Manager. active: ready for payments. unconfirmed: link and test it in WhatsApp Manager, then confirm. removed: final. (One of `needs_connecting`, `needs_testing`, `active`, `unconfirmed`, `removed`) |
| `payment_setup.status_checked_at` | string (date-time) or null | yes | When WhatsApp last reported the status (UTC); null if never. |
| `payment_setup.updated_at` | string (date-time) | yes | Last change (UTC). |
| `sign_in_link` | object | yes | The new sign-in link. |
| `sign_in_link.expires_at` | string (date-time) | yes | When the link stops working (UTC); request a new one after. |
| `sign_in_link.url` | string | yes | Open it to sign in to your gateway and link it to WhatsApp. Works once, until expires_at; never stored by NudgeStack. Share it only with the gateway account owner. |

### PaymentSettingsView

| Field | Type | Required | Description |
|---|---|---|---|
| `default_expiry_minutes` | integer (int32) or null | yes | Minutes a payment request stays payable unless the request says otherwise; null: NudgeStack's default (effective_expiry_minutes). (min 6; max 43200) |
| `default_setup_id` | string or null | yes | Payment setup requests use unless they name one; null: the newest active setup. |
| `effective_expiry_minutes` | integer (int32) | yes | Expiry used when a request names none. |
| `effective_reminder_hours_before` | integer (int32) | yes | Hours before expiry the reminder goes. |
| `item_defaults` | object | yes | Item details added to every item. |
| `item_defaults.country_of_origin` | string or null | yes | Where the items are made, ISO 3166-1 alpha-2. Null: not set. |
| `item_defaults.goods_type` | string or null | yes | digital or physical goods (services: digital). Null: not set. (One of `digital`, `physical`, `<nil>`) |
| `item_defaults.importer_address` | AddressView or null | yes | Importer address. Null: not set. |
| `item_defaults.importer_address.address_line1` | string | yes | First line. (min length 1; max length 200) |
| `item_defaults.importer_address.address_line2` | string | no | Second line (optional). (max length 200) |
| `item_defaults.importer_address.city` | string | yes | City. (min length 1; max length 100) |
| `item_defaults.importer_address.country_code` | string | yes | ISO 3166-1 alpha-2 country code. |
| `item_defaults.importer_address.postal_code` | string | yes | Postal code. (min length 1; max length 20) |
| `item_defaults.importer_address.zone_code` | string | yes | State or region code. (min length 1; max length 20) |
| `item_defaults.importer_name` | string or null | yes | Importer name (usually your business). Null: not set. (min length 1; max length 200) |
| `outside_window` | string | yes | Requests to customers who have not written in the last 24 hours: refuse (default) or template (NudgeStack's standard payment request template; WhatsApp charges it). A request can override it. (One of `refuse`, `template`) |
| `portal_url` | string (uri) | no | The Sender's payments page in the NudgeStack portal. Always present in current responses. |
| `preferred_upi_app` | string or null | yes | UPI app listed first on the customer's pay screen (others still shown); null: none (default). A request can override it. (One of `gpay`, `phonepe`, `paytm`, `bhim`, `amazonpay`, `cred`, `mobikwik`, `<nil>`) |
| `refund_speed` | string | yes | Refund speed asked of your gateway when a refund names none: normal (default; usually free, about 5-7 working days) or instant (minutes; gateways usually charge you a fee). The gateway may use the other speed (refund speed_processed). Extensible. (One of `normal`, `instant`) |
| `reminder` | boolean | yes | true: one reminder goes before an unpaid request expires (never while paying, after payment or cancel). Default false. Charged like thank_you. |
| `reminder_hours_before` | integer (int32) or null | yes | Hours before expiry the reminder goes; null: NudgeStack's default (effective_reminder_hours_before). (min 1; max 168) |
| `sender_id` | string | yes | Sender ID. |
| `thank_you` | boolean | yes | true: a thank-you with amount, reference and transaction ID goes once after payment. Default false. Free inside the 24-hour window; otherwise a template WhatsApp charges. |
| `updated_at` | string (date-time) or null | yes | Last change (UTC); null: never set (defaults). |
| `upi_only` | boolean | yes | true: customers see only UPI apps (no cards, netbanking or wallets). Default false. A request can override it. |

### ReadinessView

| Field | Type | Required | Description |
|---|---|---|---|
| `checks` | array of ReadinessCheckView | yes | Each requirement, in the order to work through them. |
| `checks[].action_url` | string (uri) | no | Where to do next_action in Meta's tools, when it is done there: the account-specific WhatsApp payment terms link when Meta gives one, else the WhatsApp Manager or Security Center screen. Sign in to Meta first. |
| `checks[].check` | string | yes | What is checked. Also payment_templates: WhatsApp approved the templates for reminders and thank-you messages. (One of `sender_connected`, `business_verified`, `messaging_limit`, `support_contact`, `payment_setup`, `payment_terms`) |
| `checks[].detail` | string or null | yes | Plain-language explanation; null when ok. |
| `checks[].next_action` | string or null | yes | What to do; null when nothing. (One of `reconnect_sender`, `verify_business`, `raise_messaging_limit`, `add_support_contact`, `add_payment_setup`, `connect_gateway`, `test_in_whatsapp_manager`, `link_in_whatsapp_manager`, `accept_payment_terms`, `<nil>`) |
| `checks[].portal_url` | string (uri) | no | Where to do next_action in the NudgeStack portal, when it is done there (reconnect_sender, add_support_contact, add_payment_setup, connect_gateway). |
| `checks[].status` | string | yes | ok, action_needed (see next_action), or unknown (WhatsApp did not report it). (One of `ok`, `action_needed`, `unknown`) |
| `payment_setup_id` | string or null | yes | Payment setup requests will use; null when none is active. |
| `ready` | boolean | yes | True when the Sender can accept in-window payments. Unknown terms and pending template reviews do not block readiness. |

### SupportContactView

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | string | yes | Support email shown on your WhatsApp profile; empty: none. (max length 128) |
| `websites` | array of string | yes | Websites shown on your WhatsApp profile (up to 2); replaces the list. (max items 2) |

