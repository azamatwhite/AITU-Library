// Q02 | A3 operation 2 | How many physical copies of this title can be borrowed now?
(() => {
  load("queries/midterm/common.js");
  const bookId = midterm.integer("BOOK_ID");
  const book = db.books.findOne({ _id: bookId }, { title: 1, totalCopies: 1, availableCopies: 1 });
  if (!book) throw new Error("Book not found");
  midterm.output("Q02 / O2 — Book availability", book);
})();
