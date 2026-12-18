# Live updates

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List who is in a conversation

`GET /v1/conversations/{conversation_id}/presence` · operation `listConversationPresence` · scope `full` · agent class R (read)

Members viewing or typing in a conversation now. Check it before an automated reply if a person may be answering.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |

**Response 200**: [`PresenceListOutputBody`](#presencelistoutputbody).

## Open the live stream

`GET /v1/stream` · operation `openStream` · scope `full` · agent class R (read)

Streams your Business's Events as they happen (Server-Sent Events), in the same shape as listEvents and webhooks: customer messages, reply status changes, case claims and hand-overs. Keep one stream per browser tab or worker.

Frames: `retry` (reconnect hint), `event` (one Event; its `id` is what you resume after), `presence` (with `presence=true`), `ready` (replay is done; live Events follow), `end` (the server closed the stream on purpose, with the reason), and `: ping` comments.

Reconnect after any drop with `Last-Event-ID`: the stream re-sends what you missed. Delivery is at least once: a resume can repeat Events from shortly before your last one, so skip Event IDs you have seen. With `ready.resume` = `expired`, reload your lists over the REST API.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `stream_limit_reached`, `stream_unavailable`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `type` | query | array of string or null | no | Only Events of these types (repeat the parameter; see GET /v1/event-types); omit for all. (max items 100) |
| `presence` | query | boolean | no | Also send presence frames: who is viewing or typing in which conversation (one frame per current entry on connect, then every change). |
| `Last-Event-ID` | header | string | no | Resume after this Event: the id of the last event frame you read. Browsers' EventSource sends it on reconnect by itself. (max length 64) |

**Response 200**: no body.

## Objects

### PresenceListOutputBody

| Field | Type | Required | Description |
|---|---|---|---|
| `data` | array of PresenceView or null | yes | Members viewing or typing now, longest present first. |
| `data[].conversation_id` | string | yes | Conversation. |
| `data[].member` | object | yes | The member. |
| `data[].member.display_name` | string | yes | The member's name. |
| `data[].member.member_id` | string | yes | Membership ID. |
| `data[].state` | string | yes | State when this was sent. viewing: the member has the conversation open. typing: they are writing a reply. left: they closed it. Drop the entry at viewing_until (and stop showing typing at typing_until): states are not re-sent when they expire. (One of `viewing`, `typing`, `left`) |
| `data[].typing_until` | string (date-time) or null | yes | Typing ends then unless repeated (UTC); null when not typing. |
| `data[].updated_at` | string (date-time) | yes | When the member last changed it (UTC). |
| `data[].viewing_until` | string (date-time) or null | yes | Viewing ends then unless repeated (UTC); null when left. |

