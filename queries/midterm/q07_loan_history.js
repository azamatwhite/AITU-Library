// Q07 | A3 operation 7 | What has this member borrowed?
(() => {
  load("queries/midterm/common.js");
  const memberId = midterm.integer("MEMBER_ID");
  const history = db.loans.aggregate([
    { $match: { memberId } },
    { $sort: { loanDate: -1, _id: -1 } },
    { $limit: 20 },
    { $lookup: { from: "copies", localField: "copyId", foreignField: "_id", as: "copy" } },
    { $project: {
      _id: 0, bookTitle: 1, loanDate: 1, dueDate: 1, returnDate: 1, status: 1,
      barcode: { $arrayElemAt: ["$copy.barcode", 0] }
    } }
  ]).toArray();
  midterm.output("Q07 / O7 — Loan history", { memberId, history });
})();
