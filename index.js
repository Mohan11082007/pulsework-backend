
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();

// CORS configuration
const allowedOrigins = [
    'http://localhost:5173',
    'https://pulseworksweb.netlify.app',
    'https://agent-6b18f763099339d68c29fc--pulsework-frontend.netlify.app'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS: ' + origin));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        app: 'PulseWorks AI'
    });
});

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/tasks', require('./routes/taskRoutes'));
app.use('/api/v1/admin', require('./routes/adminRoutes'));

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(port, '0.0.0.0', () => {
            console.log(`PulseWorks API listening on ${port}`);
        });
    })
    .catch(err => {
        console.error('Database connection failed:', err.message);
        process.exit(1);
    });
