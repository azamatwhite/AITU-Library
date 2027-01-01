// Midterm Extended Reference evidence. Correct a title typo for one edition.
// Ordinary catalogue renames can retain historical loan titles.
// This explicit correction changes only snapshots matching EXPECTED_TITLE.
(() => {
  load("queries/midterm/common.js");
  const bookId = midterm.integer("BOOK_ID");
  const expectedTitle = process.env.EXPECTED_TITLE;
  const title = (process.env.NEW_TITLE || "").trim();
  if (!expectedTitle || !title || [...title].length > 250 || title === expectedTitle) {
    throw new Error("Supply distinct EXPECTED_TITLE and NEW_TITLE values (new title: 1–250 characters)");
  }

  const result = midterm.transaction(library => {
    const book = library.books.updateOne({ _id: bookId, title: expectedTitle }, {
      $set: { title }
    });
    if (!book.matchedCount) throw new Error("Book not found or its current title no longer matches");
    const copyIds = library.copies.find({ bookId }, { _id: 1 }).toArray().map(copy => copy._id);
    const loans = library.loans.updateMany({ copyId: { $in: copyIds }, bookTitle: expectedTitle }, {
      $set: { bookTitle: title }
    });
    return { bookId, catalogueTitle: title, affectedLoanSnapshots: loans.modifiedCount };
  });
  midterm.output("Extended Reference — Correct catalogue and copied loan title", result);
})();
