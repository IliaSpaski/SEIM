export type QuestionType =
    | 'short-text'
    | 'long-text'
    | 'single-choice'
    | 'multiple-choice'
    | 'dropdown'
    | 'scale'
    | 'date'
    | 'time'
    | 'file-upload'
    | 'section'
    | 'description'
    | 'image-video';

export interface IQuestion {
    id: string;
    type: QuestionType;
    text: string;
    options?: string[];
    required: boolean;
    validation?: {
        minLength?: number;
        maxLength?: number;
        regex?: string;
    };
    conditionalLogic?: any;
    mediaUrl?: string;
    mediaAltText?: string;
    description?: string;
    scaleMin?: number;
    scaleMax?: number;
}

export interface IForm {
    _id?: string;
    owner?: string; // User ID who created the form
    project: string;
    title: string;
    description?: string;
    questions: IQuestion[];
    status: 'draft' | 'active' | 'completed';
    shareSlug: string;
    responseLimit?: number;
    startDate?: string;
    endDate?: string;
    collectIpAddress?: boolean;
    postSubmitMessage?: string;
    displayPiiConsentBlock?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
    responsesCount?: number;
}

export interface IProject {
    _id?: string;
    company: string; // Company ID that owns the project
    creator: string; // User ID who created the project within the company
    name: string;
    description?: string;
    slug?: string;
    collaborators?: string[]; // User IDs who are collaborators
    createdAt?: Date;
    updatedAt?: Date;
    formsCount?: number;
}

export interface IAnswer {
    questionId: string;
    answer: string | string[] | number | Date | null | undefined;
}

export interface IResponse {
    _id?: string;
    form: string;
    answers: IAnswer[];
    submittedAt?: Date;
    ipAddress?: string;
}

export interface IUserSettings {
    theme: 'light' | 'dark';
    language: 'ru' | 'be';
    twoFactorAuthEnabled: boolean;
}

export interface IUser {
    _id: string;
    company: string; // Company ID this user belongs to
    email: string;
    name?: string;
    avatarUrl?: string;
    settings?: IUserSettings;
    createdAt?: Date;
}

export interface ICompanySettings {
    theme: 'light' | 'dark';
    language: 'ru' | 'be';
    twoFactorAuthEnabled: boolean;
}

export interface ICompany {
    _id: string;
    email: string;
    name: string;
    avatarUrl?: string;
    settings?: ICompanySettings;
    createdAt?: Date;
    projectsCount?: number;
    employeesCount?: number;
}

export interface IAuthContext {
    token: string | null;
    user: IUser | null; // Authenticated employee
    company: ICompany | null; // Authenticated company admin
    authEntityType: 'user' | 'company' | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    registerCompany: (email: string, password: string, name: string) => Promise<void>;
    logout: () => void;
    fetchAuthEntity: () => Promise<void>; // Fetch user or company data
}

export type Lang = 'ru' | 'be';

export interface ITranslation {
    [key: string]: string | ITranslation;
}

export interface I18nContextType {
    lang: Lang;
    setLang: (lang: Lang) => void;
    t: (key: string, ...args: any[]) => string;
}
