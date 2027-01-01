// Q09 | A3 operation 9 | Which active loans have a due date in the past?
// Optionally narrow the reminder list to the member identified by CONTACT_EMAIL.
(() => {
  load("queries/midterm/common.js");
  const cutoff = process.env.AS_OF ? new Date(process.env.AS_OF) : new Date();
  if (Number.isNaN(cutoff.getTime())) throw new Error("AS_OF must be a valid ISO 8601 date");
  const rows = db.loans.aggregate([
    { $match: { status: "active", dueDate: { $lt: cutoff } } },
    { $sort: { dueDate: 1, _id: 1 } },
    { $lookup: { from: "members", localField: "memberId", foreignField: "_id", as: "member" } },
    { $unwind: { path: "$member", preserveNullAndEmptyArrays: true } },
    ...(process.env.CONTACT_EMAIL ? [{ $match: { "member.contact.email": process.env.CONTACT_EMAIL } }] : []),
    { $limit: 20 },
    { $project: { _id: 0, memberId: 1, bookTitle: 1, dueDate: 1,
      email: { $ifNull: ["$member.contact.email", null] } } }
  ]).toArray();
  midterm.output("Q09 / O9 — Overdue loans", { cutoff, rows });
})();
