# Part 1 — ER Diagram Design Notes

Notation: Silberschatz (textbook) style. Attributes listed inside entity rectangles;
underline = primary key / discriminator; `{ }` = multivalued; indented = components of
composite attribute. Arrow on relationship edge = "one" side; plain line = "many";
double line = total participation; double rectangle/diamond = weak entity /
identifying relationship.

## Entity sets

| Entity | Key | Notes |
|---|---|---|
| Airport | name | city, country, airport_type ∈ {domestic, international, both} |
| Airline | name | |
| Airplane (weak) | airplane_id (discriminator) + Airline.name | identified via `owns` |
| Flight (weak) | flight_number + departure_datetime (discriminator) + Airline.name | identified via `operates`; status ∈ {on-time, delayed, canceled} |
| Customer | email | address is composite (building_number, street, city, state) |
| Airline_Staff | username | phone_number multivalued; exactly one email |
| Ticket | ticket_id (system-wide unique) | sold_price, card info (no CVV), purchase_datetime |

## Relationship sets

| Relationship | Entities | Cardinality | Participation |
|---|---|---|---|
| owns (identifying) | Airline – Airplane | 1 : N | Airplane total |
| operates (identifying) | Airline – Flight | 1 : N | Flight total |
| works_for | Airline – Airline_Staff | 1 : N | Staff total (works for exactly one airline) |
| uses | Airplane – Flight | 1 : N | Flight total (every flight has an airplane) |
| departs_from | Airport – Flight | 1 : N | Flight total |
| arrives_at | Airport – Flight | 1 : N | Flight total |
| for | Flight – Ticket | 1 : N | Ticket total |
| purchases | Customer – Ticket | 1 : N | Ticket **partial** — a cancelled ticket has no owner and returns to the pool (Part 3 use case "Cancel Trip") |
| rates | Customer – Flight | M : N | partial both sides; descriptive attributes rating, comment |

## Design decisions

- **Airplane and Flight are weak.** Spec: airplane id unique "within that airline";
  flight identified by flight number + departure datetime "within that airline".
  Both need Airline.name to be unique → weak entities with identifying relationships.
- **Ticket is a strong entity, not a relationship.** It has its own system-wide
  unique ticket_id, and one customer may hold several tickets for the same flight
  (so Customer–Flight as a relationship would not be enough).
- **Payment info stays on Ticket**, as the spec lists it among ticket attributes.
- **Rating is a relationship** (Customer rates Flight) with descriptive attributes
  rather than an entity, because it has no identity of its own beyond the pair.
- **No ternary relationships or aggregation needed.** The `uses` relationship between
  Airplane and Flight is sufficient since Airline is already implied by both weak
  entities (and must match — enforced at implementation time).
- Flight `status` kept as an attribute (on-time / delayed / canceled), set by staff.
- Two separate relationships to Airport (`departs_from`, `arrives_at`) rather than
  one, since each flight has exactly one of each with distinct roles.

## Files

- `er.dot` — Graphviz source
- `er.pdf` — submit this to Gradescope
- `er.png` — preview
