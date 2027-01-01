// Create the corrected A3 model on an empty database.
(() => {
  if (db.getCollectionNames().length) throw new Error("Use an empty database to create the Midterm schema");

  const int = (minimum = 1, maximum = 2147483647) => ({ bsonType: "int", minimum, maximum });
  const string = (maxLength, minLength = 1) => ({ bsonType: "string", minLength, maxLength });
  const date = { bsonType: "date" };
  function create(name, properties, invariants = []) {
    const document = { $jsonSchema: { bsonType: "object", required: Object.keys(properties), properties } };
    db.createCollection(name, {
      validator: invariants.length ? { $and: [document, ...invariants] } : document,
      validationLevel: "strict",
      validationAction: "error"
    });
  }

  create("members", {
    _id: int(), fullName: string(100, 2),
    studentId: { bsonType: "string", minLength: 1 },
    group: { bsonType: "string", minLength: 1 },
    contact: {
      bsonType: "object", required: ["email", "phone"],
      properties: {
        email: { bsonType: "string", pattern: "^[^ @]+@[^ @]+[.][^ @]+$" },
        phone: { bsonType: "string", pattern: "^[+]?[0-9]{7,15}$" }
      }
    },
    status: { enum: ["active", "blocked"] }
  });
  create("reservations", {
    _id: int(), memberId: int(), bookId: int(), createdAt: date,
    status: { enum: ["pending", "fulfilled", "cancelled"] }
  });
  db.members.createIndex({ studentId: 1 }, { unique: true });
  db.reservations.createIndex({ bookId: 1, status: 1, createdAt: 1 });
  create("books", {
    _id: int(),
    title: string(250),
    author: string(150),
    isbn: { bsonType: "string", pattern: "^[0-9]{13}$" },
    category: string(50),
    publicationYear: int(1000, 2027),
    totalCopies: int(),
    availableCopies: int(0)
  }, [{ $expr: { $lte: ["$availableCopies", "$totalCopies"] } }]);
  create("copies", {
    _id: int(), bookId: int(), barcode: string(30), shelf: string(20),
    status: { enum: ["available", "borrowed", "maintenance"] }
  });
  create("loans", {
    _id: int(), memberId: int(), copyId: int(), bookTitle: string(250),
    loanDate: date, dueDate: date, returnDate: { bsonType: ["null", "date"] },
    status: { enum: ["active", "returned"] }
  }, [
    { $expr: { $gt: ["$dueDate", "$loanDate"] } },
    { $or: [
      { status: "active", returnDate: { $type: "null" } },
      { status: "returned", returnDate: { $type: "date" },
        $expr: { $gte: ["$returnDate", "$loanDate"] } }
    ] }
  ]);

  db.books.createIndex({ title: 1 });
  db.books.createIndex({ isbn: 1 }, { unique: true });
  db.copies.createIndex({ barcode: 1 }, { unique: true });
  db.copies.createIndex({ bookId: 1, status: 1 });
  db.loans.createIndex({ memberId: 1, status: 1 });
  db.loans.createIndex({ memberId: 1, loanDate: -1 });
  db.loans.createIndex({ status: 1, dueDate: 1 });
  db.loans.createIndex({ copyId: 1 }, { unique: true, partialFilterExpression: { status: "active" } });
  db.reservations.createIndex({ memberId: 1, bookId: 1 }, {
    unique: true, partialFilterExpression: { status: "pending" }
  });
  print("Created 5 validated collections and their indexes");
})();
