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
    owner?: string;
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
    owner?: string;
    name: string;
    description?: string;
    slug?: string;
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
    email: string;
    name?: string;
    avatarUrl?: string;
    settings?: IUserSettings;
    createdAt?: Date;
}

export interface IAuthContext {
    token: string | null;
    user: IUser | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    logout: () => void;
    fetchUser: () => Promise<void>;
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
