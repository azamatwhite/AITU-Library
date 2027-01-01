// Run after import. Only the negative available count should fail.
(() => {
  const book = db.books.findOne({ _id: 1 });
  if (!book || db.books.findOne({ $or: [{ _id: 9999 }, { isbn: "9780306406157" }] })) {
    throw new Error("Use a fresh import with unused test ID and ISBN");
  }
  try {
    db.books.insertOne({ ...book, _id: NumberInt(9999), isbn: "9780306406157",
      availableCopies: NumberInt(-3) });
    throw new Error("A negative count was accepted");
  } catch (error) {
    if (error.code !== 121 || db.books.findOne({ _id: 9999 })) throw error;
    print(error.code, error.message);
    printjson(error.errInfo);
  }
})();
