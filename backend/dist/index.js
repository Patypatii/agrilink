"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const mongoose_1 = __importDefault(require("mongoose"));
const auth_js_1 = __importDefault(require("./routes/auth.js"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use((0, morgan_1.default)('dev'));
app.use(express_1.default.json());
// Routes
app.use('/api/auth', auth_js_1.default);
// Basic Route
app.get('/', (req, res) => {
    res.json({
        message: 'AgriLink AI API is running',
        version: '1.0.0',
        status: 'healthy'
    });
});
// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agrilink';
// Note: In a production environment, you should use environment variables for sensitive info
mongoose_1.default.connect(MONGODB_URI)
    .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
        console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
})
    .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    // For development convenience, we'll still start the server even if DB fails
    // but in production, you might want to exit the process.
    console.log('Starting server anyway for development...');
    app.listen(PORT, () => {
        console.log(`🚀 Server is running on http://localhost:${PORT} (Database disconnected)`);
    });
});
