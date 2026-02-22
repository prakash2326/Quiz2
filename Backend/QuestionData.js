const { MongoClient } = require('mongodb');
require('dotenv').config();

const sampleQuestions = [
    {
        question: 'Which AI technique is used to train large language models?',
        options: ['Reinforcement Learning from Human Feedback', 'Bubble Sort', 'Binary Search', 'Quick Union'],
        correct: 0,
        category: 'AI',
        difficulty: 'medium'
    },
    {
        question: 'What does NLP stand for in AI?',
        options: ['Natural Language Processing', 'Neural Logic Programming', 'Numeric Learning Pattern', 'Node Link Prediction'],
        correct: 0,
        category: 'AI',
        difficulty: 'easy'
    },
        {
        question: 'Which learning method uses labeled data to train an AI model?',
        options: ['Supervised Learning', 'Unsupervised Learning', 'Random Search', 'Depth-First Search'],
        correct: 0,
        category: 'AI',
        difficulty: 'easy'
    },
    {
        question: 'Which algorithm is commonly used for clustering tasks?',
        options: ['K-Means', 'Linear Regression', 'Logistic Regression', 'Naive Bayes'],
        correct: 0,
        category: 'AI',
        difficulty: 'medium'
    },
    {
        question: 'Which neural network architecture is primarily used for image recognition?',
        options: ['Convolutional Neural Network', 'Recurrent Neural Network', 'Decision Tree', 'K-Nearest Neighbors'],
        correct: 0,
        category: 'AI',
        difficulty: 'medium'
    },
    {
        question: 'What is the main goal of reinforcement learning?',
        options: ['Maximize cumulative reward', 'Minimize dataset size', 'Sort data efficiently', 'Encrypt information'],
        correct: 0,
        category: 'AI',
        difficulty: 'medium'
    },
    {
        question: 'Which technique helps prevent overfitting in neural networks?',
        options: ['Dropout', 'Binary Search', 'Bubble Sort', 'Greedy Algorithm'],
        correct: 0,
        category: 'AI',
        difficulty: 'hard'
    },
    {
        question: 'Which data structure uses FIFO order?',
        options: ['Stack', 'Queue', 'Tree', 'Graph'],
        correct: 1,
        category: 'Data Structure',
        difficulty: 'easy'
    },
    {
        question: 'What is the time complexity of binary search on a sorted array?',
        options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
        correct: 1,
        category: 'Data Structure',
        difficulty: 'medium'
    },
    {
        question: 'Which data structure follows the First In First Out (FIFO) principle?',
        options: ['Stack', 'Queue', 'Tree', 'Graph'],
        correct: 1,
        category: 'Data Structure',
        difficulty: 'easy'
    },
    {
        question: 'Which data structure uses the Last In First Out (LIFO) principle?',
        options: ['Queue', 'Array', 'Stack', 'Linked List'],
        correct: 2,
        category: 'Data Structure',
        difficulty: 'easy'
    },
    {
        question: 'Which data structure is used to implement recursion?',
        options: ['Queue', 'Array', 'Stack', 'Heap'],
        correct: 2,
        category: 'Data Structure',
        difficulty: 'easy'
    },
    {
        question: 'Which of the following is a linear data structure?',
        options: ['Tree', 'Graph', 'Array', 'Heap'],
        correct: 2,
        category: 'Data Structure',
        difficulty: 'easy'
    },
    {
        question: 'Which data structure stores elements in key-value pairs?',
        options: ['Stack', 'Queue', 'Hash Table', 'Linked List'],
        correct: 2,
        category: 'Data Structure',
        difficulty: 'easy'
    },
    {
        question: 'Which OOP principle allows one interface with many implementations?',
        options: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction'],
        correct: 2,
        category: 'OOPM',
        difficulty: 'medium'
    },
    {
        question: 'Which OOP principle binds data and methods together into a single unit?',
        options: ['Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction'],
        correct: 2,
        category: 'OOPM',
        difficulty: 'easy'
    },
    {
        question: 'Which concept allows a class to acquire properties of another class?',
        options: ['Encapsulation', 'Inheritance', 'Abstraction', 'Polymorphism'],
        correct: 1,
        category: 'OOPM',
        difficulty: 'easy'
    },
    {
        question: 'Which OOP concept hides implementation details and shows only essential features?',
        options: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction'],
        correct: 3,
        category: 'OOPM',
        difficulty: 'medium'
    },
    {
        question: 'Which feature of OOP is achieved using method overloading and method overriding?',
        options: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction'],
        correct: 2,
        category: 'OOPM',
        difficulty: 'medium'
    },
    {
        question: 'Which access specifier makes class members accessible only within the same class?',
        options: ['public', 'protected', 'private', 'default'],
        correct: 2,
        category: 'OOPM',
        difficulty: 'easy'
    },
    {
        question: 'A class is a _____ of an object.',
        options: ['copy', 'template', 'method', 'constructor call'],
        correct: 1,
        category: 'OOPM',
        difficulty: 'easy'
    },
    {
        question: 'Choose the correct sentence.',
        options: ['She go to school daily.', 'She goes to school daily.', 'She going to school daily.', 'She gone to school daily.'],
        correct: 1,
        category: 'English',
        difficulty: 'easy'
    },
    {
        question: 'Identify the correct sentence.',
        options: ['He don’t like coffee.', 'He doesn’t like coffee.', 'He didn’t likes coffee.', 'He not like coffee.'],
        correct: 1,
        category: 'English',
        difficulty: 'easy'
    },
    {
        question: 'Choose the correct sentence.',
        options: ['They was playing outside.', 'They were playing outside.', 'They is playing outside.', 'They are play outside.'],
        correct: 1,
        category: 'English',
        difficulty: 'easy'
    },
    {
        question: 'Select the grammatically correct sentence.',
        options: ['I has finished my work.', 'I have finished my work.', 'I am finished my work.', 'I finishing my work.'],
        correct: 1,
        category: 'English',
        difficulty: 'easy'
    },
    {
        question: 'Choose the correct sentence.',
        options: ['She did not went there.', 'She do not went there.', 'She did not go there.', 'She does not went there.'],
        correct: 2,
        category: 'English',
        difficulty: 'easy'
    },
    {
        question: 'Pick the correct sentence.',
        options: ['We enjoys the movie.', 'We enjoying the movie.', 'We enjoy the movie.', 'We enjoyed enjoy the movie.'],
        correct: 2,
        category: 'English',
        difficulty: 'easy'
    },
    {
        question: 'What is the synonym of "rapid"?',
        options: ['slow', 'quick', 'dull', 'quiet'],
        correct: 1,
        category: 'English',
        difficulty: 'easy'
    },
    {
        question: 'What is the value of 12 x 8?',
        options: ['84', '92', '96', '108'],
        correct: 2,
        category: 'Maths',
        difficulty: 'easy'
    },
    {
        question: 'What is the value of 7 + 5?',
        options: ['10', '11', '12', '13'],
        correct: 2,
        category: 'Maths',
        difficulty: 'easy'
    },
    {
        question: 'What is the result of 9 × 6?',
        options: ['42', '48', '54', '56'],
        correct: 2,
        category: 'Maths',
        difficulty: 'easy'
    },
    {
        question: 'What is the value of 20 ÷ 4?',
        options: ['4', '5', '6', '8'],
        correct: 1,
        category: 'Maths',
        difficulty: 'easy'
    },
    {
        question: 'Which number is an even number?',
        options: ['7', '9', '11', '14'],
        correct: 3,
        category: 'Maths',
        difficulty: 'easy'
    },
    {
        question: 'What is the square of 5?',
        options: ['10', '20', '25', '30'],
        correct: 2,
        category: 'Maths',
        difficulty: 'easy'
    },
    {
        question: 'Solve: 2x + 5 = 17. What is x?',
        options: ['5', '6', '7', '8'],
        correct: 1,
        category: 'Maths',
        difficulty: 'medium'
    }
];

async function seedDatabase() {
    const uri = process.env.MONGODB_URI;
    const dbName = process.env.DB_NAME || 'quizdb';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db(dbName);
        const questionsCollection = db.collection('questions');
        await questionsCollection.deleteMany({});

        const result = await questionsCollection.insertMany(sampleQuestions);
        console.log(`${result.insertedCount} questions inserted`);
    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        await client.close();
    }
}

seedDatabase();
