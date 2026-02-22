function createQuestionModel(collection) {
    return {
        async findAll() {
            return collection.find({}).toArray();
        },

        async findByCategory(category) {
            return collection.find({ category }).toArray();
        },

        async createQuestion(payload) {
            return collection.insertOne(payload);
        },

        async updateQuestionById(id, payload) {
            return collection.updateOne(
                { _id: id },
                { $set: payload }
            );
        },

        async deleteQuestionById(id) {
            return collection.deleteOne({ _id: id });
        }
    };
}

module.exports = createQuestionModel;
