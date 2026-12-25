# Contacts

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List contact fields

`GET /v1/contact-fields` · operation `listContactFields` · scope `contacts:read` · agent class R (read) · MCP tool `contact_field_list`

Lists every custom contact field of your Business, by key.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`ContactFieldListOutputBody`](#contactfieldlistoutputbody).

## Create a contact field

`POST /v1/contact-fields` · operation `createContactField` · scope `contacts:write` · agent class W (write) · MCP tool `contact_field_create`

Defines a custom field your Business keeps on contacts, such as city or loyalty tier. Its key names the value in contacts' fields, in saveContacts and as a CSV column; key and type are fixed once created. At most 50 fields.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_field_key_taken`, `contact_field_limit_reached`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `choices` | array of string or null | no | choice fields only: 1 to 50 allowed values (1 to 100 characters, unique ignoring case). (max items 50) |
| `key` | string | yes | 1 to 40 lower-case letters, digits or _, starting with a letter; not a built-in detail (name, phone_number, tags, consent_status and similar). Fixed once created. |
| `label` | string | yes | Name people read. (min length 1; max length 100) |
| `type` | string | yes | Value type, fixed once created. (One of `text`, `number`, `date`, `boolean`, `choice`) |

Minimal example (required fields only):

```json
{
  "key": "city",
  "label": "City",
  "type": "text"
}
```

**Response 201**: [`ContactFieldView`](#contactfieldview).

## Get a contact field

`GET /v1/contact-fields/{field_id}` · operation `getContactField` · scope `contacts:read` · agent class R (read) · MCP tool `contact_field_get`

Returns one custom contact field.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_field_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `field_id` | path | string | yes | Field ID. (max length 64) |

**Response 200**: [`ContactFieldView`](#contactfieldview).

## Update a contact field

`PATCH /v1/contact-fields/{field_id}` · operation `updateContactField` · scope `contacts:write` · agent class W (write) · MCP tool `contact_field_update`

Renames a custom field or changes a choice field's choices; omitted parts stay. Key and type cannot change.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_field_choice_in_use`, `contact_field_in_import`, `contact_field_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `field_id` | path | string | yes | Field ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `choices` | array of string or null | no | choice fields only: the full new list. A value still held by a contact cannot be removed; changing only its capitals renames it on every contact. (max items 50) |
| `label` | string | no | New name people read. (max length 100) |

**Response 200**: [`ContactFieldView`](#contactfieldview).

## Delete a contact field

`POST /v1/contact-fields/{field_id}/delete` · operation `deleteContactField` · scope `contacts:write` · agent class A (write; may wait for a person's approval) · MCP tool `contact_field_delete`

Deletes a custom field and every contact's value for it. Refused while a contact import that uses the field is still running, or while a contact segment filters on it. Cannot be undone.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `contact_field_in_import`, `contact_field_in_segment`, `contact_field_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `field_id` | path | string | yes | Field ID. (max length 64) |

**Response 200**: [`ContactFieldDeletionView`](#contactfielddeletionview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## List contact imports

`GET /v1/contact-imports` · operation `listContactImports` · scope `contacts:read` · agent class R (read) · MCP tool `contact_import_list`

Lists your contact imports, newest first, with cursor pagination.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |

**Response 200**: a page of [`ContactImportView`](#contactimportview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Import contacts from a CSV file

`POST /v1/contact-imports` · operation `createContactImport` · scope `contacts:write` · agent class A (write; may wait for a person's approval) · MCP tool `contact_import_create`

Saves contacts from a CSV file (`multipart/form-data`, one part `file`, UTF-8, up to 100,000 rows). The first line names the columns: `phone_number` (E.164, required), and any of `name`, `tags` (separated by `;`), `consent_status` (`opted_in` or `opted_out`), `consent_source`, `consent_at` (YYYY-MM-DD or RFC 3339) and your custom field keys (listContactFields). An unknown column refuses the file. An empty cell changes nothing; a tag is added, never removed. Bad rows are skipped and listed in errors; more than 20% bad rows refuses the file. Rows are saved in the background: follow the import with getContactImport or the contact_import.completed Event. No Idempotency-Key: uploading the same file again saves the same details again (rows come back unchanged). Query `consent_confirmed=true` is required: it records that you confirm every contact in the file agreed to receive messages from your Business (WhatsApp requires opt-in before you message people). When an agent key's request waits for approval it may be left out: the person approving confirms it. It does not mark anyone opted in: give `consent_status` per row for that.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `contact_import_invalid`, `contact_import_limit_reached`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `request_too_large`, `unsupported_media_type`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `consent_confirmed` | query | boolean | no | Required unless a person approves the request, and only true is accepted: you confirm every contact in the file agreed to receive messages from your Business. Record kept with the import. (One of `true`) |

**Request body**: `multipart/form-data`. See the operation description and OpenAPI schema for its parts.

**Response 202**: [`ContactImportView`](#contactimportview).

## Get a contact import

`GET /v1/contact-imports/{import_id}` · operation `getContactImport` · scope `contacts:read` · agent class R (read) · MCP tool `contact_import_get`

Returns one contact import with its progress and the problems found. Imports are kept for 30 days after they end.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_import_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `import_id` | path | string | yes | Import ID. (max length 64) |

**Response 200**: [`ContactImportView`](#contactimportview).

## List contact segments

`GET /v1/contact-segments` · operation `listContactSegments` · scope `contacts:read` · agent class R (read) · MCP tool `contact_segment_list`

Lists your Business's segments, newest first. Counts are left out; get one segment for its count.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |

**Response 200**: a page of [`ContactSegmentView`](#contactsegmentview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Create a contact segment

`POST /v1/contact-segments` · operation `createContactSegment` · scope `contacts:write` · agent class W (write) · MCP tool `contact_segment_create`

Saves a named filter of contacts by tags, custom field values, marketing consent, when they last messaged and how they first arrived. Membership is worked out each time the segment is used, so it follows your contacts as they change. Target campaigns at segments (createCampaign audience) or list their contacts (listContacts segment_id). Try a definition first with countSegmentContacts. At most 20 conditions.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_segment_limit_reached`, `contact_segment_name_taken`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `definition` | object | yes | Which contacts belong. |
| `definition.conditions` | array of SegmentConditionView | yes | 0 to 20 conditions. (max items 20) |
| `definition.conditions[].attribute` | string | yes | What the condition looks at. tag: a tag (value: its ctg_ ID). field: a custom field (field_key). consent: effective marketing consent (opted_in, opted_out, unknown). last_message: when the customer last messaged (value: days). arrival_source: how a conversation started (ad, post, link, signup_link, other). campaign: what the customer did after an earlier campaign (campaign_id; value: received, delivered, read, replied, tapped, clicked (opened a tracked link), submitted_form, ordered or paid, counted as the campaign report counts them, direct or within the attribution window). last_order: when the contact last sent you a WhatsApp cart (order). last_payment: when the contact last paid a NudgeStack payment request. Both on any of your Senders; use them for win-back (not_within_days) or repeat buyers (within_days). (One of `tag`, `field`, `consent`, `last_message`, `arrival_source`, `campaign`, `last_order`, `last_payment`) |
| `definition.conditions[].campaign_id` | string | no | campaign conditions only: the earlier campaign (cmp_ ID). A campaign removed after its retention period matches no one. (max length 64) |
| `definition.conditions[].field_key` | string | no | field conditions only: the custom field's key (listContactFields). (max length 40) |
| `definition.conditions[].operator` | string | yes | How it compares. tag: has, has_not. consent, arrival_source, campaign: is, is_not (is_not received: contacts the campaign never reached; is_not any other value: recipients of the campaign who did not do it, e.g. is_not read = received but not read). last_message, last_order, last_payment: within_days, not_within_days (includes never), never. Fields by type: text equals, not_equals, contains; choice equals, not_equals, in; number equals, not_equals, greater_than, less_than; date equals, before, after, within_last_days, within_next_days; boolean equals; every type is_set, is_not_set. Text compares ignore case; not_equals includes contacts with no value; dates are UTC days. (One of `has`, `has_not`, `is`, `is_not`, `equals`, `not_equals`, `contains`, `in`, `greater_than`, `less_than`, `before`, `after`, `within_last_days`, `within_next_days`, `within_days`, `not_within_days`, `never`, `is_set`, `is_not_set`) |
| `definition.conditions[].value` | any | no | What to compare with: a string, a number (number fields, and days for the *_days operators, 1 to 3650), true or false (boolean fields), a date YYYY-MM-DD (date fields), a list of up to 50 choices (in), a ctg_ tag ID (tag), or a campaign outcome (campaign). Omit for is_set, is_not_set and never. |
| `definition.match` | string | yes | all: every condition holds. any: at least one does. (One of `all`, `any`) |
| `name` | string | yes | Name people read (1 to 100 characters), unique ignoring case. (min length 1; max length 100) |

Minimal example (required fields only):

```json
{
  "definition": {
    "conditions": [
      {
        "attribute": "field",
        "operator": "equals"
      }
    ],
    "match": "all"
  },
  "name": "Pune VIPs"
}
```

**Response 201**: [`ContactSegmentView`](#contactsegmentview).

## Count contacts for a definition

`POST /v1/contact-segments/count` · operation `countSegmentContacts` · scope `contacts:read` · agent class W (write) · MCP tool `contact_segment_count`

Counts the contacts an unsaved segment definition matches now, to try a filter before saving it. Saves nothing.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `definition` | object | yes | The definition to try. |
| `definition.conditions` | array of SegmentConditionView | yes | 0 to 20 conditions. (max items 20) |
| `definition.conditions[].attribute` | string | yes | What the condition looks at. tag: a tag (value: its ctg_ ID). field: a custom field (field_key). consent: effective marketing consent (opted_in, opted_out, unknown). last_message: when the customer last messaged (value: days). arrival_source: how a conversation started (ad, post, link, signup_link, other). campaign: what the customer did after an earlier campaign (campaign_id; value: received, delivered, read, replied, tapped, clicked (opened a tracked link), submitted_form, ordered or paid, counted as the campaign report counts them, direct or within the attribution window). last_order: when the contact last sent you a WhatsApp cart (order). last_payment: when the contact last paid a NudgeStack payment request. Both on any of your Senders; use them for win-back (not_within_days) or repeat buyers (within_days). (One of `tag`, `field`, `consent`, `last_message`, `arrival_source`, `campaign`, `last_order`, `last_payment`) |
| `definition.conditions[].campaign_id` | string | no | campaign conditions only: the earlier campaign (cmp_ ID). A campaign removed after its retention period matches no one. (max length 64) |
| `definition.conditions[].field_key` | string | no | field conditions only: the custom field's key (listContactFields). (max length 40) |
| `definition.conditions[].operator` | string | yes | How it compares. tag: has, has_not. consent, arrival_source, campaign: is, is_not (is_not received: contacts the campaign never reached; is_not any other value: recipients of the campaign who did not do it, e.g. is_not read = received but not read). last_message, last_order, last_payment: within_days, not_within_days (includes never), never. Fields by type: text equals, not_equals, contains; choice equals, not_equals, in; number equals, not_equals, greater_than, less_than; date equals, before, after, within_last_days, within_next_days; boolean equals; every type is_set, is_not_set. Text compares ignore case; not_equals includes contacts with no value; dates are UTC days. (One of `has`, `has_not`, `is`, `is_not`, `equals`, `not_equals`, `contains`, `in`, `greater_than`, `less_than`, `before`, `after`, `within_last_days`, `within_next_days`, `within_days`, `not_within_days`, `never`, `is_set`, `is_not_set`) |
| `definition.conditions[].value` | any | no | What to compare with: a string, a number (number fields, and days for the *_days operators, 1 to 3650), true or false (boolean fields), a date YYYY-MM-DD (date fields), a list of up to 50 choices (in), a ctg_ tag ID (tag), or a campaign outcome (campaign). Omit for is_set, is_not_set and never. |
| `definition.match` | string | yes | all: every condition holds. any: at least one does. (One of `all`, `any`) |

Minimal example (required fields only):

```json
{
  "definition": {
    "conditions": [
      {
        "attribute": "field",
        "operator": "equals"
      }
    ],
    "match": "all"
  }
}
```

**Response 200**: [`SegmentCountView`](#segmentcountview).

## Get a contact segment

`GET /v1/contact-segments/{segment_id}` · operation `getContactSegment` · scope `contacts:read` · agent class R (read) · MCP tool `contact_segment_get`

Returns one segment with how many contacts match it now.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_segment_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `segment_id` | path | string | yes | Segment ID. (max length 64) |

**Response 200**: [`ContactSegmentView`](#contactsegmentview).

## Update a contact segment

`PATCH /v1/contact-segments/{segment_id}` · operation `updateContactSegment` · scope `contacts:write` · agent class W (write) · MCP tool `contact_segment_update`

Renames a segment or replaces its definition; omitted parts stay. A campaign already sending keeps the contacts it chose when it started.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_segment_name_taken`, `contact_segment_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `segment_id` | path | string | yes | Segment ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `definition` | SegmentDefinitionView or null | no | The full new definition (replaces the old one). |
| `definition.conditions` | array of SegmentConditionView | yes | 0 to 20 conditions. (max items 20) |
| `definition.conditions[].attribute` | string | yes | What the condition looks at. tag: a tag (value: its ctg_ ID). field: a custom field (field_key). consent: effective marketing consent (opted_in, opted_out, unknown). last_message: when the customer last messaged (value: days). arrival_source: how a conversation started (ad, post, link, signup_link, other). campaign: what the customer did after an earlier campaign (campaign_id; value: received, delivered, read, replied, tapped, clicked (opened a tracked link), submitted_form, ordered or paid, counted as the campaign report counts them, direct or within the attribution window). last_order: when the contact last sent you a WhatsApp cart (order). last_payment: when the contact last paid a NudgeStack payment request. Both on any of your Senders; use them for win-back (not_within_days) or repeat buyers (within_days). (One of `tag`, `field`, `consent`, `last_message`, `arrival_source`, `campaign`, `last_order`, `last_payment`) |
| `definition.conditions[].campaign_id` | string | no | campaign conditions only: the earlier campaign (cmp_ ID). A campaign removed after its retention period matches no one. (max length 64) |
| `definition.conditions[].field_key` | string | no | field conditions only: the custom field's key (listContactFields). (max length 40) |
| `definition.conditions[].operator` | string | yes | How it compares. tag: has, has_not. consent, arrival_source, campaign: is, is_not (is_not received: contacts the campaign never reached; is_not any other value: recipients of the campaign who did not do it, e.g. is_not read = received but not read). last_message, last_order, last_payment: within_days, not_within_days (includes never), never. Fields by type: text equals, not_equals, contains; choice equals, not_equals, in; number equals, not_equals, greater_than, less_than; date equals, before, after, within_last_days, within_next_days; boolean equals; every type is_set, is_not_set. Text compares ignore case; not_equals includes contacts with no value; dates are UTC days. (One of `has`, `has_not`, `is`, `is_not`, `equals`, `not_equals`, `contains`, `in`, `greater_than`, `less_than`, `before`, `after`, `within_last_days`, `within_next_days`, `within_days`, `not_within_days`, `never`, `is_set`, `is_not_set`) |
| `definition.conditions[].value` | any | no | What to compare with: a string, a number (number fields, and days for the *_days operators, 1 to 3650), true or false (boolean fields), a date YYYY-MM-DD (date fields), a list of up to 50 choices (in), a ctg_ tag ID (tag), or a campaign outcome (campaign). Omit for is_set, is_not_set and never. |
| `definition.match` | string | yes | all: every condition holds. any: at least one does. (One of `all`, `any`) |
| `name` | string | no | New name. (max length 100) |

**Response 200**: [`ContactSegmentView`](#contactsegmentview).

## Delete a contact segment

`POST /v1/contact-segments/{segment_id}/delete` · operation `deleteContactSegment` · scope `contacts:write` · agent class W (write) · MCP tool `contact_segment_delete`

Deletes a segment. Contacts are not touched. Refused while a draft or scheduled campaign targets it; campaigns that already started keep their recipients.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_segment_in_use`, `contact_segment_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `segment_id` | path | string | yes | Segment ID. (max length 64) |

**Response 200**: [`ContactSegmentDeletionView`](#contactsegmentdeletionview).

## List contact tags

`GET /v1/contact-tags` · operation `listContactTags` · scope `contacts:read` · agent class R (read) · MCP tool `contact_tag_list`

Lists your contact tags, newest first, with how many contacts carry each. Tags are created when first used (saveContacts, updateContact, an import); filter contacts by one with listContacts tag_id.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |

**Response 200**: a page of [`ContactTagView`](#contacttagview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Delete a contact tag

`POST /v1/contact-tags/{tag_id}/delete` · operation `deleteContactTag` · scope `contacts:write` · agent class A (write; may wait for a person's approval) · MCP tool `contact_tag_delete`

Takes a tag off every contact and deletes it. Refused while a contact segment filters on it, or a campaign that has not started targets it. Cannot be undone; using the name again creates a new, empty tag.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `contact_tag_in_campaign`, `contact_tag_in_segment`, `contact_tag_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `tag_id` | path | string | yes | Tag ID. (max length 64) |

**Response 200**: [`ContactTagDeletionView`](#contacttagdeletionview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## List contacts

`GET /v1/contacts` · operation `listContacts` · scope `contacts:read` · agent class R (read) · MCP tool `contact_list`

Lists End customers who messaged your Business or whom your Business saved, newest first, with cursor pagination. Find a customer by phone number or by part of their name; filter by tag, marketing consent, saved or a segment; poll with `updated_after` to fetch only changes (also tag, field and consent changes). Page through every contact with all saved details to export your audience.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_segment_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `phone_number` | query | string | no | Only the contact with this phone number (E.164). |
| `search` | query | string | no | Only contacts whose name, profile name or username contains this text (case-insensitive). (min length 1; max length 64) |
| `updated_after` | query | string (date-time) | no | Only contacts changed after this time (RFC 3339): poll with the newest updated_at you saw. |
| `tag_id` | query | string | no | Only contacts carrying this tag (listContactTags). (max length 64) |
| `consent` | query | string | no | Only contacts with this effective marketing consent (marketing_consent.status). (One of `opted_in`, `opted_out`, `unknown`) |
| `saved` | query | string | no | true: only contacts your Business saved; false: only contacts who just messaged; omit for both. (One of `true`, `false`) |
| `segment_id` | query | string | no | Only contacts matching this segment now (listContactSegments). Cannot be combined with the other filters. (max length 64) |

**Response 200**: a page of [`ContactView`](#contactview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Save contacts

`POST /v1/contacts` · operation `saveContacts` · scope `contacts:write` · agent class W (write) · MCP tool `contact_save`

Creates or updates 1 to 1,000 contacts by phone number in one step: your name for the customer, custom field values, tags and your record of their marketing consent. A contact who already messaged you is found by number and becomes saved. Any invalid contact refuses the whole request, naming each problem; nothing is saved then. Saved contacts stay until you remove (removeContact) or erase (eraseContact) them. For larger lists, import a CSV file (createContactImport).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_limit_reached`, `contact_tag_limit_reached`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `contacts` | array of SaveContactRequest or null | yes | 1 to 1,000 contacts, each phone number once. (min items 1; max items 1000) |
| `contacts[].add_tags` | array of string or null | no | Tags to add (1 to 50 characters each, no ';'); a new tag is created, matching ignores case. (max items 50) |
| `contacts[].clear` | array of string or null | no | Details to clear: name, consent. Cannot be combined with a new value for the same detail. (max items 2) |
| `contacts[].consent` | ConsentInputView or null | no | Your record of the customer's marketing consent; replaces the one recorded. Clear it with clear: ["consent"]. |
| `contacts[].consent.at` | string (date-time) | no | When they agreed or declined (RFC 3339); omit for now. Not in the future. |
| `contacts[].consent.source` | string | no | Where they agreed or declined, in your words (shown back as source_detail). (max length 100) |
| `contacts[].consent.status` | string | yes | opted_in: the customer agreed to marketing messages. opted_out: they declined. (One of `opted_in`, `opted_out`) |
| `contacts[].fields` | object | no | Custom field values by field key (listContactFields): text, choice and date (YYYY-MM-DD) as strings, number as a JSON number, boolean as true or false. null clears a value; fields not named stay. |
| `contacts[].name` | string | no | Your name for the customer (the customer's own profile_name stays). Clear it with clear: ["name"]. (max length 200) |
| `contacts[].phone_number` | string | yes | Customer's phone number (E.164): finds the contact or creates it. |
| `contacts[].remove_tags` | array of string or null | no | Tags to take off (ignoring case); a tag the contact does not carry is ignored. (max items 50) |

Minimal example (required fields only):

```json
{
  "contacts": [
    {
      "phone_number": "+919876543210"
    }
  ]
}
```

**Response 200**: [`SaveContactsOutputBody`](#savecontactsoutputbody).

## Get a contact

`GET /v1/contacts/{contact_id}` · operation `getContact` · scope `contacts:read` · agent class R (read) · MCP tool `contact_get`

Returns an End customer who messaged your Business or whom your Business saved. A contact who only messaged is created automatically and deleted with their last message (retention period); a saved contact (saveContacts, updateContact, a contact import) stays until you remove or erase it.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_not_found`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `contact_id` | path | string | yes | Contact ID. (max length 64) |

**Response 200**: [`ContactView`](#contactview).

## Update a contact

`PATCH /v1/contacts/{contact_id}` · operation `updateContact` · scope `contacts:write` · agent class W (write) · MCP tool `contact_update`

Changes one contact's name, custom field values, tags or consent record; omitted parts stay. Works for a contact who only messaged you too (it becomes saved), including one whose phone number WhatsApp hides behind a username.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `contact_limit_reached`, `contact_not_found`, `contact_tag_limit_reached`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `contact_id` | path | string | yes | Contact ID. (max length 64) |

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `add_tags` | array of string or null | no | Tags to add (1 to 50 characters each, no ';'); a new tag is created, matching ignores case. (max items 50) |
| `clear` | array of string or null | no | Details to clear: name, consent. Cannot be combined with a new value for the same detail. (max items 2) |
| `consent` | ConsentInputView or null | no | Your record of the customer's marketing consent; replaces the one recorded. Clear it with clear: ["consent"]. |
| `consent.at` | string (date-time) | no | When they agreed or declined (RFC 3339); omit for now. Not in the future. |
| `consent.source` | string | no | Where they agreed or declined, in your words (shown back as source_detail). (max length 100) |
| `consent.status` | string | yes | opted_in: the customer agreed to marketing messages. opted_out: they declined. (One of `opted_in`, `opted_out`) |
| `fields` | object | no | Custom field values by field key (listContactFields): text, choice and date (YYYY-MM-DD) as strings, number as a JSON number, boolean as true or false. null clears a value; fields not named stay. |
| `name` | string | no | Your name for the customer (the customer's own profile_name stays). Clear it with clear: ["name"]. (max length 200) |
| `remove_tags` | array of string or null | no | Tags to take off (ignoring case); a tag the contact does not carry is ignored. (max items 50) |

**Response 200**: [`ContactView`](#contactview).

## Erase a contact

`POST /v1/contacts/{contact_id}/erase` · operation `eraseContact` · scope `contacts:erase` · agent class A (write; may wait for a person's approval) · MCP tool `contact_erase`

Deletes the End customer's contact with all their conversations, messages and files, the codes and template messages you sent them, and the Events about these (for a deletion request under data-protection law). Cannot be undone. A new message from the customer starts a new contact. A marketing opt-out stays, so they are not messaged again; payment requests and orders stay without the customer.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `contact_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `contact_id` | path | string | yes | Contact ID. (max length 64) |

**Response 200**: [`ContactErasureView`](#contacterasureview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## Remove a saved contact

`POST /v1/contacts/{contact_id}/remove` · operation `removeContact` · scope `contacts:write` · agent class A (write; may wait for a person's approval) · MCP tool `contact_remove`

Drops everything your Business saved about a contact: name, custom field values, tags and consent record. A contact who messaged you stays for its conversations (as before it was saved); otherwise it is deleted. Their WhatsApp choices (Stop offers) stay. To delete the conversations too, use eraseContact.

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `contact_not_found`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `contact_id` | path | string | yes | Contact ID. (max length 64) |

**Response 200**: [`ContactRemovalView`](#contactremovalview).

**Response 202**: [`ApprovalRequestView`](#approvalrequestview).

## List WhatsApp Business app contacts

`GET /v1/senders/{sender_id}/phone-app-contacts` · operation `listPhoneAppContacts` · scope `contacts:read` · agent class R (read) · MCP tool `phone_app_contact_list`

Lists contacts imported from this Sender's WhatsApp Business app, including contacts with no conversation. An entry expires under your conversation retention setting, measured from the latest app contact update.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender ID. |
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |

**Response 200**: a page of [`PhoneAppContactView`](#phoneappcontactview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Objects

### ContactFieldListOutputBody

| Field | Type | Required | Description |
|---|---|---|---|
| `data` | array of ContactFieldView | yes | Every custom field, by key (at most 50). |
| `data[].choices` | array of string or null | yes | Allowed values of a choice field; null for other types. |
| `data[].created_at` | string (date-time) | yes | Creation time (UTC). |
| `data[].id` | string | yes | Field ID. |
| `data[].key` | string | yes | Key in contacts' fields, CSV columns and saveContacts. |
| `data[].label` | string | yes | Name people read. |
| `data[].type` | string | yes | Value type, fixed once created. text: up to 500 characters. number: up to 15 digits before the point and 6 after. date: YYYY-MM-DD. boolean: true or false. choice: one of choices. (One of `text`, `number`, `date`, `boolean`, `choice`) |
| `data[].updated_at` | string (date-time) | yes | Last change (UTC). |

### ContactFieldView

| Field | Type | Required | Description |
|---|---|---|---|
| `choices` | array of string or null | yes | Allowed values of a choice field; null for other types. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `id` | string | yes | Field ID. |
| `key` | string | yes | Key in contacts' fields, CSV columns and saveContacts. |
| `label` | string | yes | Name people read. |
| `type` | string | yes | Value type, fixed once created. text: up to 500 characters. number: up to 15 digits before the point and 6 after. date: YYYY-MM-DD. boolean: true or false. choice: one of choices. (One of `text`, `number`, `date`, `boolean`, `choice`) |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

### ContactFieldDeletionView

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | yes | The deleted field (no longer found). |
| `key` | string | yes | Its key. |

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

### ContactImportView

| Field | Type | Required | Description |
|---|---|---|---|
| `consent_confirmed_at` | string (date-time) | yes | When the uploader confirmed every contact in the file agreed to receive messages from your Business (UTC). Who confirmed it is in your audit log. |
| `created_at` | string (date-time) | yes | Upload time (UTC). |
| `created_rows` | integer (int32) | yes | Rows that created a contact. (min 0) |
| `ended_at` | string (date-time) or null | yes | When it completed or failed (UTC); null while open. |
| `errors` | array of ImportRowErrorView | yes | The first 100 problems (invalid and refused rows), by row number within each stage. Contains no cell values. |
| `errors[].column` | string | yes | Column with the problem; empty when the row as a whole was refused. |
| `errors[].message` | string | yes | What is wrong. |
| `errors[].row` | integer (int32) | yes | Line in the file (the header is line 1). (min 1) |
| `failure_reason` | string or null | yes | Why it failed; null otherwise. (One of `internal_error`, `<nil>`) |
| `filename` | string | yes | Name of the uploaded file. |
| `id` | string | yes | Import ID. |
| `invalid_rows` | integer (int32) | yes | Rows skipped when the file was read (a bad cell, a repeated phone number). (min 0) |
| `pending_rows` | integer (int32) | yes | Rows not handled yet; 0 once completed. (min 0) |
| `refused_rows` | integer (int32) | yes | Rows refused when saved: a contact or tag limit, or a field or choice changed since the upload. (min 0) |
| `started_at` | string (date-time) or null | yes | When saving began (UTC); null while queued. |
| `status` | string | yes | queued: waiting to start. processing: saving rows. completed: every row was saved, left unchanged, skipped or refused. failed: stopped after repeated internal errors (failure_reason); rows not yet saved were dropped, upload them again. (One of `queued`, `processing`, `completed`, `failed`) |
| `total_rows` | integer (int32) | yes | Data rows in the file (header and blank lines not counted). (min 1) |
| `unchanged_rows` | integer (int32) | yes | Rows whose contact already held these details. (min 0) |
| `updated_rows` | integer (int32) | yes | Rows that changed an existing contact. (min 0) |

### ContactSegmentView

| Field | Type | Required | Description |
|---|---|---|---|
| `contact_count` | integer (int64) or null | yes | Contacts matching now (getContactSegment only; null in lists). |
| `counted_at` | string (date-time) or null | yes | When contact_count was counted (UTC); null in lists. |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `definition` | object | yes | Which contacts belong; evaluated each time it is used. |
| `definition.conditions` | array of SegmentConditionView | yes | 0 to 20 conditions. (max items 20) |
| `definition.conditions[].attribute` | string | yes | What the condition looks at. tag: a tag (value: its ctg_ ID). field: a custom field (field_key). consent: effective marketing consent (opted_in, opted_out, unknown). last_message: when the customer last messaged (value: days). arrival_source: how a conversation started (ad, post, link, signup_link, other). campaign: what the customer did after an earlier campaign (campaign_id; value: received, delivered, read, replied, tapped, clicked (opened a tracked link), submitted_form, ordered or paid, counted as the campaign report counts them, direct or within the attribution window). last_order: when the contact last sent you a WhatsApp cart (order). last_payment: when the contact last paid a NudgeStack payment request. Both on any of your Senders; use them for win-back (not_within_days) or repeat buyers (within_days). (One of `tag`, `field`, `consent`, `last_message`, `arrival_source`, `campaign`, `last_order`, `last_payment`) |
| `definition.conditions[].campaign_id` | string | no | campaign conditions only: the earlier campaign (cmp_ ID). A campaign removed after its retention period matches no one. (max length 64) |
| `definition.conditions[].field_key` | string | no | field conditions only: the custom field's key (listContactFields). (max length 40) |
| `definition.conditions[].operator` | string | yes | How it compares. tag: has, has_not. consent, arrival_source, campaign: is, is_not (is_not received: contacts the campaign never reached; is_not any other value: recipients of the campaign who did not do it, e.g. is_not read = received but not read). last_message, last_order, last_payment: within_days, not_within_days (includes never), never. Fields by type: text equals, not_equals, contains; choice equals, not_equals, in; number equals, not_equals, greater_than, less_than; date equals, before, after, within_last_days, within_next_days; boolean equals; every type is_set, is_not_set. Text compares ignore case; not_equals includes contacts with no value; dates are UTC days. (One of `has`, `has_not`, `is`, `is_not`, `equals`, `not_equals`, `contains`, `in`, `greater_than`, `less_than`, `before`, `after`, `within_last_days`, `within_next_days`, `within_days`, `not_within_days`, `never`, `is_set`, `is_not_set`) |
| `definition.conditions[].value` | any | no | What to compare with: a string, a number (number fields, and days for the *_days operators, 1 to 3650), true or false (boolean fields), a date YYYY-MM-DD (date fields), a list of up to 50 choices (in), a ctg_ tag ID (tag), or a campaign outcome (campaign). Omit for is_set, is_not_set and never. |
| `definition.match` | string | yes | all: every condition holds. any: at least one does. (One of `all`, `any`) |
| `id` | string | yes | Segment ID. |
| `name` | string | yes | Name people read; unique ignoring case. |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

### SegmentCountView

| Field | Type | Required | Description |
|---|---|---|---|
| `contact_count` | integer (int64) | yes | Contacts matching now. (min 0) |
| `counted_at` | string (date-time) | yes | When it was counted (UTC). |

### ContactSegmentDeletionView

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | yes | The deleted segment (no longer found). |
| `name` | string | yes | Its name. |

### ContactTagView

| Field | Type | Required | Description |
|---|---|---|---|
| `contact_count` | integer (int64) | yes | Contacts carrying it now. (min 0) |
| `created_at` | string (date-time) | yes | When it was first used (UTC). |
| `id` | string | yes | Tag ID. |
| `name` | string | yes | Tag name as first written. |

### ContactTagDeletionView

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | yes | The deleted tag (no longer found). |
| `name` | string | yes | Its name. |

### ContactView

| Field | Type | Required | Description |
|---|---|---|---|
| `channel` | string | yes | Channel the customer wrote on. (One of `whatsapp`) |
| `consent` | ConsentRecordView or null | yes | Your Business's own record of the customer's marketing consent; null when you recorded none. |
| `consent.at` | string (date-time) | yes | When they agreed or declined (UTC). |
| `consent.source` | string or null | yes | Where they agreed or declined, in your words; null when not given. |
| `consent.status` | string | yes | opted_in: agreed to marketing messages. opted_out: declined. (One of `opted_in`, `opted_out`) |
| `created_at` | string (date-time) | yes | Creation time (UTC). |
| `fields` | object | yes | Your custom field values by field key (listContactFields): text, choice and date (YYYY-MM-DD) as strings, number as a JSON number, boolean as true or false. A field without a value is left out. |
| `first_arrival` | ArrivalSummaryView or null | yes | Customer's first source still kept (any Sender): the ad, post or link that first brought them. Null when no source is known (they wrote directly) or it passed the retention period. |
| `first_arrival.ad` | Referral or null | yes | The ad or post as WhatsApp reported it (ad, post, other); null for your own links. |
| `first_arrival.ad.body` | string | no | Ad text. (max length 1024) |
| `first_arrival.ad.click_id` | string | no | Click ID for conversion reporting (WhatsApp ctwa_clid). (max length 1024) |
| `first_arrival.ad.headline` | string | no | Ad headline. (max length 1024) |
| `first_arrival.ad.image_url` | string | no | Ad image link. (max length 1024) |
| `first_arrival.ad.media_type` | string | no | image or video. (max length 1024) |
| `first_arrival.ad.ref` | string | no | Your own reference parameter on the ad. (max length 1024) |
| `first_arrival.ad.source_id` | string | no | ID of the ad or post. (max length 1024) |
| `first_arrival.ad.source_type` | string | no | ad or post. (max length 1024) |
| `first_arrival.ad.source_url` | string | no | Link of the ad or post. (max length 1024) |
| `first_arrival.ad.thumbnail_url` | string | no | Ad video thumbnail link. (max length 1024) |
| `first_arrival.ad.video_url` | string | no | Ad video link. (max length 1024) |
| `first_arrival.conversation_id` | string | yes | Conversation the customer arrived in. |
| `first_arrival.id` | string | yes | Arrival ID. |
| `first_arrival.link_id` | string or null | yes | Chat link (QR code or short link) the customer came through, for source_type link; null otherwise. |
| `first_arrival.occurred_at` | string (date-time) | yes | When the customer arrived: their message's send time (UTC). |
| `first_arrival.sender_id` | string | yes | Sender (your number) the customer reached. |
| `first_arrival.signup_link_id` | string or null | yes | Signup link (opt-in link) the customer joined through, for source_type signup_link; null otherwise, and for a link made outside NudgeStack. |
| `first_arrival.source_type` | string | yes | What brought the customer: ad (Click-to-WhatsApp ad), post (Facebook or Instagram post), link (your QR code or short link), signup_link (your opt-in link), other (a referral WhatsApp named differently). New values may be added: treat unknown ones as other. (One of `ad`, `post`, `link`, `signup_link`, `other`) |
| `first_message_at` | string (date-time) or null | yes | Customer's first message still kept (UTC); null for a saved contact who never wrote, or whose messages passed the retention period. |
| `id` | string | yes | Contact ID. |
| `last_message_at` | string (date-time) or null | yes | Customer's newest message (UTC); null when no message is kept. |
| `latest_arrival` | ArrivalSummaryView or null | yes | Customer's newest source (any Sender); the same as first_arrival when they arrived once. Null when no source is known. |
| `latest_arrival.ad` | Referral or null | yes | The ad or post as WhatsApp reported it (ad, post, other); null for your own links. |
| `latest_arrival.ad.body` | string | no | Ad text. (max length 1024) |
| `latest_arrival.ad.click_id` | string | no | Click ID for conversion reporting (WhatsApp ctwa_clid). (max length 1024) |
| `latest_arrival.ad.headline` | string | no | Ad headline. (max length 1024) |
| `latest_arrival.ad.image_url` | string | no | Ad image link. (max length 1024) |
| `latest_arrival.ad.media_type` | string | no | image or video. (max length 1024) |
| `latest_arrival.ad.ref` | string | no | Your own reference parameter on the ad. (max length 1024) |
| `latest_arrival.ad.source_id` | string | no | ID of the ad or post. (max length 1024) |
| `latest_arrival.ad.source_type` | string | no | ad or post. (max length 1024) |
| `latest_arrival.ad.source_url` | string | no | Link of the ad or post. (max length 1024) |
| `latest_arrival.ad.thumbnail_url` | string | no | Ad video thumbnail link. (max length 1024) |
| `latest_arrival.ad.video_url` | string | no | Ad video link. (max length 1024) |
| `latest_arrival.conversation_id` | string | yes | Conversation the customer arrived in. |
| `latest_arrival.id` | string | yes | Arrival ID. |
| `latest_arrival.link_id` | string or null | yes | Chat link (QR code or short link) the customer came through, for source_type link; null otherwise. |
| `latest_arrival.occurred_at` | string (date-time) | yes | When the customer arrived: their message's send time (UTC). |
| `latest_arrival.sender_id` | string | yes | Sender (your number) the customer reached. |
| `latest_arrival.signup_link_id` | string or null | yes | Signup link (opt-in link) the customer joined through, for source_type signup_link; null otherwise, and for a link made outside NudgeStack. |
| `latest_arrival.source_type` | string | yes | What brought the customer: ad (Click-to-WhatsApp ad), post (Facebook or Instagram post), link (your QR code or short link), signup_link (your opt-in link), other (a referral WhatsApp named differently). New values may be added: treat unknown ones as other. (One of `ad`, `post`, `link`, `signup_link`, `other`) |
| `marketing_consent` | object | yes | Effective marketing consent: the customer's WhatsApp 'Stop offers' tap wins; otherwise the newest of your record, their WhatsApp 'Resume' tap and a signup-link opt-in. |
| `marketing_consent.at` | string (date-time) or null | yes | When the status took effect (UTC); null when unknown. |
| `marketing_consent.source` | string or null | yes | Where the status comes from. business: your record (consent). whatsapp_button: the customer's 'Stop offers' or 'Resume' tap in WhatsApp. signup_link: the customer opted in through your signup link. meta_refusal: WhatsApp refused a marketing message because the customer stopped them. Null when unknown. Handle unknown sources as other sources. |
| `marketing_consent.source_detail` | string or null | yes | Your words for the source when source is business; null otherwise. |
| `marketing_consent.status` | string | yes | opted_in or opted_out from the newest source; unknown when nothing is recorded. (One of `opted_in`, `opted_out`, `unknown`) |
| `name` | string or null | yes | Name your Business saved for the customer; null when not set. profile_name is the customer's own choice. |
| `phone_number` | string or null | yes | Customer's phone number, E.164; null when the channel has not shared it (WhatsApp customers using a username). |
| `profile_name` | string or null | yes | Name the customer set in the app (their choice, not verified). |
| `saved_at` | string (date-time) or null | yes | When your Business first saved the contact (saveContacts, updateContact or a contact import); null when they only messaged. A saved contact stays until you remove or erase it. |
| `tags` | array of string | yes | Your tags on the contact, A to Z. |
| `updated_at` | string (date-time) | yes | Last change (UTC): poll with the newest updated_at you saw. |
| `user_id` | string or null | yes | Customer's user ID on the channel (WhatsApp business-scoped user ID); stays the same when they hide their number behind a username. |
| `username` | string or null | yes | Customer's username on the channel, if they set one. |

### SaveContactsOutputBody

| Field | Type | Required | Description |
|---|---|---|---|
| `data` | array of SavedContactView | yes | One result per contact, in the order sent. |
| `data[].contact_id` | string | yes | The contact. |
| `data[].phone_number` | string | yes | The phone number you sent. |
| `data[].result` | string | yes | created: a new contact. updated: something changed (also a contact who only messaged, now saved). unchanged: it already held these details. (One of `created`, `updated`, `unchanged`) |

### ContactErasureView

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | yes | The erased contact's ID (no longer found). |
| `messages_deleted` | integer (int64) | yes | Conversation messages deleted with it. |

### ContactRemovalView

| Field | Type | Required | Description |
|---|---|---|---|
| `contact` | ContactView or null | yes | The contact as it stays; null when deleted. |
| `contact.channel` | string | yes | Channel the customer wrote on. (One of `whatsapp`) |
| `contact.consent` | ConsentRecordView or null | yes | Your Business's own record of the customer's marketing consent; null when you recorded none. |
| `contact.consent.at` | string (date-time) | yes | When they agreed or declined (UTC). |
| `contact.consent.source` | string or null | yes | Where they agreed or declined, in your words; null when not given. |
| `contact.consent.status` | string | yes | opted_in: agreed to marketing messages. opted_out: declined. (One of `opted_in`, `opted_out`) |
| `contact.created_at` | string (date-time) | yes | Creation time (UTC). |
| `contact.fields` | object | yes | Your custom field values by field key (listContactFields): text, choice and date (YYYY-MM-DD) as strings, number as a JSON number, boolean as true or false. A field without a value is left out. |
| `contact.first_arrival` | ArrivalSummaryView or null | yes | Customer's first source still kept (any Sender): the ad, post or link that first brought them. Null when no source is known (they wrote directly) or it passed the retention period. |
| `contact.first_arrival.ad` | Referral or null | yes | The ad or post as WhatsApp reported it (ad, post, other); null for your own links. |
| `contact.first_arrival.conversation_id` | string | yes | Conversation the customer arrived in. |
| `contact.first_arrival.id` | string | yes | Arrival ID. |
| `contact.first_arrival.link_id` | string or null | yes | Chat link (QR code or short link) the customer came through, for source_type link; null otherwise. |
| `contact.first_arrival.occurred_at` | string (date-time) | yes | When the customer arrived: their message's send time (UTC). |
| `contact.first_arrival.sender_id` | string | yes | Sender (your number) the customer reached. |
| `contact.first_arrival.signup_link_id` | string or null | yes | Signup link (opt-in link) the customer joined through, for source_type signup_link; null otherwise, and for a link made outside NudgeStack. |
| `contact.first_arrival.source_type` | string | yes | What brought the customer: ad (Click-to-WhatsApp ad), post (Facebook or Instagram post), link (your QR code or short link), signup_link (your opt-in link), other (a referral WhatsApp named differently). New values may be added: treat unknown ones as other. (One of `ad`, `post`, `link`, `signup_link`, `other`) |
| `contact.first_message_at` | string (date-time) or null | yes | Customer's first message still kept (UTC); null for a saved contact who never wrote, or whose messages passed the retention period. |
| `contact.id` | string | yes | Contact ID. |
| `contact.last_message_at` | string (date-time) or null | yes | Customer's newest message (UTC); null when no message is kept. |
| `contact.latest_arrival` | ArrivalSummaryView or null | yes | Customer's newest source (any Sender); the same as first_arrival when they arrived once. Null when no source is known. |
| `contact.latest_arrival.ad` | Referral or null | yes | The ad or post as WhatsApp reported it (ad, post, other); null for your own links. |
| `contact.latest_arrival.conversation_id` | string | yes | Conversation the customer arrived in. |
| `contact.latest_arrival.id` | string | yes | Arrival ID. |
| `contact.latest_arrival.link_id` | string or null | yes | Chat link (QR code or short link) the customer came through, for source_type link; null otherwise. |
| `contact.latest_arrival.occurred_at` | string (date-time) | yes | When the customer arrived: their message's send time (UTC). |
| `contact.latest_arrival.sender_id` | string | yes | Sender (your number) the customer reached. |
| `contact.latest_arrival.signup_link_id` | string or null | yes | Signup link (opt-in link) the customer joined through, for source_type signup_link; null otherwise, and for a link made outside NudgeStack. |
| `contact.latest_arrival.source_type` | string | yes | What brought the customer: ad (Click-to-WhatsApp ad), post (Facebook or Instagram post), link (your QR code or short link), signup_link (your opt-in link), other (a referral WhatsApp named differently). New values may be added: treat unknown ones as other. (One of `ad`, `post`, `link`, `signup_link`, `other`) |
| `contact.marketing_consent` | object | yes | Effective marketing consent: the customer's WhatsApp 'Stop offers' tap wins; otherwise the newest of your record, their WhatsApp 'Resume' tap and a signup-link opt-in. |
| `contact.marketing_consent.at` | string (date-time) or null | yes | When the status took effect (UTC); null when unknown. |
| `contact.marketing_consent.source` | string or null | yes | Where the status comes from. business: your record (consent). whatsapp_button: the customer's 'Stop offers' or 'Resume' tap in WhatsApp. signup_link: the customer opted in through your signup link. meta_refusal: WhatsApp refused a marketing message because the customer stopped them. Null when unknown. Handle unknown sources as other sources. |
| `contact.marketing_consent.source_detail` | string or null | yes | Your words for the source when source is business; null otherwise. |
| `contact.marketing_consent.status` | string | yes | opted_in or opted_out from the newest source; unknown when nothing is recorded. (One of `opted_in`, `opted_out`, `unknown`) |
| `contact.name` | string or null | yes | Name your Business saved for the customer; null when not set. profile_name is the customer's own choice. |
| `contact.phone_number` | string or null | yes | Customer's phone number, E.164; null when the channel has not shared it (WhatsApp customers using a username). |
| `contact.profile_name` | string or null | yes | Name the customer set in the app (their choice, not verified). |
| `contact.saved_at` | string (date-time) or null | yes | When your Business first saved the contact (saveContacts, updateContact or a contact import); null when they only messaged. A saved contact stays until you remove or erase it. |
| `contact.tags` | array of string | yes | Your tags on the contact, A to Z. |
| `contact.updated_at` | string (date-time) | yes | Last change (UTC): poll with the newest updated_at you saw. |
| `contact.user_id` | string or null | yes | Customer's user ID on the channel (WhatsApp business-scoped user ID); stays the same when they hide their number behind a username. |
| `contact.username` | string or null | yes | Customer's username on the channel, if they set one. |
| `deleted` | boolean | yes | true: only your saved details knew the contact, so it is gone. false: the customer messaged you, so the contact stays for its conversations without your details. |
| `id` | string | yes | The contact. |

### PhoneAppContactView

| Field | Type | Required | Description |
|---|---|---|---|
| `changed_at` | string (date-time) | yes | Last address-book update reported by WhatsApp (UTC). |
| `contact_id` | string | yes | Contact ID. Use it with eraseContact to remove chat history and all phone address-book entries for this customer. |
| `first_name` | string or null | yes | First name saved by the Business in its phone address book. |
| `full_name` | string or null | yes | Full name saved by the Business in its phone address book. |
| `phone_number` | string or null | yes | E.164 phone number when WhatsApp shares it. |
| `user_id` | string or null | yes | WhatsApp business-scoped user ID. |
| `username` | string or null | yes | WhatsApp username when known. |

