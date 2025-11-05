import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { IProject } from '../../types';
import { useI18n } from '../../i18n/i18nContext';
import utilStyles from '../../styles/Utils.module.css';
import styles from '../../styles/Dashboard.module.css';
import { useAuth } from '../../context/AuthContext';

interface ProjectCardProps {
    project: IProject;
    onDelete: (projectId: string) => void;
    isCompanyView?: boolean; // New prop to indicate if it's rendered from company dashboard
}

const ProjectCard: FC<ProjectCardProps> = ({ project, onDelete, isCompanyView = false }) => {
    const { t } = useI18n();
    const { authEntityType } = useAuth();

    const handleDeleteClick = () => {
        if (project._id && window.confirm(t('common.confirmDeleteProject', { projectName: project.name }))) {
            onDelete(project._id);
        }
    };

    return (
        <div className={`${utilStyles.card} ${styles.projectCard}`}>
            <h3 className={utilStyles.cardTitle}>{project.name}</h3>
            {project.description && <p className={utilStyles.cardDescription}>{project.description}</p>}
            <p className={utilStyles.cardMeta}>{t('dashboard.formsCount', { count: project.formsCount !== undefined ? project.formsCount : 0 })}</p>
            <div className={utilStyles.cardActions}>
                {project._id && (
                    <Link to={`/projects/${project._id}/forms`} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>{t('dashboard.viewForms')}</Link>
                )}
                {authEntityType === 'company' && isCompanyView && ( // Only company admin can delete projects
                    <button onClick={handleDeleteClick} className={`${utilStyles.button} ${utilStyles.buttonDanger}`}>{t('common.delete')}</button>
                )}
                {authEntityType === 'user' && !isCompanyView && ( // Employee can delete their own projects
                    <button onClick={handleDeleteClick} className={`${utilStyles.button} ${utilStyles.buttonDanger}`}>{t('common.delete')}</button>
                )}
            </div>
        </div>
    );
};

export default ProjectCard;
