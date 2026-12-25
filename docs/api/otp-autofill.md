# OTP autofill

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## Get OTP autofill settings

`GET /v1/whatsapp/otp-autofill` · operation `getOtpAutofill` · scope `verifications:read` · agent class R (read) · MCP tool `otp_autofill_get`

Returns how codes reach your Android app (copy code, one-tap or zero-tap) and whether WhatsApp messages already use the current settings (`rollout_status`).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Response 200**: [`AutofillView`](#autofillview).

## Set OTP autofill settings

`PUT /v1/whatsapp/otp-autofill` · operation `updateOtpAutofill` · scope `verifications:write` · agent class W (write) · MCP tool `otp_autofill_update`

Registers your Android apps for one-tap autofill. Your app must use Meta's OTP Android SDK (`com.whatsapp.otp:whatsapp-otp-android-sdk`) and call its handshake just before calling createVerification (at most 10 minutes before); otherwise the End customer sees Copy code. A change of mode or apps creates new WhatsApp templates in the background (Meta reviews them, usually in minutes); codes keep going out with the previous settings until `rollout_status` is `applied`.

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `android_apps` | array of AndroidAppView or null | yes | Your Android apps, at most 5; an empty list switches back to copy code. Replaces the whole list. (max items 5) |
| `android_apps[].package_name` | string | yes | The app's application ID (package name), e.g. com.example.shop. (max length 224) |
| `android_apps[].signature_hash` | string | yes | The 11-character app signature hash of the key the app is signed with (Android SMS Retriever hash; generate it with Meta's guide). Register each signing key (e.g. debug and release) as its own entry. |
| `delete_old_templates` | boolean | no | true deletes older WhatsApp templates at Meta 10 minutes after newer settings are live (keeps your WhatsApp account tidy; Meta limits templates per account). Omitted or false: they stay for your records. NudgeStack keeps its own record of every template either way. |
| `zero_tap_terms_accepted` | boolean | no | Omitted: what your Business accepted before stays. true confirms, on behalf of your Business, Meta's zero-tap terms: your use of zero-tap is subject to the WhatsApp Business Terms of Service, and it is your responsibility to ensure your customers expect the code to be filled in automatically on their behalf. Recorded with time and caller. Turns one_tap into zero_tap when apps are set; false turns it back. |

Minimal example (required fields only):

```json
{
  "android_apps": [
    {
      "package_name": "com.example.shop",
      "signature_hash": "K8a/AINcGX7"
    }
  ]
}
```

**Response 200**: [`AutofillView`](#autofillview).

## Objects

### AutofillView

| Field | Type | Required | Description |
|---|---|---|---|
| `android_apps` | array of AndroidAppView or null | yes | Your Android apps that receive codes; empty for copy_code. |
| `android_apps[].package_name` | string | yes | The app's application ID (package name), e.g. com.example.shop. (max length 224) |
| `android_apps[].signature_hash` | string | yes | The 11-character app signature hash of the key the app is signed with (Android SMS Retriever hash; generate it with Meta's guide). Register each signing key (e.g. debug and release) as its own entry. |
| `delete_old_templates` | boolean | yes | Whether older WhatsApp templates are deleted at Meta once newer settings are live. false (default): they stay in your WhatsApp account for your records; NudgeStack never sends with them again. |
| `mode` | string | yes | Derived from the settings. copy_code: no Android apps. one_tap: on Android, the End customer taps Autofill in WhatsApp and the code fills into your app. zero_tap: on Android, the code reaches your app with no tap (needs zero_tap_terms_accepted). Other phones always see a Copy code button; iPhones also suggest the code on the keyboard. (One of `copy_code`, `one_tap`, `zero_tap`) |
| `revision` | integer (int32) | yes | Increases each time the WhatsApp message button changes (mode or apps). |
| `rollout_items` | array of RolloutItemView or null | yes | Rollout per language of every active Sender. |
| `rollout_items[].language` | string | yes | OTP language of the Sender. |
| `rollout_items[].reason` | string or null | yes | Meta's reason when failed; null otherwise. |
| `rollout_items[].sender_id` | string | yes | Sender ID. |
| `rollout_items[].status` | string | yes | ready: codes in this language use the current settings. pending: Meta is reviewing the new template; codes keep the previous settings meanwhile. failed: Meta refused it (see reason); codes keep the previous settings. May gain values; treat unknown ones as pending. (One of `ready`, `pending`, `failed`) |
| `rollout_status` | string | yes | Whether WhatsApp messages already use these settings. applied: every Sender language does. in_progress: some templates await Meta's review (usually minutes). failed: Meta refused some (see rollout_items). Codes are never interrupted: until a language is ready, it keeps the previous settings. May gain values. (One of `applied`, `in_progress`, `failed`) |
| `updated_at` | string (date-time) or null | yes | Last change; null while never changed. |
| `zero_tap_terms_accepted` | boolean | yes | Whether your Business accepted Meta's zero-tap terms. |
| `zero_tap_terms_accepted_at` | string (date-time) or null | yes | When they were accepted; null when not. |

