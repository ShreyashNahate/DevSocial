require('dotenv').config();

const express = require('express');
const app = express();
const authRoutes = require('./routes/authRoutes');
const newsRoutes = require('./routes/newsRoutes');
const profileRoutes = require('./routes/profileRoutes');
const uploadRoutes = require('./routes/uploadRoute');
const codeclipRoute = require('./routes/codeClipRoutes');
const searchRoute = require('./routes/searchRoute');
const codeSnippetRoutes = require('./routes/codeSnippetRoutes');
const commentRoute = require('./routes/commentRoute');
const feedRoutes = require('./routes/feedRoutes');
const storyRoutes = require('./routes/storyRoutes');
const path = require('path');
const searchStatsRoute = require('./routes/searchStats');
const followRoutes = require('./routes/followRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const connectDB = require('./config/connectDB');
const redisService = require('./services/redisService');
const cors = require('cors');


app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

app.use(
  cors({
    origin: [
      "https://devsocial-beta.vercel.app",
      "https://devsocial-git-main-rajatpetkars-projects.vercel.app",
      "https://devsocial-1bauzajfl-rajatpetkars-projects.vercel.app",
      "http://localhost:3000",
      "http://localhost:3001",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3001"
    ],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);


// Handle preflight requests
app.options('*', cors());

app.use('/api/notifications', notificationRoutes);
app.use('/api/follow', followRoutes);
app.use('/api/search/stats', searchStatsRoute);
app.use('/api/stories', storyRoutes);
app.use('/api/feedposts', feedRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/news',newsRoutes)
app.use('/api/profile',profileRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/codeclips', codeclipRoute);
app.use('/api/search', searchRoute);
app.use('/api/code-snippet', codeSnippetRoutes);
app.use('/api/comments', commentRoute);


app.use('/uploads', express.static('uploads'));
app.use(express.static(path.join(__dirname, 'client/build')));

// Initialize database and Redis
const initializeServices = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    
    // Connect to Redis
    await redisService.connect();
    
    console.log('✅ All services initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize services:', error);
    // Continue running even if Redis fails (graceful degradation)
  }
};

initializeServices();

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
    res.send('Devsocial API is running');
  });

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
  });

const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(async () => {
    console.log('HTTP server closed');
    await redisService.disconnect();
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(async () => {
    console.log('HTTP server closed');
    await redisService.disconnect();
    process.exit(0);
  });
});