export const QUESTION_TYPES = {
    SHORT_TEXT: 'short-text',
    LONG_TEXT: 'long-text',
    SINGLE_CHOICE: 'single-choice',
    MULTIPLE_CHOICE: 'multiple-choice',
    DROPDOWN: 'dropdown',
    SCALE: 'scale',
    DATE: 'date',
    TIME: 'time',
    FILE_UPLOAD: 'file-upload',
    SECTION: 'section',
    DESCRIPTION: 'description',
    IMAGE_VIDEO: 'image-video',
} as const;

export const FORM_STATUS = {
    DRAFT: 'draft',
    ACTIVE: 'active',
    COMPLETED: 'completed',
} as const;

export const AUTH_ROLES = {
    USER: 'user',
    COMPANY: 'company',
} as const;

export const THEMES = {
    LIGHT: 'light',
    DARK: 'dark',
} as const;

export const LOCALES = {
    RU: 'ru',
    BE: 'be',
} as const;