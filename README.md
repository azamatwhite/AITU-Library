# AITU-Library

## Assignment 3 — Data Modeling: How to Think in Documents

### Project Information

- Topic 14 — Library Management System
- Group — SE-2534

### Team Members

- Azamat Zhiyembetov
- Azhar Kalymbet

### Project Description

AITU Library is a library management system designed
to help students search for books, check availability,
borrow and return physical copies, and make reservations.

The database model uses MongoDB document-based storage
with a combination of embedding and referencing.

### Collections

| Collection | Description |
|---|---|
| books | General information about books |
| copies | Physical copies of books |
| members | Library members |
| loans | Borrowing and returning records |
| reservations | Book reservations |

### Design Patterns

- Computed Pattern
- Extended Reference Pattern

### Repository Structure

- data/samples/ — Sample JSON documents.
- docs/a3/ — ERD and CRD diagrams.

## Midterm integration candidate

This candidate uses the submitted Assignment 3 report and the original Midterm brief. Instructor feedback has not been received. The synthetic dataset is generated from scratch and is independent of the Assignment 3 samples. Use a fresh test database on an existing MongoDB replica set or Atlas cluster. Checkout, return, inventory intake and title corrections use transactions.

### Rebuild from an empty database

Tested with MongoDB 9.0.9, mongosh 2.14.4, MongoDB Database Tools 100.16.1, Node.js 26.15.0 and the Node.js MongoDB driver 7.10.0. Make the driver declared in `app/package.json` available to Node. In the local verification, Node used an already installed driver through `NODE_PATH`.

From the repository root, set `MONGODB_URI` to an empty test database, including the database name and replica set connection options. The value in `.env.example` is a placeholder. Run commands in order.

```sh
mongosh "$MONGODB_URI" --file schema/create_collections.js
node data/generate_data.js
for collection in books copies members loans; do
  mongoimport --uri "$MONGODB_URI" --collection "$collection" \
    --file "data/generated/$collection.json" --jsonArray --stopOnError
done
mongosh "$MONGODB_URI" --file data/import_reservations.js
mongosh "$MONGODB_URI" --file data/check_references.js
```

The generator writes canonical Extended JSON to `data/generated/`. Use a different empty test database for a second rebuild.

### Run the workload and driver

The following IDs are for a fresh generated dataset. Q03 checks out the lowest-ID available copy of book 1, which is copy 1 on a fresh rebuild.

```sh
TITLE_QUERY='Database Design|Networks' CATEGORIES='Databases|Networks' EXCLUDE_CATEGORY=Networks EXCLUDE_TITLES='Workbook|Handbook' mongosh "$MONGODB_URI" --file queries/midterm/q01_search_books.js
BOOK_ID=1 mongosh "$MONGODB_URI" --file queries/midterm/q02_availability.js
BOOK_ID=1 MEMBER_ID=1 LOAN_ID=9001 mongosh "$MONGODB_URI" --file queries/midterm/q03_borrow_book.js
MEMBER_ID=1 UPCOMING_ONLY=1 mongosh "$MONGODB_URI" --file queries/midterm/q05_active_loans.js
COPY_ID=1 mongosh "$MONGODB_URI" --file queries/midterm/q04_return_book.js
BOOK_ID=1 MEMBER_ID=1 RESERVATION_ID=901 mongosh "$MONGODB_URI" --file queries/midterm/q06_reservation.js
MEMBER_ID=1 mongosh "$MONGODB_URI" --file queries/midterm/q07_loan_history.js
BOOK_ID=121 NEW_BOOK='{"title":"Reproducible Data Imports","author":"Alex Example","isbn":"9780009999999","category":"Databases","publicationYear":2026}' COPY_BATCH='[{"_id":1001,"barcode":"AITU-001001","shelf":"D-121"},{"_id":1002,"barcode":"AITU-001002","shelf":"D-121"}]' mongosh "$MONGODB_URI" --file queries/midterm/q08_add_copies.js
AS_OF='2027-01-01T00:00:00Z' mongosh "$MONGODB_URI" --file queries/midterm/q09_overdue.js
MEMBER_ID=1 NEW_EMAIL='updated@example.org' NEW_PHONE='+70000000421' mongosh "$MONGODB_URI" --file queries/midterm/q10_update_member_profile.js
TITLE_QUERY='Database Design Foundations' BOOK_ID=1 MEMBER_ID=2 RESERVATION_ID=902 node app/index.js
mongosh "$MONGODB_URI" --file data/check_references.js
```

To exercise the embedded contact filter, set `CONTACT_EMAIL` when running Q09. For an explicit correction of a title recorded incorrectly, run:

```sh
BOOK_ID=1 EXPECTED_TITLE='Database Design Foundations' NEW_TITLE='Database Design Fundamentals' mongosh "$MONGODB_URI" --file queries/support/correct_book_title.js
```

The correction updates the selected catalogue title and its loan snapshots that contain the corrected text in one transaction. Previous titles that were valid at checkout remain historical snapshots. A failed loan update rolls back the catalogue change.

### Team integration decisions

Assignment 3 O10 is the member profile update. The Midterm also requires a deletion tied to the workload. `queries/support/withdraw_pending_reservation.js` is a tested candidate extension of O6 for withdrawn pending requests, restricted by reservation ID, member ID and status. Agree whether this is the intended operation and add it to the team's workload before counting it toward the Midterm CRUD requirement.

The proposed checkout diagram uses the same operation order as this candidate Q03. Compare it with the version selected for the shared repository. Rebuild the team's chosen final dataset in an empty database, run the reference checks, and capture the actual query outputs for the team report. The earlier Assignment 3 sample says five total and two available copies for Clean Code, while the sample copies file contains two total and one available. The generated candidate derives counts from its own copies.
