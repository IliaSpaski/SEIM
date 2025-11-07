// server/server.js
const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

dotenv.config();

connectDB();

const app = express();

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/forms', require('./routes/forms'));
app.use('/api/public/forms', require('./routes/publicForms'));


app.post('/api/ai/generate-form', async (req, res) => {
    console.log('AI generate form request received:', req.body);
    const { goal, audience } = req.body; 

    if (!process.env.AI_SERVICE_URL) {
        return res.status(500).json({ msg: 'AI service URL is not configured.' });
    }
    if (!goal) {
        return res.status(400).json({ msg: 'AI generation requires a goal description.' });
    }

    try {
        const aiResponse = await axios.post(process.env.AI_SERVICE_URL, {
            prompt: `Generate a form based on the following goal: "${goal}". Audience: "${audience || 'general'}"`
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.AI_API_KEY}`
            }
        });
        const generatedForm = aiResponse.data;

        if (!generatedForm || !generatedForm.title || !Array.isArray(generatedForm.questions)) {
            console.error('AI response malformed:', generatedForm);
            return res.status(500).json({ msg: 'AI returned an invalid form structure.' });
        }

        res.status(200).json(generatedForm);

    } catch (err) {
        console.error('Error calling AI service:', err.message);
        if (err.response) {
            console.error('AI Service response data:', err.response.data);
            console.error('AI Service response status:', err.response.status);
        }
        res.status(500).send('Server error when generating form with AI');
    }
});

if (process.env.NODE_ENV === 'production') {

    app.use(express.static(path.join(__dirname, 'public')));

    app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, 'public', 'index.html'));
    });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));