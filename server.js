const express = require('express');
const db = require('./config/db'); // This triggers the database connection
const profileRoutes = require('./services/profileRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api', profileRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'GitHub Profile Analyzer API is running' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
