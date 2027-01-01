// Q09 | A3 operation 9 | Which open loans are overdue as of the inclusive cutoff?
(() => {
  load("queries/midterm/common.js");
  const cutoff = process.env.AS_OF ? new Date(process.env.AS_OF) : new Date();
  if (Number.isNaN(cutoff.getTime())) throw new Error("AS_OF must be a valid ISO 8601 date");
  const rows = db.loans.aggregate([
    { $match: { status: "active", dueDate: { $lte: cutoff } } },
    { $sort: { dueDate: 1, _id: 1 } },
    { $lookup: { from: "members", localField: "memberId", foreignField: "_id", as: "member" } },
    { $unwind: "$member" },
    { $match: {
      "member.contact.email": { $type: "string" },
      $nor: [{ "member.contact.email": "" }, { "member.contact.email": /^\s+$/ }]
    } },
    { $limit: 20 },
    { $project: { _id: 0, memberId: 1, bookTitle: 1, dueDate: 1, email: "$member.contact.email" } }
  ]).toArray();
  midterm.output("Q09 / O9 — Overdue loans with reminder contact", { cutoff, rows });
})();
