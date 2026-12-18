# Webhooks

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List event types

`GET /v1/event-types` · operation `listEventTypes` · scope `events:read` · agent class R (read) · MCP tool `event_type_list`

Lists every Event type NudgeStack sends, with what each means. The payload schema of each is in the OpenAPI `webhooks` section.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`EventTypeList`](#eventtypelist).

## List Events

`GET /v1/events` · operation `listEvents` · scope `events:read` · agent class R (read) · MCP tool `event_list`

Lists the Business's Events, newest first, in the same shape webhook requests carry. Use it to catch up after downtime or instead of webhooks. Events are kept 30 days.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `type` | query | string | no | Only Events of this type. (max length 64) |
| `created_from` | query | string (date-time) | no | Only Events at or after this time (RFC 3339). |
| `created_to` | query | string (date-time) | no | Only Events before this time (RFC 3339). |

**Response 200**: a page of [`EventView`](#eventview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Get an Event

`GET /v1/events/{event_id}` · operation `getEvent` · scope `events:read` · agent class R (read) · MCP tool `event_get`

Returns one Event, as webhook requests carry it.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `event_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `event_id` | path | string | yes | Event ID. |

**Response 200**: [`EventView`](#eventview).

## List Webhook deliveries

`GET /v1/webhook-deliveries` · operation `listWebhookDeliveries` · scope `webhooks:read` · agent class R (read)

Lists deliveries (one Event to one endpoint), newest first: the delivery log. Filter by endpoint, Event or status.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `webhook_endpoint_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `webhook_endpoint_id` | query | string | no | Only deliveries to this endpoint. (max length 64) |
| `event_id` | query | string | no | Only deliveries of this Event. (max length 64) |
| `status` | query | string | no | Only deliveries in this status. (One of `pending`, `succeeded`, `failed`, `canceled`) |

**Response 200**: a page of [`WebhookDeliveryView`](#webhookdeliveryview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Get a Webhook delivery

`GET /v1/webhook-deliveries/{webhook_delivery_id}` · operation `getWebhookDelivery` · scope `webhooks:read` · agent class R (read)

Returns one delivery with every attempt: HTTP status, error class and duration. Response bodies are not stored.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `webhook_delivery_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `webhook_delivery_id` | path | string | yes | Webhook delivery ID. |

**Response 200**: [`WebhookDeliveryView`](#webhookdeliveryview).

## Retry a Webhook delivery

`POST /v1/webhook-deliveries/{webhook_delivery_id}/retry` · operation `retryWebhookDelivery` · scope `webhooks:write` · agent class W (write)

Queues one more attempt now for a finished delivery (failed, canceled, or succeeded if you need the Event again). The endpoint must be enabled.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `webhook_delivery_not_found`, `webhook_delivery_not_retryable`, `webhook_endpoint_disabled`, `webhook_endpoint_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `webhook_delivery_id` | path | string | yes | Webhook delivery ID. |

**Response 202**: [`WebhookDeliveryView`](#webhookdeliveryview).

## List Webhook endpoints

`GET /v1/webhook-endpoints` · operation `listWebhookEndpoints` · scope `webhooks:read` · agent class R (read)

Lists the Business's Webhook endpoints, newest first, with cursor pagination.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `status` | query | string | no | Only endpoints in this status. (One of `enabled`, `disabled`) |

**Response 200**: a page of [`WebhookEndpointView`](#webhookendpointview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create a Webhook endpoint

`POST /v1/webhook-endpoints` · operation `createWebhookEndpoint` · scope `webhooks:write` · agent class W (write)

Registers an HTTPS URL to receive the chosen Event types. Returns the signing `secret` once. Every request is signed per the Standard Webhooks spec; delivery is at-least-once and unordered, retried for about a day. Polling stays available: webhooks are optional.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_replay_unavailable`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `webhook_endpoint_limit_reached`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `description` | string | no | Your label for this endpoint. (max length 200) |
| `enabled_events` | array of string or null | yes | Event types to receive (GET /v1/event-types lists them). (min items 1; max items 64) |
| `url` | string | yes | HTTPS URL to POST Events to; must be reachable from the internet. Redirects are not followed. (min length 9; max length 2048) |

Minimal example (required fields only):

```json
{
  "enabled_events": [
    "verification.approved",
    "verification.failed",
    "verification.expired"
  ],
  "url": "https://api.example.com/nudgestack/webhooks"
}
```

**Response 201**: [`CreatedWebhookEndpoint`](#createdwebhookendpoint).

## Get a Webhook endpoint

`GET /v1/webhook-endpoints/{webhook_endpoint_id}` · operation `getWebhookEndpoint` · scope `webhooks:read` · agent class R (read)

Returns one Webhook endpoint with its status and health (failing_since, last_success_at).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `webhook_endpoint_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `webhook_endpoint_id` | path | string | yes | Webhook endpoint ID. |

**Response 200**: [`WebhookEndpointView`](#webhookendpointview).

## Update a Webhook endpoint

`PATCH /v1/webhook-endpoints/{webhook_endpoint_id}` · operation `updateWebhookEndpoint` · scope `webhooks:write` · agent class W (write)

Changes the URL, label or event types, or enables/disables the endpoint. Omitted fields stay unchanged. Disabling cancels queued deliveries; enabling starts with Events created from then on (retry earlier ones from the delivery log).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `webhook_endpoint_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `webhook_endpoint_id` | path | string | yes | Webhook endpoint ID. |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `description` | string | no | New label. (max length 200) |
| `enabled_events` | array of string or null | no | Replaces the subscribed event types. (min items 1; max items 64) |
| `status` | string | no | disabled stops all sending and cancels queued deliveries; enabled resumes (also after NudgeStack disabled a failing endpoint). (One of `enabled`, `disabled`) |
| `url` | string | no | New HTTPS URL. (min length 9; max length 2048) |

**Response 200**: [`WebhookEndpointView`](#webhookendpointview).

## Delete a Webhook endpoint

`POST /v1/webhook-endpoints/{webhook_endpoint_id}/delete` · operation `deleteWebhookEndpoint` · scope `webhooks:write` · agent class W (write)

Deletes the endpoint for good: nothing more is sent to it and queued deliveries are canceled. Returns it one last time with status deleted.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `webhook_endpoint_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `webhook_endpoint_id` | path | string | yes | Webhook endpoint ID. |

**Response 200**: [`WebhookEndpointView`](#webhookendpointview).

## Rotate a Webhook endpoint's secret

`POST /v1/webhook-endpoints/{webhook_endpoint_id}/rotate-secret` · operation `rotateWebhookEndpointSecret` · scope `webhooks:write` · agent class W (write)

Issues a new signing secret, returned once. For 24 hours requests carry two signatures (new and old secret), so you can switch your receiver without missing an Event.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_replay_unavailable`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `webhook_endpoint_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `webhook_endpoint_id` | path | string | yes | Webhook endpoint ID. |

**Response 200**: [`CreatedWebhookEndpoint`](#createdwebhookendpoint).

## Send a test Event

`POST /v1/webhook-endpoints/{webhook_endpoint_id}/test` · operation `sendTestWebhookEvent` · scope `webhooks:write` · agent class W (write)

Queues a `webhook_endpoint.test` Event for this endpoint only, signed like any other. Watch its delivery with GET /v1/webhook-deliveries?event_id=<id>.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`, `webhook_endpoint_disabled`, `webhook_endpoint_not_found`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `webhook_endpoint_id` | path | string | yes | Webhook endpoint ID. |

**Response 202**: [`EventView`](#eventview).

## Objects

### EventTypeList

| Field | Type | Required | Description |
|---|---|---|---|
| `data` | array of EventTypeView | yes | Every event type, sorted. |
| `data[].description` | string | yes | When it is sent. |
| `data[].resource` | string | yes | Kind of resource in data.object. |
| `data[].subscribable` | boolean | yes | false for events sent only on request (webhook_endpoint.test). |
| `data[].type` | string | yes | Event type. |

### EventView

| Field | Type | Required | Description |
|---|---|---|---|
| `business_id` | string | yes | Your Business. |
| `data` | object | yes | The resource at event time. |
| `data.object` | any | yes | The resource (Verification, Sender, Webhook endpoint) as it was when the Event happened; its schema per event type is in the OpenAPI webhooks section. |
| `id` | string | yes | Event ID (the webhook-id header of its deliveries). |
| `timestamp` | string (date-time) | yes | When the change happened (UTC). |
| `type` | string | yes | Event type (GET /v1/event-types). |

### WebhookDeliveryView

| Field | Type | Required | Description |
|---|---|---|---|
| `attempt_count` | integer (int32) | yes | Attempts made so far. |
| `attempts` | array of WebhookAttemptView or null | no | Every attempt, oldest first; only on GET /v1/webhook-deliveries/{id}. |
| `attempts[].attempt` | integer (int32) | yes | 1 for the first attempt, +1 per retry. |
| `attempts[].duration_ms` | integer (int32) | yes | Time to the response or failure, in milliseconds. |
| `attempts[].error` | string or null | yes | Why it failed; null on success. timeout: no response within 10 s. connection: could not connect. tls: certificate or TLS error. dns: the host does not resolve. blocked_address: the host resolves to a private or reserved address. redirect: answered 3xx (redirects are not followed). http_status: answered non-2xx. internal: NudgeStack failed before sending (retried). (One of `timeout`, `connection`, `tls`, `dns`, `blocked_address`, `redirect`, `http_status`, `internal`, `<nil>`) |
| `attempts[].outcome` | string | yes | succeeded: your endpoint answered 2xx. (One of `succeeded`, `failed`) |
| `attempts[].started_at` | string (date-time) | yes | Attempt start (UTC). |
| `attempts[].status_code` | integer (int32) or null | yes | HTTP status your endpoint returned; null if no response arrived. |
| `completed_at` | string (date-time) or null | yes | When it succeeded, failed or was canceled (UTC); null while pending. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `event_id` | string | yes | Event delivered. |
| `event_type` | string | yes | Type of that Event. |
| `id` | string | yes | Webhook delivery ID. |
| `last_attempt_at` | string (date-time) or null | yes | Last attempt (UTC); null before the first. |
| `last_error` | string or null | yes | Why the last attempt failed; null after a success or before any attempt. (One of `timeout`, `connection`, `tls`, `dns`, `blocked_address`, `redirect`, `http_status`, `internal`, `<nil>`) |
| `last_status_code` | integer (int32) or null | yes | HTTP status of the last attempt; null if none arrived. |
| `next_attempt_at` | string (date-time) or null | yes | When the next attempt is due (UTC); null unless pending. |
| `status` | string | yes | pending: an attempt is queued (next_attempt_at). succeeded: your endpoint answered 2xx. failed: every attempt failed. canceled: the endpoint was disabled or deleted first. (One of `pending`, `succeeded`, `failed`, `canceled`) |
| `webhook_endpoint_id` | string | yes | Endpoint it goes to. |

### WebhookEndpointView

| Field | Type | Required | Description |
|---|---|---|---|
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `description` | string | yes | Your label for this endpoint; may be empty. |
| `enabled_events` | array of string | yes | Event types this endpoint receives. |
| `failing_since` | string (date-time) or null | yes | First failed delivery since the last success or URL change (UTC); null while healthy. |
| `id` | string | yes | Webhook endpoint ID. |
| `last_success_at` | string (date-time) or null | yes | Last delivery your endpoint acknowledged with 2xx (UTC); null if none yet. |
| `portal_url` | string (uri) | no | This endpoint's page in the NudgeStack portal: delivery log, test event, secret rotation. Always present in current responses. |
| `previous_secret_expires_at` | string (date-time) or null | yes | After a rotation, the replaced secret also signs until this time (UTC); null otherwise. |
| `secret_version` | integer (int32) | yes | Increments on every secret rotation (1 = never rotated). |
| `status` | string | yes | enabled: receives Events. disabled: receives nothing (see status_reason); enable it again with PATCH. deleted: final (only in the delete response). (One of `enabled`, `disabled`, `deleted`) |
| `status_changed_at` | string (date-time) | yes | Last status change (UTC). |
| `status_reason` | string or null | yes | Why disabled: user (you disabled it) or failing (NudgeStack disabled it after every delivery failed for 3 days); null otherwise. (One of `user`, `failing`, `<nil>`) |
| `updated_at` | string (date-time) | yes | Last change (UTC). |
| `url` | string | yes | HTTPS URL NudgeStack POSTs Events to. |

### CreatedWebhookEndpoint

| Field | Type | Required | Description |
|---|---|---|---|
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `description` | string | yes | Your label for this endpoint; may be empty. |
| `enabled_events` | array of string | yes | Event types this endpoint receives. |
| `failing_since` | string (date-time) or null | yes | First failed delivery since the last success or URL change (UTC); null while healthy. |
| `id` | string | yes | Webhook endpoint ID. |
| `last_success_at` | string (date-time) or null | yes | Last delivery your endpoint acknowledged with 2xx (UTC); null if none yet. |
| `portal_url` | string (uri) | no | This endpoint's page in the NudgeStack portal: delivery log, test event, secret rotation. Always present in current responses. |
| `previous_secret_expires_at` | string (date-time) or null | yes | After a rotation, the replaced secret also signs until this time (UTC); null otherwise. |
| `secret` | string | yes | Signing secret (whsec_...). Shown only in this response: store it now. Verify each request's webhook-signature with it (the Node SDK's verifyWebhook() does). |
| `secret_version` | integer (int32) | yes | Increments on every secret rotation (1 = never rotated). |
| `status` | string | yes | enabled: receives Events. disabled: receives nothing (see status_reason); enable it again with PATCH. deleted: final (only in the delete response). (One of `enabled`, `disabled`, `deleted`) |
| `status_changed_at` | string (date-time) | yes | Last status change (UTC). |
| `status_reason` | string or null | yes | Why disabled: user (you disabled it) or failing (NudgeStack disabled it after every delivery failed for 3 days); null otherwise. (One of `user`, `failing`, `<nil>`) |
| `updated_at` | string (date-time) | yes | Last change (UTC). |
| `url` | string | yes | HTTPS URL NudgeStack POSTs Events to. |

