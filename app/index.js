const { Int32, MongoClient } = require("mongodb");

function int32(name) {
  const value = process.env[name];
  if (!/^[1-9]\d*$/.test(value || "") || Number(value) > 2147483647) {
    throw new Error(name + " must be a positive BSON Int32");
  }
  return new Int32(Number(value));
}

async function main() {
  const uri = process.env.MONGODB_URI;
  const query = (process.env.TITLE_QUERY || "").trim();
  if (!uri || !query) throw new Error("Set MONGODB_URI (including database name) and TITLE_QUERY");
  const _id = int32("RESERVATION_ID");
  const bookId = int32("BOOK_ID");
  const memberId = int32("MEMBER_ID");
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const library = client.db();
    const title = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matches = await library.collection("books")
      .find({ title }, { projection: { title: 1, author: 1, availableCopies: 1 } })
      .sort({ title: 1, _id: 1 }).limit(20).toArray();
    console.log("Q01 via Node.js:", JSON.stringify(matches));

    const reservation = { _id, bookId, memberId, createdAt: new Date(), status: "pending" };
    const created = await client.withSession(session => session.withTransaction(async () => {
      const books = library.collection("books");
      const members = library.collection("members");
      const reservations = library.collection("reservations");
      const existing = await reservations.findOne({ _id }, { session });
      if (existing) {
        if (existing.status !== "pending" || Number(existing.bookId) !== Number(bookId) ||
            Number(existing.memberId) !== Number(memberId)) throw new Error("Reservation ID is already in use");
        return false;
      }
      if (!await members.findOne({ _id: memberId, status: "active" }, { session })) {
        throw new Error("Member is missing or blocked");
      }
      if (!await books.findOne({ _id: bookId }, { session })) throw new Error("Book not found");
      if (await reservations.findOne({ bookId, memberId, status: "pending" }, { session })) {
        throw new Error("A pending reservation already exists");
      }
      await reservations.insertOne(reservation, { session });
      return true;
    }, { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } }));
    console.log("Q06 via Node.js:", JSON.stringify({ reservationId: Number(_id), created }));
  } finally {
    await client.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
