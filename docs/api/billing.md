# Billing

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List your payments

`GET /v1/billing/charges` · operation `listBillingCharges` · scope `billing:read` · agent class R (read)

Plan fees: purchases, upgrades and renewals, newest first.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |

**Response 200**: a page of [`ChargeView`](#chargeview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Pay for a plan

`POST /v1/billing/charges` · operation `createBillingCharge` · scope `full` · agent class W (write)

Starts a one-time payment: buying Growth or Scale from Free (step 2, after POST /v1/billing/mandates), paying after a failed renewal (your renewal date stays), or upgrading to a larger plan on the same billing period (the pro-rata difference for the rest of the period, in whole rupees). Open the returned checkout in a browser; the plan changes only when the payment is captured, and a GST tax invoice is emailed. Smaller plans and period changes apply at renewal: PUT /v1/billing/renewal. API keys need the full scope.

Error codes: `ambiguous_credentials`, `authentication_required`, `billing_change_at_renewal`, `billing_custom_plan`, `billing_mandate_required`, `billing_payment_in_progress`, `billing_profile_required`, `billing_state_changed`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payments_unavailable`, `permission_denied`, `rate_limited`, `upstream_unavailable`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `billing_period` | string | yes | Billing period. An upgrade keeps your current one. (One of `monthly`, `annual`) |
| `plan` | string | yes | Plan to buy, or to upgrade to. (One of `growth`, `scale`) |

Minimal example (required fields only):

```json
{
  "billing_period": "monthly",
  "plan": "growth"
}
```

**Response 201**: [`ChargeCheckoutBody`](#chargecheckoutbody).

## Get a payment

`GET /v1/billing/charges/{charge_id}` · operation `getBillingCharge` · scope `billing:read` · agent class R (read)

One plan fee and its state.

Error codes: `ambiguous_credentials`, `authentication_required`, `billing_charge_not_found`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `charge_id` | path | string | yes | Charge ID. (max length 64) |

**Response 200**: [`ChargeView`](#chargeview).

## Confirm a payment

`POST /v1/billing/charges/{charge_id}/confirm` · operation `confirmBillingCharge` · scope `full` · agent class W (write)

Sends what the checkout's success handler returned. NudgeStack checks the signature, reads the payment from the gateway and, once captured, changes your plan and issues the invoice. Optional: webhooks apply the same result within minutes. API keys need the full scope.

Error codes: `ambiguous_credentials`, `authentication_required`, `billing_charge_not_found`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payment_signature_invalid`, `payments_unavailable`, `permission_denied`, `rate_limited`, `upstream_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `charge_id` | path | string | yes | Charge ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `payment_id` | string | yes | razorpay_payment_id from the checkout's success handler. (min length 1; max length 64) |
| `signature` | string | yes | razorpay_signature from the checkout's success handler. (min length 1; max length 128) |

Minimal example (required fields only):

```json
{
  "payment_id": "pay_P1Abc2Def3Ghi4",
  "signature": "9ef4dffbfd84f1318f6739a3ce19f9d85851857ae648f114332d8401e0949a3d"
}
```

**Response 200**: [`ChargeView`](#chargeview).

## List your invoices

`GET /v1/billing/documents` · operation `listBillingDocuments` · scope `billing:read` · agent class R (read)

GST tax invoices for your NudgeStack payments and credit notes against them, newest first. Kept 8 years (tax records), then deleted.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |

**Response 200**: a page of [`DocumentView`](#documentview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Get an invoice

`GET /v1/billing/documents/{billing_document_id}` · operation `getBillingDocument` · scope `billing:read` · agent class R (read)

One invoice or credit note, with a short-lived link to its PDF once made.

Error codes: `ambiguous_credentials`, `authentication_required`, `billing_document_not_found`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `billing_document_id` | path | string | yes | Document ID. (max length 64) |

**Response 200**: [`DocumentView`](#documentview).

## List your mandates

`GET /v1/billing/mandates` · operation `listBillingMandates` · scope `billing:read` · agent class R (read)

Approvals of automatic renewal debits, newest first.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |

**Response 200**: a page of [`MandateView`](#mandateview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Approve automatic renewals

`POST /v1/billing/mandates` · operation `createBillingMandate` · scope `full` · agent class W (write)

Starts the one-time approval of automatic debits for your plan's renewals (step 1 of buying a plan, or a change of payment method). Open the returned checkout in a browser: the customer approves in their UPI app (₹1, refunded), with card OTP (₹1, refunded) or by netbanking / debit card / Aadhaar for eMandate (₹0). Renewals then debit on the renewal date without asking again (up to ₹15,000 for UPI and card; annual plans need eMandate). After approval, send the checkout's result to POST /v1/billing/mandates/{mandate_id}/confirm. API keys need the full scope.

Error codes: `ambiguous_credentials`, `authentication_required`, `billing_profile_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payments_unavailable`, `permission_denied`, `rate_limited`, `upstream_unavailable`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `method` | string | yes | How renewals are paid. Annual plans need emandate. (One of `upi`, `card`, `emandate`) |

Minimal example (required fields only):

```json
{
  "method": "upi"
}
```

**Response 201**: [`MandateCheckoutBody`](#mandatecheckoutbody).

## Get a mandate

`GET /v1/billing/mandates/{mandate_id}` · operation `getBillingMandate` · scope `billing:read` · agent class R (read)

One approval of automatic renewal debits.

Error codes: `ambiguous_credentials`, `authentication_required`, `billing_mandate_not_found`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `mandate_id` | path | string | yes | Mandate ID. (max length 64) |

**Response 200**: [`MandateView`](#mandateview).

## Confirm a mandate approval

`POST /v1/billing/mandates/{mandate_id}/confirm` · operation `confirmBillingMandate` · scope `full` · agent class W (write)

Sends what the checkout's success handler returned. NudgeStack checks the signature and reads the approval from the gateway. The mandate becomes pending (bank confirming) or active. Optional: webhooks apply the same result within minutes. API keys need the full scope.

Error codes: `ambiguous_credentials`, `authentication_required`, `billing_mandate_not_found`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `payment_signature_invalid`, `payments_unavailable`, `permission_denied`, `rate_limited`, `upstream_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `mandate_id` | path | string | yes | Mandate ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `payment_id` | string | yes | razorpay_payment_id from the checkout's success handler. (min length 1; max length 64) |
| `signature` | string | yes | razorpay_signature from the checkout's success handler. (min length 1; max length 128) |

Minimal example (required fields only):

```json
{
  "payment_id": "pay_P1Abc2Def3Ghi4",
  "signature": "9ef4dffbfd84f1318f6739a3ce19f9d85851857ae648f114332d8401e0949a3d"
}
```

**Response 200**: [`MandateView`](#mandateview).

## Get your plan

`GET /v1/billing/plan` · operation `getBillingPlan` · scope `billing:read` · agent class R (read)

Your Business's plan, current period and quotas.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`PlanView`](#planview).

## Get your billing details

`GET /v1/billing/profile` · operation `getBillingProfile` · scope `billing:read` · agent class R (read)

The legal name, address and GSTIN your NudgeStack invoices are made out to, and where they are emailed.

Error codes: `ambiguous_credentials`, `authentication_required`, `billing_profile_not_found`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`ProfileView`](#profileview).

## Set your billing details

`PUT /v1/billing/profile` · operation `setBillingProfile` · scope `full` · agent class W (write)

Creates or replaces the details your NudgeStack GST tax invoices are made out to. Needed before your first payment. With a GSTIN the invoice lets you claim input tax credit; the GSTIN's format, check digit and state are verified (not its registration). Changes apply to later invoices only: issued ones never change. API keys need the full scope.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `address_line1` | string | yes | Address, first line. (min length 1; max length 100) |
| `address_line2` | string | no | Address, second line. (max length 100) |
| `city` | string | yes | City. (min length 1; max length 100) |
| `email` | string (email) | yes | Where invoices and credit notes are emailed. (min length 3; max length 254) |
| `gstin` | string | no | Your GSTIN, if registered: printed on invoices so you can claim input tax credit. Its first two digits must equal state_code. Omit if unregistered. |
| `legal_name` | string | yes | Legal name, as registered for GST if you have a GSTIN. (min length 1; max length 200) |
| `postal_code` | string | yes | PIN code. |
| `state_code` | string | yes | GST state code of your address (e.g. 27 Maharashtra, 29 Karnataka): the place of supply, which decides CGST + SGST or IGST. (One of `01`, `02`, `03`, `04`, `05`, `06`, `07`, `08`, `09`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `26`, `27`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `97`) |

Minimal example (required fields only):

```json
{
  "address_line1": "12 MG Road",
  "city": "Mumbai",
  "email": "accounts@acme.example",
  "legal_name": "Acme Stores Private Limited",
  "postal_code": "400001",
  "state_code": "27"
}
```

**Response 200**: [`ProfileView`](#profileview).

## Get your renewal

`GET /v1/billing/renewal` · operation `getBillingRenewal` · scope `billing:read` · agent class R (read)

What happens at the end of your period: whether and on which date the plan renews, the amount debited, the mandate used, and a renewal debit in progress. The debit falls on the same day of the month as your purchase; your bank notifies you the day before.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`RenewalView`](#renewalview).

## Change your renewal

`PUT /v1/billing/renewal` · operation `setBillingRenewal` · scope `full` · agent class W (write)

Cancel (renews false: no more charges, the paid period runs out, then Free; no refund), resume, or choose the plan and billing period that start at the next renewal (a smaller plan, or monthly ⇄ annual). After a failed renewal, renews false stops the retries. Refused while a renewal debit is with the bank. API keys need the full scope.

Error codes: `ambiguous_credentials`, `authentication_required`, `billing_custom_plan`, `billing_mandate_required`, `billing_mandate_unsuitable`, `billing_not_renewable`, `billing_payment_in_progress`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `billing_period` | string | no | Billing period from the next renewal; omit to keep. Annual needs an eMandate. (One of `monthly`, `annual`) |
| `plan` | string | no | Plan from the next renewal; omit to keep. A larger plan now: POST /v1/billing/charges. (One of `growth`, `scale`) |
| `renews` | boolean | yes | false cancels: no more charges, the paid period runs out, then Free (no refund). true resumes. |

Minimal example (required fields only):

```json
{
  "renews": true
}
```

**Response 200**: [`RenewalView`](#renewalview).

## Get your usage

`GET /v1/billing/usage` · operation `getBillingUsage` · scope `billing:read` · agent class R (read)

Messages counted this usage month against your plan, whether sending is allowed, and the Senders, members and stored files counted against its other quotas (GET /v1/billing/plan). Only messages Meta charges for count; Meta reports the charge after delivery.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`UsageView`](#usageview).

## Objects

### ChargeView

| Field | Type | Required | Description |
|---|---|---|---|
| `billing_period` | string | yes | Billing period paid for. (One of `monthly`, `annual`) |
| `captured_at` | string (date-time) or null | yes | When the payment was captured (UTC); null until then. |
| `created_at` | string (date-time) | yes | When the charge started (UTC). |
| `currency` | string | yes | ISO 4217 currency. |
| `failed_attempts` | integer (int32) | yes | Payment attempts that failed. (min 0) |
| `from_plan` | string or null | yes | Upgrades: the plan paid up from; null otherwise. (One of `growth`, `scale`, `<nil>`) |
| `id` | string | yes | Charge ID. |
| `invoice_id` | string or null | yes | The GST tax invoice for the payment (GET /v1/billing/documents/{id}); null until captured. |
| `kind` | string | yes | purchase: a plan bought from Free. upgrade: the pro-rata difference to a larger plan for the rest of the period. renewal: the next period, debited automatically on the renewal date. Extensible: ignore unknown kinds. |
| `last_failure_code` | string or null | yes | The bank's or gateway's code for the last failure; null if none. |
| `mandate_id` | string or null | yes | Renewals: the mandate debited; null otherwise. |
| `open_until` | string (date-time) | yes | While open: when it expires (checkout) or fails (debit) without a payment (UTC). |
| `period_end` | string (date-time) or null | yes | End of the service period paid for (UTC). |
| `period_start` | string (date-time) or null | yes | Start of the service period paid for (UTC); a purchase's is set when paid. |
| `plan` | string | yes | Plan paid for. (One of `growth`, `scale`) |
| `status` | string | yes | open: waiting for payment (checkout open, or the bank is processing the debit). captured: paid; the plan changed and an invoice was issued. unapplied: paid, but your plan had changed meanwhile, so nothing was bought; NudgeStack refunds it. failed: the debit failed. expired: the checkout closed unpaid. Extensible: treat unknown states as not paid. |
| `tax_minor` | integer (int64) | yes | GST, minor units. (min 0) |
| `taxable_minor` | integer (int64) | yes | Fee before tax, minor units (whole rupees). (min 100) |
| `total_minor` | integer (int64) | yes | Amount paid, minor units. (min 100) |

### ChargeCheckoutBody

| Field | Type | Required | Description |
|---|---|---|---|
| `charge` | object | yes | The charge, open until paid or expired. |
| `charge.billing_period` | string | yes | Billing period paid for. (One of `monthly`, `annual`) |
| `charge.captured_at` | string (date-time) or null | yes | When the payment was captured (UTC); null until then. |
| `charge.created_at` | string (date-time) | yes | When the charge started (UTC). |
| `charge.currency` | string | yes | ISO 4217 currency. |
| `charge.failed_attempts` | integer (int32) | yes | Payment attempts that failed. (min 0) |
| `charge.from_plan` | string or null | yes | Upgrades: the plan paid up from; null otherwise. (One of `growth`, `scale`, `<nil>`) |
| `charge.id` | string | yes | Charge ID. |
| `charge.invoice_id` | string or null | yes | The GST tax invoice for the payment (GET /v1/billing/documents/{id}); null until captured. |
| `charge.kind` | string | yes | purchase: a plan bought from Free. upgrade: the pro-rata difference to a larger plan for the rest of the period. renewal: the next period, debited automatically on the renewal date. Extensible: ignore unknown kinds. |
| `charge.last_failure_code` | string or null | yes | The bank's or gateway's code for the last failure; null if none. |
| `charge.mandate_id` | string or null | yes | Renewals: the mandate debited; null otherwise. |
| `charge.open_until` | string (date-time) | yes | While open: when it expires (checkout) or fails (debit) without a payment (UTC). |
| `charge.period_end` | string (date-time) or null | yes | End of the service period paid for (UTC). |
| `charge.period_start` | string (date-time) or null | yes | Start of the service period paid for (UTC); a purchase's is set when paid. |
| `charge.plan` | string | yes | Plan paid for. (One of `growth`, `scale`) |
| `charge.status` | string | yes | open: waiting for payment (checkout open, or the bank is processing the debit). captured: paid; the plan changed and an invoice was issued. unapplied: paid, but your plan had changed meanwhile, so nothing was bought; NudgeStack refunds it. failed: the debit failed. expired: the checkout closed unpaid. Extensible: treat unknown states as not paid. |
| `charge.tax_minor` | integer (int64) | yes | GST, minor units. (min 0) |
| `charge.taxable_minor` | integer (int64) | yes | Fee before tax, minor units (whole rupees). (min 100) |
| `charge.total_minor` | integer (int64) | yes | Amount paid, minor units. (min 100) |
| `checkout` | object | yes | Open this payment page to pay. |
| `checkout.amount_minor` | integer (int64) | yes | Amount the page asks for, minor units: the fee, or the mandate approval (₹1 refunded for UPI and card, 0 for eMandate). (min 0) |
| `checkout.currency` | string | yes | ISO 4217 currency. |
| `checkout.customer_id` | string or null | yes | Mandates: the gateway customer (customer_id); null for one-time payments. |
| `checkout.expires_at` | string (date-time) | yes | The checkout closes then (UTC); start again after it. |
| `checkout.key_id` | string | yes | Public key to open the gateway's checkout with (key). |
| `checkout.method` | string or null | yes | Mandates: the method to show; null for one-time payments (any method). (One of `upi`, `card`, `emandate`, `<nil>`) |
| `checkout.order_id` | string | yes | Gateway order to pay (order_id). |
| `checkout.provider` | string | yes | Payment gateway whose page to open. |
| `checkout.recurring` | boolean | yes | true: open the checkout with recurring set (a mandate approval). |
| `checkout.script_url` | string (uri) | yes | The gateway's browser checkout script to load. |

### DocumentView

| Field | Type | Required | Description |
|---|---|---|---|
| `buyer_gstin` | string or null | yes | Your GSTIN when issued; null if unregistered. |
| `buyer_legal_name` | string | yes | Billed to (your billing details when issued). |
| `cgst_minor` | integer (int64) | yes | Central GST, minor units (same-state supply; else 0). (min 0) |
| `currency` | string | yes | ISO 4217 currency of every amount. |
| `document_date` | string (date) | yes | Date printed on the document (India time). |
| `download_url` | string or null | yes | Link to the PDF, valid for minutes (fetch the document again for a fresh one); null while the PDF is being made. |
| `emailed_at` | string (date-time) or null | yes | When the email to your billing address went out (UTC); null until then. |
| `id` | string | yes | Document ID. |
| `igst_minor` | integer (int64) | yes | Integrated GST, minor units (other-state supply; else 0). (min 0) |
| `issued_at` | string (date-time) | yes | When it was issued (UTC). |
| `kind` | string | yes | invoice: a GST tax invoice for a payment. credit_note: reduces an earlier invoice (original_id). Extensible: ignore unknown kinds. |
| `lines` | array of DocumentLineView | yes | Billed items. |
| `lines[].description` | string | yes | What was billed. |
| `lines[].period_end` | string (date-time) or null | yes | End of the service period (UTC); null when none. |
| `lines[].period_start` | string (date-time) or null | yes | Start of the service period (UTC); null when none. |
| `lines[].taxable_minor` | integer (int64) | yes | Taxable value in minor units (paise). (min 1) |
| `number` | string | yes | Serial number, unique per financial year: NS/YY-YY/NNNNNN for invoices, NC/YY-YY/NNNNNN for credit notes. |
| `original_id` | string or null | yes | Credit notes: the invoice it reduces; null on invoices. |
| `payment_reference` | string or null | yes | Invoices: the payment it records; null on credit notes. |
| `place_of_supply` | string | yes | GST state code of the place of supply. |
| `reason` | string or null | yes | Credit notes: why; null on invoices. |
| `sgst_minor` | integer (int64) | yes | State GST, minor units (same-state supply; else 0). (min 0) |
| `taxable_minor` | integer (int64) | yes | Taxable value, minor units. (min 1) |
| `total_minor` | integer (int64) | yes | Taxable value plus tax, minor units. (min 1) |

### MandateView

| Field | Type | Required | Description |
|---|---|---|---|
| `card_expires_at` | string (date-time) or null | yes | Cards: when the card stops working (UTC); null otherwise. |
| `confirmed_at` | string (date-time) or null | yes | When the bank confirmed it (UTC); null until then. |
| `created_at` | string (date-time) | yes | When the approval started (UTC). |
| `currency` | string | yes | ISO 4217 currency. |
| `display` | string or null | yes | The payment instrument without secrets; null until known. |
| `ended_at` | string (date-time) or null | yes | When it became rejected, revoked or abandoned (UTC); null while usable. |
| `id` | string | yes | Mandate ID. |
| `max_amount_minor` | integer (int64) | yes | Largest single debit approved, in minor units: ₹15,000 for UPI and card (debits within it need no approval each time), ₹50,000 for eMandate. (min 100) |
| `method` | string | yes | upi: UPI Autopay. card: a debit or credit card. emandate: eMandate (e-NACH) by netbanking, debit card or Aadhaar; the only method for annual plans. Extensible: show unknown methods by display. |
| `status` | string | yes | created: approval page not finished. pending: approved, the bank confirms (eMandate: up to a working day). active: renewals debit it. paused: paused by you in your UPI app or bank; renewals fail until resumed. rejected: the bank refused it. revoked: cancelled by you at your bank or UPI app. abandoned: the approval page closed unfinished. Extensible: treat unknown states as not usable. |
| `status_reason` | string or null | yes | Why the approval failed or ended, as the bank or gateway said; null otherwise. |

### MandateCheckoutBody

| Field | Type | Required | Description |
|---|---|---|---|
| `checkout` | object | yes | Open this payment page so the customer approves automatic debits. |
| `checkout.amount_minor` | integer (int64) | yes | Amount the page asks for, minor units: the fee, or the mandate approval (₹1 refunded for UPI and card, 0 for eMandate). (min 0) |
| `checkout.currency` | string | yes | ISO 4217 currency. |
| `checkout.customer_id` | string or null | yes | Mandates: the gateway customer (customer_id); null for one-time payments. |
| `checkout.expires_at` | string (date-time) | yes | The checkout closes then (UTC); start again after it. |
| `checkout.key_id` | string | yes | Public key to open the gateway's checkout with (key). |
| `checkout.method` | string or null | yes | Mandates: the method to show; null for one-time payments (any method). (One of `upi`, `card`, `emandate`, `<nil>`) |
| `checkout.order_id` | string | yes | Gateway order to pay (order_id). |
| `checkout.provider` | string | yes | Payment gateway whose page to open. |
| `checkout.recurring` | boolean | yes | true: open the checkout with recurring set (a mandate approval). |
| `checkout.script_url` | string (uri) | yes | The gateway's browser checkout script to load. |
| `mandate` | object | yes | The mandate, created. |
| `mandate.card_expires_at` | string (date-time) or null | yes | Cards: when the card stops working (UTC); null otherwise. |
| `mandate.confirmed_at` | string (date-time) or null | yes | When the bank confirmed it (UTC); null until then. |
| `mandate.created_at` | string (date-time) | yes | When the approval started (UTC). |
| `mandate.currency` | string | yes | ISO 4217 currency. |
| `mandate.display` | string or null | yes | The payment instrument without secrets; null until known. |
| `mandate.ended_at` | string (date-time) or null | yes | When it became rejected, revoked or abandoned (UTC); null while usable. |
| `mandate.id` | string | yes | Mandate ID. |
| `mandate.max_amount_minor` | integer (int64) | yes | Largest single debit approved, in minor units: ₹15,000 for UPI and card (debits within it need no approval each time), ₹50,000 for eMandate. (min 100) |
| `mandate.method` | string | yes | upi: UPI Autopay. card: a debit or credit card. emandate: eMandate (e-NACH) by netbanking, debit card or Aadhaar; the only method for annual plans. Extensible: show unknown methods by display. |
| `mandate.status` | string | yes | created: approval page not finished. pending: approved, the bank confirms (eMandate: up to a working day). active: renewals debit it. paused: paused by you in your UPI app or bank; renewals fail until resumed. rejected: the bank refused it. revoked: cancelled by you at your bank or UPI app. abandoned: the approval page closed unfinished. Extensible: treat unknown states as not usable. |
| `mandate.status_reason` | string or null | yes | Why the approval failed or ended, as the bank or gateway said; null otherwise. |

### PlanView

| Field | Type | Required | Description |
|---|---|---|---|
| `billing_period` | string | yes | How often the plan renews. Free runs monthly periods. (One of `monthly`, `annual`) |
| `currency` | string | yes | ISO 4217 currency of every amount. |
| `limits` | object | yes | Quotas in force this period. |
| `limits.included_messages` | integer (int64) | yes | Messages Meta charges for that the plan includes each month, on monthly and annual plans alike. Sending stops when they are used up, on every plan (no overage). Meta's free messages (e.g. service replies within its free allowance) and messages customers send are not counted. (min 1) |
| `limits.max_members` | integer (int64) | yes | Active members the Business may have. (min 1) |
| `limits.max_senders` | integer (int64) | yes | WhatsApp numbers (Senders) the Business may have active. (min 1) |
| `limits.retention_days` | integer (int64) | yes | Longest time chats, media and related records are kept. (One of `30`, `90`, `180`, `365`) |
| `limits.storage_bytes` | integer (int64) | yes | Files the Business stores (uploads, media), in bytes. (min 1) |
| `name` | string | yes | Display name. |
| `period_end` | string (date-time) | yes | End of the current period (UTC): usage resets then. A paid plan continues only once its next fee is captured; otherwise the Business moves to Free at this time. |
| `period_start` | string (date-time) | yes | Start of the current period (UTC). |
| `plan` | string | yes | Plan ID. (One of `free`, `growth`, `scale`, `custom`) |
| `retention_floor_days` | integer (int64) or null | yes | After a move to a plan with shorter retention, records are kept this many days until retention_floor_until; null otherwise. (One of `30`, `90`, `180`, `365`, `<nil>`) |
| `retention_floor_until` | string (date-time) or null | yes | When the longer retention after a plan change ends (UTC); null when none. |

### ProfileView

| Field | Type | Required | Description |
|---|---|---|---|
| `address_line1` | string | yes | Address, first line. (min length 1; max length 100) |
| `address_line2` | string | no | Address, second line. (max length 100) |
| `city` | string | yes | City. (min length 1; max length 100) |
| `country` | string | yes | ISO 3166-1 country. India only for now. (One of `IN`) |
| `email` | string (email) | yes | Where invoices and credit notes are emailed. (min length 3; max length 254) |
| `gstin` | string | no | Your GSTIN, if registered: printed on invoices so you can claim input tax credit. Its first two digits must equal state_code. Omit if unregistered. |
| `legal_name` | string | yes | Legal name, as registered for GST if you have a GSTIN. (min length 1; max length 200) |
| `postal_code` | string | yes | PIN code. |
| `state_code` | string | yes | GST state code of your address (e.g. 27 Maharashtra, 29 Karnataka): the place of supply, which decides CGST + SGST or IGST. (One of `01`, `02`, `03`, `04`, `05`, `06`, `07`, `08`, `09`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `26`, `27`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `97`) |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

### RenewalView

| Field | Type | Required | Description |
|---|---|---|---|
| `awaiting_payment_until` | string (date-time) or null | yes | While awaiting_payment: when the plan moves to Free without the payment (UTC); null otherwise. |
| `billing_period` | string or null | yes | Billing period that renews; null when nothing renews. (One of `monthly`, `annual`, `<nil>`) |
| `debit` | ChargeView or null | yes | The renewal debit in progress; null if none. |
| `debit.billing_period` | string | yes | Billing period paid for. (One of `monthly`, `annual`) |
| `debit.captured_at` | string (date-time) or null | yes | When the payment was captured (UTC); null until then. |
| `debit.created_at` | string (date-time) | yes | When the charge started (UTC). |
| `debit.currency` | string | yes | ISO 4217 currency. |
| `debit.failed_attempts` | integer (int32) | yes | Payment attempts that failed. (min 0) |
| `debit.from_plan` | string or null | yes | Upgrades: the plan paid up from; null otherwise. (One of `growth`, `scale`, `<nil>`) |
| `debit.id` | string | yes | Charge ID. |
| `debit.invoice_id` | string or null | yes | The GST tax invoice for the payment (GET /v1/billing/documents/{id}); null until captured. |
| `debit.kind` | string | yes | purchase: a plan bought from Free. upgrade: the pro-rata difference to a larger plan for the rest of the period. renewal: the next period, debited automatically on the renewal date. Extensible: ignore unknown kinds. |
| `debit.last_failure_code` | string or null | yes | The bank's or gateway's code for the last failure; null if none. |
| `debit.mandate_id` | string or null | yes | Renewals: the mandate debited; null otherwise. |
| `debit.open_until` | string (date-time) | yes | While open: when it expires (checkout) or fails (debit) without a payment (UTC). |
| `debit.period_end` | string (date-time) or null | yes | End of the service period paid for (UTC). |
| `debit.period_start` | string (date-time) or null | yes | Start of the service period paid for (UTC); a purchase's is set when paid. |
| `debit.plan` | string | yes | Plan paid for. (One of `growth`, `scale`) |
| `debit.status` | string | yes | open: waiting for payment (checkout open, or the bank is processing the debit). captured: paid; the plan changed and an invoice was issued. unapplied: paid, but your plan had changed meanwhile, so nothing was bought; NudgeStack refunds it. failed: the debit failed. expired: the checkout closed unpaid. Extensible: treat unknown states as not paid. |
| `debit.tax_minor` | integer (int64) | yes | GST, minor units. (min 0) |
| `debit.taxable_minor` | integer (int64) | yes | Fee before tax, minor units (whole rupees). (min 100) |
| `debit.total_minor` | integer (int64) | yes | Amount paid, minor units. (min 100) |
| `mandate` | MandateView or null | yes | The mandate renewals debit; null if none. |
| `mandate.card_expires_at` | string (date-time) or null | yes | Cards: when the card stops working (UTC); null otherwise. |
| `mandate.confirmed_at` | string (date-time) or null | yes | When the bank confirmed it (UTC); null until then. |
| `mandate.created_at` | string (date-time) | yes | When the approval started (UTC). |
| `mandate.currency` | string | yes | ISO 4217 currency. |
| `mandate.display` | string or null | yes | The payment instrument without secrets; null until known. |
| `mandate.ended_at` | string (date-time) or null | yes | When it became rejected, revoked or abandoned (UTC); null while usable. |
| `mandate.id` | string | yes | Mandate ID. |
| `mandate.max_amount_minor` | integer (int64) | yes | Largest single debit approved, in minor units: ₹15,000 for UPI and card (debits within it need no approval each time), ₹50,000 for eMandate. (min 100) |
| `mandate.method` | string | yes | upi: UPI Autopay. card: a debit or credit card. emandate: eMandate (e-NACH) by netbanking, debit card or Aadhaar; the only method for annual plans. Extensible: show unknown methods by display. |
| `mandate.status` | string | yes | created: approval page not finished. pending: approved, the bank confirms (eMandate: up to a working day). active: renewals debit it. paused: paused by you in your UPI app or bank; renewals fail until resumed. rejected: the bank refused it. revoked: cancelled by you at your bank or UPI app. abandoned: the approval page closed unfinished. Extensible: treat unknown states as not usable. |
| `mandate.status_reason` | string or null | yes | Why the approval failed or ended, as the bank or gateway said; null otherwise. |
| `payment_status` | string | yes | paid: the current period is paid (or free). awaiting_payment: the renewal debit is still with the bank; the plan runs until awaiting_payment_until, then moves to Free unless paid. Extensible. |
| `plan` | string or null | yes | Plan that renews; null when nothing renews (Free, Custom, cancelled). (One of `growth`, `scale`, `<nil>`) |
| `renewal_date` | string (date) or null | yes | Date of the automatic debit (India time): the same day of the month as your purchase. Your bank notifies you the day before. Null when nothing renews. |
| `renews` | boolean | yes | true: the plan renews automatically on renewal_date. false: cancelled, the period runs out and the Business moves to Free (no refund). |
| `renews_at` | string (date-time) or null | yes | When the new period starts (UTC); null when nothing renews. |
| `tax_minor` | integer (int64) or null | yes | GST of the next renewal, minor units. (min 0) |
| `taxable_minor` | integer (int64) or null | yes | Fee of the next renewal before tax, minor units; null when nothing renews or billing details are missing. (min 0) |
| `total_minor` | integer (int64) or null | yes | Amount of the next debit, minor units. (min 0) |

### UsageView

| Field | Type | Required | Description |
|---|---|---|---|
| `active_members` | integer (int64) | yes | Active members, counted against the plan's max_members. (min 0) |
| `active_senders` | integer (int64) | yes | WhatsApp numbers (Senders) that count against the plan's max_senders: every Sender not removed. (min 0) |
| `billable_messages` | integer (int64) | yes | Messages Meta charged for this usage month. Counted when Meta reports the charge (after delivery), so it can trail sending by minutes. (min 0) |
| `included_messages` | integer (int64) | yes | Messages the plan includes per month. (min 1) |
| `period_end` | string (date-time) | yes | End of the current usage month (UTC): the message count resets then. |
| `period_start` | string (date-time) | yes | Start of the current usage month (UTC): the billing period on monthly plans, one month of it on annual plans. |
| `state` | string | yes | ok: sending allowed. quota_exhausted: the included messages are used up, so sends answer 429 message_quota_exhausted until period_end or a move to a larger plan. Extensible: treat an unknown state as stopped. |
| `stored_bytes` | integer (int64) | yes | Files stored (uploads, customer media, form files), in bytes, counted against the plan's storage_bytes. (min 0) |

