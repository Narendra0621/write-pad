const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/billing_system')
    .then(async () => {
        console.log('Connected to MongoDB');
        try {
            await mongoose.connection.collection('tables').dropIndex('tableNumber_1');
            console.log('Dropped tableNumber_1 index');
        } catch (err) {
            console.log('Index might not exist or error:', err.message);
        }
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
