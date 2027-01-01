# AITU Library data model

## Entity relationship diagram (ERD)
A book describes an edition; copies are physical items. Members borrow copies through loans and reserve books through reservations.

```mermaid
erDiagram
BOOKS ||--o{ COPIES : contains
MEMBERS ||--|| CONTACT_INFO : has
MEMBERS ||--o{ LOANS : borrows
COPIES ||--o{ LOANS : has_history
MEMBERS ||--o{ RESERVATIONS : makes
BOOKS ||--o{ RESERVATIONS : receives
BOOKS {
    int bookId PK
    string title
    string author
    string isbn
    string category
    int publicationYear
}
COPIES {
    int copyId PK
    string barcode
    string status
    string shelf
}
MEMBERS {
    int memberId PK
    string fullName
    string studentId
    string group
    string status
}
CONTACT_INFO {
    string email
    string phone
}
LOANS {
    int loanId PK
    date loanDate
    date dueDate
    date returnDate
    string status
}
RESERVATIONS {
    int reservationId PK
    date createdAt
    string status
}
```

## Collection relationship diagram (CRD)
Arrows follow references from a source document to the target collection's `_id`. Contact is embedded in members; `bookTitle` in loans is an extended reference.

```mermaid
classDiagram
class books {
    Int32 _id
    String title
    String author
    String isbn
    String category
    Int32 publicationYear
    Int32 totalCopies
    Int32 availableCopies
}
class copies {
    Int32 _id
    Int32 bookId
    String barcode
    String status
    String shelf
}
class members {
    Int32 _id
    String fullName
    String studentId
    String group
    String status
    Object contact
}
class loans {
    Int32 _id
    Int32 memberId
    Int32 copyId
    String bookTitle
    Date loanDate
    Date dueDate
    Date returnDate
    String status
}
class reservations {
    Int32 _id
    Int32 memberId
    Int32 bookId
    Date createdAt
    String status
}
copies "0..*" --> "1" books : bookId
loans "0..*" --> "1" copies : copyId
loans "0..*" --> "1" members : memberId
reservations "0..*" --> "1" books : bookId
reservations "0..*" --> "1" members : memberId
```

`members.contact` contains `email` and `phone`. `loans.returnDate` may be null. `books.totalCopies` and `books.availableCopies` are computed values.