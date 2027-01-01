// Q08 | A3 operation 8 extension | Can the desk register a batch for a catalogue title?
// Existing title: BOOK_ID, COPY_BATCH. New title: also NEW_BOOK.
(() => {
  load("queries/midterm/common.js");
  const bookId = midterm.integer("BOOK_ID");
  const batch = JSON.parse(process.env.COPY_BATCH ?? "null");
  if (!Array.isArray(batch) || batch.length < 2 || batch.length > 100) {
    throw new Error("COPY_BATCH must contain 2–100 copies");
  }
  const copies = batch.map(item => {
    if (!item || typeof item.barcode !== "string" || typeof item.shelf !== "string" ||
        item.barcode.length < 1 || item.barcode.length > 30 ||
        item.shelf.length < 1 || item.shelf.length > 20) {
      throw new Error("Every copy needs a barcode and a shelf");
    }
    return { _id: midterm.integer("Copy ID", String(item._id)), bookId,
      barcode: item.barcode, shelf: item.shelf, status: "available" };
  });
  const count = NumberInt(copies.length);
  const newBook = process.env.NEW_BOOK ? JSON.parse(process.env.NEW_BOOK) : null;
  const result = midterm.transaction(library => {
    const book = library.books.findOne({ _id: bookId });
    if (book) {
      if (newBook) throw new Error("BOOK_ID already exists. Use the existing title workflow");
      library.books.updateOne({ _id: bookId }, {
        $inc: { totalCopies: count, availableCopies: count }
      });
    } else {
      if (!newBook) throw new Error("Book not found. Supply NEW_BOOK to register a new title");
      const { title, author, isbn, category, publicationYear } = newBook;
      if (!/^\d{13}$/.test(isbn ?? "") || [...isbn].reduce(
        (sum, digit, index) => sum + Number(digit) * (index % 2 ? 3 : 1), 0
      ) % 10 !== 0) throw new Error("Invalid ISBN-13 checksum");
      library.books.insertOne({ _id: bookId, title, author, isbn, category,
        publicationYear: midterm.integer("Publication year", String(publicationYear)),
        totalCopies: count, availableCopies: count });
    }
    library.copies.insertMany(copies);
    return { inserted: copies.length, book: library.books.findOne({ _id: bookId }) };
  });
  midterm.output("Q08 / O8 — Register copies", result);
})();
