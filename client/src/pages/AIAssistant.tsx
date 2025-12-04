import React, { FC, useState, useEffect, useCallback, ChangeEvent, FormEvent, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import { aiService } from '../services/aiService';
import { projectService } from '../services/projectService';
import { formService } from '../services/formService';
import { IProject, IForm, AIChatMessage } from '../types';
import { useI18n } from '../i18n/i18nContext';
import { useAuth } from '../context/AuthContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import styles from '../styles/AIAssistant.module.css';

const AIAssistant: FC = () => {
    const { projectId: routeProjectId, formId: routeFormId } = useParams<{ projectId?: string; formId?: string }>();
    const navigate = useNavigate();
    const { t } = useI18n();
    const { user, company } = useAuth();

    const [projects, setProjects] = useState<IProject[]>([]);
    const [selectedProject, setSelectedProject] = useState<IProject | null>(null);
    const [forms, setForms] = useState<IForm[]>([]);
    const [selectedForm, setSelectedForm] = useState<IForm | null>(null);

    const [chatMessages, setChatMessages] = useState<AIChatMessage[]>([]);
    const [userMessage, setUserMessage] = useState<string>('');
    const [loadingAI, setLoadingAI] = useState<boolean>(false);
    const [loadingData, setLoadingData] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    const chatContainerRef = useRef<HTMLDivElement>(null);

    const fetchProjects = useCallback(async () => {
        try {
            setLoadingData(true);
            const data = await projectService.getAll();
            setProjects(data);

            if (routeProjectId) {
                const projectFromRoute = data.find(p => p._id === routeProjectId);
                if (projectFromRoute) {
                    setSelectedProject(projectFromRoute);
                } else {
                    setError(t('aiAssistant.projectNotFound'));
                }
            }
            setLoadingData(false);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingProjects'));
            setLoadingData(false);
        }
    }, [routeProjectId, t]);

    const fetchForms = useCallback(async (projId: string) => {
        try {
            setLoadingData(true);
            const data = await formService.getByProject(projId);
            setForms(data);

            if (routeFormId) {
                const formFromRoute = data.find(f => f._id === routeFormId);
                if (formFromRoute) {
                    setSelectedForm(formFromRoute);
                } else {
                    setError(t('aiAssistant.formNotFound'));
                }
            }
            setLoadingData(false);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingForms'));
            setLoadingData(false);
        }
    }, [routeFormId, t]);

    const fetchChatHistory = useCallback(async (frmId: string) => {
        try {
            const history = await aiService.getChatHistory(frmId);
            setChatMessages(history);
        } catch (err: any) {
            console.error('Failed to load chat history:', err);
            setChatMessages([]);
            setError(err.response?.data?.msg || t('aiAssistant.errorLoadingHistory'));
        }
    }, [t]);

    // Initial load
    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    // Load forms when project changes
    useEffect(() => {
        if (selectedProject?._id) {
            fetchForms(selectedProject._id);
        } else {
            setForms([]);
            setSelectedForm(null);
        }
    }, [selectedProject, fetchForms]);

    // Load history when form changes
    useEffect(() => {
        if (selectedForm?._id) {
            fetchChatHistory(selectedForm._id);
        } else {
            setChatMessages([]);
        }
    }, [selectedForm, fetchChatHistory]);

    // Auto-scroll
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatMessages, loadingAI]); // Add loadingAI to dependency to scroll when "Thinking..." appears

    const handleProjectChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const projId = e.target.value;
        const project = projects.find(p => p._id === projId) || null;
        setSelectedProject(project);
        setSelectedForm(null);
        setChatMessages([]);
        setError('');
        if (project) {
            navigate(`/ai-assistant/${project._id}`);
        } else {
            navigate('/ai-assistant');
        }
    };

    const handleFormChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const frmId = e.target.value;
        const form = forms.find(f => f._id === frmId) || null;
        setSelectedForm(form);
        setChatMessages([]);
        setError('');
        if (selectedProject && form) {
            navigate(`/ai-assistant/${selectedProject._id}/${form._id}`);
        } else if (selectedProject) {
            navigate(`/ai-assistant/${selectedProject._id}`);
        } else {
            navigate('/ai-assistant');
        }
    };

    const handleSendMessage = async (e: FormEvent) => {
        e.preventDefault();
        if (!userMessage.trim() || !selectedForm?._id) return;

        const newUserMessage: AIChatMessage = { sender: 'user', text: userMessage, timestamp: new Date() };
        setChatMessages(prev => [...prev, newUserMessage]);
        setUserMessage('');
        setLoadingAI(true);
        setError('');

        try {
            const data = await aiService.sendMessage(selectedForm._id, newUserMessage.text);
            
            const aiResponse: AIChatMessage = { sender: 'ai', text: data.response, timestamp: new Date() };
            setChatMessages(prev => [...prev, aiResponse]);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('aiAssistant.chatError'));
            // Опционально: можно не удалять сообщение пользователя, а помечать как "ошибка"
        } finally {
            setLoadingAI(false);
        }
    };

    const getSenderDisplayName = (sender: 'user' | 'ai') => {
        if (sender === 'user') {
            return user?.name || user?.email || company?.name || company?.email || t('common.you');
        }
        return t('aiAssistant.aiName');
    };

    const getSenderAvatar = (sender: 'user' | 'ai') => {
        if (sender === 'user') {
            return user?.avatarUrl || company?.avatarUrl;
        }
        return null;
    };

    if (loadingData && !selectedProject && !selectedForm) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('formBuilder.aiAssistant')}</h1>

                    <section className={`${dashboardStyles.dashboardSection} ${styles.aiAssistantSection}`}>
                        <h2 className={utilStyles.sectionHeading}>{t('aiAssistant.selectProjectForm')}</h2>
                        <div className={styles.selectorGroup}>
                            <div className="form-group">
                                <label htmlFor="project-select">{t('aiAssistant.project')}:</label>
                                <select
                                    id="project-select"
                                    className="input"
                                    value={selectedProject?._id || ''}
                                    onChange={handleProjectChange}
                                    disabled={loadingData}
                                >
                                    <option value="">{t('common.select')}</option>
                                    {projects.map(p => (
                                        <option key={p._id} value={p._id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor="form-select">{t('aiAssistant.form')}:</label>
                                <select
                                    id="form-select"
                                    className="input"
                                    value={selectedForm?._id || ''}
                                    onChange={handleFormChange}
                                    disabled={loadingData || !selectedProject}
                                >
                                    <option value="">{t('common.select')}</option>
                                    {forms.map(f => (
                                        <option key={f._id} value={f._id}>{f.title}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}

                        {selectedForm ? (
                            <div className={styles.chatContainer}>
                                <div className={styles.chatHeader}>
                                    <h3>{t('aiAssistant.chatWithAI')} <span className={utilStyles.textSecondary}>({selectedForm.title})</span></h3>
                                    {selectedForm.description && <p className={styles.chatFormDescription}>{selectedForm.description}</p>}
                                </div>
                                <div ref={chatContainerRef} className={styles.chatHistory}>
                                    {chatMessages.length === 0 ? (
                                        <p className={utilStyles.emptyState}>{t('aiAssistant.startChat')}</p>
                                    ) : (
                                        chatMessages.map((msg, index) => (
                                            <div key={index} className={`${styles.chatMessage} ${msg.sender === 'user' ? styles.userMessage : styles.aiMessage}`}>
                                                <div className={styles.messageSenderInfo}>
                                                    {getSenderAvatar(msg.sender) ? (
                                                        <img src={getSenderAvatar(msg.sender) || ''} alt={getSenderDisplayName(msg.sender)} className={styles.messageAvatar} />
                                                    ) : (
                                                        <span className={styles.messageAvatarPlaceholder}>
                                                            {msg.sender === 'user' ? (getSenderDisplayName(msg.sender)[0]?.toUpperCase() || '?') : 'AI'}
                                                        </span>
                                                    )}
                                                    <span className={styles.messageSenderName}>{getSenderDisplayName(msg.sender)}</span>
                                                    <span className={styles.messageTimestamp}>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                                                </div>
                                                <div className={styles.messageText}>{msg.text}</div>
                                            </div>
                                        ))
                                    )}
                                    {loadingAI && <div className={styles.loadingAImessage}>{t('aiAssistant.loadingResponse')}</div>}
                                </div>
                                <form onSubmit={handleSendMessage} className={styles.chatInputForm}>
                                    <textarea
                                        className="input textarea"
                                        value={userMessage}
                                        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setUserMessage(e.target.value)}
                                        placeholder={t('aiAssistant.chatPlaceholder')}
                                        rows={2}
                                        disabled={loadingAI}
                                    />
                                    <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loadingAI || !selectedForm}>
                                        {loadingAI ? t('common.sending') : t('aiAssistant.sendMessage')}
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <p className={utilStyles.emptyState}>{t('aiAssistant.noFormSelected')}</p>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

export default AIAssistant;