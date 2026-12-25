# Credential

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## Get the calling credential

`GET /v1/credential` · operation `getCredential` · agent class R (read) · MCP tool `credential_get`

Returns the credential making the request (API key, or AI app connection over OAuth): its scopes and caps, with today's send count. Call it first to learn what this credential may do; it needs no particular scope. Secrets are never returned.

Error codes: `authentication_required`, `business_required`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`CredentialView`](#credentialview).

## Objects

### CredentialView

| Field | Type | Required | Description |
|---|---|---|---|
| `approval_required` | boolean | yes | true: bulk or irreversible actions (deleteTemplate, createCampaign, addCampaignRecipients, resumeCampaign, eraseContact, removeContact, deleteContactField, deleteContactTag, scheduleCampaign, testCampaign, deprecateFlow, createContactImport, cancelOrder, connectSenderCatalog, createProductBatch when it deletes or is large, createPaymentRequest, createOrderPaymentRequest, createPaymentRefund, updateSenderCommerce when it turns automatic payment requests on, setSenderUsername, deleteSenderUsername, deleteChatLink) answer 202 with an approval request and run only after a person approves them. Always true for AI app connections. |
| `business_id` | string | yes | Business the credential acts in; read its details with getBusiness. |
| `id` | string | yes | API key ID (key_) or connection ID (oag_). |
| `kind` | string | yes | standard or agent (see the API key object); an AI app connection is always agent. (One of `standard`, `agent`) |
| `limits` | object | yes | Caps on this credential; exceeding one returns 429 send_cap_reached or rate_limited. |
| `limits.daily_send_cap` | integer (int32) or null | yes | Most sends per UTC day; null = no cap. |
| `limits.requests_per_minute` | integer (int32) or null | yes | Most requests per minute; null = no cap. |
| `limits.sends_reset_at` | string (date-time) | yes | Next midnight UTC, when the count restarts. |
| `limits.sends_today` | integer (int32) | yes | Sends counted today (UTC); 0 when there is no cap (uncapped keys are not counted). (min 0) |
| `name` | string | yes | Label the key was given, or the connected app's name. |
| `oauth` | CredentialOAuthView or null | yes | The AI app connection; null for API keys. |
| `oauth.client_host` | string | yes | Host that published the app's identity. |
| `oauth.client_name` | string | yes | The app's name. |
| `oauth.membership_id` | string | yes | Member the connection acts as. |
| `scopes` | array of string | yes | Granted scopes. An operation needing a scope the credential lacks fails with insufficient_scope naming it. |
| `type` | string | yes | api_key, or oauth_grant: an AI app a staff member connected over OAuth, acting as that member. (One of `api_key`, `oauth_grant`) |

