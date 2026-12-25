# Support cases

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## Get an internal note

`GET /v1/case-notes/{note_id}` · operation `getCaseNote` · scope `conversations:read` · agent class R (read) · MCP tool `conversation_note_get`

Returns one internal note.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `case_note_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `note_id` | path | string | yes | Note ID. (max length 64) |

**Response 200**: [`CaseNoteView`](#casenoteview).

## List support cases

`GET /v1/cases` · operation `listCases` · scope `conversations:read` · agent class R (read) · MCP tool `case_list`

Lists support cases for an inbox, with cursor pagination. A case is one piece of customer work on a conversation: it opens when a customer writes, a member claims it and only they reply, and it is resolved by a member or by timers once it goes quiet. The default order `waiting` is the queue: the customer waiting longest first. Each case carries the conversation's newest message, unread count and reply window. Subscribe to `case.*` Events to keep a list current.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of cases to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor (same order); omit for the first page. (max length 64) |
| `status` | query | array of string or null | no | Only cases in these statuses (repeat the parameter); omit for all. (max items 3) |
| `assignee` | query | string | no | me: cases you hold (sessions only). none: cases nobody holds (open or resolved). A membership ID: cases that member holds. Omit for all. (max length 64) |
| `sender_id` | query | string | no | Only cases with this Sender. (max length 64) |
| `contact_id` | query | string | no | Only cases of this contact. (max length 64) |
| `conversation_id` | query | string | no | Only cases of this conversation. (max length 64) |
| `order` | query | string | no | waiting (the queue): the customer waiting longest first, then cases you answered, oldest first. recent: latest activity first. (One of `waiting`, `recent`) |

**Response 200**: a page of [`CaseDetailView`](#casedetailview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Count support cases

`GET /v1/cases/counts` · operation `getCaseCounts` · scope `conversations:read` · agent class R (read) · MCP tool `case_counts_get`

Returns the inbox badges: cases in the queue, cases you hold and all cases in progress.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`CaseCountsView`](#casecountsview).

## Get a support case

`GET /v1/cases/{case_id}` · operation `getCase` · scope `conversations:read` · agent class R (read) · MCP tool `case_get`

Returns one support case with its conversation's newest message, unread count and reply window.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `case_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `case_id` | path | string | yes | Case ID. (max length 64) |

