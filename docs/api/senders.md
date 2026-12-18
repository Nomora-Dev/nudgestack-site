# Senders

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List supported languages

`GET /v1/languages` · operation `listLanguages` · scope `business:read` · agent class R (read) · MCP tool `language_list`

Lists every language a Sender's OTP messages and message templates can use, with its English name. Static: cache it. Use the codes in `updateSender` `languages`, `createVerification` `language` and template languages.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`LanguageList`](#languagelist).

## List Senders

`GET /v1/senders` · operation `listSenders` · scope `business:read` · agent class R (read) · MCP tool `sender_list`

Lists the Business's Senders (connected WhatsApp numbers), newest first, with cursor pagination. A Sender can send OTPs when `status` is `ready`.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `status` | query | string | no | Only Senders in this status. (One of `provisioning`, `ready`, `action_required`, `failed`, `disconnected`, `removed`) |

**Response 200**: a page of [`SenderView`](#senderview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Get a Sender

`GET /v1/senders/{sender_id}` · operation `getSender` · scope `business:read` · agent class R (read) · MCP tool `sender_get`

Returns one Sender with its status, the reason when not ready, and the next action.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. |

**Response 200**: [`SenderView`](#senderview).

## Update a Sender

`PATCH /v1/senders/{sender_id}` · operation `updateSender` · scope `senders:write` · agent class W (write) · MCP tool `sender_update`

Sets the Sender's OTP languages. Send the full list in order; the first is the default. NudgeStack creates the WhatsApp template for each new language in the background: poll the Sender until its `languages[].status` is `ready`. To make a new language the default, add it after the current default first, then move it to the front once ready.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `language_not_ready`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `sender_removed`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `languages` | array of string or null | yes | OTP languages in order; the first is the default, used when createVerification omits language. Codes: WhatsApp template language codes (https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/supported-languages), e.g. en, hi, ta, bn, pt_BR. Each Sender has a language limit (exceeding it returns validation_failed). New languages start pending while Meta reviews their template (usually minutes); the first may only be a language that is already ready on this Sender. (min items 1; max items 20) |

Minimal example (required fields only):

```json
{
  "languages": [
    "en",
    "hi",
    "ta"
  ]
}
```

**Response 200**: [`SenderView`](#senderview).

## Objects

### LanguageList

| Field | Type | Required | Description |
|---|---|---|---|
| `data` | array of LanguageInfoView | yes | Every supported language, in the order of Meta's supported-languages page. |
| `data[].code` | string | yes | Language code to send in languages, language or template language fields. |
| `data[].name` | string | yes | English name, as WhatsApp Manager shows it. |

### SenderView

| Field | Type | Required | Description |
|---|---|---|---|
| `channel` | string | yes | Delivery channel. (One of `whatsapp`) |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `display_name` | string | yes | Name shown to End customers. |
| `id` | string | yes | Sender ID. |
| `language` | string | yes | Default language of OTP messages: a WhatsApp template language code (https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/supported-languages), always languages[0].code. |
| `languages` | array of LanguageView | yes | OTP languages in order, default first. createVerification may pick any ready one. |
| `languages[].code` | string | yes | WhatsApp template language code. |
| `languages[].status` | string | yes | ready: codes can be sent in this language. pending: its WhatsApp template is being created or reviewed by Meta (usually minutes). failed: Meta refused or disabled the template; remove the language or contact support. Extensible: treat unknown values as not ready. (One of `ready`, `pending`, `failed`) |
| `next_action` | NextActionView or null | yes | What to do next; null when ready or removed. |
| `next_action.type` | string | yes | wait: provisioning in progress, poll this Sender. add_payment_method: add a payment method in Meta (url). resolve_in_meta: fix the issue in Meta's tools (url when known). retry: call refresh. reconnect: connect the number again in the portal (the Sender's portal_url); Meta's signup needs a person in a browser. (One of `wait`, `add_payment_method`, `resolve_in_meta`, `retry`, `reconnect`) |
| `next_action.url` | string or null | yes | Where to act in Meta's tools, when applicable (sign in to Meta first). For portal steps use the Sender's portal_url. |
| `phone_number` | string | yes | Sender phone number, E.164. |
| `portal_url` | string (uri) | no | This Sender's page in the NudgeStack portal: status, next steps, languages. Give it to a person when next_action needs the portal (reconnect) or Meta. Always present in current responses; absent from Events recorded before 2026-12-09. |
| `ready_at` | string (date-time) or null | yes | First time the Sender became ready; null if never. |
| `removed_at` | string (date-time) or null | yes | Removal time; null unless removed. |
| `status` | string | yes | ready: can send OTPs. provisioning: NudgeStack is setting it up. action_required: the Business must act (see next_action). failed: setup failed; refresh retries. disconnected: Meta access lost; reconnect. removed: terminal. (One of `provisioning`, `ready`, `action_required`, `failed`, `disconnected`, `removed`) |
| `status_changed_at` | string (date-time) | yes | Last status or reason change (UTC). |
| `status_detail` | string or null | yes | Upstream explanation (e.g. Meta's error description), when available. |
| `status_reason` | string or null | yes | Why the Sender is not ready; null when ready or removed. (One of `template_pending`, `payment_method_missing`, `messaging_account_blocked`, `number_not_connected`, `permission_missing`, `registration_failed`, `provisioning_failed`, `template_rejected`, `token_invalid`, `access_revoked`, `<nil>`) |
| `whatsapp` | WhatsAppView or null | yes | WhatsApp details; set when channel is whatsapp. |
| `whatsapp.business_portfolio_id` | string | yes | Meta business portfolio ID owning the Messaging account. |
| `whatsapp.coexistence` | WhatsAppCoexistenceView or null | no | Connection to the WhatsApp Business app, when this number was connected using both the app and Cloud API. |
| `whatsapp.coexistence.connected_at` | string (date-time) | yes | Time this number was last connected through Embedded Signup (UTC). |
| `whatsapp.coexistence.contacts_sync` | object | yes | Contacts request status; observed means contact updates were received. Meta supplies no contacts completion marker. |
| `whatsapp.coexistence.history_sync` | object | yes | History request status and the latest reported history progress. |
| `whatsapp.coexistence.last_app_message_at` | string (date-time) or null | yes | Time of the latest observed WhatsApp Business app reply, including replies from linked devices (UTC). |
| `whatsapp.coexistence.max_messages_per_second` | integer (int64) | yes | Meta throughput limit while this number is shared with the app. |
| `whatsapp.coexistence.reason` | string or null | yes | Meta's disconnection reason. device_change can recover automatically upon WhatsApp re-registration. Other reasons require Embedded Signup again. Extensible. (One of `account_disconnected`, `business_downgrade`, `change_number`, `companion_inactivity`, `primary_inactivity`, `user_re_registered`, `device_change`, `unknown`, `<nil>`) |
| `whatsapp.coexistence.status` | string | yes | Whether Meta reports the WhatsApp Business app and Cloud API connection active. (One of `connected`, `disconnected`) |
| `whatsapp.links` | WhatsAppLinksView or null | no | Links that open this number's Messaging account in Meta's tools (sign in to Meta first). Always present in current responses; absent from Events recorded before 2026-12-09. |
| `whatsapp.links.billing` | string | yes | Meta Billing hub: payment method, prepaid funds and tax details (in India, prepaid UPI appears only after GST details are added there). |
| `whatsapp.links.business_verification` | string | yes | Meta Security Center of the business portfolio: business verification. |
| `whatsapp.links.payment_configurations` | string | yes | WhatsApp Manager payment configurations: link and test payment gateways (India). |
| `whatsapp.links.phone_numbers` | string | yes | WhatsApp Manager phone numbers: display name (edit it if Meta declined it), quality rating, messaging limit. |
| `whatsapp.links.whatsapp_manager` | string | yes | WhatsApp Manager overview of the Messaging account: alerts, Marketing Messages terms, account status. |
| `whatsapp.marketing_messages` | MarketingMessagesView or null | no | Marketing Messages API: Meta's delivery path for marketing templates. Always present in current responses; absent from Events recorded before 2026-12. |
| `whatsapp.marketing_messages.action_url` | string or null | yes | WhatsApp Manager overview of this Messaging account, where an admin accepts the terms (Alerts); null once onboarded. |
| `whatsapp.marketing_messages.status` | string | yes | onboarded: marketing messages use Meta's Marketing Messages API. terms_pending: NudgeStack asked Meta to email your business portfolio admins; an admin must accept the terms in WhatsApp Manager (Overview, Alerts, Accept terms). not_requested: requested automatically with your first marketing template. Until onboarded Meta sends marketing through the regular API; Messaging accounts created from 2027-04-13 cannot send marketing without it. Extensible: treat unknown values as not onboarded. (One of `not_requested`, `terms_pending`, `onboarded`) |
| `whatsapp.messaging_account_id` | string | yes | Meta Messaging account ID (Graph API waba_id). |
| `whatsapp.name_status` | string or null | yes | Meta's review of the display name, verbatim. APPROVED: approved. AVAILABLE_WITHOUT_REVIEW: usable without review. PENDING_REVIEW: Meta is reviewing it (Meta states no typical duration). DECLINED: refused; edit the name in WhatsApp Manager (whatsapp.links.phone_numbers) and Meta reviews it again. EXPIRED or NONE: no usable approved name. Changes arrive by webhook and are re-read at the next health check. Extensible: show unknown values as is. |
| `whatsapp.phone_number_id` | string | yes | Meta phone number ID. |
| `whatsapp.quality_rating` | string or null | yes | Meta quality rating, verbatim (GREEN, YELLOW, RED, UNKNOWN); changes raise sender.quality_changed. |
| `whatsapp.verified_name` | string | yes | Display name approved by Meta. |

