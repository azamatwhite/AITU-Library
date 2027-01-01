// Q10 | Midterm extension to A3 operation 6 (reservation lifecycle).
// Withdraw a pending request by ID and owner. A3 operation 10 is profile editing.
(() => {
  load("queries/midterm/common.js");
  const _id = midterm.integer("RESERVATION_ID");
  const memberId = midterm.integer("MEMBER_ID");
  const result = db.reservations.deleteOne({ _id, memberId, status: "pending" });
  midterm.output("Q10 / O6 extension — Withdraw pending reservation", {
    reservationId: _id, memberId, deleted: result.deletedCount
  });
})();
