// Q10 | A3 operation 10 | Can the desk update a member's contact profile?
(() => {
  load("queries/midterm/common.js");
  const memberId = midterm.integer("MEMBER_ID");
  const email = process.env.NEW_EMAIL;
  const phone = process.env.NEW_PHONE;
  if (!/^[^ @]+@[^ @]+[.][^ @]+$/.test(email ?? "") ||
      !/^[+]?[0-9]{7,15}$/.test(phone ?? "")) {
    throw new Error("Provide NEW_EMAIL and NEW_PHONE in the formats accepted by the member validator");
  }
  const result = db.members.updateOne({ _id: memberId }, {
    $set: { "contact.email": email, "contact.phone": phone }
  });
  if (!result.matchedCount) throw new Error("Member not found");
  midterm.output("Q10 / O10 — Update member profile", {
    memberId, matched: result.matchedCount, modified: result.modifiedCount
  });
})();
