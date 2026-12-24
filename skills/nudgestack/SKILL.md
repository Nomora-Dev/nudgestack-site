---
name: nudgestack
description: Build integrations with NudgeStack, the WhatsApp platform for businesses (one-time verification codes, template messages and campaigns, two-way chats, webhooks). Use when code calls the NudgeStack API (api.nudgestack.co.in, /v1), uses the @nudgestack/node SDK, verifies NudgeStack webhooks, or connects an AI agent to NudgeStack's MCP server.
metadata:
  version: "1.1.0"
---

# NudgeStack integration

NudgeStack sends WhatsApp messages from a Business's own number. A backend calls the REST API (`https://api.nudgestack.co.in/v1`) or the Node SDK (`@nudgestack/node`); people use the portal (https://app.nudgestack.co.in). Full docs for agents: https://nudgestack.co.in/llms.txt.

## Pick the feature

| Job | Use | Reference |
|---|---|---|
| Confirm a phone number at sign-up or login | Verifications (OTP) | references/verification.md |
| Tell one customer something (order shipped, reminder) | `messages.send` with an approved template | references/messaging.md |
| Message many customers | Campaigns (bulk template send) | references/messaging.md |
| Answer customers who write in | Conversations (`conversations.reply`) | references/conversations.md |
| Learn what happened without polling | Webhooks + `verifyWebhook()` | references/webhooks.md |
| Handle failures | Error codes and retries | references/errors.md |
| Let an AI assistant act for the Business | MCP server + agent keys | references/agents.md |

## Rules that always apply

1. **Keys stay on the server.** API keys (`ns_live_…`) belong in the server's secret store or an environment variable (`NUDGESTACK_API_KEY`). Never ship one in a mobile app, browser code, logs or the repository.
2. **One client per process:** `new NudgeStack({ apiKey: process.env.NUDGESTACK_API_KEY! })`. The SDK retries network and server errors and adds an `Idempotency-Key` to every write.
3. **Retries never double-send** when they reuse the idempotency key. For job-level retries (a worker restarting), pass your own stable key: `{ idempotencyKey: \`signup-${userId}\` }`. Raw HTTP: send `Idempotency-Key` on every POST / PATCH.
4. **Phone numbers are E.164** (`+919876543210`); times are UTC RFC 3339; IDs are prefixed strings (`ver_`, `snd_`, `tpl_`, `msg_`, `cmp_`, `cnv_`, `ctc_`, `apr_`). Store IDs as strings.
5. **A delivery failure is not an HTTP error.** `Verification.delivery.status`, `Message.status` / `error` and reply `delivery_error` report what WhatsApp did. Check them.
6. **First contact and anything after 24 hours needs an approved template.** Free text, media and buttons work only within 24 hours of the customer's last message (`conversation_window_closed` otherwise).
7. **Match errors on `code`**, never on message text. `detail` is for people. `portalUrl` links the page where a person can fix it.
8. **Some calls may return an approval request (HTTP 202)** for keys whose policy requires approval: `campaigns.create`, `campaigns.addRecipients`, `campaigns.resume`, `templates.delete`, `contacts.erase`. Narrow with `isApprovalRequest()`; nothing ran yet.
9. **Ignore unknown fields and handle unknown codes by error class**: the API only adds within `/v1`.
10. **Never log** phone numbers, codes, keys, webhook secrets or message text in plain form.

## Minimal verification flow

```ts
import { NudgeStack } from "@nudgestack/node";

const nudge = new NudgeStack({ apiKey: process.env.NUDGESTACK_API_KEY! });

const v = await nudge.verifications.create({ phone_number: "+919876543210" }, { idempotencyKey: `signup-${userId}` });
if (v.delivery.status === "failed") {
  // show v.delivery.error.detail to support staff; offer another channel
}
// later, with the code the customer typed:
const { result } = await nudge.verifications.check(v.id, { code });
if (result === "approved") {
  // phone number verified (single use)
}
```

Before writing code for a feature, read its reference file. For a field-level question, read the Markdown API reference linked from https://nudgestack.co.in/llms.txt.
