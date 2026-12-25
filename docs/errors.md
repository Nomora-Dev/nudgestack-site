# Error catalogue

<!-- Generated from internal/platform/apperr registry. Do not edit; run `make generate`. -->

Every error response is RFC 9457 `application/problem+json` with a stable `code`. Match on `code`, never on `title` or `detail` text. Codes are never removed or renamed within an API version.

## Kinds

| Kind | Meaning |
|---|---|
| `validation` | Request is invalid; fix input before retrying. |
| `authentication` | Credentials missing or invalid. |
| `authorization` | Credentials valid but action not permitted. |
| `not_found` | Resource or route does not exist. |
| `conflict` | Current state does not allow the action. |
| `limit` | Size, rate or quota exceeded. |
| `upstream` | A dependency (e.g. Meta) failed; retry may succeed. |
| `unavailable` | Temporarily unavailable; retry with backoff. |
| `internal` | Unexpected server error; report the request_id. |

## Codes

| Code | HTTP | Kind | Title | Description |
|---|---|---|---|---|
| `access_token_not_accepted` | 401 | `authentication` | Access token not accepted here | OAuth access tokens work only at the MCP server (`/mcp`). Call the REST API with an API key: `Authorization: Bearer ns_live_...`. |
| `account_ambiguous` | 409 | `conflict` | Account ambiguous | More than one NudgeStack account uses this email address, so a password cannot be attached automatically. Sign in with Google, or contact NudgeStack support. |
| `ambiguous_credentials` | 400 | `validation` | Ambiguous credentials | The request carries both a session cookie and an Authorization header. Send exactly one: API clients use the Bearer API key, browsers the session cookie. |
| `api_key_limit_reached` | 409 | `limit` | API key limit reached | The Business has the maximum number of active API keys. Revoke unused keys first. |
| `api_key_not_found` | 404 | `not_found` | API key not found | No API key with this ID exists in your Business. |
| `approval_execution_gave_up` | 503 | `unavailable` | Approved request could not run | The approved action kept failing for a temporary reason and was given up. Nothing more will happen; ask for it again if it is still needed. |
| `approval_request_limit_reached` | 409 | `limit` | Too many requests waiting for approval | This API key already has the maximum number of requests waiting for a person to approve. Nothing was done. Wait until a person approves or rejects them in the portal (GET /v1/approval-requests?status=pending lists them), then retry. |
| `approval_request_not_found` | 404 | `not_found` | Approval request not found | No approval request with this ID exists in your Business (an API key sees only the requests it made). |
| `approval_request_not_pending` | 409 | `conflict` | Approval request already decided | The request is no longer waiting: it was approved, rejected or has expired. Read it to see its status and result. |
| `approved_amount_changed` | 409 | `conflict` | Amount changed since approval | The amount is no longer the one a person approved, so nothing happened. Ask for approval again. |
| `arrival_not_found` | 404 | `not_found` | Arrival not found | No arrival with this ID exists in your Business, or it was deleted (retention period or erasure). |
| `audience_grew` | 409 | `conflict` | Audience grew since the approval | The campaign would now reach clearly more customers than the person approved, so nothing was sent. Send the request again: the person sees the new number. |
| `audience_ref_not_found` | 422 | `validation` | Segment or tag not found | The audience names a contact segment or tag that does not exist in your Business. The error lists which; GET /v1/contact-segments and GET /v1/contact-tags list them. |
| `auth_busy` | 503 | `unavailable` | Sign-in busy | Too many password sign-ins are being processed right now. Retry in a few seconds. |
| `authentication_required` | 401 | `authentication` | Authentication required | The request has no valid credentials, or the session has expired or was revoked. Log in again (portal) or send `Authorization: Bearer <API key>`. |
| `auto_reply_rule_exists` | 409 | `conflict` | Auto-reply rule exists | This Sender already has a rule of this kind (one welcome and one away rule per Sender); update that rule instead. |
| `auto_reply_rule_limit_reached` | 409 | `limit` | Too many keyword rules | This Sender has the most keyword rules allowed; delete or combine rules first. |
| `auto_reply_rule_not_found` | 404 | `not_found` | Auto-reply rule not found | No auto-reply rule with this ID exists in your Business. |
| `billing_autopay_unavailable` | 409 | `conflict` | Autopay not available | Autopay pays the renewals of a paid plan within the autopay limit (autopay_periods in GET /v1/plans). Dearer renewals are paid one at a time. Buy a plan with POST /v1/billing/charges, or resume your renewal with PUT /v1/billing/renewal. |
| `billing_change_at_renewal` | 409 | `conflict` | Change at renewal | Only a move to a plan with a higher full price is paid now. Move to a lower price at renewal with PUT /v1/billing/renewal. |
| `billing_change_now` | 409 | `conflict` | Paid and started now | A move to a plan with a higher full price is not booked: it starts as soon as it is paid. Pay with POST /v1/billing/charges (GET /v1/billing/quote prices it). |
| `billing_charge_not_found` | 404 | `not_found` | Charge not found | No charge with this ID belongs to your Business. |
| `billing_custom_plan` | 409 | `conflict` | Custom plan | Your Business is on a Custom plan, set up with NudgeStack: talk to NudgeStack to change it. |
| `billing_document_not_found` | 404 | `not_found` | Billing document not found | No invoice or credit note with this ID belongs to your Business. |
| `billing_mandate_not_found` | 404 | `not_found` | Mandate not found | No mandate with this ID belongs to your Business. |
| `billing_next_period_paid` | 409 | `conflict` | Next period paid | Your next period is paid already. Change what follows once it starts (renews_at in GET /v1/billing/renewal), or move to a dearer plan now with POST /v1/billing/charges. |
| `billing_not_renewable` | 409 | `conflict` | Nothing renews | Your Business has no paid plan: buy one with POST /v1/billing/charges instead. |
| `billing_payment_in_progress` | 409 | `conflict` | Payment in progress | A renewal payment is in progress with your bank. Try again once it completes (GET /v1/billing/renewal shows its state). |
| `billing_plan_too_small` | 409 | `conflict` | Plan too small | You have more WhatsApp numbers or members than this plan allows. Remove some first. |
| `billing_profile_not_found` | 404 | `not_found` | No billing details | Your Business has no billing details yet. Set them with PUT /v1/billing/profile (the legal name and address printed on your invoices). |
| `billing_profile_required` | 409 | `conflict` | Billing details needed | Set your billing details (PUT /v1/billing/profile) before paying: every payment gets an invoice made out to them. |
| `billing_renewal_cancelled` | 409 | `conflict` | Plan cancelled | Your plan is cancelled and ends at the end of its period. Resume it first with PUT /v1/billing/renewal (renews true). |
| `billing_renewal_not_due` | 409 | `conflict` | Renewal not payable now | This renewal cannot be paid now: it is paid already, or it opens closer to the renewal date (GET /v1/billing/renewal shows pay_from). |
| `billing_renews_automatically` | 409 | `conflict` | Renews by autopay | Autopay pays this renewal on the renewal date: nothing to pay now. GET /v1/billing/renewal shows the date and amount. |
| `billing_state_changed` | 409 | `conflict` | Plan changed meanwhile | Your plan or payments changed while this request ran. Read your plan again and retry. |
| `block_not_allowed` | 409 | `conflict` | Block not allowed now | WhatsApp lets you block or unblock a customer only within 24 hours of their newest message. |
| `business_not_found` | 404 | `not_found` | Business not found | No Business with this ID exists. |
| `business_required` | 409 | `conflict` | Business required | The operation needs a Business, but the user has none: create one (`POST /v1/businesses`) or accept an invitation. |
| `campaign_changed` | 409 | `conflict` | Campaign changed since the approval was asked | The draft was edited after approval was asked, so the person approved an older version. Send the request again. |
| `campaign_not_found` | 404 | `not_found` | Campaign not found | No campaign with this ID exists in your Business, or it was deleted after the retention period. |
| `campaign_not_modifiable` | 409 | `conflict` | Campaign cannot be changed | The campaign's status does not allow this action (for example, it is completed or cancelled). GET /v1/campaigns/{campaign_id} shows its status. |
| `campaign_test_not_available` | 409 | `conflict` | Test send not available | Buy-now campaigns cannot be tested: each message creates a real payment request. Send one message with POST /v1/messages instead. |
| `campaign_too_large` | 422 | `limit` | Campaign too large | The campaign would have more recipients than allowed. Split the list into several campaigns. |
| `case_already_claimed` | 409 | `conflict` | Case already claimed | Another member holds this case; `detail` names them. Take it over (POST /v1/cases/{case_id}/take-over) if you need to answer. |
| `case_claimed_by_other` | 409 | `conflict` | Case held by another member | Another member holds this conversation's case, so only they can reply, release or hand it over; `detail` names them. Take it over first if you need to act. |
| `case_member_unavailable` | 422 | `validation` | Member unavailable | The member is not an active member of your Business, so the case cannot go to them. |
| `case_not_claimed` | 409 | `conflict` | Case not claimed | Only a claimed case can be handed over. Claim it first. |
| `case_not_found` | 404 | `not_found` | Case not found | No support case with this ID exists in your Business (cases go with their conversation's retention). |
| `case_note_limit_reached` | 409 | `limit` | Too many notes | This case has the maximum number of internal notes. Delete some before adding more. |
| `case_note_not_author` | 403 | `authorization` | Not your note | Only the member who wrote a note can change or delete it. |
| `case_note_not_found` | 404 | `not_found` | Note not found | No internal note with this ID exists in your Business (notes go with their case). |
| `case_resolved` | 409 | `conflict` | Case resolved | The case is resolved; a new customer message reopens it or opens a new one. |
| `catalog_access_not_granted` | 409 | `conflict` | Catalog access not granted | Your WhatsApp connection does not give NudgeStack access to your business's catalogs. Connect the catalog in WhatsApp Manager and enter its ID (PATCH /v1/senders/{sender_id}/commerce, catalog_id), or reconnect the Sender and allow catalog access. |
| `catalog_mismatch` | 409 | `conflict` | Another catalog is connected | WhatsApp connects a different catalog to this account than the one you entered; nothing changed. The detail names the connected catalog. Connect the right one in WhatsApp Manager, or leave catalog_id out: NudgeStack uses the connected one. |
| `catalog_not_connected` | 409 | `conflict` | No catalog connected | Connect a catalog to this WhatsApp account: create it in Meta Commerce Manager (or use your existing one), then in WhatsApp Manager open Catalog and connect it. One catalog serves all numbers of the account. Then read GET /v1/senders/{sender_id}/commerce again. |
| `catalog_sync_not_allowed` | 409 | `conflict` | NudgeStack cannot manage this catalog yet | WhatsApp does not let NudgeStack read or change the catalog connected to this account. If you own the catalog in another business portfolio, give NudgeStack access to it in Meta Commerce Manager (Settings, then Partners); otherwise NudgeStack's access to catalogs is still being approved by Meta. Then try again. |
| `channel_error` | 502 | `upstream` | WhatsApp did not complete the action | WhatsApp failed or refused the action; nothing changed. Try again shortly. |
| `chat_link_limit_reached` | 409 | `limit` | Too many chat links | This Sender has the most chat links allowed (WhatsApp allows 2,000 per number); delete links you no longer use. |
| `chat_link_message_in_use` | 409 | `conflict` | Message used by another link | Another live link on this Sender has the same ready-typed message (case and spacing ignored). Each link needs its own message so NudgeStack can tell which one a customer used; add a distinguishing word, e.g. the place. |
| `chat_link_not_found` | 404 | `not_found` | Chat link not found | No chat link with this ID exists in your Business. |
| `chat_link_state_conflict` | 409 | `conflict` | Not possible in the link's status | Only active links can be changed or deleted; a creating link finishes within minutes, failed and deleted links are final. |
| `chat_links_channel_access_denied` | 409 | `conflict` | WhatsApp did not allow this | WhatsApp does not let NudgeStack manage QR codes and short links for this number; create them in WhatsApp Manager instead. |
| `chat_links_channel_error` | 502 | `upstream` | WhatsApp did not complete the action | WhatsApp failed temporarily; nothing changed. Try again shortly. |
| `chat_links_channel_rejected` | 409 | `conflict` | WhatsApp rejected the request | WhatsApp refused the request (e.g. the message, or the number's limit of 2,000 links); nothing changed. Check the values, then try again. |
| `chat_links_sender_unavailable` | 409 | `conflict` | Sender unavailable | The Sender has no active WhatsApp number or its access was removed; reconnect it, then try again. |
| `commerce_channel_access_denied` | 409 | `conflict` | WhatsApp did not allow this | WhatsApp does not let NudgeStack change the shopping settings of this number; reconnect the Sender, then try again. |
| `commerce_channel_error` | 502 | `upstream` | WhatsApp did not complete the action | WhatsApp failed temporarily; read the commerce settings again, then retry if needed. |
| `commerce_channel_rejected` | 409 | `conflict` | WhatsApp rejected the request | WhatsApp refused the change; the detail has its reason. Settings already changed stay changed: read them again. |
| `commerce_sender_unavailable` | 409 | `conflict` | Sender unavailable | The Sender has no active WhatsApp number registered for the API, or its access was removed; reconnect it, then try again. |
| `commerce_unavailable_on_phone_app` | 409 | `conflict` | Products are managed in the WhatsApp Business app | This number is also used with the WhatsApp Business app, which keeps its catalog to itself: WhatsApp does not let NudgeStack send products or change shopping settings for it. Use the app, or a number connected to the API only. |
| `contact_field_choice_in_use` | 409 | `conflict` | Choice in use | Contacts still hold a choice you removed. Change their value first (saveContacts with the new choice, or null to clear it), then remove the choice. |
| `contact_field_in_import` | 409 | `conflict` | Field used by an import | A contact import still running fills this field. Delete it once the import ended. |
| `contact_field_in_segment` | 409 | `conflict` | Field used by a segment | A contact segment filters on this field; change that segment first. |
| `contact_field_key_taken` | 409 | `conflict` | Field key in use | Your Business already has a custom contact field with this key. Keys are unique; choose another. |
| `contact_field_limit_reached` | 409 | `limit` | Too many contact fields | Your Business has the maximum number of custom contact fields. Delete one you no longer use. |
| `contact_field_not_found` | 404 | `not_found` | Contact field not found | No custom contact field with this ID exists in your Business. |
| `contact_import_invalid` | 422 | `validation` | The contact file cannot be imported | The file has no data rows, a missing or unknown column, broken CSV, more than 100,000 rows, or too many bad rows. errors names the problems; fix the file and upload it again. |
| `contact_import_limit_reached` | 409 | `limit` | Too many contact imports running | Your Business has the most contact imports waiting or running at once. Wait for one to finish (getContactImport), then upload again. |
| `contact_import_not_found` | 404 | `not_found` | Contact import not found | No contact import with this ID in your Business. |
| `contact_limit_reached` | 409 | `limit` | Too many saved contacts | Your Business has the maximum number of saved contacts. Remove contacts you no longer need, or ask NudgeStack support for a higher limit. |
| `contact_not_found` | 404 | `not_found` | Contact not found | No contact with this ID exists in your Business, or it was deleted (retention period or erasure). |
| `contact_segment_in_use` | 409 | `conflict` | Segment in use | A draft or scheduled campaign sends to this segment; change or cancel that campaign first. |
| `contact_segment_limit_reached` | 409 | `limit` | Too many segments | Your Business has the most contact segments allowed; delete one you no longer use. |
| `contact_segment_name_taken` | 409 | `conflict` | Segment name in use | Another segment has this name (ignoring case). |
| `contact_segment_not_found` | 404 | `not_found` | Contact segment not found | No contact segment with this ID in your Business. |
| `contact_tag_in_campaign` | 409 | `conflict` | Tag used by a campaign | A draft, scheduled or paused campaign targets this tag and has not started yet. Change or cancel the campaign first. |
| `contact_tag_in_segment` | 409 | `conflict` | Tag used by a segment | A contact segment filters on this tag; change that segment first. |
| `contact_tag_limit_reached` | 409 | `limit` | Too many tags | Your Business has the maximum number of tags, or a contact would have more tags than allowed. Delete unused tags (deleteContactTag) or remove tags from the contact. |
| `contact_tag_not_found` | 404 | `not_found` | Tag not found | No tag with this ID exists in your Business. |
| `conversation_blocked` | 409 | `conflict` | Customer blocked | You blocked this customer, so you cannot message them. Unblock them first (POST /v1/conversations/{conversation_id}/unblock). |
| `conversation_message_not_found` | 404 | `not_found` | Conversation message not found | No message with this ID exists in this conversation, or it was deleted after the retention period. |
| `conversation_not_found` | 404 | `not_found` | Conversation not found | No conversation with this ID exists in your Business, or it was deleted after its messages passed the retention period. |
| `conversation_sender_unavailable` | 409 | `conflict` | Sender unavailable | The conversation's Sender is disconnected or its access was removed; reconnect it, then try again. |
| `conversation_window_closed` | 409 | `conflict` | Reply window closed | More than 24 hours passed since the customer's newest message, so WhatsApp allows only approved templates. Send one in this conversation (type template); the customer's next message reopens the window. |
| `conversion_access_required` | 409 | `conflict` | Conversions access required | The channel refused access. Check the Conversions API permissions and reconnect the Sender. |
| `conversion_click_required` | 409 | `conflict` | Ad click required | This conversation has no retained ad click at or before the event time. |
| `conversion_event_key_conflict` | 409 | `conflict` | Conversion key is already in use | Use the same conversion details for a repeated key or use a new key for a different event. |
| `conversion_not_found` | 404 | `not_found` | Conversion not found | No conversion report with this ID exists in your Business. |
| `conversion_payment_not_paid` | 409 | `conflict` | Payment is not reportable | Use a confirmed, retained payment request. |
| `conversion_sender_unavailable` | 409 | `conflict` | Sender unavailable for conversions | Connect or reconnect this Sender to its Messaging account. |
| `conversion_setup_failed` | 502 | `upstream` | Conversions setup failed | The channel did not confirm the dataset. Try connecting again. |
| `conversions_not_connected` | 409 | `conflict` | Conversions not connected | Connect Conversions API for the Sender before reporting events or turning on automatic reporting. |
| `credit_exceeds_invoice` | 409 | `conflict` | Credit exceeds the invoice | Credit notes against one invoice cannot add up to more than its taxable value. |
| `email_delivery_failed` | 502 | `upstream` | Email not sent | The email could not be sent. Check the address and request the link again shortly. |
| `email_link_invalid` | 400 | `validation` | Email link invalid | The email link expired, was already used, or was copied incompletely. Request a new link. |
| `email_not_verified` | 403 | `authorization` | Email not verified | The Google account's email address is not verified. Verify it with Google, then log in again. |
| `erase_business_not_found` | 404 | `not_found` | Business not found | No Business with this ID exists. |
| `erase_user_has_business` | 409 | `conflict` | User still belongs to a Business | Remove the user from the Business first. If they are its only member, erase the Business: that closes their account too. |
| `erase_user_not_found` | 404 | `not_found` | User not found | No user with this ID exists. |
| `event_not_found` | 404 | `not_found` | Event not found | No Event with this ID exists in your Business, or it was deleted after the retention period. |
| `file_mismatch` | 422 | `validation` | File differs from its declaration | The bytes received do not have the declared size or SHA-256. Start again from the tool call. |
| `file_target_invalid` | 404 | `not_found` | Upload address not valid | This upload address is unknown, already used or expired. Start again from the tool call. |
| `file_transfers_busy` | 503 | `unavailable` | Too many files arriving | The server is receiving as many files as it can. Try again shortly. |
| `flow_blocked_by_integrity` | 409 | `conflict` | Blocked by WhatsApp | WhatsApp's integrity checks blocked this form or account; see the account's notices in WhatsApp Manager. |
| `flow_limit_reached` | 409 | `limit` | Too many forms | This Sender has the most live forms allowed; retire (deprecate) or delete ones you no longer use. |
| `flow_live_data_locked` | 409 | `conflict` | Live data cannot be added or removed | WhatsApp fixes a form's data endpoint when it is published: live data can be added or removed only on drafts. Changing the URL of a form that has live data always works. To change it on a published form, copy the form (clone), change the copy, publish it. |
| `flow_live_data_not_set` | 409 | `conflict` | Form has no live data | The form has no live data. Set live_data.url on the form first (update the form). |
| `flow_live_data_unavailable` | 409 | `conflict` | Live data not available here | This NudgeStack installation has no public HTTPS address WhatsApp can call, so forms cannot use live data. Use the hosted service. |
| `flow_missing_at_channel` | 409 | `conflict` | WhatsApp no longer has this form | WhatsApp no longer knows this form (deleted outside NudgeStack). Create a new one. |
| `flow_name_in_use` | 409 | `conflict` | Name used by another form | Another form on this WhatsApp account has this name (case ignored); WhatsApp needs a different name for each. |
| `flow_not_found` | 404 | `not_found` | Form not found | No form with this ID exists in your Business. |
| `flow_not_sendable` | 409 | `conflict` | Form cannot be sent | The form cannot be sent in its current status (detail says why). Drafts go out only as a test (draft: true); blocked forms wait for WhatsApp to lift the block; retired, deleted or failed forms are final: send another form. |
| `flow_publish_refused` | 409 | `conflict` | WhatsApp did not publish the form | WhatsApp refused to publish the form; detail gives WhatsApp's reason (for example validation errors still open, business not verified, or message quality too low). Fix it, then publish again; flows-readiness lists account checks. |
| `flow_published_locked` | 409 | `conflict` | Published forms cannot be changed | WhatsApp does not allow changing a published form. Copy it (clone), change and publish the copy, then retire (deprecate) the old one. |
| `flow_response_not_found` | 404 | `not_found` | Form answers not found | No answers with this ID exist in your Business, or they were deleted with their conversation (retention or erasure). |
| `flow_state_conflict` | 409 | `conflict` | Not possible in the form's status | The form's status does not allow this. Drafts can be changed, published or deleted; published forms can be retired (deprecated); creating forms settle within minutes; failed, deleted and deprecated forms are final. |
| `flows_channel_access_denied` | 409 | `conflict` | WhatsApp did not allow this | WhatsApp does not let NudgeStack manage forms for this account; reconnect the Sender, then try again. |
| `flows_channel_error` | 502 | `upstream` | WhatsApp did not complete the action | WhatsApp failed temporarily. Read the form, then send the same request again if it did not take effect. |
| `flows_channel_rejected` | 409 | `conflict` | WhatsApp rejected the request | WhatsApp refused the request (detail gives its reason); nothing changed. Fix the values, then try again. |
| `flows_sender_unavailable` | 409 | `conflict` | Sender unavailable | The Sender has no active WhatsApp number or its access was removed; reconnect it, then try again. |
| `idempotency_key_invalid` | 400 | `validation` | Invalid Idempotency-Key | The Idempotency-Key header must be 1-255 visible ASCII characters (a UUID is recommended). |
| `idempotency_key_reused` | 422 | `validation` | Idempotency-Key reused | This Idempotency-Key was already used for a different request (other operation, parameters or body). Use a new key for a new request. |
| `idempotency_replay_unavailable` | 409 | `conflict` | Replay unavailable | The original request with this Idempotency-Key succeeded, but its response cannot be replayed (it contained a one-time secret or was too large). Fetch the resource instead; for API keys, revoke and create a new one if the secret was lost. |
| `idempotency_request_in_progress` | 409 | `conflict` | Request in progress | A request with this Idempotency-Key is still being processed. Retry after a short delay. |
| `identity_provider_failed` | 502 | `upstream` | Identity provider unavailable | The identity provider (Google) could not be reached or returned an error. Retry the login shortly. |
| `insufficient_scope` | 403 | `authorization` | Insufficient scope | The API key lacks the scope this operation needs; the detail names every scope that grants it. A person adds it on the API keys page (`portal_url`) or uses a key that has it. |
| `internal_error` | 500 | `internal` | Internal error | An unexpected error occurred on NudgeStack's side. Retry later; if it persists, contact support with the request_id. |
| `invalid_access_token` | 401 | `authentication` | Invalid access token | The OAuth access token is unknown, expired or revoked, or was issued for another resource. Refresh it, or connect the AI app again. |
| `invalid_api_key` | 401 | `authentication` | Invalid API key | The API key is malformed, unknown, revoked, or belongs to another environment. Create a new key in the portal. |
| `invalid_authorization_header` | 401 | `authentication` | Invalid Authorization header | The Authorization header must be `Bearer <API key>`. |
| `invalid_credentials` | 401 | `authentication` | Invalid email or password | The email or password is wrong, or this account has no password yet. Check both, or use "Forgot password" to get an email link that sets one. |
| `invalid_cursor` | 400 | `validation` | Invalid cursor | The `cursor` query parameter is not a value returned as `next_cursor` by this list endpoint. Omit it to start from the first page. |
| `invitation_already_pending` | 409 | `conflict` | Invitation already pending | This email already has a pending invitation to your Business. Revoke it first to send a new one. |
| `invitation_limit_reached` | 409 | `limit` | Invitation limit reached | The Business has the maximum number of pending invitations. Revoke some or wait for them to be accepted. |
| `invitation_not_found` | 404 | `not_found` | Invitation not found | No invitation with this ID exists for you or your Business, or it is no longer pending. |
| `invitation_not_pending` | 409 | `conflict` | Invitation not pending | The invitation was already accepted or has expired, so it can no longer change. |
| `invitee_already_member` | 409 | `conflict` | Already a member | A user with this email is already an active member of your Business. |
| `language_not_enabled` | 422 | `validation` | Language not enabled on the Sender | The Sender does not send in this language. Add it to the Sender's languages (updateSender) and wait until its status is ready, or omit language to use the Sender's default. |
| `language_not_ready` | 409 | `conflict` | Language not ready | The Sender cannot send in this language yet: its WhatsApp template is still in Meta review, or Meta refused it. See the Sender's languages[].status; retry once it is ready. |
| `last_active_member` | 409 | `conflict` | Last active member | Every Business must keep at least one active member. Invite and add another member before this one leaves or is removed. |
| `last_platform_admin` | 409 | `conflict` | Last platform admin | The last active platform admin cannot be disabled; add another first. |
| `last_sign_in_method` | 409 | `conflict` | Password needed first | Add a password before removing Google sign-in, so you can still sign in. |
| `leak_report_signature_invalid` | 401 | `authentication` | Signature invalid | The report is not signed with a current GitHub secret scanning key. |
| `login_attempt_invalid` | 400 | `validation` | Login attempt invalid | The login could not be completed: it expired, was already used, was started in another browser, or the identity provider's response was rejected. Start the login again. |
| `login_cancelled` | 400 | `validation` | Login cancelled | The identity provider reported that login was cancelled or denied. Start the login again. |
| `malformed_request` | 400 | `validation` | Malformed request | The request could not be parsed (e.g. invalid JSON). Fix the request syntax before retrying. |
| `marketing_not_enabled` | 409 | `conflict` | Marketing messages not enabled | This Sender's WhatsApp account has not accepted Meta's Marketing Messages terms, so marketing templates cannot be sent. GET /v1/senders/{sender_id} shows whatsapp.marketing_messages and where to accept them. |
| `media_unavailable` | 422 | `validation` | Media link unusable | The media link shared by all recipients cannot be used: WhatsApp would fail every message. The error says why; fix the link and send the request again. |
| `member_limit_reached` | 409 | `limit` | Member limit reached | The Business has the maximum number of active members. Remove a member first. |
| `member_not_found` | 404 | `not_found` | Member not found | No member with this ID exists in your Business. |
| `message_not_found` | 404 | `not_found` | Message not found | No message with this ID exists in your Business, or it was deleted after the retention period. |
| `message_quota_exhausted` | 429 | `limit` | Message quota used up | Your Business has used every message its plan includes this period, so NudgeStack stopped sending. Nothing was sent. Sending resumes when the period resets (Retry-After, seconds) or after you move to a larger plan. |
| `message_throttled` | 429 | `limit` | Sending too fast | Meta refused the message because the Sender is sending faster than its throughput allows. Nothing was sent; retry after the Retry-After delay. |
| `messaging_limit_exceeded` | 422 | `limit` | Above the daily messaging limit | The campaign has more customers than Meta lets this Sender's business message in 24 hours (its messaging limit). Split the list into campaigns within the limit, or raise the limit: Meta raises it after business verification and steady, high-quality sending. |
| `meta_asset_already_connected` | 409 | `conflict` | Already connected to another Business | This WhatsApp number or Messaging account is connected to another NudgeStack Business. It must be removed there first. |
| `meta_asset_not_granted` | 422 | `validation` | Meta asset not granted | The phone number or Messaging account reported by Embedded Signup was not shared with NudgeStack. Run Embedded Signup again and select the number to connect. |
| `meta_code_exchange_failed` | 422 | `validation` | Embedded Signup code rejected | Meta rejected the Embedded Signup code: it is invalid, already used or older than 5 minutes. Start a new session and run Embedded Signup again. |
| `method_not_allowed` | 405 | `not_found` | Method not allowed | The endpoint exists but does not support this HTTP method. |
| `no_audience_contacts` | 422 | `validation` | No contacts in the audience | The audience has no contacts with a phone number right now, so a campaign starting now would send nothing. Check the segments and tags (POST /v1/contact-segments/count), or schedule the campaign for later. |
| `no_ready_sender` | 409 | `conflict` | No ready Sender | This Business has no WhatsApp number ready to send codes yet. Connect a WhatsApp number, then wait until its status is ready (GET /v1/senders shows status and next step). |
| `no_valid_recipients` | 422 | `validation` | No valid recipients | None of the recipients can be sent. The error lists the problems found; fix them and send the request again. Use dry_run to check a list first. |
| `not_acceptable` | 406 | `validation` | Not acceptable | The Accept header requests a format NudgeStack cannot produce. Use application/json. |
| `oauth_authorization_request_closed` | 409 | `conflict` | Connection request already closed | This request to connect an AI app was already approved or denied, or it expired. Start connecting again from the AI app. |
| `oauth_authorization_request_not_found` | 404 | `not_found` | Connection request not found | No such request to connect an AI app exists, or it was decided by another Business. Start connecting again from the AI app. |
| `oauth_grant_limit_reached` | 409 | `limit` | Too many connected AI apps | The Business has the maximum number of connected AI apps. Revoke unused ones on the Agent access page first. |
| `oauth_grant_not_found` | 404 | `not_found` | Connected AI app not found | No AI app connection with this ID exists in your Business. |
| `onboarding_session_limit_reached` | 409 | `limit` | Too many open onboarding sessions | The Business has the maximum number of open onboarding sessions. Finish or abandon one, or wait for it to expire. |
| `onboarding_session_not_found` | 404 | `not_found` | Onboarding session not found | No WhatsApp onboarding session with this ID exists in your Business. |
| `onboarding_session_not_open` | 409 | `conflict` | Onboarding session not open | The onboarding session was already completed, abandoned, failed or expired. Start a new session and run Embedded Signup again. |
| `opt_in_not_found` | 404 | `not_found` | Opt-in not found | No opt-in with this ID exists in your Business, or it was erased with the customer's contact. |
| `order_not_cancellable` | 409 | `conflict` | Cannot cancel this order | Only a new order, or one whose payment request is open, can be cancelled: this one is paid, already cancelled or expired, or the customer is paying right now. See the detail. |
| `order_not_found` | 404 | `not_found` | Order not found | No order with this ID exists in your Business (or it was deleted after its retention period). |
| `order_not_paid` | 409 | `conflict` | The order is not paid | The customer sees an order status only after paying; this order is not paid. |
| `order_not_payable` | 409 | `conflict` | The order cannot be paid any more | Only a new order (no live payment request) of a customer that was not erased can get a payment request: this one is paid, cancelled or expired. See the detail and the order's status. |
| `order_payment_request_exists` | 409 | `conflict` | The order already has a live payment request | The order's latest payment request is still being sent, open or being paid. Wait until it ends unpaid (or cancel it), then ask again. |
| `order_price_not_supported` | 409 | `conflict` | The cart's prices cannot be charged | WhatsApp payments take INR only, with at most 2 decimals and more than 0 per item; this cart has a price that does not fit (see the detail). Ask for the amount with a plain payment request instead. |
| `order_product_names_needed` | 409 | `conflict` | Product names needed | The customer's card shows a name for each product, and NudgeStack could not read the names from your catalog (see the detail). Give them in item_names (product ID → name). |
| `origin_not_allowed` | 403 | `authorization` | Origin not allowed | State-changing requests authenticated by session cookie must come from the NudgeStack portal (Origin header). Server-side clients should use an API key instead. |
| `password_policy_violation` | 422 | `validation` | Password not accepted | The password breaks a password rule: too short or too long, a commonly used password, or containing your email address or the service name. The `fields` entry names the rule and its limits. Any characters are allowed; no symbols or digits are required. |
| `payment_amount_over_upi_limit` | 422 | `validation` | Above the UPI limit | UPI payments have a maximum amount; allow payment option web for this request (or turn off UPI only) or lower the total. |
| `payment_reference_conflict` | 409 | `conflict` | Reference already used | A different payment request already uses this reference; each payment needs its own reference. Sending the same request again returns the existing one. |
| `payment_refund_exceeds_paid` | 409 | `conflict` | Refund larger than what is left | The amount is more than what the customer paid minus refunds made or in progress (the request's amount_refundable). Refund less, or wait for refunds in progress to finish. |
| `payment_refund_not_found` | 404 | `not_found` | Refund not found | No refund with this ID exists in your Business (or it was deleted with its payment request after the retention period). |
| `payment_request_cancel_window_closed` | 409 | `conflict` | Cancel not possible now | 24 hours passed since the customer's newest message and WhatsApp did not take the cancellation (see detail). The request stays open until it expires; nothing changed. |
| `payment_request_not_cancellable` | 409 | `conflict` | Cannot cancel this payment request | Only an open payment request can be cancelled: it is being sent, the customer is paying or has paid, or it already ended. See the detail and status. |
| `payment_request_not_found` | 404 | `not_found` | Payment request not found | No payment request with this ID exists in your Business (or it was deleted after its retention period). |
| `payment_request_not_refundable` | 409 | `conflict` | Cannot refund this payment request | Only a paid payment request can be refunded; see the detail and the request's status. |
| `payment_request_order_status_not_allowed` | 409 | `conflict` | Order status change not allowed | Only a paid request has an order status, and completed is final. See the detail and the request's status. |
| `payment_setup_exists` | 409 | `conflict` | Payment setup name in use | This Sender already has a payment setup with this name; choose another name or remove the old setup. |
| `payment_setup_limit_reached` | 409 | `limit` | Too many payment setups | This Sender has the most payment setups allowed; remove one you no longer use. |
| `payment_setup_not_found` | 404 | `not_found` | Payment setup not found | No payment setup with this ID exists in your Business. |
| `payment_setup_not_ready` | 409 | `conflict` | No active payment setup | The Sender has no active payment setup to take this payment (see the detail and GET /v1/senders/{sender_id}/payments-readiness). |
| `payment_setup_state_conflict` | 409 | `conflict` | Not possible in the setup's state | The payment setup's link method or status does not allow this action; see its status and next_action. |
| `payment_signature_invalid` | 422 | `validation` | Payment confirmation invalid | The payment ID and signature do not match this checkout. Send exactly what the payment page returned. |
| `payment_template_not_ready` | 409 | `conflict` | Payment template not ready | The customer has not written in the last 24 hours, so WhatsApp needs NudgeStack's payment request template, which WhatsApp has not approved for this Sender yet (see the detail and GET /v1/senders/{sender_id}/payments-readiness). Try again once it is approved, or when the customer writes. |
| `payment_webhook_signature_invalid` | 401 | `authentication` | Invalid webhook signature | The X-Razorpay-Signature header does not match the body. |
| `payments_channel_access_denied` | 409 | `conflict` | WhatsApp did not allow this | WhatsApp does not let NudgeStack do this for your account yet; do it in WhatsApp Manager instead (see the detail). |
| `payments_channel_error` | 502 | `upstream` | WhatsApp did not complete the action | WhatsApp failed temporarily; try again shortly. |
| `payments_channel_rejected` | 409 | `conflict` | WhatsApp rejected the request | WhatsApp refused the request as invalid; nothing changed. Check the values, then try again. |
| `payments_sender_unavailable` | 409 | `conflict` | Sender unavailable | The Sender has no active WhatsApp number or its access was removed; reconnect it, then try again. |
| `payments_terms_not_accepted` | 409 | `conflict` | WhatsApp payment terms not accepted | Accept WhatsApp's payment terms in WhatsApp Manager (Account tools > Payment configurations), then try again. |
| `payments_unavailable` | 503 | `unavailable` | Payments unavailable | NudgeStack cannot take payments right now. Try again later or contact NudgeStack. |
| `permission_denied` | 403 | `authorization` | Permission denied | The authenticated caller may not perform this operation. Some operations (managing API keys, members and invitations) are available to portal users only, not to API keys. |
| `plan_member_limit_reached` | 409 | `limit` | Plan's member limit reached | Your plan allows no more members. Remove one or move to a larger plan. |
| `plan_required` | 409 | `limit` | Choose a plan to keep sending | Your Business's time on the Free plan is over and it has no paid plan, so NudgeStack stopped sending. Nothing was sent. Messages from your customers still arrive. Sending resumes as soon as you buy a plan on the Billing page. |
| `plan_sender_limit_reached` | 409 | `limit` | Plan's WhatsApp number limit reached | Your plan allows no more Senders (WhatsApp numbers). Remove one or move to a larger plan. |
| `plan_storage_limit_reached` | 409 | `limit` | Plan's storage limit reached | Files your Business stores reached your plan's storage limit. Files your customers send are still kept; older ones are deleted with your chat retention. Move to a larger plan to upload more. |
| `platform_admin_bootstrap_closed` | 409 | `conflict` | Bootstrap closed | Adding a platform admin without --actor is only allowed while no platform admin exists. |
| `platform_admin_exists` | 409 | `conflict` | Platform admin exists | A platform admin with this email already exists. |
| `platform_admin_not_found` | 404 | `not_found` | Platform admin not found | No platform admin with this email exists. |
| `platform_admin_required` | 401 | `authentication` | Platform admin required | Admin commands that change data need --actor naming an active platform admin's email. |
| `presence_limit_reached` | 429 | `limit` | Too many presence entries | Your Business has as many members viewing conversations as it allows at once. Retry once some leave (send state left when a conversation closes). |
| `product_batch_not_found` | 404 | `not_found` | Product batch not found | No product batch with this ID in your Business (batches are deleted 30 days after they end). |
| `product_batches_queued` | 429 | `limit` | Too many batches waiting for this catalog | This catalog already has the most batches NudgeStack keeps waiting; the detail names the oldest. Wait for some to finish (getProductBatch, or the product_batch Events), then send again, or put more changes in one batch. |
| `product_not_found` | 404 | `not_found` | Product not found | The catalog connected to this Sender's WhatsApp account has no product with this ID. |
| `quick_reply_limit_reached` | 409 | `limit` | Too many quick replies | Your Business has the maximum number of quick replies. Delete some before adding more. |
| `quick_reply_not_found` | 404 | `not_found` | Quick reply not found | No quick reply with this ID exists in your Business. |
| `quick_reply_shortcut_taken` | 409 | `conflict` | Shortcut already used | Another quick reply of your Business has this shortcut. Pick another one, or change that quick reply. |
| `rate_limited` | 429 | `limit` | Too many requests | Too many requests: the credential's requests-per-minute cap, or, before sign-in, too many attempts from your network address or for one email address. Nothing was done. Retry after the Retry-After header (seconds), and spread requests out. |
| `recipient_opted_out` | 409 | `conflict` | Customer stopped offers | This customer chose "Stop offers" for your Business on WhatsApp, so marketing messages are not sent to them. Utility messages still are. GET /v1/marketing-preferences?phone_number=… shows the choice; it changes only when the customer resumes. |
| `request_too_large` | 413 | `limit` | Request too large | The request body exceeds the maximum allowed size. |
| `route_not_found` | 404 | `not_found` | Route not found | No endpoint matches this path. Check the path and API version prefix (/v1). |
| `send_cap_reached` | 429 | `limit` | Daily send cap reached | The API key has used its daily send cap (verification codes, single messages, conversation replies). Nothing was sent. The cap resets at the next midnight UTC; `GET /v1/credential` shows the cap and today's count. A person sets caps when creating the key in the portal. |
| `sender_cannot_send` | 409 | `conflict` | Sender cannot send | This Sender cannot send messages right now. GET /v1/senders/{sender_id} shows its status and next step; or omit sender_id to let NudgeStack pick one. |
| `sender_limit_reached` | 409 | `limit` | Sender limit reached | The Business has the maximum number of Senders. Remove one it no longer uses first. |
| `sender_not_found` | 404 | `not_found` | Sender not found | No Sender with this ID exists in your Business. |
| `sender_not_ready` | 409 | `conflict` | Sender not ready | This Sender cannot send codes right now. Its status and next step are on GET /v1/senders/{sender_id}; or omit sender_id to use a ready Sender. |
| `sender_removed` | 409 | `conflict` | Sender removed | The Sender was removed and can no longer change. Connect the number again to create a new Sender. |
| `service_unavailable` | 503 | `unavailable` | Service unavailable | NudgeStack is temporarily unable to serve the request. Retry with backoff. |
| `sign_in_method_not_found` | 404 | `not_found` | Sign-in method not found | This account does not use that sign-in method (it may already have been removed). Reload to see the current sign-in methods. |
| `signup_link_limit_reached` | 409 | `limit` | Too many signup links | This Sender has the most signup links allowed. WhatsApp cannot delete links: reuse a paused one (change its texts, then resume it). |
| `signup_link_missing_at_channel` | 409 | `conflict` | WhatsApp no longer has this signup link | WhatsApp no longer lets NudgeStack see this signup link, so it cannot be changed. Create a new one. |
| `signup_link_name_in_use` | 409 | `conflict` | Name used by another signup link | Another signup link on this Sender has this name (case ignored); pick another. |
| `signup_link_not_found` | 404 | `not_found` | Signup link not found | No signup link with this ID exists in your Business. |
| `signup_link_state_conflict` | 409 | `conflict` | Not possible in the signup link's status | Only active or paused signup links can be changed, paused or resumed; a creating one finishes within minutes, a failed one is final. |
| `signup_links_channel_access_denied` | 409 | `conflict` | WhatsApp did not allow this | WhatsApp does not let NudgeStack manage signup links for this account; reconnect the Sender, then try again. |
| `signup_links_channel_error` | 502 | `upstream` | WhatsApp did not complete the action | WhatsApp failed temporarily; nothing changed. Try again shortly. |
| `signup_links_channel_rejected` | 409 | `conflict` | WhatsApp rejected the signup link | WhatsApp refused the signup link (e.g. a text or link it does not accept); nothing changed. Check the values, then try again. |
| `signup_links_sender_unavailable` | 409 | `conflict` | Sender unavailable | The Sender has no active WhatsApp number or its access was removed; reconnect it, then try again. |
| `signup_links_unavailable` | 409 | `conflict` | Signup links not available | WhatsApp does not offer signup links for this number (for example in its country). Nothing was created. |
| `signup_terms_not_accepted` | 409 | `conflict` | Meta's marketing messages terms not accepted | The first signup link of a WhatsApp account needs Meta's marketing messages terms (https://www.facebook.com/legal/ads-manager-marketing-messages-terms). Read them, then create the link again with accept_marketing_terms set to true. |
| `stream_limit_reached` | 429 | `limit` | Too many open streams | Your Business, or this server, has as many live streams open as it allows. Close streams you no longer read (each browser tab holds one), then retry. |
| `stream_unavailable` | 503 | `unavailable` | Live updates unavailable | This server lost its connection for live updates and is reconnecting. Retry in a few seconds; meanwhile read changes over the REST API. |
| `template_form_button_fixed` | 409 | `conflict` | Form button cannot change | A template's form button is fixed when the template is created (the template lives on that form's WhatsApp account). Keep the same form in every language, or create a new template. |
| `template_kind_fixed` | 409 | `conflict` | Template kind cannot change | A template's kind (standard, catalog, single_product, multi_product, product_carousel, buy_now, buy_now_carousel) is fixed when it is created. Keep the same kind of content, or create a new template. |
| `template_limit_reached` | 409 | `limit` | Too many templates | The Business has the maximum number of templates. Delete unused ones first. |
| `template_name_taken` | 409 | `conflict` | Template name taken | Your Business already has a template with this name. Choose another name, or edit the existing template. |
| `template_not_active` | 409 | `conflict` | Template is being deleted | The template is being deleted or was deleted; it cannot be changed. Create a new template instead. |
| `template_not_found` | 404 | `not_found` | Template not found | No template with this ID exists in your Business. |
| `template_not_paused` | 409 | `conflict` | Template not paused | No copy of this template is paused by Meta's quality checks, so there is nothing to un-pause. |
| `template_not_ready` | 409 | `conflict` | Template not ready | Meta has not approved this template in this language for any Sender that can send (or for the Sender you chose). GET /v1/templates/{template_id} shows each language's status per Sender. |
| `too_many_active_campaigns` | 409 | `limit` | Too many active campaigns | Your Business has the maximum number of scheduled, running and paused campaigns. Wait for some to finish, or cancel ones you no longer need. Contact support to raise the limit. |
| `too_many_invalid_recipients` | 422 | `validation` | Too many invalid recipients | Too many recipients in this request are invalid (wrong phone numbers, duplicates or variables), which usually means a wrong file or format. Nothing was stored. The error lists the first problems; use dry_run to see all of them. |
| `unsupported_media_type` | 415 | `validation` | Unsupported media type | The Content-Type is not supported. Send application/json. |
| `upload_already_used` | 409 | `conflict` | Upload already used | This upload was already sent in a message; upload the file again to send it once more. |
| `upload_busy` | 503 | `unavailable` | Uploads busy | The server is receiving the most files it takes at once. Retry in a few seconds. |
| `upload_content_mismatch` | 422 | `validation` | File content does not match its type | The file's first bytes do not match its declared type or extension. Send it with its real type. |
| `upload_limit_reached` | 409 | `limit` | Too many unused uploads | Your Business has the maximum number of unused uploads. Send or delete some, or wait until they expire. |
| `upload_not_found` | 404 | `not_found` | Upload not found | No upload with this ID exists for you: uploads are visible only to the member or API key that made them, and unused ones are deleted at expires_at. |
| `upload_too_large` | 413 | `limit` | File too large | The file is larger than WhatsApp accepts for its type (`detail` names the limit): images 5 MB, videos and audio 16 MB, documents 100 MB, stickers 100 KB (animated 500 KB). |
| `upload_type_not_supported` | 415 | `validation` | File type not supported | WhatsApp does not accept this type of file. Accepted: JPEG and PNG images, MP4 and 3GPP videos, AAC, AMR, MP3, M4A and OGG audio, TXT, PDF, Word, Excel and PowerPoint documents, and WebP stickers. The part's Content-Type decides, else the file extension. |
| `upstream_unavailable` | 502 | `upstream` | Upstream unavailable | A provider NudgeStack depends on (e.g. Meta) failed, timed out or is rate limiting. Nothing was changed by the failed step; retry with backoff. |
| `user_already_member` | 409 | `conflict` | User already belongs to a Business | A user can belong to one Business at a time. Leave the current Business before creating or joining another. |
| `user_not_found` | 404 | `not_found` | User not found | No user with this ID or email exists. |
| `username_change_limit_reached` | 429 | `limit` | Username changed too often | WhatsApp allows 2 username changes per number in any 14 days (10 while usernames are reserved). Deleting does not reset it. Retry-After says when the next change is possible, when known. |
| `username_channel_access_denied` | 409 | `conflict` | WhatsApp did not allow this | WhatsApp does not let NudgeStack manage the username of this number; reconnect the Sender, then try again. |
| `username_channel_error` | 502 | `upstream` | WhatsApp did not complete the action | WhatsApp failed temporarily; nothing changed that NudgeStack could confirm. Read the username again, then retry if needed. |
| `username_channel_rejected` | 409 | `conflict` | WhatsApp rejected the request | WhatsApp refused the request; nothing changed. Check the username, then try again. |
| `username_link_required` | 409 | `conflict` | Link your Facebook Page or Instagram account first | Your Facebook Page or Instagram account already uses this username. Add this WhatsApp number to it first (https://www.facebook.com/business/help/4631406400243963), then try again. |
| `username_managed_in_business_app` | 409 | `conflict` | Set the username in the WhatsApp Business app | This number is also used with the WhatsApp Business app, so its username is managed there. Changes made in the app reach NudgeStack automatically. |
| `username_not_available` | 409 | `conflict` | Username not available | WhatsApp did not accept this username: someone has it, it failed WhatsApp's checks, or it is not offered. Try another one; GET /v1/senders/{sender_id}/username-suggestions lists usernames WhatsApp holds for your business. |
| `username_not_eligible` | 409 | `conflict` | Number not eligible for a username yet | WhatsApp gives usernames only to business portfolios with a higher messaging limit (customers you can message a day). Keep messaging customers with good quality; WhatsApp raises the limit over time. |
| `username_on_other_number` | 409 | `conflict` | Username used by another of your numbers | Another WhatsApp number in your Meta business portfolio has this username. To move it to this Sender, send the request again with transfer set to true; the other number loses it. |
| `username_other_reserved` | 409 | `conflict` | Another username is reserved for this number | This number already holds a different reserved username. Set that one, or delete it first (DELETE /v1/senders/{sender_id}/username), then try again. |
| `username_sender_unavailable` | 409 | `conflict` | Sender unavailable | The Sender has no active WhatsApp number registered for the API, or its access was removed; reconnect it, then try again. |
| `validation_failed` | 422 | `validation` | Validation failed | One or more fields are invalid. See `errors[]` for each field's location and problem. |
| `verification_business_limit_reached` | 429 | `limit` | Too many codes sent | Your Business sent the most codes allowed in a period across all numbers. Wait for Retry-After. If this traffic is unexpected, your API key may be leaked: rotate it. |
| `verification_expired` | 409 | `conflict` | Verification expired | The code expired before it was checked; an expired Verification accepts no more checks or resends. Create a new Verification to send a fresh code. |
| `verification_not_found` | 404 | `not_found` | Verification not found | No Verification with this ID exists in your Business, or it was deleted after the retention period. |
| `verification_not_pending` | 409 | `conflict` | Verification not pending | The Verification is already approved, failed or canceled, so it accepts no more checks or resends. Create a new Verification. |
| `verification_phone_limit_reached` | 429 | `limit` | Too many codes to this number | Your Business sent this phone number the most codes allowed in a period. Wait for Retry-After, then try again. A person asking again and again usually did not receive the code: check the number. |
| `verification_resend_too_soon` | 429 | `limit` | Resend too soon | A code was sent moments ago. Wait until `next_resend_at` (see the Verification) before resending. |
| `verification_send_limit_reached` | 409 | `limit` | Send limit reached | The Verification has used all its sends. Create a new Verification to send another code. |
| `webhook_delivery_not_found` | 404 | `not_found` | Webhook delivery not found | No Webhook delivery with this ID exists in your Business, or it was deleted after the retention period. |
| `webhook_delivery_not_retryable` | 409 | `conflict` | Webhook delivery cannot be retried | The delivery is already queued, or has used every attempt it may have. Wait for the queued attempt, or check GET /v1/events/{id} instead. |
| `webhook_endpoint_disabled` | 409 | `conflict` | Webhook endpoint disabled | The endpoint is disabled, so nothing is sent to it. Enable it first (PATCH /v1/webhook-endpoints/{id} with status enabled). |
| `webhook_endpoint_limit_reached` | 409 | `limit` | Webhook endpoint limit reached | The Business has the maximum number of Webhook endpoints. Delete one it no longer uses, or subscribe an existing endpoint to more event types. |
| `webhook_endpoint_not_found` | 404 | `not_found` | Webhook endpoint not found | No Webhook endpoint with this ID exists in your Business, or it was deleted. |
| `webhook_signature_invalid` | 401 | `authentication` | Invalid webhook signature | The X-Hub-Signature-256 header is missing or does not match the payload. Only Meta can deliver webhooks here. |
| `webhook_verification_failed` | 403 | `authorization` | Webhook verification failed | The webhook verification request had a wrong mode or verify token. |
| `welcome_sequence_in_use_by_ad` | 409 | `conflict` | Used by an active ad | An active ad uses this welcome sequence, and WhatsApp does not allow changing or deleting it while the ad runs. In Ads Manager, pause the ad or pick another message sequence for it, then try again; or create a new sequence for your next ad. |
| `welcome_sequence_limit_reached` | 409 | `limit` | Too many welcome sequences | This Sender has the most welcome sequences allowed; delete ones no ad uses any more. |
| `welcome_sequence_missing_at_channel` | 409 | `conflict` | WhatsApp no longer has this welcome sequence | WhatsApp no longer knows this welcome sequence, so it cannot be changed. Delete it here and create a new one. |
| `welcome_sequence_name_in_use` | 409 | `conflict` | Name used by another welcome sequence | Another live welcome sequence on this Sender has this name (case ignored). Ads Manager lists sequences by name, so each needs its own. |
| `welcome_sequence_not_found` | 404 | `not_found` | Welcome sequence not found | No welcome sequence with this ID exists in your Business. |
| `welcome_sequence_state_conflict` | 409 | `conflict` | Not possible in the welcome sequence's status | Only active welcome sequences can be changed or deleted; a creating one finishes within minutes, failed and deleted ones are final. |
| `welcome_sequences_channel_access_denied` | 409 | `conflict` | WhatsApp did not allow this | WhatsApp does not let NudgeStack manage welcome sequences for this account; reconnect the Sender, then try again. |
| `welcome_sequences_channel_error` | 502 | `upstream` | WhatsApp did not complete the action | WhatsApp failed temporarily; nothing changed. Try again shortly. |
| `welcome_sequences_channel_rejected` | 409 | `conflict` | WhatsApp rejected the welcome sequence | WhatsApp refused the welcome sequence (e.g. a text it does not accept); nothing changed. Check the values, then try again. |
| `welcome_sequences_sender_unavailable` | 409 | `conflict` | Sender unavailable | The Sender has no active WhatsApp number or its access was removed; reconnect it, then try again. |
| `whatsapp_business_app_number_unsupported` | 422 | `validation` | WhatsApp number does not match the onboarding choice | Start a new session, choose how you want to connect, and select the matching number in Meta. |
| `whatsapp_reconnect_sender_not_found` | 404 | `not_found` | WhatsApp Business app Sender not found | Select a WhatsApp Business app Sender connected to this Business. |
