const be = {
    common: {
        save: "Захаваць", cancel: "Адмена", saveSettings: "Захаваць налады", actions: "Дзеянні",
        create: "Стварыць", edit: "Рэдагаваць", delete: "Выдаліць", preview: "Папярэдні прагляд",
        share: "Падзяліцца", settings: "Налады", loading: "Загрузка...", error: "Памылка",
        formTitle: "Назва формы", formDescription: "Апісанне формы", requiredField: "Абавязковае поле",
        yes: "Так", no: "Не", submit: "Адправіць", back: "Назад", close: "Зачыніць",
        select: "Выберыце...", guest: "Госць", logout: "Выйсці", status: "Статус",
        saving: "Захаванне...", generating: "Генерацыя...", submitting: "Адпраўка...", updating: "Абнаўленне...",
        notImplemented: "Не рэалізавана", image: "выява", na: "Н/Д", backToProjects: "Вярнуцца да праектаў",
        backToBuilder: "Вярнуцца ў канструктар", toggleTheme: "Змяніць тэму",
        errorLoadingProjects: "Не ўдалося загрузіць праекты.", errorLoadingForms: "Не ўдалося загрузіць формы.",
        errorLoadingForm: "Не ўдалося загрузіць форму.", errorLoadingData: "Не ўдалося загрузіць даныя.",
        confirmDeleteProject: "Упэўнены, што хочаце выдаліць праект '{{projectName}}'?",
        confirmDeleteForm: "Упэўнены, што хочаце выдаліць форму '{{formTitle}}'?",
        option: "Варыянт {{number}}", unknownQuestionType: "Невядомае пытанне",
        respondentNamePlaceholder: "Імя рэспандэнта", backToAllResponses: "Вярнуцца да ўсіх адказаў",
        type: "Тып", accessDenied: "Доступ забаронены", unauthorizedAccess: "У вас няма правоў.",
        sending: "Адпраўка...", you: "Вы", goToDashboard: "На панэль кіравання",
        singleChoiceLabel: "Адзін варыянт", multipleChoiceLabel: "Некалькі варыянтаў",
        dropdownLabel: "Спіс", scaleLabel: "Шкала", shortTextLabel: "Кароткі тэкст",
        longTextLabel: "Доўгі тэкст", dateLabel: "Дата", timeLabel: "Час", fileUploadLabel: "Файл",
        sectionLabel: "Раздзел", descriptionLabel: "Апісанне", imageVideoLabel: "Выява/Відэа",
        openAiAssistant: "AI-памочнік", openAnalytics: "Аналітыка", company: "Кампанія",
        locale: "be-BY", copyFailed: "Не ўдалося скапіяваць.", next: "Далей", viewDetails: "Праглядзець"
    },
    auth: {
        login: "Уваход", register: " Рэгістрацыя", email: "Email", password: "Пароль", confirmPassword: "Пацверджанне пароля",
        agreeTermsPrefix: "Я згодны з ", agreeTermsAnd: " і ", agreeTermsSuffix: " сэрвісу.",
        privacyPolicy: "Палітыка прыватнасці", termsOfService: "Умовы выкарыстання",
        passwordMismatch: "Паролі не супадаюць", agreeTermsRequired: "Вы павінны пагадзіцца з палітыкамі.",
        userExists: "Email ужо існуе", companyExists: "Кампанія з такім Email ужо існуе",
        invalidCredentials: "Няправільныя даныя", noAccount: "Няма акаўнта?",
        alreadyHaveAccount: "Ужо ёсць рахунак?", accountLocked: "Акаўнт заблакаваны.",
        registerCompany: "Зарэгістраваць кампанію", companyName: "Назва кампаніі",
        accountDeactivated: "Ваш акаўнт дэактываваны.", twoFactorTitle: "Двухфактарная аўтэнтыфікацыя",
        enter2faCode: "Увядзіце код", verify: "Пацвердзіць", selectAccountType: "Выберыце тып",
        individual: "Асабісты", individualDesc: "Для сябе.",
        company: "Кампанія", companyDesc: "Для каманд."
    },
    dashboard: {
        dashboard: "Панэль кіравання", myProjects: "Мае праекты", createProject: "Стварыць праект",
        projectName: "Назва праекта", projectNamePlaceholder: "Увядзіце назву",
        projectDescription: "Апісанне", projectDescriptionPlaceholder: "Увядзіце апісанне",
        formsCount: "Формаў: {{count}}", viewForms: "Формы", noProjects: "У вас пакуль няма праектаў.",
        projectForms: "Формы праекта", createForm: "Стварыць форму", noFormsInProject: "Няма формаў.",
        formStatusDraft: "Чарнавік", formStatusActive: "Актыўная", formStatusCompleted: "Завершана",
        responses: "Адказы", lastResponse: "Апошні адказ", viewResponses: "Адказы", editForm: "Рэдагаваць",
        deleteForm: "Выдаліць", forms: "Формы", projectNotFound: "Праект не знойдзены.", projectNameRequired: "Назва абавязковая.",
        projectCreatedSuccess: "Праект створаны!", projectCreateError: "Памылка стварэння.",
        projectDeletedSuccess: "Праект выдалены!", projectDeleteError: "Памылка выдалення.", analytics: "Аналітыка"
    },
    company: {
        companyDashboard: "Панэль кампаніі", allCompanyProjects: "Усе праекты", manageEmployees: "Супрацоўнікі",
        noProjectsYet: "Пакуль няма праектаў.", accessDenied: "Доступ забаронены.", companyNotFound: "Кампанія не знойдзена.",
        companyDetails: "Дэталі кампаніі", companyName: "Назва", companyEmail: "Email",
        enterCompanyName: "Увядзіце назву", profile: "Профіль", employees: "Супрацоўнікі",
        addEmployee: "Дадаць супрацоўніка", errorLoadingEmployees: "Памылка загрузкі.",
        employeeAddedSuccess: "Дададзены!", addEmployeeError: "Памылка.",
        noEmployeesYet: "Няма супрацоўнікаў.", confirmDeleteEmployee: "Выдаліць '{{employeeEmail}}'?",
        employeeDeletedSuccess: "Выдалены!", deleteEmployeeError: "Памылка.",
        editEmployee: "Рэдагаваць: {{employeeName}}", employeeUpdatedSuccess: "Абноўлены!",
        updateEmployeeError: "Памылка.", searchByEmailOrName: "Пошук...",
        noEmployeesFound: "Не знойдзена.", status: "Статус", statusActive: "Актыўны", statusDeactivated: "Дэактываваны",
        confirmDeactivateEmployee: "Дэактываваць?", confirmActivateEmployee: "Актываваць '{{employeeEmail}}'?",
        employeeDeactivatedSuccess: "Дэактываваны.", employeeActivatedSuccess: "Актываваны.",
        deactivateEmployee: "Дэактываваць", activateEmployee: "Актываваць",
        leaveBlankForNoPasswordChange: "Пакіньце пустым, каб не мяняць.",
        isActiveHelp: "Калі знята, не зможа ўвайсці.", employeeListFor: "Спіс супрацоўнікаў",
        reportGeneratedOn: "Справаздача згенеравана", employeeListFileName: "Спіс_супрацоўнікаў"
    },
    project: {
        createdBy: "Створана", manageCollaborators: "Кіраванне доступам", selectEmployeesForProject: "Выберыце супрацоўнікаў:",
        collaboratorsUpdatedSuccess: "Доступ абноўлены!", collaboratorsUpdateError: "Памылка абнаўлення."
    },
    form: { createdBy: "Створана", aiAssistButton: "AI Асістэнт" },
    home: {
        welcomeTitle: "Сардэчна запрашаем у", brandName: "BelForms", subtitle: "Інструмент для стварэння формаў.",
        builderTitle: "Інтуітыўны канструктар", demoPlaceholder: "Перацягніце элементы сюды",
        featuresTitle: "Магчымасці BelForms",
        featureAiTitle: "AI-Генерацыя",
        featureAiDesc: "Стварайце складаныя формы за секунды з дапамогай штучнага інтэлекту.",
        featureAnalyticsTitle: "Аналітыка",
        featureAnalyticsDesc: "Падрабязныя графікі і экспарт адказаў у CSV для глыбокага аналізу.",
        featureSecurityTitle: "Бяспека",
        featureSecurityDesc: "Абарона персанальных даных і адпаведнасць стандартам.",
        videoTitle: "Відэаінструкцыя",
        downloadManual: "Спампаваць кіраўніцтва (PDF)"
    },
    admin: {
        title: "Панэль адміністратара", loginTitle: "Уваход", enterKey: "Ключ адміністратара",
        login: "Увайсці", error: "Памылка", forms: "Формы", companies: "Кампаніі", authLogs: "Журнал", sponsors: "Спонсары",
        treeAnalytics: "Аналітыка", cleanup: "Ачыстка", systemAnswers: "Сістэмныя адказы",
        formTitle: "Назва", projectName: "Праект", owner: "Уладальнік", responses: "Адказы",
        createdDate: "Дата стварэння", currentAd: "Бягучая рэклама", registeredAt: "Дата рэгістрацыі",
        action: "Дзеянне", search: "Пошук...", filterAll: "Усе", filterRoleCompany: "Кампаніі",
        filterRoleUser: "Карыстальнікі", filterSuccess: "Паспяхова", filterFailed: "Памылка", time: "Час",
        activeAd: "Актыўная для рэкламы", massDeleteDesc: "Выдаліць кампаніі па даце", footerLink: "Спасылка ў футары",
        existingSponsors: "Існуючыя спонсары", createSponsor: "Стварыць спонсара", name: "Назва",
        url: "Спасылка", indicator: "Індыкатар", impersonate: "Увайсці як", enterImpersonationKey: "Увядзіце ключ для ўваходу",
        confirmDeleteCompany: "Вы ўпэўнены? Гэта выдаліць УСЕ праекты!", noAd: "Нет рекламы", siteStats: "Статистика посещений"
    },
    formBuilder: {
        formBuilder: "Канструктар", questionTypes: "Тыпы пытанняў", shortText: "Кароткі тэкст",
        longText: "Доўгі тэкст", singleChoice: "Адзін варыянт", multipleChoice: "Некалькі варыянтаў",
        dropdown: "Спіс", scale: "Шкала", date: "Дата", time: "Час", fileUpload: "Файл",
        section: "Раздзел", description: "Апісанне", imageVideo: "Медыя", aiAssistant: "AI-памочнік",
        aiAssistantGenerate: "Згенераваць форму", aiDescriptionPrompt: "Апішыце мэту формы",
        generateForm: "Згенераваць", aiFormGenerated: "Чарнавік згенераваны!",
        questionSettings: "Налады элемента", selectQuestionToConfigure: "Выберыце пытанне.",
        requiredQuestion: "Абавязковае пытанне", options: "Варыянты:", addOption: "Дадаць варыянт",
        emptyWorkspace: "Перацягніце сюды пытанні.", formSavedSuccess: "Форма захавана!", formUpdatedSuccess: "Форма абноўлена!",
        formSaveError: "Памылка захавання.", newFormTitle: "Новая форма", noProjectProvided: "Праект не пазначаны.",
        noPermissionToCreateForm: "Толькі супрацоўнікі могуць ствараць.", enableLogic: "Логіка",
        showIf: "Паказваць, калі:", selectQuestion: "Выберыце пытанне...", selectValue: "Выберыце значение...", operatorEquals: "роўна", operatorNotEquals: "не роўна",
        enterValue: "Увядзіце значэнне", questionTextRequired: "Тэкст абавязковы", piiWarning: "Збірае персанальныя даныя.",
        globalPiiWarningTitle: "Сбор персанальных даных", enableConsentBlock: "Уключыць згоду",
        unsupportedMediaFormat: "Непадтрымліваемы фармат.",
        shortTextPlaceholder: "Тэкст пытання (напрыклад: Ваша імя?)",
        singleChoicePlaceholder: "Тэкст пытання (напрыклад: Ваш любімы колер?)",
        multipleChoicePlaceholder: "Тэкст пытання (напрыклад: Што вам цікава?)",
        dropdownPlaceholder: "Тэкст пытання (напрыклад: Выберыце катэгорыю)",
        datePlaceholder: "Тэкст пытання (напрыклад: Дата падзеі)",
        timePlaceholder: "Тэкст пытання (напрыклад: Час сустрэчы)",
        fileUploadPlaceholder: "Тэкст пытання (напрыклад: Прымацуйце дакумент)",
        longTextPlaceholder: "Тэкст пытання (напрыклад: Вашы каментарыі?)",
        mediaDescriptionPlaceholder: "Подпіс да выявы/відэа",
        mediaUrlPlaceholder: "https://example.com/image.jpg",
        scalePlaceholder: "Тэкст пытання (напрыклад: 'Наколькі вы задаволены?')",
        sectionPlaceholder: "Назва раздзела",
        sectionDescriptionPlaceholder: "Апісанне раздзела (неабавязкова)",
        descriptionPlaceholder: "Увядзіце тэкст апісання",
        aiDescriptionPromptRequired: "Калі ласка, апішыце мэту формы для AI-памочніка.",
        aiDescriptionExample: "Напрыклад: 'Апытанне задаволенасці кліентаў пасля пакупкі смартфона'",
        aiGeneratedFormDefaultTitle: "Згенераваная форма",
        aiGeneratedFormDefaultDescription: "Апісанне згенераванай формы ад AI",
        aiGenerationError: "Памылка пры генерацыі формы AI-памочнікам.",
        optionPlaceholder: "Варыянт {{number}}",
        videoPlaceholder: "Подпіс да медыяфайла",
        globalPiiWarningText: "Мы знайшлі ў вашай форме пытанні, звязаныя з персанальнымі данымі. Рэкамендуем уключыць блок 'Згода на апрацоўку'.",
    },
    formSettings: {
        formSettings: "Налады формы", dates: "Даты", formTitle: "Назва", formDescription: "Апісанне",
        responseLimit: "Ліміт адказаў", maxResponses: "Макс. колькасць", allowOneResponseHelp: "Усталюйце 1 для абмежавання",
        noLimit: "Без абмежаванняў", startDate: "Пачатак", endDate: "Заканчэнне", postSubmitMessage: "Паведамленне",
        message: "Тэкст", defaultThankYou: "Дзякуй!", privacySettings: "Прыватнасць",
        collectIpAddresses: "Збіраць IP", limitOneResponsePerIp: "Запретить отправку более 1 адказа на форму з 1 IP-адреса",
        displayPiiConsent: "Запытваць згоду на ПД", titleRequired: "Назва абавязковая.",
        settingsUpdatedPrompt: "Налады абноўлены!",
        collectIpAddressesHelp: "Уключэнне гэтай опцыі можа запатрабаваць дадатковай згоды рэспандэнтаў.",
        limitOneResponsePerIpHelp: "Карыстальнік не зможа адправіць форму паўторна з той жа прылады/сеткі.",
        displayPiiConsentHelp: "Устаўляе шаблон згоды на апрацоўку ПД непасрэдна ў форму. Тэкст ніжэй:",
        formTitlePlaceholder: "Увядзіце назву формы",
        formDescriptionPlaceholder: "Увядзіце апісанне формы",
        piiConsentDocumentTitle: "Згода на апрацоўку персанальных даных",
        piiConsentDocumentText: `
        Гэтым я, даю сваю згоду на апрацоўку маіх персанальных даных (імя, адрас электроннай пошты, IP-адрасы і іншыя даныя, прадастаўленыя ў гэтай форме) у адпаведнасці з Законам Рэспублікі Беларусь "Аб абароне персанальных даных" № 99-З ад 7 мая 2021 г.
        <br/><br/>
        Мэтай апрацоўкі персанальных даных з'яўляецца: збор і аналіз адказаў на гэтую форму для паляпшэння якасці паслуг і прадуктаў, а таксама для правядзення статыстычных даследаванняў.
        <br/><br/>
        Я азнаёмлены(а) са сваімі правамі, якія датычацца апрацоўкі персанальных даных, у тым ліку права на адкліканне згоды, атрыманне інфармацыі, змяненне і выдаленне персанальных даных.
        <br/><br/>
        Тэрмін захоўвання персанальных даных: да дасягнення мэт апрацоўкі або да адклікання згоды.
        <br/><br/>
        Я пацвярджаю, што прадастаўленыя даныя з'яўляюцца дакладнымі і поўнымі.
    `,
    },
    publicForm: {
        fillRequired: "Запоўніце абавязковае поле.", limitPerIpReached: "Вы ўжо запаўнялі гэтую форму.",
        submitError: "Памылка.", formNotFound: "Форма не знойдзена.", notActiveYet: "Яшчэ не актыўная.",
        formClosed: "Форма зачынена.", responseLimitReached: "Ліміт адказаў.",
        thankYouMessage: "Дзякуй за адказ!", piiConsentRequired: "Неабходна згода на ПД.",
        piiConsentCheckbox: "Я згодны на апрацоўку ПД.", currentScaleValue: "Бягучае значэнне: {{value}}",
        requiredField: "Абавязковае поле"
    },
    publishForm: {
        publishAndDistribute: "Публікацыя", formLink: "Спасылка", copyLink: "Капіяваць", linkCopied: "Скапіявана!",
        embedCode: "Код для ўбудавання", copyEmbedCode: "Капіяваць код", embedCopied: "Код скапіяваны!",
        shareByEmail: "Адправіць па Email", sendEmail: "Адправіць ліст"
    },
    profile: {
        profile: "Профіль", yourDetails: "Вашы даныя", yourEmail: "Ваш Email:", name: "Імя", yourName: "Ваша імя:",
        changePassword: "Змяніць пароль", newPassword: "Новы пароль", confirmNewPassword: "Пацвердзіце пароль",
        updateProfile: "Абнавіць профіль", profileUpdated: "Профіль абноўлены!", passwordsDoNotMatch: "Паролі не супадаюць.",
        noChangesDetected: "Няма змен.", updateProfileError: "Памылка абнаўлення.", uploadAvatar: "Загрузить аватар",
        avatarUploadSuccess: "Аватар загружаны!", avatarUploadError: "Памылка.",
        enterYourName: "Увядзіце ваша імя", enterNewPassword: "Увядзіце новы пароль", confirmYourNewPassword: "Пацвердзіце ваш новы пароль"
    },
    aiAssistant: {
        exploreCapabilities: "Генерацыя і аналіз з дапамогай ІІ.", selectProjectForm: "Выберыце праект і форму.",
        project: "Праект", form: "Форма", startChat: "Пачніце чат.", sendMessage: "Адправіць",
        chatPlaceholder: "Спытайце што-небудзь...", chatWithAI: "Чат з ІІ", aiName: "AI-асістэнт",
        noFormSelected: "Выберыце форму.", projectNotFound: "Праект не знойдзены.", formNotFound: "Форма не знойдзена.", loadingResponse: "ІІ генеруе адказ...",
    },
    analytics: {
        analytics: "Аналітыка", selectContext: "Кантэкст:", project: "Праект", form: "Форма",
        allProjects: "Усе праекты", allFormsInProject: "Усе формы", projectOverview: "Агляд праектаў",
        formsInProject: "Формы праекта", responsesForForm: "Адказы", formsCount: "Форм", totalResponses: "Усяго адказаў",
        responsesCount: "Колькасць адказаў", responsesOverTime: "Адказы па часе", scaleValue: "Значэнне шкалы",
        noDataAvailable: "Няма даных.", noResponsesYet: "Няма адказаў.", dataInsights: "Тут будуць прадстаўлены аналітычныя даныя па формах."
    },
    settings: {
        generalSettings: "Агульныя налады", theme: "Тэма", language: "Мова", accountSecurity: "Бяспека",
        darkMode: "Цёмны", lightMode: "Светлы", russian: "Руская", belarusian: "Беларуская",
        twoFactorAuth: "Двухфактарная аўтэнтыфікацыя", enable: "Уключыць", disable: "Адключыць", settingSaved: "Захавана!",
        setup2faTitle: "Настройка 2FA", scanQr: "Адсканіруйце QR", enterCode: "Код", verifyAndEnable: "Пацвердзіць",
        disable2fa: "Адключыць 2FA", confirmDisable2fa: "Упэўнены?", "2faEnabled": "2FA ўключана", "2faDisabled": "2FA адключана",
        invalidCode: "Няправільны код",
        twoFactorAuthCompanyHelp: "Уключыць двухфактарную аўтэнтыфікацыю для дадатковай абароны акаўнта кампаніі.",
        sendEmailNotifications: "Адпраўляць апавяшчэнні на Email"
    },
    aboutDeveloper: {
        title: "Пра распрацоўшчыка",
        infoSectionTitle: "Інфармацыя пра распрацоўшчыка",
        developerName: "Імя распрацоўшчыка",
        nameValue: "Ілья",
        projectCreated: "Праект створаны",
        projectDate: "Лістапад 2025",
        contactEmail: "Кантактны Email",
        emailValue: "spaskyilya@gmail.com",
        techStack: "Тэхналогіі",
        projectDescriptionTitle: "Удзельнічалі ў распрацоўцы",
        projectDescriptionText: "Удзельнічалі"
    },
    notFound: { title: "Старонка не знойдзена", message: "Старонка не існуе." },
    responses: {
        responsesForForm: "Адказы формы", backToProjectForms: "Да формаў", allResponses: "Усе адказы",
        noResponsesYet: "Пакуль няма адказаў.", submittedAt: "Адпраўлена", ipNotCollected: "IP не сабраны",
        viewDetails: "Дэталі", singleResponse: "Адказ", backToAllResponses: "Да ўсіх адказаў", responseDetails: "Дэталі",
        answers: "Адказы", unknownQuestion: "Невядомае пытанне", noAnswer: "Няма адказу", responseNotFound: "Не знойдзена.",
        csvExportSuccess: "Экспартавана ў CSV!", csvExportError: "Памылка экспарту.", exportCsv: "Экспарт у CSV"
    },
    contacts: {
        title: "Звяжыцеся з намі",
        description: "Мы заўсёды рады дапамагчы вам і адказаць на вашы пытанні па працы з сэрвісам BelForms.",
        address: "г. Мінск"
    },
    privacyPolicy: {
        fullText: `
        <h3>Палітыка прыватнасці сэрвісу BelForms</h3>
        <p>Дата ўступлення ў сілу: 10 лютага 2026 г.</p>
        <p>Гэтая Палітыка прыватнасці апісвае, як ТАА «СЕЙМ-ТЭХ» (далей «Кампанія», «мы», «нас» або «наш») збірае, выкарыстоўвае і раскрывае інфармацыю пра вас праз наш вэб-сайт bellforms.tech і звязаныя з ім паслугі (сумесна званыя «Сэрвіс»).</p>

        <h4>1. Інфармацыя, якую мы збіраем</h4>
        <p>Мы збіраем інфармацыю, якую вы прадастаўляеце нам наўпрост, калі вы:</p>
        <ul>
            <li>Рэгіструецеся для выкарыстання Сэрвісу (імя кампаніі, адрас электроннай пошты, пароль).</li>
            <li>Ствараеце і кіруеце праектамі і формамі (назвы праектаў, апісанні, структура форм, пытанні).</li>
            <li>Дадаеце супрацоўнікаў у вашу кампанію (імя, адрас электроннай пошты супрацоўнікаў).</li>
            <li>Узаемадзейнічаеце з AI-памочнікам (вашыя запыты і кантэкст формы).</li>
            <li>Адпраўляеце адказы на формы (адказы на пытанні формы, IP-адрас, калі ўключаны збор).</li>
            <li>Загружаеце аватары або іншыя файлы (выявы).</li>
        </ul>
        <p>Мы таксама можам збіраць некаторую інфармацыю аўтаматычна, калі вы выкарыстоўваеце Сэрвіс, такую як:</p>
        <ul>
            <li>Даныя пра прыладу і выкарыстанне (тып прылады, аперацыйная сістэма, браўзер, IP-адрас, даты і час доступу, наведаныя старонкі, час, праведзены ў Сэрвісе).</li>
            <li>Інфармацыя пра месцазнаходжанне (агульная інфармацыя пра месцазнаходжанне, атрыманая з вашага IP-адрасу).</li>
        </ul>

        <h4>2. Як мы выкарыстоўваем вашу інфармацыю</h4>
        <p>Мы выкарыстоўваем інфармацыю, якую збіраем, для розных мэт, у тым ліку для:</p>
        <ul>
            <li>Прадастаўлення, падтрымання і паляпшэння нашага Сэрвісу.</li>
            <li>Кіравання вашым уліковым запісам і прадастаўлення вам доступу да функцый Сэрвісу.</li>
            <li>Персаналізацыі вашага вопыту ў Сэрвісе.</li>
            <li>Адпраўкі вам апавяшчэнняў, тэхнічных паведамленняў, абнаўленняў, папярэджанняў аб бяспецы і адміністрацыйных паведамленняў.</li>
            <li>Адказу на вашыя каментарыі, пытанні і запыты падтрымкі.</li>
            <li>Маніторынгу і аналізу тэндэнцый, выкарыстання і актыўнасці ў сувязі з нашым Сэрвісам.</li>
            <li>Выяўлення, расследавання і прадухілення махлярскіх, несанкцыянаваных або незаконных дзеянняў.</li>
        </ul>

        <h4>3. Абмен інфармацыяй</h4>
        <p>Мы можам перадаваць інфармацыю пра вас у наступных выпадках:</p>
        <ul>
            <li><strong>З пастаўшчыкамі паслуг:</strong> Мы можам дзяліцца вашай інфармацыяй з трэцімі пастаўшчыкамі паслуг, якія выконваюць паслугі ад нашага імя, такія як хостынг, аналіз даных, апрацоўка плацяжоў і падтрымка кліентаў.</li>
            <li><strong>У сувязі з дзелавымі аперацыямі:</strong> Калі мы ўдзельнічаем у зліцці, набыцці, фінансаванні, продажы актываў або пераходзе Сэрвісу да іншага пастаўшчыка, ваша інфармацыя можа быць раскрыта або перададзена ў рамках гэтай здзелкі.</li>
            <li><strong>Для захавання закона:</strong> Мы можам раскрываць вашу інфармацыю, калі таго патрабуе закон, напрыклад, у адказ на позвы ў суд, пастановы суда або запыты ўрада.</li>
            <li><strong>З вашай згоды:</strong> Мы можам перадаваць вашу інфармацыю з вашай згоды або па вашым указанні.</li>
        </ul>

        <h4>4. Вашыя правы</h4>
        <p>Вы маеце наступныя правы ў дачыненні да вашай персанальнай інфармацыі:</p>
        <ul>
            <li>Доступ да вашай інфармацыі, яе выпраўленне або абнаўленне.</li>
            <li>Выдаленне вашага ўліковага запісу.</li>
            <li>Супярэчнасць апрацоўцы вашай інфармацыі.</li>
            <li>Запыт на абмежаванне апрацоўкі вашай інфармацыі.</li>
            <li>Запыт на пераноснасць вашай інфармацыі.</li>
            <li>Адкліканне вашай згоды ў любы час, калі мы спадзяемся на вашу згоду для апрацоўкі вашай інфармацыі.</li>
        </ul>
        <p>Для ажыццяўлення гэтых правоў, калі ласка, звяжыцеся з намі па адрасе: seimtechby@gmail.com</p>

        <h4>5. Бяспека даных</h4>
        <p>Мы прымаем разумныя меры для абароны інфармацыі пра вас ад страты, крадзяжу, няправільнага выкарыстання і несанкцыянаванага доступу, раскрыцця, змены і знішчэння.</p>
        <p>Аднак ні адна перадача даных праз Інтэрнэт або сістэма электроннага захоўвання не можа быць гарантавана на 100% бяспечнай.</p>

        <h4>6. Змены ў Палітыцы прыватнасці</h4>
        <p>Мы можам час ад часу абнаўляць гэтую Палітыку прыватнасці. Калі мы ўнясем істотныя змены, мы паведамім вам, размясціўшы новую Палітыку прыватнасці на гэтай старонцы і абнавіўшы дату «Дата ўступлення ў сілу».</p>

        <h4>7. Звяжыцеся з намі</h4>
        <p>Калі ў вас ёсць якія-небудзь пытанні адносна гэтай Палітыкі прыватнасці, калі ласка, звяжыцеся з намі: seimtechby@gmail.com</p>
    `
    },
    termsOfService: {
        fullText: `
        <h3>Умовы выкарыстання сэрвісу BelForms</h3>
        <p>Дата ўступлення ў сілу: 10 лютага 2026 г.</p>
        <p>Сардэчна запрашаем у BelForms! Гэтыя Умовы выкарыстання («Умовы») рэгулююць ваш доступ і выкарыстанне вэб-сайта bellforms.tech і звязанага з ім праграмнага забеспячэння, функцый, кантэнту і паслуг (далей «Сэрвіс»), прадастаўленых ТАА «СЕЙМ-ТЭХ» («мы», «нас» або «наш»).</p>
        <div style="background-color: rgba(255, 0, 0, 0.05); padding: 15px; border-left: 4px solid red; margin: 20px 0;">
            <p><strong>Выкарыстоўваючы Платформу, Карыстальнік пацвярджае, што азнаёмлены з патрабаваннямі заканадаўства Рэспублікі Беларусь, уключаючы Пастанову Савета Міністраў Рэспублікі Беларусь ад 25 лістапада 2025 г. № 672.</strong></p>
            <p>Карыстальнік абавязваецца не выкарыстоўваць Платформу для правядзення апытанняў, звязаных з грамадска-палітычнай сітуацыяй у Рэспубліцы Беларусь, без выканання ўстаноўленых заканадаўствам патрабаванняў, у тым ліку патрабаванняў аб акрэдытацыі юрыдычных асоб.</p>
            <p>У выпадку выяўлення парушэнняў названых патрабаванняў Адміністрацыя Платформы мае права без папярэдняга паведамлення заблакіраваць профіль Карыстальніка і (або) адпаведныя формы.</p>
            <p>ТАА «СЕЙМ-ТЭХ» не нясе адказнасці за змест формаў, якія ствараюцца Карыстальнікам, а таксама за мэты і спосабы выкарыстання Платформы Карыстальнікам.</p>
        </div>

        <h4>1. Выкарыстанне Сэрвісу</h4>
        <ul>
            <li><strong>Права на выкарыстанне:</strong> Вы можаце выкарыстоўваць Сэрвіс толькі ў адпаведнасці з гэтымі Умовамі і ўсімі прыдатнымі законамі, правіламі і палажэннямі.</li>
            <li><strong>Рэгістрацыя ўліковага запісу:</strong> Для доступу да некаторых функцый Сэрвісу можа спатрэбіцца рэгістрацыя ўліковага запісу.
            <br>Вы згаджаецеся прадастаўляць дакладную, поўную і актуальную інфармацыю для вашага ўліковага запісу і аператыўна абнаўляць такую інфармацыю.
            <br>Вы нясеце адказнасць за захаванне канфідэнцыйнасці вашай інфармацыі для ўваходу ў сістэму і за ўсе дзеянні, якія адбываюцца пад вашым уліковым запісам.</li>
            <li><strong>Паводзіны карыстальніка:</strong> Вы згаджаецеся не выкарыстоўваць Сэрвіс для:
                <ul>
                    <li>Любых незаконных мэт або для заахвочвання незаконнай дзейнасці.</li>
                    <li>Парушэння або замаху на правы іншых асоб.</li>
                    <li>Загрузкі або распаўсюджвання шкоднаснага праграмнага забеспячэння, вірусаў або іншых шкоднасных тэхналогій.</li>
                    <li>Парушэння бяспекі Сэрвісу або атрымання несанкцыянаванага доступу да любой часткі Сэрвісу.</li>
                </ul>
            </li>
        </ul>

        <h4>2. Інтэлектуальная ўласнасць</h4>
        <p>Увесь кантэнт, функцыі і функцыянальнасць, уключаючы, апроч іншага, тэкст, графіку, лагатыпы, значкі, выявы, а таксама іх выбар і размяшчэнне, з'яўляюцца ўласнасцю нашай кампаніі або яе ліцэнзіяраў і абаронены законам аб аўтарскім праве, таварных знаках і іншымі законамі аб інтэлектуальнай уласнасці.</p>
        <p>Вашы праекты і формы, створаныя ў Сэрвісе, застаюцца вашай інтэлектуальнай уласнасцю, аднак вы прадастаўляеце нам ліцэнзію на іх захоўванне і апрацоўку ў рамках прадастаўлення Сэрвісу.</p>

        <h4>3. Абмежаванне адказнасці</h4>
        <p>Сэрвіс прадастаўляецца па прынцыпе «як ёсць» і «як даступна», без якіх-небудзь гарантый, відавочных або маецца на ўвазе. Мы не гарантуем, што Сэрвіс будзе бесперабойным, бяспечным або безпамылковым.</p>
        <p>У максімальнай ступені, дазволенай прыдатным заканадаўствам, ТАА «СЕЙМ-ТЭХ» не нясе адказнасці за любыя ўскосныя, выпадковыя, спецыяльныя, пабочныя або штрафныя страты, або любую страту прыбытку або даходаў, прама ці ўскосна.</p>

        <h4>4. Змены ва Умовах</h4>
        <p>Мы пакідаем за сабой права па ўласным меркаванні змяняць або замяняць гэтыя Умовы ў любы час.</p>
        <p>Калі змяненне з'яўляецца істотным, мы прыкладзем разумныя намаганні, каб прадаставіць апавяшчэнне не менш чым за 30 дзён да ўступлення ў сілу любых новых умоў.</p>
        <p>Працягваючы атрымліваць доступ або выкарыстоўваць наш Сэрвіс пасля ўступлення ў сілу гэтых змяненняў, вы згаджаецеся з перагледжанымі ўмовамі.</p>

        <h4>5. Прыдатнае права</h4>
        <p>Гэтыя Умовы рэгулююцца і тлумачацца ў адпаведнасці з заканадаўствам Рэспублікі Беларусь, без уліку яго калізійных нормаў.</p>

        <h4>6. Кантактная інфармацыя</h4>
        <p>Калі ў вас ёсць якія-небудзь пытанні адносна гэтых Умоў, калі ласка, звяжыцеся з намі: seimtechby@gmail.com</p>
    `
    },
    footer: { allRightsReserved: "Усе правы абаронены" }, techDocs: "Тэхнічная дакументацыя"
};
export default be;