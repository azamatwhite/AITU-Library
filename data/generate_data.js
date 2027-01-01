const fs = require("node:fs");
const path = require("node:path");

const OUT = path.join(__dirname, "generated");
const day = 24 * 60 * 60 * 1000;
const anchor = Date.parse("2027-01-01T00:00:00Z");
const date = days => ({ $date: new Date(anchor + days * day).toISOString() });
const topics = ["Databases", "Programming", "Networks", "Systems", "Design", "Mathematics"];
const forms = ["Foundations", "Field Guide", "Workbook", "Case Studies", "Handbook"];
const names = ["Avery", "Morgan", "Taylor", "Jordan", "Cameron", "Riley", "Quinn", "Rowan"];
const int = value => ({ $numberInt: String(value) });

function isbn(id) {
  const prefix = "978" + String(id).padStart(9, "0");
  const sum = [...prefix].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0);
  return prefix + ((10 - sum % 10) % 10);
}

const books = [];
const copies = [];
const loans = [];
const members = [];
const reservations = [];
const addLoan = (copy, memberId, loanDay, returned) => {
  loans.push({ _id: int(loans.length + 1), copyId: int(copy.id), memberId: int(memberId),
    bookTitle: books[copy.bookId - 1].title, status: returned ? "returned" : "active",
    loanDate: date(loanDay), dueDate: date(loanDay + 14), returnDate: returned ? date(loanDay + 10) : null });
};

for (let id = 1; id <= 160; id++) {
  members.push({ _id: int(id), fullName: names[(id - 1) % names.length] + " Demo Reader " + id,
    studentId: "DEMO-" + id, group: "TEST-" + (1 + id % 6), status: id % 31 ? "active" : "blocked",
    contact: { email: `reader${id}@example.org`, phone: "+7000000" + String(id).padStart(4, "0") } });
}
const activeMemberIds = members.map((member, i) => member.status === "active" ? i + 1 : 0).filter(Boolean);
for (let bookId = 1; bookId <= 120; bookId++) {
  const topic = topics[(bookId - 1) % topics.length];
  const form = forms[Math.floor((bookId - 1) / topics.length) % forms.length];
  const count = bookId < 13 ? 6 : (bookId % 3) + 2;
  const title = bookId === 1 ? "Database Design Foundations" : `${topic} ${form}, volume ${bookId}`;
  let available = 0;
  for (let i = 0; i < count; i++) {
    const id = copies.length + 1;
    const status = id % 23 === 0 ? "maintenance" : id % 4 === 0 ? "borrowed" : "available";
    if (status === "available") available++;
    copies.push({ id, bookId, status, barcode: "AITU-" + String(id).padStart(6, "0"), shelf: "D-" + bookId });
  }
  books.push({ _id: int(bookId), title, author: names[bookId % names.length] + " Example",
    isbn: isbn(bookId), category: topic, publicationYear: int(1995 + bookId % 31),
    totalCopies: int(count), availableCopies: int(available) });
}
for (const copy of copies) {
  const popularity = copy.bookId <= 12 ? 4 : copy.id % 4 ? 1 : 2;
  for (let i = 0; i < popularity; i++) {
    const memberId = 1 + (copy.id * 7 + i * 19) % members.length;
    addLoan(copy, memberId, -140 + i * 22 + copy.id % 18, true);
  }
  if (copy.status === "borrowed") {
    addLoan(copy, activeMemberIds[copy.id % activeMemberIds.length], -5 - copy.id % 24, false);
  }
}
for (let i = 1; i <= 180; i++) {
  reservations.push({ _id: int(i), bookId: int(1 + i % books.length), memberId: int(1 + i % members.length),
    createdAt: date(-1 - i % 110), status: i % 4 === 0 ? "pending" : i % 3 === 0 ? "cancelled" : "fulfilled" });
}
const collections = { books, members, loans, reservations, copies: copies.map(({ id, bookId, ...copy }) =>
  ({ _id: int(id), bookId: int(bookId), ...copy })) };
fs.mkdirSync(OUT, { recursive: true });
for (const [name, entries] of Object.entries(collections)) {
  fs.writeFileSync(path.join(OUT, name + ".json"), JSON.stringify(entries, null, 2) + "\n");
  console.log(name, entries.length);
}
