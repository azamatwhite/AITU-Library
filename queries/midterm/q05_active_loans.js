// Q05 | A3 operation 5 | Which copies is this member currently borrowing?
// Set UPCOMING_ONLY=1 to exclude loans with a past due date.
(() => {
  load("queries/midterm/common.js");
  const memberId = midterm.integer("MEMBER_ID");
  const filter = { memberId, status: "active" };
  if (process.env.UPCOMING_ONLY === "1") filter.dueDate = { $not: { $lt: new Date() } };
  const loans = db.loans.find(filter, {
    _id: 1, copyId: 1, bookTitle: 1, loanDate: 1, dueDate: 1
  }).sort({ dueDate: 1, _id: 1 }).limit(25).toArray();
  midterm.output("Q05 / O5 — Active loans", loans);
})();
