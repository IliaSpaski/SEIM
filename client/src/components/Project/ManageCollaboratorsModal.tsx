import React, { FC, useState, useEffect } from 'react';
import API from '../../api/api';
import { IUserMin } from '../../types';
import { useI18n } from '../../i18n/i18nContext';
import modalStyles from '../../styles/Modals.module.css';
import utilStyles from '../../styles/Utils.module.css';

interface ManageCollaboratorsModalProps {
    projectId: string;
    companyId: string;
    currentCollaborators: string[];
    onClose: () => void;
    onSave: () => void;
}

const ManageCollaboratorsModal: FC<ManageCollaboratorsModalProps> = ({
    projectId,
    companyId,
    currentCollaborators,
    onClose,
    onSave,
}) => {
    const { t } = useI18n();
    const [allEmployees, setAllEmployees] = useState<IUserMin[]>([]);
    const [selectedCollaborators, setSelectedCollaborators] = useState<string[]>(currentCollaborators);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                setLoading(true);
                const res = await API.get<IUserMin[]>(`/users/company/${companyId}`);
                setAllEmployees(res.data);
                setLoading(false);
            } catch (err: any) {
                setError(err.response?.data?.msg || t('company.errorLoadingEmployees'));
                setLoading(false);
            }
        };
        fetchEmployees();
    }, [companyId, t]);

    const handleCheckboxChange = (employeeId: string) => {
        setSelectedCollaborators(prev =>
            prev.includes(employeeId) ? prev.filter(id => id !== employeeId) : [...prev, employeeId]
        );
    };

    const handleSave = async () => {
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            await API.put(`/projects/${projectId}`, { collaborators: selectedCollaborators });
            setSuccess(t('project.collaboratorsUpdatedSuccess'));
            onSave();
        } catch (err: any) {
            setError(err.response?.data?.msg || t('project.collaboratorsUpdateError'));
        } finally {
            setLoading(false);
        }
    };

    if (loading && allEmployees.length === 0) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;

    return (
        <div className={modalStyles.modalOverlay}>
            <div className={modalStyles.modal}>
                <h3 className={modalStyles.modalTitle}>{t('project.manageCollaborators')}</h3>
                <p className={modalStyles.modalDescription}>{t('project.selectEmployeesForProject')}</p>

                {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}

                <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius-sm)', padding: 'var(--spacing-sm)' }}>
                    {allEmployees.length === 0 ? (
                        <p className={utilStyles.emptyState}>{t('company.noEmployeesYet')}</p>
                    ) : (
                        allEmployees.map(employee => (
                            <div key={employee._id} className="checkbox-group" style={{ marginBottom: 'var(--spacing-xs)' }}>
                                <input
                                    type="checkbox"
                                    id={`employee-${employee._id}`}
                                    checked={selectedCollaborators.includes(employee._id)}
                                    onChange={() => handleCheckboxChange(employee._id)}
                                />
                                <label htmlFor={`employee-${employee._id}`}>{employee.name || employee.email}</label>
                            </div>
                        ))
                    )}
                </div>

                <div className={modalStyles.modalActions}>
                    <button type="button" onClick={onClose} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.cancel')}</button>
                    <button type="button" onClick={handleSave} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading}>
                        {loading ? t('common.saving') : t('common.save')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ManageCollaboratorsModal;
