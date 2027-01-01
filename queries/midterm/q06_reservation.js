// Q06 | A3 operation 6 | Can an active member reserve a title or withdraw a pending request?
// Requires the unique partial index on { memberId: 1, bookId: 1 } for pending reservations.
(() => {
  load("queries/midterm/common.js");
  const _id = midterm.integer("RESERVATION_ID");
  const memberId = midterm.integer("MEMBER_ID");
  if (process.env.ACTION === "withdraw") {
    const result = db.reservations.deleteOne({ _id, memberId, status: "pending" });
    midterm.output("Q06 / O6 — Withdraw reservation", {
      reservationId: _id, memberId, deleted: result.deletedCount
    });
    return;
  }
  if (process.env.ACTION && process.env.ACTION !== "reserve") {
    throw new Error("Use reserve or withdraw");
  }
  const bookId = midterm.integer("BOOK_ID");
  const createdAt = new Date();
  const result = midterm.transaction(library => {
    const existing = library.reservations.findOne({ _id });
    if (existing) {
      if (Number(existing.memberId) !== Number(memberId) ||
          Number(existing.bookId) !== Number(bookId) || existing.status !== "pending") {
        throw new Error("Reservation ID already belongs to a different request or is closed");
      }
      return { reservation: existing, created: false };
    }
    if (!library.members.findOne({ _id: memberId, status: "active" })) {
      throw new Error("Member is missing or blocked");
    }
    if (!library.books.findOne({ _id: bookId })) throw new Error("Book not found");
    if (library.reservations.findOne({ memberId, bookId, status: "pending" })) {
      throw new Error("A pending reservation already exists");
    }
    const reservation = { _id, memberId, bookId, createdAt, status: "pending" };
    library.reservations.insertOne(reservation);
    return { reservation, created: true };
  });
  midterm.output("Q06 / O6 — Create reservation", result);
})();
