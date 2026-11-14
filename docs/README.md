# Supporting documents

Course project (CS-GY 6083, Fall 2026): Part 1 and Part 2 deliverables plus the problem statement.
The running application and its schema/seed live in `../backend`, `../frontend` and `../sql`.

| File | What it is |
|---|---|
| `problem-statement.pdf` | The project spec (all three parts) |
| **Part 1: ER diagram** | |
| `part1-er-diagram/er-diagram-color.png` | ER diagram, color-coded (strong entities orange, weak entities blue). Newest version (Nov 3) |
| `part1-er-diagram/er-diagram-bw.png` | Same diagram, no coloring (earlier export, Nov 3) |
| `part1-er-diagram/design-notes.md` | Design notes: entities, relationships, cardinalities, decisions |
| `part1-er-diagram/graphviz/` | Earlier Graphviz rendering (Oct 22): `er.dot` source, `er.pdf`, `er.png` preview |
| **Part 2: relational design** | |
| `part2-relational-design/relational-schema.png` | Relational schema diagram (primary keys, foreign-key arrows) |
| `part2-relational-design/queries.sql` | The 4 required queries: (a) future flights, (b) delayed flights, (c) customers who bought tickets, (d) Jet Blue airplanes |
| `part2-relational-design/query-outputs/` | Screenshots of each query's result, `a-` to `d-` |

## Part 2 SQL lives in `../sql/`

| Part 2 deliverable | Repo file | Relation to what was submitted |
|---|---|---|
| CREATE TABLE statements | `../sql/create_tables.sql` | Same schema. Two syntax errors fixed (trailing commas before `)` in `airplane` and `ticket`) |
| INSERT statements | `../sql/insert_data.sql` | Byte-identical. This is the official seed data |
