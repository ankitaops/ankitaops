const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Tea = require('./models/Tea');

dotenv.config();

const sampleTeas = [
    {
        name: 'Green Tea',
        price: 1100,
        image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=85',
        description: 'A light, fresh blend with a clean and delicate taste.',
        category: 'Green Tea',
        tag: 'FRESH PICK',
        reviewsCount: 205
    },
    {
        name: 'Herbal Tea',
        price: 1550,
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=85',
        description: 'A bright, soothing herbal infusion crafted from pure natural botanicals.',
        category: 'Herbal Tea',
        tag: 'POPULAR',
        reviewsCount: 148
    },
    {
        name: 'Masala Chai',
        price: 1400,
        image: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=85',
        description: 'A warming blend inspired by traditional Indian spices.',
        category: 'Black Tea',
        tag: 'FAVOURITE',
        reviewsCount: 152
    },
    {
        name: 'Lemon Tea',
        price: 1250,
        image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=85',
        description: 'A crisp, refreshing citrus blend to enjoy hot or iced.',
        category: 'Herbal Tea',
        tag: 'BESTSELLER',
        reviewsCount: 176
    }
];

const seedTeas = async () => {
    try {
        await connectDB();
        await Tea.deleteMany({});
        const inserted = await Tea.insertMany(sampleTeas);
        console.log(`Seeded ${inserted.length} teas successfully.`);
    } catch (error) {
        console.error('Error seeding teas:', error.message);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
    }
};

seedTeas();
