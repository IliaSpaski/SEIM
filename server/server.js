const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const Form = require('./models/Form');
const AIChatHistory = require('./models/AIChatHistory');
const authMiddleware = require('./middleware/auth');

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
app.use('/api/analytics', require('./routes/analytics'));

app.post('/api/ai/generate-form', authMiddleware, async (req, res) => {
    console.log('AI generate form request received:', req.body);
    const { goal, audience } = req.body;

    if (!process.env.AI_SERVICE_URL) {
        const mockForm = {
            title: goal || "Сгенерированная форма (заглушка)",
            description: audience ? `Описание для ${audience} (заглушка)` : "Описание сгенерированной формы (заглушка)",
            questions: [
                { id: 'q_mock1', type: 'short-text', text: 'Как вас зовут?', required: true },
                { id: 'q_mock2', type: 'long-text', text: 'Опишите ваши ожидания от сервиса', required: false },
                { id: 'q_mock3', type: 'single-choice', text: 'Насколько вы удовлетворены нашим сервисом?', options: ['Очень доволен', 'Доволен', 'Нейтрально', 'Недоволен', 'Очень недоволен'], required: true },
            ],
            status: 'draft',
            shareSlug: 'generated-mock-form-' + Math.random().toString(36).substring(7)
        };
        return res.status(200).json(mockForm);
    }
    if (!goal) {
        return res.status(400).json({ msg: 'AI generation requires a goal description.' });
    }

    try {
        const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/generate`, {
            prompt: `Generate a form based on the following goal: "${goal}". Audience: "${audience || 'general'}"`,
            goal: goal,
            audience: audience
        }, {
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const generatedForm = aiResponse.data;

        if (!generatedForm || !generatedForm.title || !Array.isArray(generatedForm.questions)) {
            console.error('AI response malformed:', generatedForm);
            return res.status(500).json({ msg: 'AI returned an invalid form structure.' });
        }

        res.status(200).json(generatedForm);

    } catch (err) {
        console.error('Error calling AI service for form generation:', err.message);
        if (err.response) {
            console.error('AI Service (generate) response data:', err.response.data);
            console.error('AI Service (generate) response status:', err.response.status);
        }
        res.status(500).send('Server error when generating form with AI');
    }
});

app.get('/api/ai/chat-history/:formId', authMiddleware, async (req, res) => {
    const { formId } = req.params;
    const authEntityId = req.authEntityType === 'user' ? req.user.id : req.company.id;
    const authEntityType = req.authEntityType;

    try {
        const chatHistory = await AIChatHistory.findOne({
            form: formId,
            authEntityId,
            authEntityType
        }).select('messages');

        res.status(200).json(chatHistory ? chatHistory.messages : []);
    } catch (err) {
        console.error('Error fetching AI chat history:', err.message);
        res.status(500).send('Server error fetching AI chat history');
    }
});

app.post('/api/ai/chat', authMiddleware, async (req, res) => {
    console.log('AI chat request received:', req.body);
    const { formId, userMessage } = req.body;
    const authEntityId = req.authEntityType === 'user' ? req.user.id : req.company.id;
    const authEntityType = req.authEntityType;

    if (!process.env.AI_SERVICE_URL) {
        return res.status(500).json({ msg: 'AI service URL is not configured. Cannot proceed without a real AI endpoint.' });
    }
    if (!formId || !userMessage) {
        return res.status(400).json({ msg: 'Form ID and user message are required for AI chat.' });
    }

    try {
        const form = await Form.findById(formId);
        if (!form) {
            return res.status(404).json({ msg: 'Form not found for AI chat context.' });
        }

        let chatHistoryDoc = await AIChatHistory.findOne({ form: formId, authEntityId, authEntityType });

        if (!chatHistoryDoc) {
            chatHistoryDoc = new AIChatHistory({
                form: formId,
                authEntityId,
                authEntityType,
                messages: []
            });
        }

        chatHistoryDoc.messages.push({ sender: 'user', text: userMessage, timestamp: new Date() });
        chatHistoryDoc.updatedAt = new Date();
        await chatHistoryDoc.save();

        const externalAIPayload = {
            formId: formId,
            userMessage: userMessage,
            history: chatHistoryDoc.messages.slice(-10) 
        };

        const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/chat`, externalAIPayload, {
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const aiChatMessage = aiResponse.data;

        if (!aiChatMessage || typeof aiChatMessage.response !== 'string') {
            console.error('AI chat response malformed:', aiChatMessage);
            return res.status(500).json({ msg: 'AI returned an invalid chat response.' });
        }

        chatHistoryDoc.messages.push({ sender: 'ai', text: aiChatMessage.response, timestamp: new Date() });
        chatHistoryDoc.updatedAt = new Date();
        await chatHistoryDoc.save();

        res.status(200).json({ response: aiChatMessage.response });

    } catch (err) {
        console.error('Error calling AI service for chat:', err.message);
        if (err.response) {
            console.error('AI Service (chat) response data:', err.response.data);
            console.error('AI Service (chat) response status:', err.response.status);
            return res.status(err.response.status || 500).json({ msg: err.response.data?.msg || 'Error from AI service.' });
        }
        res.status(500).send('Server error when chatting with AI');
    }
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));