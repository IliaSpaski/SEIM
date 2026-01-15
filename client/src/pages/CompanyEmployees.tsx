import React, { FC, useState, useEffect, useCallback, ChangeEvent, FormEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import API from '../api/api';
import { IUser } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import modalStyles from '../styles/Modals.module.css';
import employeesStyles from '../styles/CompanyEmployees.module.css';
import { useAuth } from '../context/AuthContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { fontBase64 } from '../fonts/Roboto-Regular';

const CompanyEmployees: FC = () => {
    const { companyId } = useParams<{ companyId: string }>();
    const { t } = useI18n();
    const { company } = useAuth();

    const [employees, setEmployees] = useState<IUser[]>([]);
    const [filteredEmployees, setFilteredEmployees] = useState<IUser[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');

    const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState<boolean>(false);
    const [newEmployeeData, setNewEmployeeData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [isEditEmployeeModalOpen, setIsEditEmployeeModalOpen] = useState<boolean>(false);
    const [currentEmployee, setCurrentEmployee] = useState<IUser | null>(null);
    const [editedEmployeeData, setEditedEmployeeData] = useState({
        name: '',
        email: '',
        password: '',
        isActive: true
    });

    const fetchEmployees = useCallback(async () => {
        if (!companyId) return;
        try {
            setLoading(true);
            const res = await API.get<IUser[]>(`/users/company/${companyId}`);
            setEmployees(res.data);
            setLoading(false);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('company.errorLoadingEmployees'));
            setLoading(false);
        }
    }, [companyId, t]);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    useEffect(() => {
        const lowercasedSearchTerm = searchTerm.toLowerCase();
        const filtered = employees.filter(employee =>
            (employee.email && employee.email.toLowerCase().includes(lowercasedSearchTerm)) ||
            (employee.name && employee.name.toLowerCase().includes(lowercasedSearchTerm))
        );
        setFilteredEmployees(filtered);
    }, [employees, searchTerm]);

    const handleNewEmployeeChange = (e: ChangeEvent<HTMLInputElement>) => {
        setNewEmployeeData({ ...newEmployeeData, [e.target.name]: e.target.value });
    };

    const handleAddEmployee = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            await API.post(`/users/company/${companyId}`, newEmployeeData);
            setSuccess(t('company.employeeAddedSuccess'));
            setNewEmployeeData({ name: '', email: '', password: '' });
            setIsAddEmployeeModalOpen(false);
            fetchEmployees();
        } catch (err: any) {
            setError(err.response?.data?.msg || t('company.addEmployeeError'));
        } finally {
            setLoading(false);
        }
    };

    const handleEditEmployeeClick = (employee: IUser) => {
        setCurrentEmployee(employee);
        setEditedEmployeeData({
            name: employee.name || '',
            email: employee.email,
            password: '',
            isActive: employee.isActive
        });
        setIsEditEmployeeModalOpen(true);
    };

    const handleEditedEmployeeChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setEditedEmployeeData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleUpdateEmployee = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        if (!currentEmployee) return;

        try {
            const updatePayload: { name: string, email: string, password?: string, isActive: boolean } = {
                name: editedEmployeeData.name,
                email: editedEmployeeData.email,
                isActive: editedEmployeeData.isActive
            };
            if (editedEmployeeData.password) {
                updatePayload.password = editedEmployeeData.password;
            }

            await API.put(`/users/company/${companyId}/${currentEmployee._id}`, updatePayload);
            setSuccess(t('company.employeeUpdatedSuccess'));
            setIsEditEmployeeModalOpen(false);
            fetchEmployees();
        } catch (err: any) {
            setError(err.response?.data?.msg || t('company.updateEmployeeError'));
        } finally {
            setLoading(false);
        }
    };

    const handleToggleEmployeeActiveStatus = async (employeeId: string, currentStatus: boolean) => {
        if (window.confirm(currentStatus ? t('company.confirmDeactivateEmployee') : t('company.confirmActivateEmployee', { employeeEmail: employees.find(e => e._id === employeeId)?.email || '...' }))) {
            try {
                setLoading(true);
                await API.put(`/users/company/${companyId}/${employeeId}`, { isActive: !currentStatus });
                setSuccess(currentStatus ? t('company.employeeDeactivatedSuccess') : t('company.employeeActivatedSuccess'));
                fetchEmployees();
            } catch (err: any) {
                setError(err.response?.data?.msg || t('company.updateEmployeeError'));
            } finally {
                setLoading(false);
            }
        }
    };
    const handleDownloadPDF = () => {
        const doc = new jsPDF();
        const companyName = company?.name || "Company";

        const fontName = "Roboto-Regular";
        const fontFile = "Roboto-Regular.ttf";

        doc.addFileToVFS(fontFile, fontBase64);
        doc.addFont(fontFile, fontName, "normal");
        doc.setFont(fontName); 

        doc.setFontSize(18);
        doc.text(`${t('company.employeeListFor')}: ${companyName}`, 14, 22);

        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`${t('company.reportGeneratedOn')}: ${new Date().toLocaleDateString()}`, 14, 30);

        const tableColumn = ["Email", "Name", "Status"];
        const tableRows: any[] = [];

        employees.forEach(emp => {
            const status = emp.isActive ? t('company.statusActive') : t('company.statusDeactivated');
            const employeeData = [
                emp.email,
                emp.name || "N/A",
                status
            ];
            tableRows.push(employeeData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 40,
            theme: 'grid',
            styles: {
                font: fontName, 
                fontSize: 10
            },
            headStyles: { fillColor: [90, 103, 216] }, 

            didDrawPage: (data) => {
                const doc = data.doc;
                const pageSize = doc.internal.pageSize;
                const pageWidth = pageSize.width ? pageSize.width : pageSize.getWidth();
                const pageHeight = pageSize.height ? pageSize.height : pageSize.getHeight();

                doc.saveGraphicsState();
                doc.setGState(new doc.GState({ opacity: 0.1 }));
                doc.setFontSize(40);
                doc.setTextColor(150);
                doc.setFont(fontName);

                const text = companyName.toUpperCase();

                doc.text(text, pageWidth / 2, pageHeight / 2, {
                    align: 'center',
                    angle: 45,
                    renderingMode: 'fill'
                });

                doc.restoreGraphicsState();
            }
        });

        doc.save(`${t('company.employeeListFileName')}_${companyName}.pdf`);
    };

    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <div className={employeesStyles.employeesHeader}>
                        <h1 className={dashboardStyles.mainTitle}>{t('company.employees')}</h1>
                        <div className={employeesStyles.headerActions}>
                            <button
                                onClick={handleDownloadPDF}
                                className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${employeesStyles.downloadButton}`}
                            >
                                <i className="fas fa-file-pdf"></i> PDF
                            </button>
                            <button onClick={() => setIsAddEmployeeModalOpen(true)} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                                <i className="fas fa-user-plus"></i> {t('company.addEmployee')}
                            </button>
                        </div>
                    </div>

                    <section className={dashboardStyles.dashboardSection}>
                        <div className={employeesStyles.controlsBar}>
                            <div className={employeesStyles.searchBox}>
                                <i className="fas fa-search"></i>
                                <input
                                    type="text"
                                    placeholder={t('company.searchByEmailOrName')}
                                    className="input"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                        {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}

                        <div className={employeesStyles.employeeTableContainer}>
                            {filteredEmployees.length === 0 ? (
                                <p className={utilStyles.emptyState}>{t('company.noEmployeesFound')}</p>
                            ) : (
                                <table className={employeesStyles.employeeTable}>
                                    <thead>
                                        <tr>
                                            <th>{t('auth.email')}</th>
                                            <th>{t('profile.name')}</th>
                                            <th>{t('company.status')}</th>
                                            <th className={employeesStyles.actionsHeader}>{t('common.actions')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredEmployees.map(employee => (
                                            <tr key={employee._id}>
                                                <td>{employee.email}</td>
                                                <td>{employee.name || t('common.na')}</td>
                                                <td>
                                                    <span className={`${utilStyles.tag} ${employee.isActive ? utilStyles.tagActive : utilStyles.tagCompleted}`}>
                                                        {employee.isActive ? t('company.statusActive') : t('company.statusDeactivated')}
                                                    </span>
                                                </td>
                                                <td className={employeesStyles.actionsCell}>
                                                    <div className={employeesStyles.dropdown}>
                                                        <button className={employeesStyles.dropdownToggle}>
                                                            <i className="fas fa-ellipsis-v"></i>
                                                        </button>
                                                        <div className={employeesStyles.dropdownMenu}>
                                                            <button onClick={() => handleEditEmployeeClick(employee)} className={employeesStyles.dropdownItem}>
                                                                <i className="fas fa-edit"></i> {t('common.edit')}
                                                            </button>
                                                            <button onClick={() => handleToggleEmployeeActiveStatus(employee._id, employee.isActive)} className={employeesStyles.dropdownItem}>
                                                                <i className={`fas ${employee.isActive ? 'fa-user-slash' : 'fa-user-check'}`}></i>
                                                                {employee.isActive ? t('company.deactivateEmployee') : t('company.activateEmployee')} {/* НОВОЕ */}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </section>

                    {isAddEmployeeModalOpen && (
                        <div className={modalStyles.modalOverlay}>
                            <div className={modalStyles.modal}>
                                <h3 className={modalStyles.modalTitle}>{t('company.addEmployee')}</h3>
                                <form onSubmit={handleAddEmployee}>
                                    <div className="form-group">
                                        <label htmlFor="newEmployeeName">{t('profile.yourName')}</label>
                                        <input
                                            type="text"
                                            id="newEmployeeName"
                                            name="name"
                                            className="input"
                                            value={newEmployeeData.name}
                                            onChange={handleNewEmployeeChange}
                                            placeholder={t('profile.enterYourName')}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="newEmployeeEmail">{t('profile.yourEmail')}</label>
                                        <input
                                            type="email"
                                            id="newEmployeeEmail"
                                            name="email"
                                            className="input"
                                            value={newEmployeeData.email}
                                            onChange={handleNewEmployeeChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="newEmployeePassword">{t('profile.newPassword')}</label>
                                        <input
                                            type="password"
                                            id="newEmployeePassword"
                                            name="password"
                                            className="input"
                                            value={newEmployeeData.password}
                                            onChange={handleNewEmployeeChange}
                                            required
                                            minLength={6}
                                        />
                                    </div>
                                    {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                                    <div className={modalStyles.modalActions}>
                                        <button type="button" onClick={() => setIsAddEmployeeModalOpen(false)} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.cancel')}</button>
                                        <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading}>{t('common.create')}</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {isEditEmployeeModalOpen && currentEmployee && (
                        <div className={modalStyles.modalOverlay}>
                            <div className={modalStyles.modal}>
                                <h3 className={modalStyles.modalTitle}>{t('company.editEmployee', { employeeName: currentEmployee.name || currentEmployee.email })}</h3>
                                <form onSubmit={handleUpdateEmployee}>
                                    <div className="form-group">
                                        <label htmlFor="editedEmployeeName">{t('profile.yourName')}</label>
                                        <input
                                            type="text"
                                            id="editedEmployeeName"
                                            name="name"
                                            className="input"
                                            value={editedEmployeeData.name}
                                            onChange={handleEditedEmployeeChange}
                                            placeholder={t('profile.enterYourName')}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="editedEmployeeEmail">{t('profile.yourEmail')}</label>
                                        <input
                                            type="email"
                                            id="editedEmployeeEmail"
                                            name="email"
                                            className="input"
                                            value={editedEmployeeData.email}
                                            onChange={handleEditedEmployeeChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="editedEmployeePassword">{t('profile.newPassword')}</label>
                                        <input
                                            type="password"
                                            id="editedEmployeePassword"
                                            name="password"
                                            className="input"
                                            value={editedEmployeeData.password}
                                            onChange={handleEditedEmployeeChange}
                                            placeholder={t('profile.enterNewPassword')}
                                        />
                                        <small className="help-text">{t('company.leaveBlankForNoPasswordChange')}</small>
                                    </div>
                                    <div className="form-group checkbox-group">
                                        <input
                                            type="checkbox"
                                            id="editedEmployeeIsActive"
                                            name="isActive"
                                            checked={editedEmployeeData.isActive}
                                            onChange={handleEditedEmployeeChange}
                                        />
                                        <label htmlFor="editedEmployeeIsActive">{t('company.statusActive')}</label>
                                        <small className="help-text">{t('company.isActiveHelp')}</small>
                                    </div>

                                    {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                                    <div className={modalStyles.modalActions}>
                                        <button type="button" onClick={() => setIsEditEmployeeModalOpen(false)} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.cancel')}</button>
                                        <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading}>{t('common.save')}</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CompanyEmployees;
