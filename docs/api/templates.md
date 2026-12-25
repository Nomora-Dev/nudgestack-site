# Templates

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List templates

`GET /v1/templates` · operation `listTemplates` · scope `templates:read` · agent class R (read) · MCP tool `template_list`

Lists the Business's templates, newest first, with cursor pagination. Poll with `updated_after` to fetch only changes.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `status` | query | string | no | Only templates with this status (deleted ones are listed only with status=deleted). Filters within each page, so a page may hold fewer items; keep following next_cursor. (One of `ready`, `pending`, `paused`, `rejected`, `deleting`, `deleted`) |
| `category` | query | string | no | Only templates of this category. (One of `utility`, `marketing`) |
| `kind` | query | string | no | Only templates of this kind. (One of `standard`, `catalog`, `single_product`, `multi_product`, `product_carousel`, `buy_now`, `buy_now_carousel`) |
| `name` | query | string | no | Only the template with this exact name. (max length 512) |
| `updated_after` | query | string (date-time) | no | Only templates changed after this time (RFC 3339), including review state changes: poll with the newest updated_at you saw. |

**Response 200**: a page of [`TemplateView`](#templateview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create a template

`POST /v1/templates` · operation `createTemplate` · scope `templates:write` · agent class W (write) · MCP tool `template_create`

Creates a Utility or Marketing message template. NudgeStack submits it to Meta for review on the WhatsApp account of every Sender (and of Senders added later); `status` becomes `ready` once approved for at least one Sender. Follow it with GET or the `template.status_changed` Event.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `template_limit_reached`, `template_name_taken`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `category` | string | yes | utility: updates the customer expects (order, delivery, appointment, bill). marketing: promotions and offers. Cannot change later. Meta may move a Utility template to Marketing if its content is promotional. (One of `utility`, `marketing`) |
| `languages` | array of TemplateLanguageRequest | yes | One entry per language. (min items 1; max items 111) |
| `languages[].content` | object | yes | Header, body, footer and buttons. |
| `languages[].content.body` | object | yes | Main text. |
| `languages[].content.buttons` | array of Button | no | Up to 10 buttons; quick_reply buttons must be next to each other. (max items 10) |
| `languages[].content.carousel` | Carousel or null | no | Carousel templates only: the cards shown side by side under the body. A product carousel gives one card layout (each send names 2–10 products); a Buy-now carousel gives each of its 2–10 cards (every send fills that many). A carousel template has no header, footer or buttons of its own. |
| `languages[].content.footer` | Footer or null | no | Optional footer. |
| `languages[].content.header` | Header or null | no | Optional header. |
| `languages[].examples` | object | no | A sample value for every variable, shown to Meta's reviewers (required when the content has variables). |
| `languages[].language` | string | yes | WhatsApp template language code (Meta's supported languages). |
| `name` | string | yes | Template name: lowercase letters, digits and underscores, starting with a letter. Unique in your Business. Meta blocks a deleted template's name for 30 days. (min length 1; max length 512) |
| `validity_seconds` | integer (int32) | no | Optional: drop a message Meta could not deliver within this many seconds (utility: 30–43200; marketing: 43200–2592000). Omit for Meta's default (30 days). |

Minimal example (required fields only):

```json
{
  "category": "utility",
  "languages": [
    {
      "language": "en"
    }
  ],
  "name": "order_shipped"
}
```

**Response 201**: [`TemplateView`](#templateview).

## Get a template

`GET /v1/templates/{template_id}` · operation `getTemplate` · scope `templates:read` · agent class R (read) · MCP tool `template_get`

Returns one template with its languages and review state per Sender.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `template_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `template_id` | path | string | yes | Template ID. |

**Response 200**: [`TemplateView`](#templateview).

## Update a template

`PATCH /v1/templates/{template_id}` · operation `updateTemplate` · scope `templates:write` · agent class W (write) · MCP tool `template_update`

Changes a template's languages and/or validity. Changed languages go back to Meta's review; until approved again, Meta keeps sending the previous approved version only if it allows (rejected or paused copies can be edited without limit).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `template_form_button_fixed`, `template_not_active`, `template_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `template_id` | path | string | yes | Template ID. |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `languages` | array of TemplateLanguageRequest | no | Replaces the languages: new ones are added, changed ones go back to Meta's review, missing ones are deleted at Meta. Approved templates can be edited at most 10 times per 30 days and once per 24 hours (Meta). (min items 1; max items 111) |
| `languages[].content` | object | yes | Header, body, footer and buttons. |
| `languages[].content.body` | object | yes | Main text. |
| `languages[].content.buttons` | array of Button | no | Up to 10 buttons; quick_reply buttons must be next to each other. (max items 10) |
| `languages[].content.carousel` | Carousel or null | no | Carousel templates only: the cards shown side by side under the body. A product carousel gives one card layout (each send names 2–10 products); a Buy-now carousel gives each of its 2–10 cards (every send fills that many). A carousel template has no header, footer or buttons of its own. |
| `languages[].content.footer` | Footer or null | no | Optional footer. |
| `languages[].content.header` | Header or null | no | Optional header. |
| `languages[].examples` | object | no | A sample value for every variable, shown to Meta's reviewers (required when the content has variables). |
| `languages[].language` | string | yes | WhatsApp template language code (Meta's supported languages). |
| `validity_seconds` | integer (int32) | no | New validity in seconds; 0 returns to Meta's default (30 days). Every language goes back to Meta's review. |

**Response 200**: [`TemplateView`](#templateview).

## Delete a template

`POST /v1/templates/{template_id}/delete` · operation `deleteTemplate` · scope `templates:write` · agent class A (write; may wait for a person's approval) · MCP tool `template_delete`

Deletes the template at Meta on every Sender's account; `status` is `deleting` until Meta confirms, then `deleted`. Meta blocks the name for new templates for 30 days. Repeating the call is harmless.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `template_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `template_id` | path | string | yes | Template ID. |

**Response 200**: [`TemplateView`](#templateview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Un-pause a template

`POST /v1/templates/{template_id}/unpause` · operation `unpauseTemplate` · scope `templates:write` · agent class W (write) · MCP tool `template_unpause`

Asks Meta to lift pauses applied while it tested a new template on a small audience (pacing). Pauses for low quality end by themselves after 3 or 6 hours.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `template_not_active`, `template_not_found`, `template_not_paused`, `upstream_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `template_id` | path | string | yes | Template ID. |

**Response 200**: [`TemplateView`](#templateview).

## Objects

### TemplateView

| Field | Type | Required | Description |
|---|---|---|---|
| `category` | string | yes | utility: updates the customer expects (orders, appointments, bills). marketing: promotions. Decides Meta's price; Meta may recategorise (see languages[].senders[].category). (One of `utility`, `marketing`) |
| `channel` | string | yes | Channel. (One of `whatsapp`) |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `deleted_at` | string (date-time) or null | yes | When it was deleted (UTC); null otherwise. |
| `id` | string | yes | Template ID. |
| `kind` | string | yes | What the template sends, worked out from its content and fixed at creation. standard: text, media, location and button templates. catalog: opens the Sender's catalog. single_product: one catalog product chosen per message. multi_product: up to 30 catalog products in sections chosen per message. product_carousel: 2–10 product cards chosen per message. buy_now: a Buy now button that opens a payment request (India). buy_now_carousel: 2–10 media cards, each with its own Buy now order. Every kind but standard is marketing only. (One of `standard`, `catalog`, `single_product`, `multi_product`, `product_carousel`, `buy_now`, `buy_now_carousel`) |
| `languages` | array of TemplateLanguageView | yes | Languages, with content and review state. |
| `languages[].content` | object | yes | Header, body, footer and buttons. |
| `languages[].content.body` | object | yes | Main text. |
| `languages[].content.buttons` | array of Button | no | Up to 10 buttons; quick_reply buttons must be next to each other. (max items 10) |
| `languages[].content.carousel` | Carousel or null | no | Carousel templates only: the cards shown side by side under the body. A product carousel gives one card layout (each send names 2–10 products); a Buy-now carousel gives each of its 2–10 cards (every send fills that many). A carousel template has no header, footer or buttons of its own. |
| `languages[].content.footer` | Footer or null | no | Optional footer. |
| `languages[].content.header` | Header or null | no | Optional header. |
| `languages[].examples` | object | yes | Sample value per variable, shown to Meta's reviewers. |
| `languages[].language` | string | yes | WhatsApp template language code. |
| `languages[].senders` | array of TemplateSenderView | yes | Review state per Sender; empty until the Business has a Sender. |
| `languages[].senders[].category` | string or null | yes | Category Meta currently applies; differs from the template's when Meta recategorised it (marketing costs more). (One of `utility`, `marketing`, `authentication`, `<nil>`) |
| `languages[].senders[].quality` | string or null | yes | Meta's quality score from customer feedback; RED leads to pauses. (One of `GREEN`, `YELLOW`, `RED`, `UNKNOWN`, `<nil>`) |
| `languages[].senders[].reason` | string or null | yes | Meta's reason when rejected, paused or failed, verbatim (e.g. INVALID_FORMAT, PROMOTIONAL, INCORRECT_CATEGORY). |
| `languages[].senders[].recommendation` | string or null | yes | Meta's suggestion to fix a rejection, when given. |
| `languages[].senders[].sender_id` | string | yes | Sender whose WhatsApp account holds this copy. |
| `languages[].senders[].status` | string | yes | approved: messages can use this language from this Sender. submitting: NudgeStack is sending it to Meta. pending: in Meta's review (usually minutes, up to 24 h). rejected: Meta refused it (see reason, recommendation); edit the template to resubmit. paused: Meta paused it for low quality (3 h, then 6 h); for pacing pauses call unpause. disabled: Meta disabled it after repeated low quality. in_appeal: an appeal is under review. archived: unused for 12 months. failed: Meta refused the request itself (see reason); edit to retry. deleting: being removed. Extensible: treat unknown values as not approved. (One of `submitting`, `pending`, `approved`, `rejected`, `paused`, `disabled`, `in_appeal`, `archived`, `failed`, `deleting`) |
| `languages[].senders[].updated_at` | string (date-time) | yes | Last change of this copy (UTC). |
| `languages[].status` | string | yes | Rollup over Senders: ready when approved for at least one Sender. (One of `ready`, `pending`, `paused`, `rejected`) |
| `languages[].version` | integer (int32) | yes | Increments on every content change. |
| `name` | string | yes | Template name (as Meta shows it). |
| `status` | string | yes | ready: at least one language is approved for at least one Sender. pending: in review or being submitted (also while the Business has no Sender). paused: Meta paused it. rejected: nothing approved or pending. deleting / deleted: after delete. (One of `ready`, `pending`, `paused`, `rejected`, `deleting`, `deleted`) |
| `updated_at` | string (date-time) | yes | Last change, including review state changes (UTC); use with updated_after to poll. |
| `validity_seconds` | integer (int32) or null | yes | How long Meta keeps trying to deliver a message; undelivered messages are dropped after it. null: Meta's default (30 days). |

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

