# Admin guide

Sign in at `/login`. Staff land on `/admin`.

## Approve a company

Buyers and Suppliers lists show pending registrations. Approve only when the company details are enough to trade with. Reject with a short reason; the applicant receives it by email when email is configured.

Suppliers can upload verification documents before approval. Those files are not public.

## Catalogue

Products and categories drive the public site. A product can be unpublished. Specification rows are parameter names, such as SiO2. They do not hold a purity by themselves.

Material batches hold the values. A batch appears on the public product page only when it is marked for the website and it is not a demonstration batch. Leave the website switch off until the result is one you are willing to show.

## The trading path

1. A buyer, or the public quote form, submits a requirement. The reference looks like `LE-RFQ-2026-00001`.
2. Open the RFQ. The match list compares product, approval and unreserved stock. Grade and location differences are warnings, not hidden.
3. Assign one or more approved suppliers. They see the requirement, not other suppliers’ prices and not your margin.
4. When offers arrive, compare price, quantity and the linked listing.
5. Create the buyer quotation from one offer. The procurement price defaults to the offer. A selling price, packaging, freight, tax, Incoterm, validity and terms are required before it can be sent.
6. The buyer sees the selling side only. They can accept, reject or ask for a revision.
7. Acceptance creates a sales order. Stock is not reserved yet.
8. Issue a purchase order against the approved listing. The unreserved quantity is reserved in the same database transaction. A second purchase order for the same sales order is refused, and a quantity above available stock is refused.
9. Record a shipment. Marking it delivered reduces on-hand stock by the reserved quantity and completes the order.
10. Generate an invoice draft from the order when you want the buyer to download one. It is labelled as a draft and does not claim a tax or customs certificate.

Every one of these steps is written to the audit log.

## Stock

Inventory shows on-hand and reserved tonnes per listing. Adjust on-hand only when the physical stock changed. The adjustment cannot drop on-hand below what is already reserved.

## People and permissions

Users are staff accounts. Buyer and supplier roles stay on the registration flow so a staff account is not also a trading counterparty.

Roles and permissions can be edited. The super administrator role keeps every permission. Only a super administrator can assign that role.

## Website content

Settings holds the company name, address, phone, WhatsApp, email and an optional Google Maps embed. Blank contact fields are not invented on the contact page.

Legal pages are edited as plain text. While “legal review” stays on, every legal page tells the reader it is a draft.

Gallery captions should say when a picture is representative. Upload company photographs before removing that description.

## Reports

Reports export RFQs, orders or offers as CSV from the figures in the database. Dashboard charts use the same database. Zeros mean there are no rows, not a sample target.

## Demonstration data

If the development seed was used, dashboards say so. Do not send a demonstration quotation to a real buyer. Production seed refuses these records.
