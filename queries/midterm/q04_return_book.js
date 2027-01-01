// Q04 | A3 operation 4 | Can the desk receive this copy and release its stock once?
(() => {
  load("queries/midterm/common.js");
  const copyId = midterm.integer("COPY_ID");
  const returnDate = new Date();
  const outcome = midterm.transaction(library => {
    const loan = library.loans.findOneAndUpdate({
      copyId, status: "active", loanDate: { $lte: returnDate }
    }, { $set: { status: "returned", returnDate } }, { returnDocument: "after" });
    if (!loan) throw new Error("No open loan eligible for return");
    const copy = library.copies.findOneAndUpdate({ _id: copyId, status: "borrowed" }, {
      $set: { status: "available" }
    }, { returnDocument: "after" });
    if (!copy) throw new Error("Copy is not in borrowed state");
    const book = library.books.findOneAndUpdate({
      _id: copy.bookId, $expr: { $lt: ["$availableCopies", "$totalCopies"] }
    }, { $inc: { availableCopies: NumberInt(1) } }, { returnDocument: "after" });
    if (!book) throw new Error("Missing book or inconsistent availability counter");
    return { loanId: loan._id, copyId, bookId: book._id, availableCopies: book.availableCopies, returnDate };
  });
  midterm.output("Q04 / O4 — Return book", outcome);
})();
