const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cors = require('cors');
const path = require('path');

dotenv.config();

connectDB();

const app = express();

app.use(cors({ origin: '*', credentials: true })); // Временно
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/forms', require('./routes/forms'));
app.use('/api/public/forms', require('./routes/publicForms'));

// AI route, no change
app.post('/api/ai/generate-form', (req, res) => {
    console.log('AI generate form request received:', req.body);
    const mockForm = {
        title: req.body.goal || "Сгенерированная форма",
        description: req.body.audience || "Описание сгенерированной формы",
        questions: [
            { id: 'q1', type: 'short-text', text: 'Как вас зовут?', required: true },
            { id: 'q2', type: 'long-text', text: 'Опишите ваши ожидания от сервиса', required: false },
            { id: 'q3', type: 'single-choice', text: 'Насколько вы удовлетворены нашим сервисом?', options: ['Очень доволен', 'Доволен', 'Нейтрально', 'Недоволен', 'Очень недоволен'], required: true },
        ],
        status: 'draft',
        shareSlug: 'generated-form-' + Math.random().toString(36).substring(7)
    };
    res.status(200).json(mockForm);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
