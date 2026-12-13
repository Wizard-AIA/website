# Connectors & Data

Wizard works on tables you upload or pull in from a connection, and on reference documents that explain them.

---

## 1. Files you can upload

| Format | Extensions | Notes |
|---|---|---|
| **CSV / TSV** | `.csv`, `.tsv`, `.txt`, `.data` | Encoding (UTF-8, UTF-16, cp1252, Latin-1) and delimiter (`,` `;` tab `|`) are detected. |
| **Excel** | `.xlsx`, `.xls`, `.xlsm` | |
| **JSON / NDJSON** | `.json`, `.jsonl`, `.ndjson` | |
| **Parquet** | `.parquet`, `.pq` | |
| **Feather** | `.feather`, `.ft` | |

Each table is available to the generated code by name, for example `tables["orders"]`, and the code can open an upload by its own file name. A file that parses but has no rows is refused with a clear message.

---

## 2. Connections

A connection is read on Wizard's side and stored as a snapshot table, exactly like an upload. Generated code never holds the connection and never opens a socket, so the sandbox's network rules keep meaning what they say.

| Connector | Reaches | Driver |
|---|---|---|
| **SQL database** | Any engine SQLAlchemy has a dialect for: PostgreSQL, MySQL, SQL Server, Snowflake, SQLite and others | `SQLAlchemy` plus the dialect's own driver package |
| **S3-compatible storage** | Amazon S3, MinIO, Cloudflare R2 and other S3-compatible stores. CSV, TSV, JSON, Parquet and Feather objects are read as tables | `boto3` |
| **MongoDB** | MongoDB collections | `pymongo` |

Which engines an install can reach depends on which drivers are installed. When a driver is missing, Wizard names the package to install.

**Row limit.** A query is bounded by `CONNECTOR_MAX_ROWS` (default 1,000,000). When a result is truncated, the table's profile says so and records the original row count.

**Credentials.** A saved connection stores a reference to its secret, never the secret itself, in an owner-only file. An exported script looks the connection up by name at run time instead of embedding it.

### Consent and write-back

Saving a connection reaches nothing. **Opening** one is gated by your permission profile under the `db_connect` category.

Writing back to a database needs three separate locks, and no permission profile can skip the last one:

1. Read-only turned off for that connection, confirmed by typing its name.
2. The `db_write` category not set to deny.
3. A grant for that exact `connection:table` pair. Approving `staging.results` does not approve `prod.orders`.

---

## 3. Reference documents

Attach the documents that explain your data, such as a data dictionary, a metrics definition or a policy, alongside the tables:

- **Formats:** PDF, Word (`.docx`), Markdown, plain text, reStructuredText and HTML.
- **How they are used:** when a question depends on what a column, an acronym or a business rule means, the manager consults the documents mid-investigation, and each retrieved passage is shown as a source with its location in the document.
- **Retrieval:** semantic search and word-overlap matching, combined with reciprocal rank fusion, with optional cross-encoder reranking (`RAG_RERANK_ENABLED`). Without an embedding model, ranking falls back to keyword matching and the workspace says so.
- **Privacy:** documents are sent to a cloud model as text when one is in use. "Summaries only" covers datasets, not documents. See [Data modes & privacy](data-modes-and-privacy.md).

---

## 4. Large tables in the browser

The data grid pages through a table with `GET /api/workspace/stream-arrow`, which returns Apache Arrow IPC record batches instead of JSON. The browser parses them as they arrive, so a large table never becomes one giant JSON string in memory.