**Response 200**: [`CaseDetailView`](#casedetailview).

## List a support case's activity

`GET /v1/cases/{case_id}/activity` · operation `listCaseActivity` · scope `conversations:read` · agent class R (read) · MCP tool `case_activity_list`

Lists what happened to a case, newest first, with cursor pagination: opened, claimed, handed over (with the note), resolved and so on.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `case_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `case_id` | path | string | yes | Case ID. (max length 64) |

**Response 200**: a page of [`CaseActivityView`](#caseactivityview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## List a conversation's internal notes

`GET /v1/conversations/{conversation_id}/notes` · operation `listConversationNotes` · scope `conversations:read` · agent class R (read) · MCP tool `conversation_note_list`

Lists the internal notes on a conversation's cases, newest first, with cursor pagination; `case_id` narrows to one case. The inbox shows them between messages by time.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `conversation_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `conversation_id` | path | string | yes | Conversation ID. (max length 64) |
| `case_id` | query | string | no | Only notes on this case. (max length 64) |

**Response 200**: a page of [`CaseNoteView`](#casenoteview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Objects

### CaseNoteView

| Field | Type | Required | Description |
|---|---|---|---|
| `author` | object | yes | The member who wrote it. |
| `author.display_name` | string | yes | The member's name. |
| `author.member_id` | string | yes | Membership ID. |
| `body` | string or null | yes | The note, for the team only; never sent to the customer. Null only in case.note_deleted Events. |
| `case_id` | string | yes | Case the note is on. |
| `contact_id` | string | yes | The case's contact. |
| `conversation_id` | string | yes | The case's conversation. |
| `created_at` | string (date-time) | yes | When it was written (UTC). |
| `edited_at` | string (date-time) or null | yes | When its author last changed it (UTC); null if never. |
| `id` | string | yes | Note ID. |

### CaseDetailView

| Field | Type | Required | Description |
|---|---|---|---|
| `claimed_at` | string (date-time) or null | yes | When the current owner got it (UTC); null unless claimed. |
| `contact` | object | yes | The End customer. |
| `contact.id` | string | yes | Contact ID. |
| `contact.phone_number` | string or null | yes | Customer's phone number, E.164; null when the channel has not shared it. |
| `contact.profile_name` | string or null | yes | Name the customer set in the app. |
| `contact.user_id` | string or null | yes | Customer's user ID on the channel. |
| `contact.username` | string or null | yes | Customer's username, if set. |
| `conversation_id` | string | yes | Conversation the case is about; reply there. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `id` | string | yes | Case ID. |
| `last_activity_at` | string (date-time) | yes | Newest message or change on the case (UTC). |
| `last_business_message_at` | string (date-time) or null | yes | Your newest message on this case (UTC): replies through NudgeStack, the WhatsApp Business app, payment requests and templates sent from the conversation. |
| `last_customer_message_at` | string (date-time) or null | yes | Customer's newest message on this case (UTC). |
| `last_message` | CaseLastMessageView or null | yes | The conversation's newest message; null when none is kept. |
| `last_message.direction` | string | yes | in: from the customer. out: from you. (One of `in`, `out`) |
| `last_message.occurred_at` | string (date-time) | yes | When it was sent (UTC). |
| `last_message.text` | string or null | yes | Start of the text or caption on one line (at most 120 characters); null when it has none or the customer deleted it. (max length 120) |
| `last_message.type` | string | yes | Message type (see ConversationMessage.type). |
| `opened_at` | string (date-time) | yes | When the case opened (UTC). |
| `owner` | CaseOwnerView or null | yes | Who holds the case; null unless claimed. |
| `owner.display_name` | string | yes | The owner's name. |
| `owner.member_id` | string | yes | The owner's membership ID. |
| `owner.type` | string | yes | Kind of owner. member: a person on your team. AI agents may join later: handle unknown types as "someone else". |
| `reopen_count` | integer (int32) | yes | Times the case reopened. (min 0; max 1000) |
| `reply_window` | object | yes | Whether free-form replies are allowed now. |
| `reply_window.closes_at` | string (date-time) or null | yes | When free-form replies stop (UTC), past when closed; null if the customer never wrote. |
| `reply_window.open` | boolean | yes | True while free-form replies are allowed: within 24 hours of the customer's newest message. Closed: only approved templates (POST /v1/messages). |
| `resolution` | string or null | yes | How it was resolved; null unless resolved. resolved: a member resolved it. auto_resolved: your team answered last and the customer stayed silent for case_auto_resolve_hours. closed_inactive: no activity for case_inactive_close_days. (One of `resolved`, `auto_resolved`, `closed_inactive`, `<nil>`) |
| `resolved_at` | string (date-time) or null | yes | When it was resolved (UTC); null unless resolved. |
| `resolved_by` | CaseResolvedByView or null | yes | Who resolved it; null unless resolved. |
| `resolved_by.display_name` | string or null | yes | The member's name; null for system. |
| `resolved_by.member_id` | string or null | yes | The member's ID; null for system. |
| `resolved_by.type` | string | yes | member: a person resolved it. system: NudgeStack's timers (see resolution). (One of `member`, `system`) |
| `sender_id` | string | yes | Sender (your number) the customer wrote to. |
| `status` | string | yes | open: in the queue, nobody holds it. claimed: owner holds it; only they can reply. resolved: done; a customer message within case_reopen_window_minutes reopens it, a later one opens a new case. (One of `open`, `claimed`, `resolved`) |
| `unread_count` | integer (int32) | yes | The conversation's customer messages not marked read. (min 0; max 1e+06) |
| `updated_at` | string (date-time) | yes | Last change (UTC). |
| `waiting_since` | string (date-time) or null | yes | The customer's oldest unanswered message (UTC): they wait from here. Null once your team answered (or when resolved). |

### CaseCountsView

| Field | Type | Required | Description |
|---|---|---|---|
| `live` | integer (int64) | yes | All cases not resolved (open and claimed). (min 0) |
| `mine` | integer (int64) or null | yes | Cases you hold; null with an API key. (min 0) |
| `queue` | integer (int64) | yes | Open cases nobody holds. (min 0) |

### CaseActivityView

| Field | Type | Required | Description |
|---|---|---|---|
| `actor` | CasePersonView or null | yes | The member; null for customer and system. |
| `actor.display_name` | string | yes | The member's name. |
| `actor.member_id` | string | yes | Membership ID. |
| `actor_type` | string | yes | Who did it: a member, the customer (their message opened or reopened the case) or NudgeStack (timers, member removal). |
| `case_id` | string | yes | Case. |
| `from` | CasePersonView or null | yes | Owner before (release, hand over, take over, removal, resolve); null when nobody held it. |
| `from.display_name` | string | yes | The member's name. |
| `from.member_id` | string | yes | Membership ID. |
| `id` | string | yes | Activity ID. |
| `kind` | string | yes | What happened. released_member_removed: the owner left your Business, so the case went back to the queue. Extensible: handle unknown kinds. |
| `note` | string or null | yes | Hand-over note for the new owner; null otherwise. (max length 1000) |
| `occurred_at` | string (date-time) | yes | When it happened (UTC). |
| `reason` | string or null | yes | Why it was handed over: needs_person (reserved for AI agents handing a case to people); null otherwise. |
| `to` | CasePersonView or null | yes | Owner after (claim, hand over, take over, reopen to the last owner); null otherwise. |
| `to.display_name` | string | yes | The member's name. |
| `to.member_id` | string | yes | Membership ID. |

