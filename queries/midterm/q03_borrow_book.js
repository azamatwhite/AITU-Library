// Q03 | A3 operation 3 | Can this active member borrow an available copy of the title?
(() => {
  load("queries/midterm/common.js");
  const memberId = midterm.integer("MEMBER_ID");
  const bookId = midterm.integer("BOOK_ID");
  const loanId = midterm.integer("LOAN_ID");
  const loanDate = new Date();
  const dueDate = new Date(loanDate.getTime() + 14 * 86400000);
  const loan = midterm.transaction(library => {
    if (!library.members.findOne({ _id: memberId, status: "active" })) {
      throw new Error("Member is missing or blocked");
    }
    const copy = library.copies.findOneAndUpdate({ bookId, status: "available" }, {
      $set: { status: "borrowed" }
    }, { sort: { _id: 1 }, returnDocument: "after" });
    if (!copy) throw new Error("No available copy");
    const book = library.books.findOneAndUpdate({ _id: bookId, availableCopies: { $gt: 0 } }, {
      $inc: { availableCopies: NumberInt(-1) }
    }, { returnDocument: "after" });
    if (!book) throw new Error("Missing book or inconsistent availability counter");
    const record = { _id: loanId, copyId: copy._id, memberId, bookTitle: book.title,
      loanDate, dueDate, returnDate: null, status: "active" };
    library.loans.insertOne(record);
    return record;
  });
  midterm.output("Q03 / O3 — Borrow book", loan);
})();
