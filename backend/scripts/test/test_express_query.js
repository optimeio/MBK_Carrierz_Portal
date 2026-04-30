const express = require('express');
const app = express();

app.use((req, res, next) => {
    try {
        req.query = { foo: 'bar' };
        console.log('Successfully set req.query');
    } catch (err) {
        console.error('Failed to set req.query:', err.message);
    }
    next();
});

app.get('/', (req, res) => {
    res.send('Hello');
});

app.listen(3000, () => {
    console.log('Server running on 3000');
    // Make a request to self
    const http = require('http');
    http.get('http://localhost:3000', (res) => {
        console.log('Response status:', res.statusCode);
        process.exit(0);
    });
});
