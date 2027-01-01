// Optional O6 extension, pending team approval. Physically remove a pending request
// identified by ID and owner. This is separate from the required A3 workload queries.

(() => {
  load("queries/midterm/common.js");
  const _id = midterm.integer("RESERVATION_ID");
  const memberId = midterm.integer("MEMBER_ID");
  const result = db.reservations.deleteOne({ _id, memberId, status: "pending" });
  midterm.output("Optional O6 extension — Withdraw pending reservation", {
    reservationId: _id, memberId, deleted: result.deletedCount
  });
})();
