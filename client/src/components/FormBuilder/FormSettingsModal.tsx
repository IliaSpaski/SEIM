import { FC, useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { IForm } from '../../types';
import { useI18n } from '../../i18n/i18nContext';
import modalStyles from '../../styles/Modals.module.css';
import utilStyles from '../../styles/Utils.module.css';
import settingsModalStyles from '../../styles/FormSettingsModal.module.css';
import DOMPurify from 'dompurify';

interface FormSettingsModalProps {
    form: IForm;
    onSave: (updatedSettings: Partial<IForm>) => void;
    onClose: () => void;
    loading: boolean;
}

const FormSettingsModal: FC<FormSettingsModalProps> = ({ form, onSave, onClose, loading }) => {
    const { t } = useI18n();
    const [settings, setSettings] = useState<Partial<IForm>>({
        title: form.title,
        description: form.description,
        status: form.status,
        responseLimit: form.responseLimit,
        startDate: form.startDate,
        endDate: form.endDate,
        postSubmitMessage: form.postSubmitMessage,
        collectIpAddress: form.collectIpAddress,
        limitOneResponsePerIp: form.limitOneResponsePerIp,
        displayPiiConsentBlock: form.displayPiiConsentBlock,
    });
    const [localError, setLocalError] = useState<string>('');

    useEffect(() => {
        setSettings({
            title: form.title,
            description: form.description,
            status: form.status,
            responseLimit: form.responseLimit,
            startDate: form.startDate,
            endDate: form.endDate,
            postSubmitMessage: form.postSubmitMessage,
            collectIpAddress: form.collectIpAddress,
            limitOneResponsePerIp: form.limitOneResponsePerIp,
            displayPiiConsentBlock: form.displayPiiConsentBlock,
        });
    }, [form]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;


            if (name === 'limitOneResponsePerIp' && checked) {
                setSettings(prev => ({
                    ...prev,
                    [name]: checked,
                    collectIpAddress: true
                }));
            }
            else if (name === 'collectIpAddress' && !checked) {
                setSettings(prev => ({
                    ...prev,
                    [name]: checked,
                    limitOneResponsePerIp: false
                }));
            }
            else {
                setSettings(prev => ({ ...prev, [name]: checked }));
            }
        } else if (name === 'responseLimit') {
            setSettings(prev => ({ ...prev, [name]: value === '' ? undefined : Number(value) }));
        } else {
            setSettings(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSave = (e: FormEvent) => {
        e.preventDefault();
        setLocalError('');
        if (!settings.title?.trim()) {
            setLocalError(t('formSettings.titleRequired'));
            return;
        }
        onSave(settings);
    };

    return (
        <div className={modalStyles.modalOverlay}>
            <div className={`${modalStyles.modal} ${modalStyles.modalLg}`}>
                <h3 className={modalStyles.modalTitle}>{t('formSettings.formSettings')}</h3>
                <form onSubmit={handleSave}>
                    <div className="form-group">
                        <label htmlFor="title">{t('formSettings.formTitle')}</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            className="input"
                            value={settings.title || ''}
                            onChange={handleChange}
                            placeholder={t('formSettings.formTitlePlaceholder')}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="description">{t('formSettings.formDescription')}</label>
                        <textarea
                            id="description"
                            name="description"
                            className="textarea"
                            value={settings.description || ''}
                            onChange={handleChange}
                            placeholder={t('formSettings.formDescriptionPlaceholder')}
                            rows={3}
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="status">{t('common.status')}</label>
                        <select
                            id="status"
                            name="status"
                            className="input"
                            value={settings.status || 'draft'}
                            onChange={handleChange}
                        >
                            <option value="draft">{t('dashboard.formStatusDraft')}</option>
                            <option value="active">{t('dashboard.formStatusActive')}</option>
                            <option value="completed">{t('dashboard.formStatusCompleted')}</option>
                        </select>
                    </div>

                    <h4 className={settingsModalStyles.sectionHeading}>{t('formSettings.responseLimit')}</h4>
                    <div className="form-group">
                        <label htmlFor="responseLimit">{t('formSettings.maxResponses')}</label>
                        <input
                            type="number"
                            id="responseLimit"
                            name="responseLimit"
                            className="input"
                            value={settings.responseLimit || ''}
                            onChange={handleChange}
                            placeholder={t('formSettings.noLimit')}
                            min="1"
                        />
                        <small className="help-text">{t('formSettings.allowOneResponseHelp')}</small>
                    </div>

                    <h4 className={settingsModalStyles.sectionHeading}>{t('formSettings.dates')}</h4>
                    <div className="form-group">
                        <label htmlFor="startDate">{t('formSettings.startDate')}</label>
                        <input
                            type="date"
                            id="startDate"
                            name="startDate"
                            className="input"
                            value={settings.startDate ? new Date(settings.startDate).toISOString().split('T')[0] : ''}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="endDate">{t('formSettings.endDate')}</label>
                        <input
                            type="date"
                            id="endDate"
                            name="endDate"
                            className="input"
                            value={settings.endDate ? new Date(settings.endDate).toISOString().split('T')[0] : ''}
                            onChange={handleChange}
                        />
                    </div>

                    <h4 className={settingsModalStyles.sectionHeading}>{t('formSettings.postSubmitMessage')}</h4>
                    <div className="form-group">
                        <label htmlFor="postSubmitMessage">{t('formSettings.message')}</label>
                        <textarea
                            id="postSubmitMessage"
                            name="postSubmitMessage"
                            className="textarea"
                            value={settings.postSubmitMessage || ''}
                            onChange={handleChange}
                            placeholder={t('formSettings.defaultThankYou')}
                            rows={2}
                        />
                    </div>

                    <h4 className={settingsModalStyles.sectionHeading}>{t('formSettings.privacySettings')}</h4>
                    <div className="form-group checkbox-group">
                        <input
                            type="checkbox"
                            id="collectIpAddress"
                            name="collectIpAddress"
                            checked={settings.collectIpAddress || false}
                            onChange={handleChange}
                            disabled={settings.limitOneResponsePerIp}
                        />
                        <label htmlFor="collectIpAddress">{t('formSettings.collectIpAddresses')}</label>
                        <small className="help-text">{t('formSettings.collectIpAddressesHelp')}</small>
                    </div>
                    <div className="form-group checkbox-group">
                        <input
                            type="checkbox"
                            id="limitOneResponsePerIp"
                            name="limitOneResponsePerIp"
                            checked={settings.limitOneResponsePerIp || false}
                            onChange={handleChange}
                        />
                        <label htmlFor="limitOneResponsePerIp">{t('formSettings.limitOneResponsePerIp')}</label>
                        <small className="help-text">{t('formSettings.limitOneResponsePerIpHelp')}</small>
                    </div>
                    <div className="form-group checkbox-group">
                        <input
                            type="checkbox"
                            id="displayPiiConsentBlock"
                            name="displayPiiConsentBlock"
                            checked={settings.displayPiiConsentBlock || false}
                            onChange={handleChange}
                        />
                        <label htmlFor="displayPiiConsentBlock">{t('formSettings.displayPiiConsent')}</label>
                        <small className="help-text">{t('formSettings.displayPiiConsentHelp')}</small>
                    </div>
                    {settings.displayPiiConsentBlock && (
                        <div className={settingsModalStyles.piiConsentBlockPreview}>
                            <h5 className={settingsModalStyles.piiConsentTitle}>{t('formSettings.piiConsentDocumentTitle')}</h5>
                            <div className={settingsModalStyles.piiConsentText} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(t('formSettings.piiConsentDocumentText', { respondentName: t('common.respondentNamePlaceholder') })) }}></div>
                        </div>
                    )}


                    {localError && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{localError}</p>}
                    <div className={modalStyles.modalActions}>
                        <button type="button" onClick={onClose} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.cancel')}</button>
                        <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading}>{t('common.saveSettings')}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FormSettingsModal;
