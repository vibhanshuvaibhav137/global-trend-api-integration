require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// API URL
const API_BASE_URL = 'https://jsonplaceholder.typicode.com';
const CACHE_DURATION_MS = 5 * 60 * 1000; 

// In-memory storage (cache)
let dataStore = {
    users: null,
    posts: null,
    lastFetched: 0
};

// Config for timeouts
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 5000, 
});

// Fetch Data
async function fetchData() {
    const now = Date.now();

    if (dataStore.users && (now - dataStore.lastFetched < CACHE_DURATION_MS)) {
        console.log('Returning data from cache...');
        return;
    }

    console.log('Fetching fresh data from external API...');
    try {

        const [usersResponse, postsResponse] = await Promise.all([
            apiClient.get('/users'),
            apiClient.get('/posts')
        ]);

        if (!Array.isArray(usersResponse.data) || !Array.isArray(postsResponse.data)) {
            throw new Error('Invalid data format received from API');
        }

        dataStore.users = usersResponse.data;
        dataStore.posts = postsResponse.data;
        dataStore.lastFetched = now;
        console.log('Data successfully cached.');

    } catch (error) {

        if (error.code === 'ECONNABORTED') {
            console.error('Error: External API request timed out.');
        } else if (error.response) {
            console.error(`Error: API responded with status ${error.response.status}`);
        } else {
            console.error('Error: Network failure or malformed URL.');
        }

        throw error;
    }
}

// Middleware 
const ensureDataLoaded = async (req, res, next) => {
    try {
        await fetchData();
        next();
    } catch (error) {
        res.status(503).json({ 
            error: true, 
            message: "Service Unavailable: Unable to fetch upstream data.",
            details: error.message 
        });
    }
};

app.use(express.json());

// List users with filtering
// Filter by name: /api/users?name=Leanne
app.get('/api/users', ensureDataLoaded, (req, res) => {
    const { name } = req.query;
    let results = dataStore.users;

    if (name) {
        results = results.filter(user => 
            user.name.toLowerCase().includes(name.toLowerCase())
        );
    }

    res.json({
        count: results.length,
        data: results
    });
});

// Detailed user view by ID
app.get('/api/users/:id', ensureDataLoaded, (req, res) => {
    const userId = parseInt(req.params.id);
    const user = dataStore.users.find(u => u.id === userId);

    if (!user) {
        return res.status(404).json({ error: true, message: "User not found" });
    }

    const userPosts = dataStore.posts.filter(p => p.userId === userId);

    res.json({
        ...user,
        posts: userPosts
    });
});

// List posts with filtering
// Filter by userId: /api/posts?userId=1
app.get('/api/posts', ensureDataLoaded, (req, res) => {
    const { userId } = req.query;
    let results = dataStore.posts;

    if (userId) {
        results = results.filter(post => post.userId === parseInt(userId));
    }

    res.json({
        count: results.length,
        data: results
    });
});

// Manual refresh endpoint
app.post('/api/refresh', async (req, res) => {
    try {
        dataStore.lastFetched = 0; 
        await fetchData();
        res.json({ message: "Data refreshed successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to refresh data" });
    }
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: true, message: "Internal Server Error" });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Docs: See README.md for endpoint usage.');
});