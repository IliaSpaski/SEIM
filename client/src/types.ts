export interface IConditionalLogic {
    enabled: boolean;
    triggerQuestionId: string;
    operator: 'eq' | 'neq';
    value: string;
}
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
export interface IUserMin {
    _id: string;
    name?: string;
    email: string;
}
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
    conditionalLogic?: IConditionalLogic;
    mediaUrl?: string;
    mediaAltText?: string;
    description?: string;
    scaleMin?: number;
    scaleMax?: number;
}
export interface ISponsor {
    _id: string;
    name: string;
    url: string;
    smallBannerUrl: string;
    largeBannerUrl: string;
    adIndicator: string;
    isAdActive?: boolean;
    showInFooter?: boolean;
    smallBannerDarkUrl?: string;
    largeBannerDarkUrl?: string;
}
export interface IForm {
    _id?: string;
    owner?: IUserMin | string;
    project: string;
    title: string;
    description?: string;
    questions: IQuestion[];
    status: 'draft' | 'active' | 'completed';
    shareSlug: string;
    adIndicator?: string;
    sponsor?: ISponsor;
    responseLimit?: number;
    startDate?: string;
    endDate?: string;
    collectIpAddress?: boolean;
    postSubmitMessage?: string;
    displayPiiConsentBlock?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
    lastResponseAt?: string;
    limitOneResponsePerIp?: boolean;
    responsesCount?: number;
    systemQuestionEnabled?: boolean;
    systemQuestionText?: string;
}
export interface IProject {
    _id?: string;
    company: string;
    creator: IUserMin | string;
    name: string;
    description?: string;
    slug?: string;
    collaborators?: string[];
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
    sendEmailNotifications?: boolean;
}
export interface IUser {
    _id: string;
    company: string;
    email: string;
    name?: string;
    avatarUrl?: string;
    settings?: IUserSettings;
    isActive: boolean;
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
    type?: 'corporate' | 'individual'; 
}
export interface IAuthContext {
    token: string | null;
    user: IUser | null;
    company: ICompany | null;
    authEntityType: 'user' | 'company' | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    registerCompany: (email: string, password: string, name: string) => Promise<void>;
    logout: () => void;
    fetchAuthEntity: () => Promise<void>;
    toggleGuestTheme?: () => void;
    setAuthSuccess: (token: string, type: 'user' | 'company') => Promise<void>;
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
export interface AIChatMessage {
    sender: 'user' | 'ai';
    text: string;
    timestamp: Date;
}
export interface IProjectAnalytics {
    _id: string;
    name: string;
    description?: string;
    formsCount: number;
    totalResponses: number;
    createdAt: Date;
}
export interface IFormAnalytics {
    _id: string;
    title: string;
    description?: string;
    status: 'draft' | 'active' | 'completed';
    responsesCount: number;
    createdAt: Date;
}
export interface IQuestionDistribution {
    questionText: string;
    type: QuestionType;
    distribution: { [key: string]: number };
    options?: string[];
    scaleMin?: number;
    scaleMax?: number;
}
export interface IFormResponsesBreakdown {
    formTitle: string;
    totalResponses: number;
    questions: { [questionId: string]: IQuestionDistribution };
    responsesOverTime: { [date: string]: number };
}
export interface IPaginatedResponse<T> {
    data: T[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}
