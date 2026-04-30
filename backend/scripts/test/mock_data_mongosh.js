// Mock Data Generator Script
// Generated for database: management_system; collection: users
// Document count: 1000

// Note: mongosh supports require for installed packages in the CWD
const { faker } = require("@faker-js/faker");

// Connect to database
use("management_system");

// Document generation function
function generateDocument() {
    return {
        _id: new ObjectId(),
        __v: faker.number.int({ min: 0, max: 10 }),
        createdAt: faker.date.past(),
        email: faker.internet.email(),
        emailVerificationToken:
            faker.string.alphanumeric({ length: 20 }),
        emailVerified: faker.datatype.boolean(),
        isActive: faker.datatype.boolean(),
        name: faker.person.fullName(),
        password: faker.internet.password({
            length: 12
        }),
        resetPasswordExpires: faker.date.future(),
        resetPasswordToken: faker.string.alphanumeric(
            { length: 20 }
        ),
        role: faker.lorem.word(),
        updatedAt: faker.date.recent()
    };
}

const BATCH_SIZE = 1000; // Number of documents to insert per batch
const TOTAL_DOCUMENTS = 1000;
const numBatches = Math.ceil(
    TOTAL_DOCUMENTS / BATCH_SIZE
);

console.log(
    `Starting mock data generation for management_system.users`
);
console.log(
    `Total documents to generate: ${TOTAL_DOCUMENTS} documents`
);
console.log(
    `Batch size: ${BATCH_SIZE} documents per batch`
);

const startTime = new Date();

for (
    let batchStart = 0;
    batchStart < TOTAL_DOCUMENTS;
    batchStart += BATCH_SIZE
) {
    const batchEnd = Math.min(
        batchStart + BATCH_SIZE,
        TOTAL_DOCUMENTS
    );
    const batchSize = batchEnd - batchStart;

    console.log(
        `Generating batch ${Math.floor(batchStart / BATCH_SIZE) + 1
        } of ${numBatches} (${batchSize} documents)...`
    );

    // Generate documents for this batch
    const batchDocuments = [];
    for (let i = 0; i < batchSize; i++) {
        batchDocuments.push(generateDocument());
    }

    // Insert the batch
    db.getCollection("users").insertMany(
        batchDocuments
    );

    console.log(`Batch inserted successfully.`);
}

const endTime = new Date();
const duration = (
    (endTime - startTime) /
    1000
).toFixed(2);

console.log(
    `\n=== Mock Data Generation Complete ===`
);
console.log(`Total time: ${duration} seconds`);
console.log(
    `Collection: management_system.users`
);
