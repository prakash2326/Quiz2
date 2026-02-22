function createSessionModel(collection) {
    return {
        async createIndexes() {
            await collection.createIndex({ tokenHash: 1 }, { unique: true });
        },

        async createSession(sessionPayload) {
            return collection.insertOne(sessionPayload);
        },

        async findByTokenHash(tokenHash) {
            return collection.findOne({ tokenHash });
        },

        async deleteByTokenHash(tokenHash) {
            return collection.deleteOne({ tokenHash });
        }
    };
}

module.exports = createSessionModel;
