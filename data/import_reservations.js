// Import reservations with insertMany; other collections use mongoimport.
(() => {
  const fs = require("fs");
  if (db.reservations.countDocuments()) throw new Error("Use an empty reservations collection");
  const records = EJSON.parse(fs.readFileSync("data/generated/reservations.json", "utf8"), { relaxed: false });
  const result = db.reservations.insertMany(records);
  print("Imported reservations: " + Object.keys(result.insertedIds).length);
})();
