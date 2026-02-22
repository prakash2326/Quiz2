function createUserModel(collection) {
    return {
        async createIndexes() {
            await collection.createIndex({ email: 1 }, { unique: true });
            await collection.createIndex({ username: 1 });
        },

        async findByEmail(email) {
            return collection.findOne({ email });
        },

        async findByUsername(username) {
            return collection.findOne({ username });
        },

        async createUser(userPayload) {
            return collection.insertOne(userPayload);
        },

        async findPublicById(id) {
            return collection.findOne(
                { _id: id },
                { projection: { passwordHash: 0 } }
            );
        }
    };
}

module.exports = createUserModel;
