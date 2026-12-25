# Uploads

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## Upload a file to send

`POST /v1/uploads` · operation `createUpload` · scope `conversations:write` · agent class W (write) · MCP tool `upload_create`

Uploads one file to send in a reply (`media.upload_id`): a `multipart/form-data` body with one part, `file`, carrying the file's name and its `Content-Type`. WhatsApp's types and limits apply: JPEG and PNG images up to 5 MB; MP4 and 3GPP videos up to 16 MB; AAC, AMR, MP3, M4A and OGG audio up to 16 MB; TXT, PDF, Word, Excel and PowerPoint documents up to 100 MB; WebP stickers up to 100 KB (500 KB animated). The part's Content-Type picks the type (else the file extension) and the file's first bytes must match it. The upload is yours alone (the member or API key that made it) and is deleted at `expires_at` unless a reply sends it. No Idempotency-Key: a retried upload makes another one, and the unused one expires.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `plan_storage_limit_reached`, `rate_limited`, `request_too_large`, `service_unavailable`, `unsupported_media_type`, `upload_busy`, `upload_content_mismatch`, `upload_limit_reached`, `upload_too_large`, `upload_type_not_supported`, `validation_failed`.

**Request body**: `multipart/form-data`. See the operation description and OpenAPI schema for its parts.

**Response 201**: [`UploadView`](#uploadview).

## Get an upload

`GET /v1/uploads/{upload_id}` · operation `getUpload` · scope `conversations:read` · agent class R (read)

Returns one of your uploads: whether it is still waiting to be sent, and which message sent it.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `upload_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `upload_id` | path | string | yes | Upload ID. (max length 64) |

**Response 200**: [`UploadView`](#uploadview).

## Delete an upload

`DELETE /v1/uploads/{upload_id}` · operation `deleteUpload` · scope `conversations:write` · agent class W (write)

Deletes one of your unused uploads and its file (an agent removed the attachment) and returns it as it was. A used upload goes with its message.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `upload_already_used`, `upload_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `upload_id` | path | string | yes | Upload ID. (max length 64) |

**Response 200**: [`UploadView`](#uploadview).

## Objects

### UploadView

| Field | Type | Required | Description |
|---|---|---|---|
| `animated` | boolean | yes | An animated WebP sticker. |
| `created_at` | string (date-time) | yes | Upload time (UTC). |
| `expires_at` | string (date-time) or null | yes | When an unused upload is deleted (UTC); null once used. |
| `filename` | string | yes | The file's name as uploaded, without path parts or control characters. Documents sent without a filename show it to the customer. (min length 1; max length 240) |
| `id` | string | yes | Upload ID; send it as media.upload_id in a reply. |
| `message_id` | string or null | yes | The conversation message that sent it; null while ready. |
| `message_type` | string | yes | The reply type that can send it: the reply's type must match. (One of `image`, `video`, `audio`, `document`, `sticker`) |
| `mime_type` | string | yes | The file's type, as WhatsApp will receive it. |
| `sha256` | string | yes | SHA-256 of the file, hex: compare to check it arrived whole. |
| `size_bytes` | integer (int64) | yes | Size in bytes. (min 1; max 1.048576e+08) |
| `status` | string | yes | ready: waiting to be sent; deleted at expires_at if unused. used: a message sent it (message_id); upload again to send it once more. (One of `ready`, `used`) |
| `used_at` | string (date-time) or null | yes | When a message used it (UTC); null while ready. |
| `voice` | boolean | yes | OGG audio with Opus: it can be sent as a voice note (reply media.voice). |

