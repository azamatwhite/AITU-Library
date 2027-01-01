// Assignment 3 only. For the Midterm, use schema/create_collections.js instead.
// MongoDB collection validators and indexes for AITU Library.
// Run with mongosh in a new test database. Existing collections need collMod instead.
// Application logic must check that reservation references exist.

db.createCollection("members", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["_id", "fullName", "studentId", "group", "contact", "status"],
            properties: {
                _id: { bsonType: "int", minimum: 1 },
                fullName: { bsonType: "string", minLength: 2, maxLength: 100 },
                studentId: { bsonType: "string", minLength: 1 },
                group: { bsonType: "string", minLength: 1 },
                contact: {
                    bsonType: "object",
                    required: ["email", "phone"],
                    properties: {
                        email: { bsonType: "string", pattern: "^[^ @]+@[^ @]+[.][^ @]+$" },
                        phone: { bsonType: "string", pattern: "^[+]?[0-9]{7,15}$" }
                    }
                },
                status: { enum: ["active", "blocked"] }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

db.members.createIndex({ studentId: 1 }, { unique: true });

db.createCollection("reservations", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["_id", "memberId", "bookId", "createdAt", "status"],
            properties: {
                _id: { bsonType: "int", minimum: 1 },
                memberId: { bsonType: "int", minimum: 1 },
                bookId: { bsonType: "int", minimum: 1 },
                createdAt: { bsonType: "date" },
                status: { enum: ["pending", "fulfilled", "cancelled"] }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

db.reservations.createIndex({ bookId: 1, status: 1, createdAt: 1 });