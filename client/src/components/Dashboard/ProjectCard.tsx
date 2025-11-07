import React, { FC, useState } from 'react';
import { Link } from 'react-router-dom';
import { IProject, IUserMin } from '../../types';
import { useI18n } from '../../i18n/i18nContext';
import utilStyles from '../../styles/Utils.module.css';
import styles from '../../styles/Dashboard.module.css';
import { useAuth } from '../../context/AuthContext';
import ManageCollaboratorsModal from '../Project/ManageCollaboratorsModal';

interface ProjectCardProps {
    project: IProject;
    onDelete: (projectId: string) => void;
    isCompanyView?: boolean;
}

const ProjectCard: FC<ProjectCardProps> = ({ project, onDelete, isCompanyView = false }) => {
    const { t } = useI18n();
    const { authEntityType, company } = useAuth();
    const [isManageCollaboratorsModalOpen, setIsManageCollaboratorsModalOpen] = useState(false);

    const handleDeleteClick = () => {
        if (project._id && window.confirm(t('common.confirmDeleteProject', { projectName: project.name }))) {
            onDelete(project._id);
        }
    };

    const creatorName = typeof project.creator === 'object' ? (project.creator as IUserMin).name || (project.creator as IUserMin).email : t('common.na');

    return (
        <div className={`${utilStyles.card} ${styles.projectCard}`}>
            <h3 className={utilStyles.cardTitle}>{project.name}</h3>
            {project.description && <p className={utilStyles.cardDescription}>{project.description}</p>}
            <p className={utilStyles.cardMeta}>
                {t('dashboard.formsCount', { count: project.formsCount !== undefined ? project.formsCount : 0 })} <br />
                {t('project.createdBy')}: {creatorName}
            </p>
            <div className={utilStyles.cardActions}>
                {project._id && (
                    <>
                        <Link to={`/projects/${project._id}/forms`} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>{t('dashboard.viewForms')}</Link>
                        {authEntityType === 'company' && isCompanyView && (
                            <>
                                <button
                                    onClick={() => setIsManageCollaboratorsModalOpen(true)}
                                    className={`${utilStyles.button} ${utilStyles.buttonInfo}`}
                                >
                                    {t('project.manageCollaborators')}
                                </button>
                                <button onClick={handleDeleteClick} className={`${utilStyles.button} ${utilStyles.buttonDanger}`}>{t('common.delete')}</button>
                            </>
                        )}
                        {authEntityType === 'user' && !isCompanyView && (
                            <button onClick={handleDeleteClick} className={`${utilStyles.button} ${utilStyles.buttonDanger}`}>{t('common.delete')}</button>
                        )}
                    </>
                )}
            </div>

            {isManageCollaboratorsModalOpen && company && project._id && (
                <ManageCollaboratorsModal
                    projectId={project._id}
                    companyId={company._id}
                    currentCollaborators={project.collaborators || []}
                    onClose={() => setIsManageCollaboratorsModalOpen(false)}
                    onSave={() => { setIsManageCollaboratorsModalOpen(false); }}
                />
            )}
        </div>
    );
};

export default ProjectCard;