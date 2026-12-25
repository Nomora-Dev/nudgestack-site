# Catalog sync

NudgeStack API reference, generated from the OpenAPI document (https://nudgestack.co.in/api/openapi.yaml). Base URL `https://api.nudgestack.co.in`; send `Authorization: Bearer <API key>`. Basics (idempotency, errors, pagination): https://nudgestack.co.in/docs/overview.md. Every error code: https://nudgestack.co.in/docs/errors.md.

## List product batches

`GET /v1/product-batches` · operation `listProductBatches` · scope `products:read` · agent class R (read) · MCP tool `product_change_list`

Lists your product batches, newest first, with optional filters and cursor pagination. Your products live in the Meta catalog connected to the Sender's WhatsApp account; NudgeStack keeps no copy and reads them live (listProducts). Send changes with createProductBatch: up to 1,000 creates, updates (only the fields you give change) and deletes in one batch. NudgeStack sends each catalog's batches to Meta one at a time, oldest first, so two changes to one product land in the order you sent them; Meta saves each product or refuses it with a reason (the batch's result). NudgeStack sets no product details: every brand, price, currency, origin and importer is yours. To connect a catalog: WhatsApp Manager, Account tools, Catalog; to share a catalog you own in another business portfolio: Commerce Manager, Settings, Partners. Before Meta approves NudgeStack's access to catalogs, only catalogs in NudgeStack's own test business can be changed (catalog_sync_not_allowed).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `limit` | query | integer (int64) | no | Maximum number of items to return. (min 1; max 100) |
| `cursor` | query | string | no | Opaque cursor from a previous response's next_cursor; omit for the first page. (max length 64) |
| `sender_id` | query | string | no | Only batches for this Sender. (max length 64) |
| `status` | query | string | no | Only batches with this status. (One of `queued`, `submitted`, `processing`, `finished`, `failed`) |
| `created_after` | query | string (date-time) | no | Only batches accepted at or after this time (RFC 3339). |
| `created_before` | query | string (date-time) | no | Only batches accepted before this time (RFC 3339); must be later than created_after. |

**Response 200**: a page of [`ProductBatchView`](#productbatchview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Change catalog products

`POST /v1/product-batches` · operation `createProductBatch` · scope `products:write` · agent class A (write; may wait for a person's approval) · MCP tool `product_change`

Accepts up to 1,000 product changes (create, update, delete) for the catalog connected to the Sender's WhatsApp account, and returns the batch (queued). NudgeStack checks every item first; any invalid item refuses the whole batch with each field named. Follow it with getProductBatch or the product_batch.finished / product_batch.failed Events. Your products live in the Meta catalog connected to the Sender's WhatsApp account; NudgeStack keeps no copy and reads them live (listProducts). Send changes with createProductBatch: up to 1,000 creates, updates (only the fields you give change) and deletes in one batch. NudgeStack sends each catalog's batches to Meta one at a time, oldest first, so two changes to one product land in the order you sent them; Meta saves each product or refuses it with a reason (the batch's result). NudgeStack sets no product details: every brand, price, currency, origin and importer is yours. To connect a catalog: WhatsApp Manager, Account tools, Catalog; to share a catalog you own in another business portfolio: Commerce Manager, Settings, Partners. Before Meta approves NudgeStack's access to catalogs, only catalogs in NudgeStack's own test business can be changed (catalog_sync_not_allowed).

Error codes: `ambiguous_credentials`, `approval_request_limit_reached`, `authentication_required`, `business_required`, `catalog_not_connected`, `catalog_sync_not_allowed`, `commerce_channel_access_denied`, `commerce_channel_error`, `commerce_sender_unavailable`, `commerce_unavailable_on_phone_app`, `idempotency_key_invalid`, `idempotency_key_reused`, `idempotency_request_in_progress`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `malformed_request`, `origin_not_allowed`, `permission_denied`, `product_batches_queued`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Request body** (JSON)

| Field | Type | Required | Description |
|---|---|---|---|
| `items` | array of ProductBatchItem or null | yes | The changes, applied in order; any invalid item refuses the batch, naming each field. (min items 1; max items 1000) |
| `items[].availability` | string | no | Whether it can be bought. (One of `in_stock`, `out_of_stock`) |
| `items[].brand` | string | no | Brand. (min length 1; max length 100) |
| `items[].condition` | string | no | Condition. (One of `new`, `refurbished`, `used`) |
| `items[].description` | string | no | Description. (min length 1; max length 9999) |
| `items[].gtin` | string | no | Global trade item number (UPC, EAN, JAN, ISBN, ITF-14), digits only. |
| `items[].image_urls` | array of string or null | no | Pictures (https); the first is the main one. Replaces all pictures. (min items 1; max items 10) |
| `items[].importer_address` | ProductImporterAddress or null | no | Importer's address, for imported products. |
| `items[].importer_address.city` | string | yes | City. (min length 1; max length 200) |
| `items[].importer_address.country` | string | yes | ISO 3166-1 alpha-2 country code. |
| `items[].importer_address.postal_code` | string | no | Postal code (optional). (max length 20) |
| `items[].importer_address.region` | string | no | State or region (optional). (max length 200) |
| `items[].importer_address.street1` | string | yes | First street line. (min length 1; max length 200) |
| `items[].importer_address.street2` | string | no | Second street line (optional). (max length 200) |
| `items[].importer_name` | string | no | Importer's name, for imported products. (min length 1; max length 200) |
| `items[].item_group_id` | string | no | Groups variants (sizes, colours) of one product. (min length 1; max length 100) |
| `items[].link` | string | no | Product page (https). (max length 2000) |
| `items[].mpn` | string | no | Manufacturer part number. (min length 1; max length 100) |
| `items[].operation` | string | yes | create: a new product (title, description, price, availability, condition, link, image_urls and brand required). update: change only the fields given; the product must exist. delete: remove it (product_id only). (One of `create`, `update`, `delete`) |
| `items[].origin_country` | string | no | Country of origin (ISO 3166-1 alpha-2); Meta asks it for products sold in India. |
| `items[].price` | ProductMoney or null | no | Price. |
| `items[].price.amount` | string | yes | Amount in major units, at most the currency's minor digits (INR 2, JPY 0); above 0. (min length 1; max length 16) |
| `items[].price.currency` | string | yes | ISO 4217 currency code. Yours: NudgeStack assumes none. |
| `items[].product_id` | string | yes | Your product ID in the catalog (Meta's retailer ID, content_id); one change per product per batch. (min length 1; max length 100) |
| `items[].quantity` | integer (int64) | no | Stock Meta lets customers buy. (min 0; max 1e+06) |
| `items[].sale_period` | ProductSalePeriod or null | no | When the sale price applies; omit for always. |
| `items[].sale_period.ends_at` | string (date-time) | yes | Sale ends (RFC 3339); after starts_at. |
| `items[].sale_period.starts_at` | string (date-time) | yes | Sale starts (RFC 3339). |
| `items[].sale_price` | ProductMoney or null | no | Sale price: the price's currency, lower than the price (give the price with it when either changes). |
| `items[].sale_price.amount` | string | yes | Amount in major units, at most the currency's minor digits (INR 2, JPY 0); above 0. (min length 1; max length 16) |
| `items[].sale_price.currency` | string | yes | ISO 4217 currency code. Yours: NudgeStack assumes none. |
| `items[].status` | string | no | active: customers see it. archived: hidden, kept in the catalog. (One of `active`, `archived`) |
| `items[].title` | string | no | Product name. (min length 1; max length 200) |
| `sender_id` | string | yes | The Sender whose WhatsApp account's connected catalog is changed. (max length 64) |

Minimal example (required fields only):

```json
{
  "items": [
    {
      "operation": "update",
      "product_id": "kurta-m-blue"
    }
  ],
  "sender_id": "snd_01jdz3k5f8e9t7q2w4r6y8u0p1"
}
```

**Response 202**: [`ProductBatchView`](#productbatchview).

## Get a product batch

`GET /v1/product-batches/{product_batch_id}` · operation `getProductBatch` · scope `products:read` · agent class R (read) · MCP tool `product_change_get`

Returns a product batch: its status and, once finished, what Meta saved and refused (stored state). Your products live in the Meta catalog connected to the Sender's WhatsApp account; NudgeStack keeps no copy and reads them live (listProducts). Send changes with createProductBatch: up to 1,000 creates, updates (only the fields you give change) and deletes in one batch. NudgeStack sends each catalog's batches to Meta one at a time, oldest first, so two changes to one product land in the order you sent them; Meta saves each product or refuses it with a reason (the batch's result). NudgeStack sets no product details: every brand, price, currency, origin and importer is yours. To connect a catalog: WhatsApp Manager, Account tools, Catalog; to share a catalog you own in another business portfolio: Commerce Manager, Settings, Partners. Before Meta approves NudgeStack's access to catalogs, only catalogs in NudgeStack's own test business can be changed (catalog_sync_not_allowed).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `product_batch_not_found`, `rate_limited`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `product_batch_id` | path | string | yes | Product batch ID. (max length 64) |

**Response 200**: [`ProductBatchView`](#productbatchview).

## List catalog products

`GET /v1/senders/{sender_id}/products` · operation `listProducts` · scope `products:read` · agent class R (read) · MCP tool `catalog_product_list`

Reads a page of products live from the catalog connected to the Sender's WhatsApp account, with Meta's review of each. A change from createProductBatch shows once its batch finishes. Your products live in the Meta catalog connected to the Sender's WhatsApp account; NudgeStack keeps no copy and reads them live (listProducts). Send changes with createProductBatch: up to 1,000 creates, updates (only the fields you give change) and deletes in one batch. NudgeStack sends each catalog's batches to Meta one at a time, oldest first, so two changes to one product land in the order you sent them; Meta saves each product or refuses it with a reason (the batch's result). NudgeStack sets no product details: every brand, price, currency, origin and importer is yours. To connect a catalog: WhatsApp Manager, Account tools, Catalog; to share a catalog you own in another business portfolio: Commerce Manager, Settings, Partners. Before Meta approves NudgeStack's access to catalogs, only catalogs in NudgeStack's own test business can be changed (catalog_sync_not_allowed).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `catalog_not_connected`, `catalog_sync_not_allowed`, `commerce_channel_access_denied`, `commerce_channel_error`, `commerce_sender_unavailable`, `commerce_unavailable_on_phone_app`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `invalid_cursor`, `origin_not_allowed`, `permission_denied`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender whose WhatsApp account's connected catalog is read. (max length 64) |
| `limit` | query | integer (int64) | no | Products per page (default catalog_sync.products_page_default, at most products_page_max). (min 1; max 100) |
| `cursor` | query | string | no | next_cursor of the previous page (it works only for the same catalog). (max length 1024) |
| `product_ids` | query | string | no | Only these products: comma-separated product IDs, at most 100. (max length 10100) |

**Response 200**: a page of [`ProductView`](#productview) in `data`; pass `next_cursor` as `cursor` for the next page (empty on the last page).

## Get a catalog product

`GET /v1/senders/{sender_id}/products/{product_id}` · operation `getProduct` · scope `products:read` · agent class R (read) · MCP tool `catalog_product_get`

Reads one product live from the catalog connected to the Sender's WhatsApp account. Your products live in the Meta catalog connected to the Sender's WhatsApp account; NudgeStack keeps no copy and reads them live (listProducts). Send changes with createProductBatch: up to 1,000 creates, updates (only the fields you give change) and deletes in one batch. NudgeStack sends each catalog's batches to Meta one at a time, oldest first, so two changes to one product land in the order you sent them; Meta saves each product or refuses it with a reason (the batch's result). NudgeStack sets no product details: every brand, price, currency, origin and importer is yours. To connect a catalog: WhatsApp Manager, Account tools, Catalog; to share a catalog you own in another business portfolio: Commerce Manager, Settings, Partners. Before Meta approves NudgeStack's access to catalogs, only catalogs in NudgeStack's own test business can be changed (catalog_sync_not_allowed).

Error codes: `ambiguous_credentials`, `authentication_required`, `business_required`, `catalog_not_connected`, `catalog_sync_not_allowed`, `commerce_channel_access_denied`, `commerce_channel_error`, `commerce_sender_unavailable`, `commerce_unavailable_on_phone_app`, `insufficient_scope`, `internal_error`, `invalid_api_key`, `invalid_authorization_header`, `origin_not_allowed`, `permission_denied`, `product_not_found`, `rate_limited`, `sender_not_found`, `validation_failed`.

**Parameters**

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `sender_id` | path | string | yes | Sender whose WhatsApp account's connected catalog is read. (max length 64) |
| `product_id` | path | string | yes | Product ID (URL-encoded). (max length 400) |

**Response 200**: [`ProductView`](#productview).

## Objects

### ProductBatchView

| Field | Type | Required | Description |
|---|---|---|---|
| `catalog_id` | string | yes | The catalog it changes (connected when the batch was accepted). |
| `counts` | object | yes | The batch's items. |
| `counts.create` | integer (int32) | yes | Creates. |
| `counts.delete` | integer (int32) | yes | Deletes. |
| `counts.total` | integer (int32) | yes | All items. |
| `counts.update` | integer (int32) | yes | Updates. |
| `created_at` | string (date-time) | yes | When it was accepted (UTC). |
| `ended_at` | string (date-time) or null | yes | When it finished or failed (UTC); null before. |
| `failure_detail` | string or null | yes | More about the failure, in words; null if none. |
| `failure_reason` | string or null | yes | Failed batches: catalog_changed (another catalog was connected before it was sent; nothing written), catalog_not_connected, not_allowed (NudgeStack may not change this catalog), refused (Meta refused the whole batch), canceled_at_meta, meta_error, timed_out (not sent in catalog_sync.queue_timeout, or no outcome in processing_timeout), sender_unavailable. Null otherwise. Extensible. |
| `id` | string | yes | Product batch ID. |
| `result` | object | yes | Meta's outcome so far (counts once finished). |
| `result.errors` | array of ProductItemMessageView | yes | Meta's reasons for refused products (at most catalog_sync.result_samples). |
| `result.errors[].code` | string | yes | refused_by_meta: Meta did not save the product. warning_from_meta: saved, with Meta's warning. Extensible. |
| `result.errors[].message` | string | yes | Meta's message, as Meta wrote it. |
| `result.errors[].product_id` | string | yes | The product; empty when Meta named none. |
| `result.refused` | integer (int32) or null | yes | Products Meta refused (finished batches); null otherwise. |
| `result.refused_product_ids` | array of string | yes | The refused products Meta named. |
| `result.saved` | integer (int32) or null | yes | Products Meta saved (finished batches); null otherwise. |
| `result.warnings` | integer (int32) or null | yes | Products saved with a warning (finished batches); null otherwise. |
| `result.warnings_sample` | array of ProductItemMessageView | yes | Meta's warnings (at most catalog_sync.result_samples). |
| `result.warnings_sample[].code` | string | yes | refused_by_meta: Meta did not save the product. warning_from_meta: saved, with Meta's warning. Extensible. |
| `result.warnings_sample[].message` | string | yes | Meta's message, as Meta wrote it. |
| `result.warnings_sample[].product_id` | string | yes | The product; empty when Meta named none. |
| `sender_id` | string | yes | The Sender whose catalog it changes. |
| `status` | string | yes | queued: waiting its turn (one batch per catalog at Meta at a time). submitted: Meta took it. processing: Meta is applying it. finished: done; result says what Meta saved and refused. failed: see failure_reason. Extensible. |
| `submitted_at` | string (date-time) or null | yes | When Meta took it (UTC); null before. |
| `updated_at` | string (date-time) | yes | Last change (UTC). |

### ProductView

| Field | Type | Required | Description |
|---|---|---|---|
| `availability` | string or null | yes | Whether it can be bought. Extensible. |
| `brand` | string or null | yes | Brand. |
| `condition` | string or null | yes | Condition. Extensible. |
| `description` | string or null | yes | Description. |
| `gtin` | string or null | yes | Global trade item number. |
| `image_urls` | array of string | yes | Pictures, the main one first (Meta's copies may have other URLs). |
| `importer_address` | ProductImporterAddress or null | yes | Importer's address. |
| `importer_address.city` | string | yes | City. (min length 1; max length 200) |
| `importer_address.country` | string | yes | ISO 3166-1 alpha-2 country code. |
| `importer_address.postal_code` | string | no | Postal code (optional). (max length 20) |
| `importer_address.region` | string | no | State or region (optional). (max length 200) |
| `importer_address.street1` | string | yes | First street line. (min length 1; max length 200) |
| `importer_address.street2` | string | no | Second street line (optional). (max length 200) |
| `importer_name` | string or null | yes | Importer's name. |
| `item_group_id` | string or null | yes | Variant group. |
| `link` | string or null | yes | Product page. |
| `mpn` | string or null | yes | Manufacturer part number. |
| `origin_country` | string or null | yes | Country of origin. |
| `price` | ProductMoneyView or null | yes | Price. |
| `price.amount` | string | yes | Amount in major units. |
| `price.currency` | string | yes | ISO 4217 currency code. |
| `product_id` | string | yes | Your product ID (Meta's retailer ID). |
| `quantity` | integer (int64) or null | yes | Stock Meta lets customers buy. |
| `review_status` | string | yes | Meta's review of the product: only approved products show to customers. unknown: Meta gave no state NudgeStack knows. Extensible. |
| `sale_period` | ProductSalePeriod or null | yes | When the sale price applies. |
| `sale_period.ends_at` | string (date-time) | yes | Sale ends (RFC 3339); after starts_at. |
| `sale_period.starts_at` | string (date-time) | yes | Sale starts (RFC 3339). |
| `sale_price` | ProductMoneyView or null | yes | Sale price. |
| `sale_price.amount` | string | yes | Amount in major units. |
| `sale_price.currency` | string | yes | ISO 4217 currency code. |
| `status` | string or null | yes | active: customers see it. archived: hidden. Extensible. |
| `title` | string or null | yes | Product name. |

