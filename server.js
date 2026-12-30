require('dotenv').config();
const express = require('express');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();

const PORT = process.env.PORT || 3000;

// Enable JSON request body parsing
app.use(express.json());

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey && supabaseUrl !== 'YOUR_SUPABASE_PROJECT_URL') {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
  } catch (err) {
    console.error('⚠️ Failed to initialize Supabase client:', err.message);
  }
} else {
  console.warn('⚠️ Supabase environment variables missing or set to default placeholder in .env');
}

// Serve static assets from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// API Health Check Endpoint for Supabase Connection
app.get('/api/test-supabase', async (req, res) => {
  if (!supabase) {
    return res.json({
      connected: false,
      error: 'Supabase client is not initialized. Please configure SUPABASE_URL and SUPABASE_KEY in your .env file.'
    });
  }
  try {
    const { data, error } = await supabase.from('test').select('count', { count: 'exact', head: true });
    if (error) {
      return res.json({
        connected: false,
        error: error.message || 'Failed to connect to Supabase table'
      });
    }
    return res.json({
      connected: true,
      message: 'Supabase connected successfully'
    });
  } catch (err) {
    return res.json({
      connected: false,
      error: err.message || 'Unexpected error testing Supabase connection'
    });
  }
});

// API Endpoint to Fetch Test Data from Supabase
app.get('/api/test-data', async (req, res) => {
  if (!supabase) {
    return res.status(500).json({
      error: 'Supabase client is not initialized. Please configure SUPABASE_URL and SUPABASE_KEY in your .env file.'
    });
  }
  try {
    const { data, error } = await supabase.from('test').select('*');
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error while fetching test data' });
  }
});

// Secure Login Route
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Fallback route for single page navigation or 404
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`ULTRON COMS RELAY SERVER STARTING...`);
  console.log(`STATUS: OPERATIONAL`);
  console.log(`PORT: ${PORT}`);
  console.log(`LOCAL ENDPOINT: http://localhost:${PORT}`);
  console.log(`====================================================`);
});

