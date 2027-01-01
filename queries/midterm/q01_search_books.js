// Q01 | A3 operation 1 | Which book titles match the reader's search?
(() => {
  load("queries/midterm/common.js");
  const split = value => (value || "").split("|").map(part => part.trim()).filter(Boolean);
  const literal = value => new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const terms = split(process.env.TITLE_QUERY);
  if (!terms.length) throw new Error("Set TITLE_QUERY, separating alternative titles with |");
  const categories = split(process.env.CATEGORIES);
  const omittedTitles = split(process.env.EXCLUDE_TITLES);
  const conditions = [{ $or: terms.map(term => ({ title: literal(term) })) }];
  if (categories.length) conditions.push({ category: { $in: categories } });
  if (process.env.EXCLUDE_CATEGORY) conditions.push({ category: { $ne: process.env.EXCLUDE_CATEGORY } });
  if (omittedTitles.length) conditions.push({ $nor: omittedTitles.map(term => ({ title: literal(term) })) });
  const matches = db.books.find({ $and: conditions }, {
    _id: 1, title: 1, author: 1, category: 1, availableCopies: 1
  }).sort({ title: 1, _id: 1 }).limit(20).toArray();
  midterm.output("Q01 / O1 — Search book titles", matches);
})();
