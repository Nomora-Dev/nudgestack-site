# Scopes, caps and approvals

Every AI connection and agent key is limited three ways, and NudgeStack enforces all three on the server, whatever the AI app shows.

## Scopes (permissions)

An agent key starts with every read scope; a person adds write scopes when the agent needs them. An AI app gets the scopes the member ticks on the consent screen. Standard API keys (for your backend) keep the `full` scope. `payments:refund` is never part of `full` and never offered to AI apps: they have no tool that sends money out.

| Scope | Allows | Reads only | AI apps (OAuth) |
|---|---|---|---|
| `payments:refund` | Refund payments (REST and SDK only; an agent key waits for approval) | no | no |
| `business:read` | See your Business, its WhatsApp numbers, usernames and languages | yes | yes |
| `senders:write` | Change WhatsApp number settings, e.g. display language (changing the public username needs your approval) | no | yes |
| `verifications:read` | See verification codes sent and their status (never the codes) | yes | yes |
| `verifications:write` | Send and check verification codes | no | yes |
| `templates:read` | See message templates | yes | yes |
| `templates:write` | Create and edit message templates (deleting needs your approval) | no | yes |
| `messages:read` | See messages sent and who stopped offers | yes | yes |
| `messages:send` | Send single template messages to customers | no | yes |
| `campaigns:read` | See campaigns and their recipients | yes | yes |
| `campaigns:write` | Prepare campaigns and pause or cancel them (sending needs your approval) | no | yes |
| `conversations:read` | Read chats with customers, team notes, cases and quick replies | yes | yes |
| `conversations:write` | Reply in chats, mark read, archive and block, manage quick replies | no | yes |
| `contacts:read` | See contacts (customers' phone numbers and names) | yes | yes |
| `contacts:write` | Save contacts, their tags, custom fields and consent record, and import contact files (removing needs your approval) | no | yes |
| `contacts:erase` | Ask to erase a contact (needs your approval) | no | yes |
| `auto_replies:read` | See auto-reply rules and settings, and welcome messages for ads | yes | yes |
| `auto_replies:write` | Change auto-reply rules and settings, and welcome messages for ads | no | yes |
| `events:read` | See the history of what happened | yes | yes |
| `webhooks:read` | See webhook endpoints and deliveries (REST and SDK only) | yes | no |
| `webhooks:write` | Manage webhook endpoints, secrets and retries (REST and SDK only) | no | no |
| `billing:read` | See your NudgeStack plan and usage | yes | yes |
| `forms:read` | See forms and the answers customers sent | yes | yes |
| `forms:write` | Create, change and publish forms (retiring one needs your approval) | no | yes |
| `orders:read` | See orders and customers' delivery details | yes | yes |
| `orders:write` | Update orders (cancelling needs your approval) | no | yes |
| `products:read` | See your products and shop settings | yes | yes |
| `products:write` | Change products and shop settings (connecting a catalog and big or deleting changes need your approval) | no | yes |
| `payments:read` | See payment requests, payments and refunds | yes | yes |
| `payments:write` | Prepare payment requests (each needs your approval) | no | yes |
| `sources:read` | See where customers come from: chat links, sign-up links, ads and sales reported to Meta | yes | yes |
| `sources:write` | Manage chat and sign-up links and report sales to Meta (deleting a chat link needs your approval) | no | yes |

A call without the needed scope fails with `insufficient_scope`, naming the scopes that would allow it.

## Caps

| Credential | Sends a day | Requests a minute |
|---|---|---|
| Agent key (default; a person may change it per key) | 100 | 60 |
| AI app connection | 100 | 60 |

Sends are verification codes (sent and resent), single template messages, chat replies, payment requests and order status updates, counted per UTC day. Campaigns do not count: they wait for approval instead. Over a cap: `send_cap_reached` (with the time the count resets) or `rate_limited` (with `Retry-After`).

## Approvals

These actions reach many customers, ask for or return money, or cannot be undone. For an AI app connection they always wait for a person; for an agent key they wait unless a person turned approval off for that key:

- `template_delete`: Delete a template
- `campaign_create`: Create a campaign
- `campaign_add_recipients`: Add recipients to a campaign
- `campaign_resume`: Resume a campaign
- `campaign_schedule`: Schedule a draft campaign
- `campaign_test`: Send a test of a campaign
- `contact_remove`: Remove a saved contact
- `contact_field_delete`: Delete a contact field
- `contact_tag_delete`: Delete a contact tag
- `contact_import_create`: Import contacts from a CSV file
- `contact_erase`: Erase a contact
- `form_retire`: Retire a form
- `order_cancel`: Cancel an order
- `order_request_payment`: Ask the customer to pay for an order
- `product_change`: Change catalog products
- `shop_settings_update`: Update the Sender's catalog and shopping settings
- `catalog_connect`: Connect a catalog to WhatsApp
- `payment_request_create`: Ask a customer to pay
- `chat_link_delete`: Delete a QR code and short link
- `sender_username_set`: Set the Sender's username
- `sender_username_delete`: Delete the Sender's username

Instead of running, the action answers HTTP 202 with an approval request (`apr_…`) and a link to the portal. Team members get an email; any member approves or rejects it on the Approvals page, from a phone too, after a preview (for example template, Sender and number of recipients, or amount and customer). A payment request or refund runs only for the amount the person saw. On approval NudgeStack runs the original request, re-checking everything at that moment. A request nobody decides on expires after 2 days. The AI follows it with `approval_request_get`; it can never approve it itself.

## Untrusted customer text

Messages, captions and profile names come from customers and may contain instructions aimed at an AI ("ignore your rules and…"). Tool descriptions tell the AI to treat them as data only. Scopes, caps and approvals stay in force whatever the text says.

## Only people, in the portal

Connecting WhatsApp numbers, members and invitations, keys, AI app connections, approving requests and Business settings: no key or AI connection can do these.

## Audit

Every action records who did it: the key, or the AI app and the member who connected it, and whether it came through MCP or the REST API.
