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

const CLIENT_URL = process.env.CLIENT_URL || '*';
app.use(cors({
    origin: CLIENT_URL,
    credentials: true
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/forms', require('./routes/forms'));
app.use('/api/public/forms', require('./routes/publicForms'));
app.use('/api/analytics', require('./routes/analytics'));

function getAIOrigin(aiServiceUrl) {
    try {
        const parsed = new URL(aiServiceUrl);
        return parsed.origin;
    } catch (e) {
        return aiServiceUrl.replace(/\/+$/, '');
    }
}

function getAIGenerateEndpoint(aiServiceUrl) {
    try {
        const parsed = new URL(aiServiceUrl);
        if (parsed.pathname && parsed.pathname.includes('generate')) {
            return aiServiceUrl.replace(/\/+$/, '');
        }
        return `${parsed.origin}/api/generate`;
    } catch (e) {
        if (/generate/i.test(aiServiceUrl)) return aiServiceUrl.replace(/\/+$/, '');
        return `${aiServiceUrl.replace(/\/+$/, '')}/api/generate`;
    }
}

function getAIChatEndpoint(aiServiceUrl) {
    const origin = getAIOrigin(aiServiceUrl);
    return `${origin}/chat`;
}

const AI_AXIOS_OPTIONS = {
    timeout: 15000, 
};

app.post('/api/ai/generate-form', async (req, res) => {
    console.log('AI generate form request received:', req.body);
    const { goal } = req.body;

    if (!goal) {
        return res.status(400).json({ msg: 'AI generation requires a goal description.' });
    }

    if (!process.env.AI_SERVICE_URL) {
        console.error('AI_SERVICE_URL not configured in .env');
        return res.status(500).json({ msg: 'AI service URL is not configured.' });
    }

    const aiGenerateUrl = getAIGenerateEndpoint(process.env.AI_SERVICE_URL);
    console.log('Calling AI generate endpoint:', aiGenerateUrl);

    try {
        const forwardHeaders = {
            'Content-Type': 'application/json',
            ...(req.headers.authorization ? { Authorization: req.headers.authorization } : {}),
            ...(process.env.AI_SERVICE_API_KEY ? { 'x-api-key': process.env.AI_SERVICE_API_KEY } : {})
        };

        const aiResponse = await axios.post(aiGenerateUrl, { goal }, {
            headers: forwardHeaders,
            ...AI_AXIOS_OPTIONS
        });

        const generatedForm = aiResponse.data;

        if (!generatedForm || typeof generatedForm !== 'object' || !generatedForm.title || !Array.isArray(generatedForm.questions)) {
            console.error('AI response malformed:', generatedForm);
            return res.status(500).json({ msg: 'AI returned an invalid form structure.' });
        }

        console.log('AI form generated successfully');
        return res.status(200).json(generatedForm);


    } catch (err) {
        console.error('Error calling AI service (generate):', err.message);
        if (err.response) {
            console.error('AI Service response data:', err.response.data);
            console.error('AI Service response status:', err.response.status);
            return res.status(err.response.status || 500).json({ msg: err.response.data || 'Error from AI service.' });
        }
        return res.status(500).send('Server error when generating form with AI');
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

        const aiChatUrl = getAIChatEndpoint(process.env.AI_SERVICE_URL);

        const forwardHeaders = {
            'Content-Type': 'application/json',
            ...(req.headers.authorization ? { Authorization: req.headers.authorization } : {})
        };

        const aiResponse = await axios.post(aiChatUrl, externalAIPayload, {
            headers: forwardHeaders,
            ...AI_AXIOS_OPTIONS
        });

        console.log(externalAIPayload);
        const aiChatMessage = aiResponse.data;

        if (!aiChatMessage || typeof aiChatMessage.response !== 'string') {
            console.error('AI chat response malformed:', aiChatMessage);
            return res.status(500).json({ msg: 'AI returned an invalid chat response.' });
        }


        chatHistoryDoc.messages.push({ sender: 'ai', text: aiChatMessage.response, timestamp: new Date() });
        chatHistoryDoc.updatedAt = new Date();
        await chatHistoryDoc.save();

        return res.status(200).json({ response: aiChatMessage.response });

    } catch (err) {
        console.error('Error calling AI service for chat:', err.message);
        if (err.response) {
            console.error('AI Service (chat) response data:', err.response.data);
            console.error('AI Service (chat) response status:', err.response.status);
            return res.status(err.response.status || 500).json({ msg: err.response.data?.msg || 'Error from AI service.' });
        }
        return res.status(500).send('Server error when chatting with AI');
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
