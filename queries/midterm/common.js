// Load from the repository root with mongosh --file.
globalThis.midterm = {
  integer(name, value = process.env[name]) {
    if (!/^[1-9]\d*$/.test(value ?? "") || Number(value) > 2147483647) {
      throw new Error(name + " must be a positive BSON Int32");
    }
    return NumberInt(Number(value));
  },

  transaction(callback) {
    const session = db.getMongo().startSession();
    let result;
    try {
      session.withTransaction(async () => {
        result = callback(session.getDatabase(db.getName()));
      }, { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } });
      return result;
    } finally {
      session.endSession();
    }
  },

  output(label, result) {
    print(label);
    print(EJSON.stringify(result, null, 2));
  }
};
