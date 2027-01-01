// Read-only integrity checks. Run after all five collections have been imported.
(() => {
  const links = [
    ["copies", "bookId", "books"],
    ["loans", "memberId", "members"],
    ["loans", "copyId", "copies"],
    ["reservations", "memberId", "members"],
    ["reservations", "bookId", "books"]
  ];
  const expected = [...new Set(links.flatMap(([source, , target]) => [source, target]))];
  const present = new Set(db.getCollectionNames());
  const missing = expected.filter(name => !present.has(name));
  if (missing.length) throw new Error("Missing collections: " + missing.join(", "));

  const references = links.map(([source, field, target]) => ({
    link: `${source}.${field} -> ${target}._id`,
    violations: db.getCollection(source).aggregate([
      { $lookup: { from: target, localField: field, foreignField: "_id", as: "target" } },
      { $match: { "target.0": { $exists: false } } },
      { $count: "count" }
    ]).toArray()[0]?.count ?? 0
  }));

  const stock = db.books.aggregate([
    { $lookup: {
      from: "copies", localField: "_id", foreignField: "bookId",
      pipeline: [{ $group: {
        _id: null, total: { $sum: 1 },
        available: { $sum: { $cond: [{ $eq: ["$status", "available"] }, 1, 0] } }
      } }], as: "physical"
    } },
    { $set: {
      actualTotal: { $ifNull: [{ $arrayElemAt: ["$physical.total", 0] }, 0] },
      actualAvailable: { $ifNull: [{ $arrayElemAt: ["$physical.available", 0] }, 0] }
    } },
    { $match: { $expr: { $or: [
      { $ne: ["$totalCopies", "$actualTotal"] },
      { $ne: ["$availableCopies", "$actualAvailable"] }
    ] } } },
    { $project: { _id: 1, title: 1, totalCopies: 1, availableCopies: 1,
      actualTotal: 1, actualAvailable: 1 } }
  ]).toArray();
  const counts = Object.fromEntries(expected.map(name => [
    name, db.getCollection(name).countDocuments()
  ]));
  print(EJSON.stringify({ counts, references, stockMismatches: stock }, null, 2));
  if (references.some(link => link.violations !== 0) || stock.length) {
    throw new Error("Integrity checks found inconsistencies");
  }
})();
