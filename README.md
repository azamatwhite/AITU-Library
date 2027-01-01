# AITU Library

**NoSQL Midterm · Topic 14 · SE-2534**
Azamat Zhiyembetov and Azhar Kalymbet

Students search the catalogue, check stock and manage reservations. Librarians issue and receive physical copies, register books and update reader profiles.

[Report](docs/midterm/Midterm_Zhiyembetov_Kalymbet_SE2534.pdf) · [Defense slides](docs/midterm/Defense_SE2534.pdf) · [Recorded run](docs/midterm/evidence/run.txt) · [Assignment 3 diagrams](docs/a3/)

## Rebuild locally

Run the commands from the repository root in Bash. We used MongoDB Community 9.0.9, mongosh 2.14.4, mongoimport 100.16.1, Node.js 26.15.0 and MongoDB Node driver 7.10.0. Transactions need a replica set. The recorded run used an existing installation of the pinned driver via NODE_PATH. For a new machine, install the project dependency first.

```bash
npm install --prefix app --ignore-scripts
```

For a fresh local server, run the following in one terminal. This creates a new directory and binds only to localhost. Keep it open. Choose another unused port in both terminals if 37127 is busy.

```bash
DB_DIR=$(mktemp -d)
mongod --dbpath "$DB_DIR" --replSet aitu --bind_ip 127.0.0.1 --port 37127 --nounixsocket
```

In a second terminal at the repository root, initialize this new instance once. If you already have an isolated replica set, skip initialization and set MONGODB_URI to an empty test database on it. Never put credentials in Git.

```bash
mongosh 'mongodb://127.0.0.1:37127/admin?directConnection=true' --eval 'rs.initiate({_id:"aitu",members:[{_id:0,host:"127.0.0.1:37127"}]})'
export MONGODB_URI='mongodb://127.0.0.1:37127/aitu_midterm?replicaSet=aitu'
mongosh "$MONGODB_URI" --eval 'db.hello().isWritablePrimary'
```

Wait for true. Run the following blocks once, in order. Stop on any unexpected error. For another clean run, choose a new empty database. Ctrl+C stops the local server in the first terminal.

## Schema and import

```bash
mongosh "$MONGODB_URI" --file schema/create_collections.js
node data/generate_data.js
for collection in books copies members loans; do
  mongoimport --uri "$MONGODB_URI" --collection "$collection" \
    --file "data/generated/$collection.json" --jsonArray --stopOnError
done
mongosh "$MONGODB_URI" --file data/import_reservations.js
mongosh "$MONGODB_URI" --file schema/check_validation.js
mongosh "$MONGODB_URI" --file data/check_references.js
```

All five validators are in schema/create_collections.js. Do not run the older Assignment 3 validators or import data/samples. The generator writes Extended JSON to data/generated. The negative test intentionally triggers error 121 for availableCopies = -3 and checks that the invalid document was rejected.

## Workload and driver

Use a clean shell without leftover query parameters. Check availability again after borrowing and returning. Q05 runs before the return. Q07 runs for readers 1 and 21. Q09 first returns up to 20 rows and then filters by embedded email. Q06 supports both creating and withdrawing a reservation. Requests are allowed while stock is available and do not change stock.

```bash
TITLE_QUERY='Database Design|Networks' CATEGORIES='Databases|Networks' EXCLUDE_CATEGORY=Networks EXCLUDE_TITLES='Workbook|Handbook' mongosh "$MONGODB_URI" --file queries/midterm/q01_search_books.js
BOOK_ID=1 mongosh "$MONGODB_URI" --file queries/midterm/q02_availability.js
BOOK_ID=1 MEMBER_ID=1 LOAN_ID=9001 mongosh "$MONGODB_URI" --file queries/midterm/q03_borrow_book.js
BOOK_ID=1 mongosh "$MONGODB_URI" --file queries/midterm/q02_availability.js
MEMBER_ID=1 UPCOMING_ONLY=1 mongosh "$MONGODB_URI" --file queries/midterm/q05_active_loans.js
COPY_ID=1 mongosh "$MONGODB_URI" --file queries/midterm/q04_return_book.js
BOOK_ID=1 mongosh "$MONGODB_URI" --file queries/midterm/q02_availability.js
ACTION=reserve BOOK_ID=1 MEMBER_ID=1 RESERVATION_ID=901 mongosh "$MONGODB_URI" --file queries/midterm/q06_reservation.js
MEMBER_ID=1 mongosh "$MONGODB_URI" --file queries/midterm/q07_loan_history.js
MEMBER_ID=21 mongosh "$MONGODB_URI" --file queries/midterm/q07_loan_history.js
BOOK_ID=121 NEW_BOOK='{"title":"Reproducible Data Imports","author":"Alex Example","isbn":"9780009999999","category":"Databases","publicationYear":2026}' COPY_BATCH='[{"_id":1001,"barcode":"AITU-001001","shelf":"D-121"},{"_id":1002,"barcode":"AITU-001002","shelf":"D-121"}]' mongosh "$MONGODB_URI" --file queries/midterm/q08_add_copies.js
AS_OF='2027-01-01T00:00:00Z' mongosh "$MONGODB_URI" --file queries/midterm/q09_overdue.js
CONTACT_EMAIL=reader21@example.org AS_OF='2027-01-01T00:00:00Z' mongosh "$MONGODB_URI" --file queries/midterm/q09_overdue.js
MEMBER_ID=1 NEW_EMAIL='updated@example.org' NEW_PHONE='+70000000421' mongosh "$MONGODB_URI" --file queries/midterm/q10_update_member_profile.js
TITLE_QUERY='Database Design Foundations' BOOK_ID=1 MEMBER_ID=2 RESERVATION_ID=902 node app/index.js
ACTION=withdraw MEMBER_ID=1 RESERVATION_ID=901 mongosh "$MONGODB_URI" --file queries/midterm/q06_reservation.js
BOOK_ID=1 EXPECTED_TITLE='Database Design Foundations' NEW_TITLE='Database Design Fundamentals' mongosh "$MONGODB_URI" --file queries/support/correct_book_title.js
mongosh "$MONGODB_URI" --file data/check_references.js
```

## How to check the results

| Collection | After import | After all commands |
|---|---:|---:|
| books | 120 | 121 |
| copies | 396 | 398 |
| members | 160 | 160 |
| loans | 788 | 789 |
| reservations | 180 | 181 |

The five violation counts should be zero and stockMismatches should be empty. Book 1 goes from five available copies to four and back to five. The return keeps loan 9001. The Node.js driver creates request 902 and withdrawal removes 901. The correction updates the catalogue and 26 matching loan titles in one transaction. Loan dates depend on the system clock.

The [evidence folder](docs/midterm/evidence/) includes screenshots of the saved outputs with whitespace condensed. In run.txt, 07a is reader 1, 07 is reader 21, 09a is the unfiltered run and 09 is the filtered run. The final failure and rollback entries come from a separate fault check on the disposable server after the normal workload. A temporary unique index restricted to the proposed title “Rollback probe” caused E11000 during the loan update. The catalogue kept its prior title and zero loans kept the failed change. This index is not part of the application schema.

## Live demo

Run Q02 and Q07 from the workload block. Both are read-only. After the title correction, book 1 is named Database Design Fundamentals. For a live write demo use a new empty database and follow the sequence from the beginning.
