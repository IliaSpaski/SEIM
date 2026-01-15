interface PIIResult {
    detected: boolean;
    type: string | null; 
    keyword: string | null;
}

const PII_KEYWORDS: Record<string, string[]> = {
    contact: [
        'email', 'e-mail', 'mail', 'почта', 'электронная почта', 'мэйл',
        'phone', 'telephone', 'mobile', 'cell', 'телефон', 'номер', 'мобильный', 'сувязь',
        'address', 'city', 'street', 'house', 'flat', 'zip', 'postal', 'адрес', 'город', 'улица', 'дом', 'квартира', 'индекс', 'месца жыхарства'
    ],
    identity: [
        'name', 'surname', 'lastname', 'full name', 'fio', 'имя', 'фамилия', 'отчество', 'фио', 'ф.и.о.', 'імя', 'прозвішча',
        'passport', 'id', 'identification', 'ssn', 'driver', 'license', 'паспорт', 'идентификационный', 'номер паспорта', 'пасведчанне',
        'birth', 'dob', 'date of birth', 'рождение', 'дата рождения', 'дата нараджэння'
    ],
    financial: [
        'card', 'credit', 'debit', 'bank', 'account', 'cvv', 'cvc', 'карта', 'кредит', 'дебет', 'банк', 'счет', 'реквизиты', 'рахунак'
    ],
    demographic: [
        'gender', 'sex', 'male', 'female', 'пол', 'мужской', 'женский', 'гендер',
        'age', 'years old', 'возраст', 'сколько лет', 'узрост'
    ]
};

export const detectPII = (text: string): PIIResult => {
    if (!text) return { detected: false, type: null, keyword: null };
    
    const lowerText = text.toLowerCase();

    for (const [type, keywords] of Object.entries(PII_KEYWORDS)) {
        for (const keyword of keywords) {
            if (lowerText.includes(keyword)) {
                return { detected: true, type, keyword };
            }
        }
    }

    return { detected: false, type: null, keyword: null };
};