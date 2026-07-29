const VISA_MAP_VERSION = "1.7.0";
    const VISA_MAP_KEYS = ["world", "world_merc"];
    const visaMapAssetSources = [
      {
        name: "jsDelivr",
        coreUrls: [
          `https://cdn.jsdelivr.net/npm/jsvectormap@${VISA_MAP_VERSION}`,
          `https://cdn.jsdelivr.net/npm/jsvectormap@${VISA_MAP_VERSION}/dist/js/jsvectormap.min.js`,
          `https://cdn.jsdelivr.net/npm/jsvectormap@${VISA_MAP_VERSION}/dist/jsvectormap.min.js`
        ],
        mapUrl: `https://cdn.jsdelivr.net/npm/jsvectormap@${VISA_MAP_VERSION}/dist/maps/world.js`,
        cssUrls: [
          `https://cdn.jsdelivr.net/npm/jsvectormap@${VISA_MAP_VERSION}/dist/jsvectormap.min.css`,
          `https://cdn.jsdelivr.net/npm/jsvectormap@${VISA_MAP_VERSION}/dist/css/jsvectormap.min.css`
        ]
      },
      {
        name: "unpkg",
        coreUrls: [
          `https://unpkg.com/jsvectormap@${VISA_MAP_VERSION}`,
          `https://unpkg.com/jsvectormap@${VISA_MAP_VERSION}/dist/js/jsvectormap.min.js`,
          `https://unpkg.com/jsvectormap@${VISA_MAP_VERSION}/dist/jsvectormap.min.js`
        ],
        mapUrl: `https://unpkg.com/jsvectormap@${VISA_MAP_VERSION}/dist/maps/world.js`,
        cssUrls: [
          `https://unpkg.com/jsvectormap@${VISA_MAP_VERSION}/dist/jsvectormap.min.css`,
          `https://unpkg.com/jsvectormap@${VISA_MAP_VERSION}/dist/css/jsvectormap.min.css`
        ]
      }
    ];

    function loadExternalScript(url, validator) {
      return new Promise((resolve, reject) => {
        const existing = [...document.querySelectorAll("script[data-visa-map-src]")]
          .find(script => script.dataset.visaMapSrc === url);

        if (existing?.dataset.loaded === "true") {
          if (!validator || validator()) {
            resolve(url);
          } else {
            reject(new Error(`Скрипт загружен, но проверка не пройдена: ${url}`));
          }
          return;
        }

        if (existing) existing.remove();

        const script = document.createElement("script");
        script.src = url;
        script.async = true;
        script.dataset.visaMapSrc = url;
        script.crossOrigin = "anonymous";

        script.onload = () => {
          script.dataset.loaded = "true";
          if (!validator || validator()) {
            resolve(url);
          } else {
            script.remove();
            reject(new Error(`Глобальный объект не появился после загрузки: ${url}`));
          }
        };

        script.onerror = () => {
          script.remove();
          reject(new Error(`Не удалось загрузить скрипт: ${url}`));
        };

        document.head.appendChild(script);
      });
    }

    function loadExternalStylesheet(url) {
      return new Promise((resolve, reject) => {
        const existing = [...document.querySelectorAll("link[data-visa-map-css]")]
          .find(link => link.dataset.visaMapCss === url);

        if (existing?.dataset.loaded === "true") {
          resolve(url);
          return;
        }

        if (existing) existing.remove();

        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = url;
        link.dataset.visaMapCss = url;
        link.crossOrigin = "anonymous";

        link.onload = () => {
          link.dataset.loaded = "true";
          resolve(url);
        };

        link.onerror = () => {
          link.remove();
          reject(new Error(`Не удалось загрузить стили: ${url}`));
        };

        document.head.appendChild(link);
      });
    }

    async function loadVisaMapStyles() {
      const urls = visaMapAssetSources.flatMap(source => source.cssUrls);
      let lastError = null;

      for (const url of urls) {
        try {
          await loadExternalStylesheet(url);
          return;
        } catch (error) {
          lastError = error;
        }
      }

      console.warn("jsVectorMap CSS не загрузился; используются встроенные стили.", lastError);
    }

    async function loadVisaMapCore() {
      if (typeof window.jsVectorMap === "function") return;

      const urls = visaMapAssetSources.flatMap(source => source.coreUrls);
      let lastError = null;

      for (const url of urls) {
        try {
          await loadExternalScript(url, () => typeof window.jsVectorMap === "function");
          return;
        } catch (error) {
          lastError = error;
        }
      }

      throw lastError || new Error("Глобальный объект jsVectorMap недоступен");
    }

    let visaMapAssetsReady = false;

    const countries = [
      {
        id: "uruguay",
        name: "Уругвай",
        flag: "🇺🇾",
        region: "Южная Америка",
        subtitle: "Гражданство требует реальной, доказуемой жизни: 3 года с семьёй в Уругвае или 5 лет без неё, затем оформление",
        tags: ["Rentista", "Remote", "Family route"],
        incomes: ["remote", "rentista", "investor", "marriage"],
        budgetTier: 2500,
        monthlyBudget: "$1,500–2,000",
        incomeLabel: "Доказуемый стабильный доход",
        citizenshipYears: 5.5,
        citizenshipLabel: "~4–4.5 года с семьёй / ~6–6.5 без семьи",
        difficulty: 58,
        difficultyLabel: "Средняя",
        tax: "Налоговая резиденция зависит от фактического присутствия и структуры дохода",
        residence: "Постоянная резиденция доступна по нескольким основаниям",
        warning: "Ценз составляет 3 или 5 лет habitual residence; непрерывный выезд более чем на 6 месяцев обнуляет срок, а рассмотрение идёт после достижения ценза",
        accent: "from-sky-100 via-white to-blue-50",
        featured: 1
      },
      {
        id: "argentina",
        name: "Аргентина",
        flag: "🇦🇷",
        region: "Южная Америка",
        subtitle: "Два года — только ценз непрерывной легальной резиденции без выездов; после него идёт административное оформление в Migraciones",
        tags: ["Fast-track", "Rentista", "Nomad"],
        incomes: ["remote", "rentista", "investor", "marriage"],
        budgetTier: 1000,
        monthlyBudget: "$900–1,600",
        incomeLabel: "Доход зависит от выбранной категории",
        citizenshipYears: 2,
        citizenshipLabel: "2 года непрерывной легальной резиденции + рассмотрение DNM (срок не опубликован)",
        difficulty: 52,
        difficultyLabel: "Средняя",
        tax: "Высокая значимость налоговой резиденции и источника дохода",
        residence: "Есть временные категории для rentista и digital nomad",
        warning: "С 2025 года натурализацию ведёт Dirección Nacional de Migraciones, а не федеральный суд. Официальный SLA рассмотрения не опубликован, поэтому фиксированные «5 лет» и «ещё 1.5–2 года суда» больше не описывают действующую процедуру",
        accent: "from-cyan-100 via-white to-sky-50",
        featured: 2
      },
      {
        id: "serbia",
        name: "Сербия",
        flag: "🇷🇸",
        region: "Европа",
        subtitle: "Практичный европейский базис вне ЕС",
        tags: ["Business", "Remote", "Property"],
        incomes: ["remote", "investor", "marriage"],
        budgetTier: 2500,
        monthlyBudget: "$1,200–2,000",
        incomeLabel: "Работа, бизнес, недвижимость или семья",
        citizenshipYears: 7,
        citizenshipLabel: "~7 лет (3 года до ПМЖ + 3 года ПМЖ + рассмотрение)",
        difficulty: 44,
        difficultyLabel: "Ниже средней",
        tax: "Налоговое резидентство обычно связано с днями и центром интересов",
        residence: "ВНЖ возможен по работе, бизнесу, недвижимости и семье",
        warning: "Обычный путь состоит минимум из 3 лет временного проживания до ПМЖ и ещё 3 лет зарегистрированного ПМЖ; официальные консульские материалы указывают ориентир около 12 месяцев на рассмотрение заявления",
        accent: "from-rose-100 via-white to-indigo-50",
        featured: 3
      },
      {
        id: "spain",
        name: "Испания",
        flag: "🇪🇸",
        region: "Европейский союз",
        subtitle: "Сильная инфраструктура, высокая цена входа",
        tags: ["Nomad", "EU", "Family route"],
        incomes: ["remote", "investor", "marriage"],
        budgetTier: 5000,
        monthlyBudget: "$2,500–4,000",
        incomeLabel: "Доход зависит от визовой категории и состава семьи",
        citizenshipYears: 11,
        citizenshipLabel: "~11–12 лет по общему правилу",
        difficulty: 74,
        difficultyLabel: "Выше средней",
        tax: "Сложная система; налоговая резиденция часто наступает после 183 дней",
        residence: "Есть digital nomad, non-lucrative, work и family routes",
        warning: "Общий ценз — 10 лет законной непрерывной резиденции, после чего остаются рассмотрение, присяга и регистрация; для граждан ряда стран и семейных случаев действуют сокращённые сроки",
        accent: "from-amber-100 via-white to-red-50",
        featured: 4
      },
      {
        id: "georgia",
        name: "Грузия",
        flag: "🇬🇪",
        region: "Кавказ",
        subtitle: "Низкий порог входа и простая первая посадка",
        tags: ["Low-cost", "Remote", "Business"],
        incomes: ["remote", "investor", "marriage"],
        budgetTier: 1000,
        monthlyBudget: "$800–1,500",
        incomeLabel: "Удалённый доход, бизнес или инвестиции",
        citizenshipYears: 10.25,
        citizenshipLabel: "~10 лет 3 месяца по обычной процедуре",
        difficulty: 30,
        difficultyLabel: "Низкая",
        tax: "Есть льготные режимы для малого бизнеса, но важны структура и источник дохода",
        residence: "Въезд может быть простым, ВНЖ требует отдельного основания",
        warning: "Обычная натурализация требует 10 последовательных лет законного проживания, экзамена по языку, истории и праву, а также работы, недвижимости или бизнеса; решение принимается в срок до 3 месяцев",
        accent: "from-red-50 via-white to-emerald-50",
        featured: 5
      },
      {
        id: "montenegro",
        name: "Черногория",
        flag: "🇲🇪",
        region: "Балканы",
        subtitle: "Маленькая страна с понятным ВНЖ и длинным паспортным путём",
        tags: ["Property", "Business", "Adriatic"],
        incomes: ["remote", "investor", "marriage"],
        budgetTier: 2500,
        monthlyBudget: "$1,400–2,400",
        incomeLabel: "Работа, компания, недвижимость или семья",
        citizenshipYears: 10.5,
        citizenshipLabel: "~10–11 лет по обычной натурализации",
        difficulty: 48,
        difficultyLabel: "Средняя",
        tax: "Ставки могут быть умеренными, но налоговая структура зависит от статуса и дохода",
        residence: "Популярны основания через работу, компанию и недвижимость",
        warning: "Обычный путь требует 10 лет законного непрерывного проживания до подачи, гарантированного жилья и постоянного дохода; получение ПМЖ через 5 лет само по себе не сокращает ценз гражданства",
        accent: "from-red-100 via-white to-amber-50",
        featured: 6
      }
    ];


    const schengenCodes = [
      "AT", "BE", "BG", "HR", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
      "IS", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO",
      "SK", "SI", "ES", "SE", "CH"
    ];

    const countryProfiles = {
      uruguay: {
        iso: "UY",
        summary: "Уругвай подходит тем, кто готов физически жить в стране, документировать центр жизненных интересов и не строить план вокруг формального ВНЖ для галочки.",
        taxLevel: "Средний / зависит от структуры",
        life: { rent: "$650–1,200", groceries: "$300–500", transport: "$60–120", healthcare: "$80–180", pace: "Спокойный, институционально стабильный", cities: "Монтевидео, Пунта-дель-Эсте, Сьюдад-де-ла-Коста" },
        legalization: [
          { stage: "Въезд", time: "День 1", text: "Законный въезд и подготовка адреса, переводов и актуальных справок." },
          { stage: "Residencia legal", time: "1–3 месяца", text: "Подача по подходящему основанию и подтверждение средств к существованию." },
          { stage: "Cédula и arraigo", time: "Первые годы", text: "Жильё, BPS/DGI, медицина, операции и свидетели формируют доказуемую жизнь." },
          { stage: "Ciudadanía legal", time: "После 3/5 лет", text: "Подача после ценза habitual residence: три года с семьёй либо пять лет без неё." },
          { stage: "Оформление", time: "После подачи", text: "Проверка доказательств, свидетели, решение и выпуск документов занимают дополнительное время." }
        ],
        documents: ["Паспорт", "Справка о несудимости", "Свидетельство о рождении", "Доказательства дохода", "Нотариальный сертификат", "Официальные переводы"],
        visaMap: {
          home: ["UY"],
          freedom: ["AR", "BR"],
          idCard: ["BO", "CL", "CO", "EC", "PE", "PY"],
          free: [
            "AD", "AE", "AI", "AL", "AM", "AO", "AT", "AW", "BA", "BB", "BE", "BG", "BL", "BM", "BQ", "BS", "BW", "BY",
            "BZ", "CH", "CK", "CN", "CR", "CW", "CY", "CZ", "DE", "DK", "DM", "DO", "EE", "ES", "FI", "FJ", "FK", "FM",
            "FO", "FR", "GB", "GD", "GE", "GF", "GG", "GI", "GL", "GP", "GR", "GT", "GY", "HK", "HN", "HR", "HT", "HU",
            "IE", "IL", "IM", "IS", "IT", "JE", "JM", "JP", "KE", "KI", "KN", "KR", "LC", "LI", "LT", "LU", "LV", "MC",
            "MD", "ME", "MF", "MK", "MN", "MO", "MQ", "MS", "MT", "MX", "MY", "NC", "NI", "NL", "NO", "NU", "NZ", "OM",
            "PA", "PF", "PH", "PL", "PM", "PN", "PS", "PT", "QA", "RE", "RO", "RS", "RU", "SC", "SE", "SG", "SH", "SI",
            "SK", "SM", "SR", "SV", "SX", "SZ", "TR", "TT", "UA", "VA", "VC", "VE", "VG", "VU", "WF", "WS", "XK", "YT",
            "ZA"
          ],
          voaOrEvisa: ["BH", "EG", "JO", "KH", "LA", "LK", "MW", "MZ", "NP", "RW", "TZ", "ZM"],
          voa: ["BI", "CU", "CV", "GS", "GW", "KM", "LB", "MG", "MH", "MR", "MU", "MV", "NA", "PW", "SO", "TL", "TV", "ZW"],
          evisa: [
            "AG", "BF", "BJ", "BT", "CD", "CI", "CM", "DJ", "ET", "GA", "GN", "GQ", "IN", "IR", "KG", "KZ", "LS", "LY",
            "MM", "NG", "PG", "PK", "SL", "SS", "ST", "TG", "TH", "TJ", "UG", "UZ", "VN"
          ],
          required: [
            "AF", "AQ", "AS", "AU", "AZ", "BD", "BN", "CA", "CC", "CF", "CG", "CX", "DZ", "EH", "ER", "GH", "GM", "GU",
            "HM", "ID", "IO", "IQ", "KP", "KW", "KY", "LR", "MA", "ML", "MP", "NE", "NF", "NR", "PR", "SA", "SB", "SD",
            "SN", "SY", "TC", "TD", "TF", "TK", "TM", "TN", "TO", "TW", "US", "VI", "YE"
          ],
          details: {
            "AR": "Freedom of Movement — свободное проживание и доступ к рынку труда",
            "BR": "Freedom of Movement — свободное проживание и доступ к рынку труда",
            "BO": "ID Card Travel — въезд по уругвайской ID-карте",
            "CL": "ID Card Travel — въезд по уругвайской ID-карте",
            "CO": "ID Card Travel — въезд по уругвайской ID-карте",
            "EC": "ID Card Travel — въезд по уругвайской ID-карте",
            "PE": "ID Card Travel — въезд по уругвайской ID-карте",
            "PY": "ID Card Travel — въезд по уругвайской ID-карте",
            "GB": "Visa Not Required — для краткосрочного въезда требуется ETA",
            "RU": "Visa Not Required",
            "CN": "Visa Not Required по текущей карте Wikipedia",
            "TH": "eVisa по текущей карте Wikipedia",
            "US": "Visa Required",
            "CA": "Visa Required"
          },
          sourceArticle: "https://en.wikipedia.org/wiki/Visa_requirements_for_Uruguayan_citizens",
          sourceMap: "https://commons.wikimedia.org/wiki/File:Visa_requirements_for_Uruguayan_citizens.svg",
          sourceLabel: "Wikipedia / Wikimedia Commons"
        }
      },
      argentina: {
        iso: "AR",
        summary: "Аргентина привлекательна коротким цензом и широким выбором резиденций. Главные переменные — непрерывность легального проживания, экономика и налоговая структура.",
        taxLevel: "Выше среднего / сложный контроль",
        life: { rent: "$450–900", groceries: "$220–420", transport: "$25–70", healthcare: "$50–160", pace: "Большие города динамичные, провинции спокойнее", cities: "Буэнос-Айрес, Кордова, Мендоса" },
        legalization: [
          { stage: "Въезд", time: "День 1", text: "Выбор основания: rentista, работа, семья или региональный статус." },
          { stage: "Residencia temporaria", time: "Первые месяцы", text: "Подача через Migraciones, получение precaria и DNI после одобрения." },
          { stage: "Непрерывная резиденция", time: "2 года", text: "Сохраняется легальный статус и выполняется ценз проживания." },
          { stage: "Натурализация", time: "После ценза", text: "Подача в действующем административном порядке и проверка резиденции." }
        ],
        documents: ["Паспорт", "Справка о несудимости", "Свидетельство о рождении", "Подтверждение основания", "Местный адрес", "Переводы"],
        visaMap: {
          home: ["AR"],
          freedom: ["BO", "BR", "CL", "CO", "EC", "PE", "PY", "UY"],
          idCard: [],
          free: [
            "AD", "AE", "AG", "AI", "AL", "AM", "AO", "AT", "AW", "BA", "BB", "BE", "BG", "BL", "BM", "BQ", "BS", "BW",
            "BY", "BZ", "CH", "CK", "CN", "CR", "CW", "CY", "CZ", "DE", "DK", "DM", "DO", "EE", "EH", "ES", "FI", "FJ",
            "FK", "FM", "FO", "FR", "GB", "GD", "GE", "GF", "GG", "GI", "GL", "GP", "GR", "GT", "GY", "HK", "HN", "HR",
            "HT", "HU", "IE", "IL", "IM", "IS", "IT", "JE", "JM", "JP", "KE", "KG", "KI", "KN", "KR", "KY", "KZ", "LC",
            "LI", "LT", "LU", "LV", "MA", "MC", "MD", "ME", "MF", "MK", "MN", "MO", "MQ", "MS", "MT", "MU", "MX", "MY",
            "NC", "NI", "NL", "NO", "NU", "NZ", "OM", "PA", "PF", "PH", "PL", "PM", "PN", "PS", "PT", "QA", "RE", "RO",
            "RS", "RU", "SC", "SE", "SG", "SH", "SI", "SK", "SM", "SR", "SV", "SX", "SZ", "TC", "TH", "TJ", "TN", "TR",
            "TT", "UA", "UZ", "VA", "VC", "VE", "VG", "VU", "WF", "XK", "YT", "ZA", "ZM"
          ],
          voaOrEvisa: ["BH", "BI", "EG", "ET", "ID", "JO", "KH", "LA", "LK", "MG", "MW", "MZ", "NA", "NP", "RW", "TZ", "ZW"],
          voa: ["BD", "CV", "GS", "GW", "IO", "KM", "LB", "MH", "MV", "PW", "SB", "SN", "TL", "TV", "WS"],
          evisa: [
            "AF", "AZ", "BF", "BJ", "BT", "CD", "CI", "CM", "CU", "DJ", "GA", "GN", "GQ", "IN", "IQ", "IR", "LR", "LY",
            "MM", "MR", "NG", "PG", "PK", "SL", "SO", "SS", "ST", "SY", "TD", "TG", "UG", "VN"
          ],
          required: [
            "AQ", "AS", "AU", "BN", "CA", "CC", "CF", "CG", "CX", "DZ", "ER", "GH", "GM", "GU", "HM", "KP", "KW", "LS",
            "ML", "MP", "NE", "NF", "NR", "PR", "SA", "SD", "TF", "TK", "TM", "TO", "TW", "US", "VI", "YE"
          ],
          details: {
            "BO": "Freedom of Movement",
            "BR": "Freedom of Movement",
            "CL": "Freedom of Movement",
            "CO": "Freedom of Movement",
            "EC": "Freedom of Movement",
            "PE": "Freedom of Movement",
            "PY": "Freedom of Movement",
            "UY": "Freedom of Movement",
            "GB": "Visa Not Required — для краткосрочного въезда требуется ETA",
            "CN": "Visa Not Required по текущей карте Wikipedia",
            "US": "Visa Required",
            "CA": "Visa Required",
            "AU": "Visa Required"
          },
          sourceArticle: "https://en.wikipedia.org/wiki/Visa_requirements_for_Argentine_citizens",
          sourceMap: "https://commons.wikimedia.org/wiki/File:Visa_Requirements_for_Argentine_Citizens.svg",
          sourceLabel: "Wikipedia / Wikimedia Commons"
        }
      },
      serbia: {
        iso: "RS",
        summary: "Сербия интересна работой, компанией, недвижимостью и сравнительно понятной бюрократией. Паспортный путь заметно длиннее первого ВНЖ.",
        taxLevel: "Средний",
        life: { rent: "$500–1,000", groceries: "$250–430", transport: "$35–80", healthcare: "$50–140", pace: "Белград активный, другие города спокойнее", cities: "Белград, Нови-Сад, Ниш" },
        legalization: [
          { stage: "Основание", time: "До подачи", text: "Работа, компания, недвижимость, семья, обучение или другое основание." },
          { stage: "Временное проживание", time: "Первый год", text: "Подача и продление при сохранении основания." },
          { stage: "ПМЖ", time: "После ценза", text: "Непрерывное законное проживание открывает постоянный статус." },
          { stage: "Гражданство", time: "После ПМЖ", text: "Дополнительный период постоянного проживания и условия натурализации." }
        ],
        documents: ["Паспорт", "Подтверждение адреса", "Основание ВНЖ", "Страхование", "Доход или средства", "Справка о несудимости"],
        visaMap: {
          home: ["RS"],
          freedom: [],
          idCard: ["AL", "BA", "ME", "MK", "XK"],
          free: [
            "AD", "AE", "AG", "AM", "AR", "AT", "AW", "AZ", "BB", "BE", "BG", "BL", "BQ", "BR", "BY", "CH", "CK", "CL",
            "CN", "CO", "CR", "CW", "CY", "CZ", "DE", "DK", "DM", "DO", "EC", "EE", "ES", "FI", "FJ", "FM", "FO", "FR",
            "GD", "GE", "GF", "GL", "GM", "GP", "GR", "HK", "HR", "HT", "HU", "IL", "IR", "IS", "IT", "JP", "KE", "KG",
            "KN", "KR", "KZ", "LI", "LT", "LU", "LV", "MC", "MD", "MF", "MO", "MQ", "MT", "NC", "NL", "NO", "NU", "OM",
            "PA", "PE", "PF", "PL", "PM", "PN", "PS", "PT", "RE", "RO", "RU", "SC", "SE", "SG", "SI", "SK", "SM", "SR",
            "SX", "SZ", "TJ", "TR", "TT", "UA", "UY", "UZ", "VA", "VC", "VE", "VU", "WF", "YT", "ZM"
          ],
          voaOrEvisa: ["BH", "EG", "ET", "ID", "JO", "KH", "KW", "LA", "LK", "MG", "MZ", "NP", "RW", "TH", "TZ"],
          voa: ["BD", "BI", "CV", "GS", "GW", "JM", "KM", "LB", "MU", "MV", "PW", "SN", "TL", "TN", "TV", "WS"],
          evisa: [
            "AF", "AI", "AO", "BF", "BJ", "BO", "BS", "BT", "BW", "CD", "CI", "CM", "CU", "DJ", "GA", "GN", "GQ", "GY",
            "IN", "IQ", "LR", "LY", "MM", "MR", "MS", "MW", "MY", "NA", "NG", "PG", "PK", "QA", "SH", "SL", "SO", "SS",
            "ST", "SY", "TD", "TG", "UG", "VN", "ZW"
          ],
          required: [
            "AQ", "AS", "AU", "BM", "BN", "BZ", "CA", "CC", "CF", "CG", "CX", "DZ", "EH", "ER", "FK", "GB", "GG", "GH",
            "GI", "GT", "GU", "HM", "HN", "IE", "IM", "IO", "JE", "KI", "KP", "KY", "LC", "LS", "MA", "MH", "ML", "MN",
            "MP", "MX", "NE", "NF", "NI", "NR", "NZ", "PH", "PR", "PY", "SA", "SB", "SD", "SV", "TC", "TF", "TK", "TM",
            "TO", "TW", "US", "VG", "VI", "YE", "ZA"
          ],
          details: {
            "AL": "ID Card Travel",
            "BA": "ID Card Travel",
            "ME": "ID Card Travel",
            "MK": "ID Card Travel",
            "XK": "ID Card Travel",
            "CN": "Visa Not Required по текущей карте Wikipedia",
            "GB": "Visa Required",
            "US": "Visa Required",
            "CA": "Visa Required"
          },
          sourceArticle: "https://en.wikipedia.org/wiki/Visa_requirements_for_Serbian_citizens",
          sourceMap: "https://commons.wikimedia.org/wiki/File:Visa_Requirements_for_Serbian_Passport_Holders.svg",
          sourceLabel: "Wikipedia / Wikimedia Commons"
        }
      },
      spain: {
        iso: "ES",
        summary: "Испания сочетает качественную инфраструктуру, разнообразие регионов и доступ к ЕС. Главные сложности — бюджет, налоговое планирование и длинный общий срок натурализации.",
        taxLevel: "Высокий / сложный",
        life: { rent: "$1,000–2,000", groceries: "$300–550", transport: "$45–120", healthcare: "$60–180", pace: "От мегаполисов до спокойных прибрежных городов", cities: "Мадрид, Валенсия, Барселона, Малага" },
        legalization: [
          { stage: "Виза или въезд", time: "До переезда", text: "Выбор digital nomad, non-lucrative, work, study или family route." },
          { stage: "TIE и регистрация", time: "Первые месяцы", text: "Оформление карточки, адреса и связанных регистраций." },
          { stage: "Продления", time: "Первые годы", text: "Сохранение условий статуса и допустимых сроков отсутствия." },
          { stage: "Долгосрочная резиденция", time: "Обычно после 5 лет", text: "Переход на более стабильный статус." },
          { stage: "Гражданство", time: "Обычно после 10 лет", text: "Подача, решение, присяга и регистрация." }
        ],
        documents: ["Паспорт", "Справка о несудимости", "Страхование", "Доход", "Жильё", "Апостиль и перевод"],
        visaMap: {
          home: ["ES"],
          freedom: [
            "AT", "BE", "BG", "BL", "CH", "CY", "CZ", "DE", "DK", "EE", "FI", "FR", "GF", "GP", "GR", "HR", "HU", "IE",
            "IS", "IT", "LI", "LT", "LU", "LV", "MF", "MQ", "MT", "NC", "NL", "NO", "PF", "PL", "PM", "PT", "RE", "RO",
            "SE", "SI", "SK", "WF", "YT"
          ],
          idCard: [],
          free: [
            "AD", "AE", "AG", "AI", "AL", "AM", "AO", "AR", "AU", "AW", "BA", "BB", "BM", "BN", "BO", "BQ", "BR", "BS",
            "BW", "BY", "BZ", "CA", "CC", "CK", "CL", "CN", "CO", "CR", "CV", "CW", "CX", "DM", "DO", "EC", "EH", "FJ",
            "FK", "FM", "FO", "GB", "GD", "GE", "GG", "GI", "GL", "GM", "GT", "GU", "GY", "HK", "HM", "HN", "HT", "IL",
            "IM", "JE", "JM", "JP", "KE", "KG", "KI", "KN", "KR", "KY", "KZ", "LC", "LS", "MA", "MC", "MD", "ME", "MH",
            "MK", "MN", "MO", "MP", "MS", "MU", "MX", "MY", "MZ", "NF", "NI", "NR", "NU", "NZ", "OM", "PA", "PE", "PH",
            "PN", "PR", "PS", "PW", "PY", "QA", "RS", "SB", "SC", "SG", "SH", "SM", "SN", "SR", "ST", "SV", "SX", "SZ",
            "TC", "TH", "TJ", "TL", "TN", "TO", "TR", "TT", "TV", "TW", "UA", "US", "UY", "UZ", "VA", "VC", "VE", "VG",
            "VI", "VN", "VU", "WS", "XK", "ZA", "ZM"
          ],
          voaOrEvisa: [
            "BH", "BI", "EG", "ET", "ID", "JO", "KH", "KW", "LA", "LK", "MG", "MW", "NA", "NP", "RW", "SA", "SL", "TZ",
            "ZW"
          ],
          voa: ["BD", "GS", "GW", "IO", "KM", "LB", "MV"],
          evisa: [
            "AS", "AZ", "BF", "BJ", "BT", "CD", "CI", "CM", "CU", "DJ", "GA", "GN", "GQ", "IN", "IQ", "IR", "LR", "LY",
            "MM", "MR", "NG", "PG", "PK", "RU", "SO", "SS", "SY", "TD", "TG", "UG"
          ],
          required: ["AF", "AQ", "CF", "CG", "DZ", "ER", "GH", "KP", "ML", "NE", "SD", "TF", "TK", "TM", "YE"],
          details: {
            "FR": "Freedom of Movement",
            "DE": "Freedom of Movement",
            "IT": "Freedom of Movement",
            "PT": "Freedom of Movement",
            "NL": "Freedom of Movement",
            "US": "Visa Not Required — требуется ESTA",
            "GB": "Visa Not Required — для краткосрочного въезда требуется ETA",
            "CA": "Visa Not Required — при авиаперелёте требуется eTA",
            "RU": "eVisa по текущей карте Wikipedia"
          },
          sourceArticle: "https://en.wikipedia.org/wiki/Visa_requirements_for_Spanish_citizens",
          sourceMap: "https://commons.wikimedia.org/wiki/File:Visa_requirements_for_Spanish_citizens.svg",
          sourceLabel: "Wikipedia / Wikimedia Commons"
        }
      },
      georgia: {
        iso: "GE",
        summary: "Грузия удобна для быстрого старта, удалённой работы и малого бизнеса. Лёгкий въезд не следует путать с простым постоянным статусом или паспортом.",
        taxLevel: "Низкий–средний при подходящей структуре",
        life: { rent: "$400–850", groceries: "$220–380", transport: "$20–60", healthcare: "$40–120", pace: "Тбилиси динамичный, Батуми сезонный", cities: "Тбилиси, Батуми, Кутаиси" },
        legalization: [
          { stage: "Въезд", time: "День 1", text: "Для многих паспортов возможен длительный безвизовый въезд." },
          { stage: "Основание ВНЖ", time: "После переезда", text: "Работа, предпринимательство, семья, обучение или недвижимость." },
          { stage: "Продления", time: "Несколько лет", text: "Статус продлевается при сохранении основания." },
          { stage: "Гражданство", time: "После 10 лет", text: "Ценз проживания, экзамены и подтверждение связи с государством." }
        ],
        documents: ["Паспорт", "Основание ВНЖ", "Доход или оборот", "Адрес", "Фотография", "Переводы"],
        visaMap: {
          home: ["GE"],
          freedom: [],
          idCard: [],
          free: [
            "AD", "AE", "AG", "AL", "AM", "AR", "AT", "AZ", "BA", "BB", "BE", "BG", "BQ", "BR", "BS", "BY", "CH", "CK",
            "CL", "CN", "CO", "CY", "CZ", "DE", "DK", "DM", "DO", "EC", "EE", "ES", "FI", "FJ", "FM", "FO", "FR", "GD",
            "GF", "GL", "GP", "GR", "HK", "HR", "HT", "HU", "IL", "IR", "IS", "IT", "KE", "KG", "KN", "KZ", "LC", "LI",
            "LT", "LU", "LV", "MC", "MD", "ME", "MK", "MQ", "MT", "MU", "MY", "NC", "NL", "NO", "NU", "OM", "PA", "PE",
            "PL", "PN", "PS", "PT", "PY", "QA", "RE", "RO", "RS", "RU", "SC", "SE", "SI", "SK", "SM", "SR", "TH", "TJ",
            "TN", "TR", "TW", "UA", "UY", "UZ", "VA", "VC", "WS", "XK", "YT"
          ],
          voaOrEvisa: ["BH", "BO", "EG", "KH", "KW", "LA", "LK", "MW", "MZ", "NP", "RW", "SA", "TZ", "UG", "ZM"],
          voa: [
            "BD", "BI", "CU", "CV", "GS", "GW", "IO", "JM", "JO", "KM", "LB", "MG", "MH", "MO", "MR", "MV", "NI", "PW",
            "SO", "TL", "TV", "ZW"
          ],
          evisa: [
            "AI", "BF", "BJ", "BT", "BW", "CD", "CI", "CM", "DJ", "ET", "GA", "GN", "GQ", "ID", "IN", "IQ", "LS", "LY",
            "MM", "MS", "NG", "PG", "PK", "SH", "SL", "SS", "ST", "TG", "VN"
          ],
          required: [
            "AF", "AO", "AQ", "AS", "AU", "AW", "BL", "BM", "BN", "BZ", "CA", "CC", "CF", "CG", "CR", "CW", "CX", "DZ",
            "EH", "ER", "FK", "GB", "GG", "GH", "GI", "GM", "GT", "GU", "GY", "HM", "HN", "IE", "IM", "JE", "JP", "KI",
            "KP", "KR", "KY", "LR", "MA", "MF", "ML", "MN", "MP", "MX", "NA", "NE", "NF", "NR", "NZ", "PF", "PH", "PM",
            "PR", "SB", "SD", "SG", "SN", "SV", "SX", "SY", "SZ", "TC", "TD", "TF", "TK", "TM", "TO", "TT", "US", "VE",
            "VG", "VI", "VU", "WF", "YE", "ZA"
          ],
          details: {
            "CN": "Visa Not Required по текущей карте Wikipedia",
            "RU": "Visa Not Required",
            "GB": "Visa Required",
            "US": "Visa Required",
            "CA": "Visa Required",
            "JP": "Visa Required",
            "KR": "Visa Required"
          },
          sourceArticle: "https://en.wikipedia.org/wiki/Visa_requirements_for_Georgian_citizens",
          sourceMap: "https://commons.wikimedia.org/wiki/File:Visa_Requirements_for_Georgian_Citizens.svg",
          sourceLabel: "Wikipedia / Wikimedia Commons"
        }
      },
      montenegro: {
        iso: "ME",
        summary: "Черногория подходит тем, кто рассматривает небольшую страну, Адриатику, бизнес или недвижимость. Первый статус относительно понятен, паспортный путь остаётся длинным.",
        taxLevel: "Средний",
        life: { rent: "$550–1,150", groceries: "$260–450", transport: "$35–90", healthcare: "$50–140", pace: "Спокойный, летом выраженная сезонность", cities: "Подгорица, Будва, Бар, Херцег-Нови" },
        legalization: [
          { stage: "Основание", time: "До подачи", text: "Работа, компания, собственность, семья или иное основание." },
          { stage: "Privremeni boravak", time: "Первый год", text: "Временное проживание с ежегодным подтверждением основания." },
          { stage: "ПМЖ", time: "Обычно после 5 лет", text: "Непрерывное проживание может открыть постоянный статус." },
          { stage: "Гражданство", time: "Обычно после 10 лет", text: "Общий ценз, доход, жильё и иные условия." }
        ],
        documents: ["Паспорт", "Справка о несудимости", "Подтверждение основания", "Жильё", "Страхование", "Доход"],
        visaMap: {
          home: ["ME"],
          freedom: [],
          idCard: ["AL", "BA", "MK", "RS", "XK"],
          free: [
            "AD", "AE", "AM", "AR", "AT", "AW", "BB", "BE", "BG", "BL", "BQ", "BR", "BY", "CH", "CK", "CL", "CO", "CR",
            "CU", "CW", "CY", "CZ", "DE", "DK", "DM", "DO", "EC", "EE", "ES", "FI", "FM", "FO", "FR", "GE", "GF", "GL",
            "GP", "GR", "HK", "HR", "HT", "HU", "IL", "IS", "IT", "KE", "KG", "KN", "KR", "LC", "LI", "LT", "LU", "LV",
            "MC", "MD", "MF", "MO", "MQ", "MT", "NC", "NL", "NO", "NU", "PA", "PE", "PF", "PL", "PM", "PN", "PS", "PT",
            "RE", "RO", "RU", "SC", "SE", "SG", "SI", "SK", "SM", "SR", "SX", "SZ", "TN", "TR", "TT", "UA", "UY", "UZ",
            "VA", "VC", "WF", "WS", "YT", "ZM"
          ],
          voaOrEvisa: ["BH", "BO", "EG", "ET", "JO", "KH", "LA", "LK", "MW", "MZ", "NP", "QA", "RW", "SA", "TZ"],
          voa: [
            "BD", "BI", "CV", "GD", "GS", "GW", "JM", "KM", "LB", "MG", "MR", "MU", "MV", "NI", "PW", "SO", "TL", "TV",
            "ZW"
          ],
          evisa: [
            "AG", "AI", "AZ", "BF", "BJ", "BS", "BT", "BW", "CD", "CI", "CM", "DJ", "DZ", "GA", "GN", "IN", "IQ", "IR",
            "KZ", "LS", "LY", "MN", "MS", "MY", "NG", "PG", "PK", "SH", "SL", "SS", "ST", "SY", "TG", "TH", "TJ", "TW",
            "UG", "VN"
          ],
          required: [
            "AF", "AO", "AQ", "AS", "AU", "BM", "BN", "BZ", "CA", "CC", "CF", "CG", "CN", "CX", "EH", "ER", "FJ", "FK",
            "GB", "GG", "GH", "GI", "GM", "GQ", "GT", "GU", "GY", "HM", "HN", "ID", "IE", "IM", "IO", "JE", "JP", "KI",
            "KP", "KW", "KY", "LR", "MA", "MH", "ML", "MM", "MP", "MX", "NA", "NE", "NF", "NR", "NZ", "OM", "PH", "PR",
            "PY", "SB", "SD", "SN", "SV", "TC", "TD", "TF", "TK", "TM", "TO", "US", "VE", "VG", "VI", "VU", "YE", "ZA"
          ],
          details: {
            "AL": "ID Card Travel",
            "BA": "ID Card Travel",
            "MK": "ID Card Travel",
            "RS": "ID Card Travel",
            "XK": "ID Card Travel",
            "RU": "Visa Not Required по текущей карте Wikipedia",
            "GB": "Visa Required",
            "US": "Visa Required",
            "CA": "Visa Required",
            "CN": "Visa Required",
            "JP": "Visa Required"
          },
          sourceArticle: "https://en.wikipedia.org/wiki/Visa_requirements_for_Montenegrin_citizens",
          sourceMap: "https://commons.wikimedia.org/wiki/File:Visa_Requirements_for_Montenegrin_Citizens.svg",
          sourceLabel: "Wikipedia / Wikimedia Commons"
        }
      }
    };


    function formatUsd(value) {
      const number = Number(value);
      if (!Number.isFinite(number)) return "—";
      return `$${number.toLocaleString("en-US")}`;
    }

    const countryCatalogEntries = [
      {
            "id": "de",
            "slug": "de",
            "iso": "DE",
            "englishName": "Germany",
            "name": "Германия",
            "flag": "🇩🇪",
            "region": "Европа",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1138,
            "rentFrom": 710,
            "totalMonthly": 1848,
            "budgetTier": 2500,
            "featured": 1,
      },
      {
            "id": "il",
            "slug": "il",
            "iso": "IL",
            "englishName": "Israel",
            "name": "Израиль",
            "flag": "🇮🇱",
            "region": "Ближний Восток",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 1387,
            "rentFrom": 1220,
            "totalMonthly": 2607,
            "budgetTier": 5000,
            "featured": 2,
      },
      {
            "id": "spain",
            "slug": "es",
            "iso": "ES",
            "englishName": "Spain",
            "name": "Испания",
            "flag": "🇪🇸",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Шенгенская виза",
            "entryTag": "Visa required",
            "livingCost": 820,
            "rentFrom": 815,
            "totalMonthly": 1635,
            "budgetTier": 2500,
            "featured": 3,
      },
      {
            "id": "au",
            "slug": "au",
            "iso": "AU",
            "englishName": "Australia",
            "name": "Австралия",
            "flag": "🇦🇺",
            "region": "Океания",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1110,
            "rentFrom": 1215,
            "totalMonthly": 2325,
            "budgetTier": 2500,
            "featured": 4,
      },
      {
            "id": "at",
            "slug": "at",
            "iso": "AT",
            "englishName": "Austria",
            "name": "Австрия",
            "flag": "🇦🇹",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1250,
            "rentFrom": 830,
            "totalMonthly": 2080,
            "budgetTier": 2500,
            "featured": 5,
      },
      {
            "id": "az",
            "slug": "az",
            "iso": "AZ",
            "englishName": "Azerbaijan",
            "name": "Азербайджан",
            "flag": "🇦🇿",
            "region": "Кавказ",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 524,
            "rentFrom": 250,
            "totalMonthly": 774,
            "budgetTier": 1000,
            "featured": 6,
      },
      {
            "id": "argentina",
            "slug": "ar",
            "iso": "AR",
            "englishName": "Argentina",
            "name": "Аргентина",
            "flag": "🇦🇷",
            "region": "Южная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы из 180",
            "entryTag": "Безвиз",
            "livingCost": 753,
            "rentFrom": 363,
            "totalMonthly": 1116,
            "budgetTier": 2500,
            "featured": 7,
      },
      {
            "id": "am",
            "slug": "am",
            "iso": "AM",
            "englishName": "Armenia",
            "name": "Армения",
            "flag": "🇦🇲",
            "region": "Кавказ",
            "entryDocument": "Паспорт РФ",
            "entryRule": "180 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 692,
            "rentFrom": 462,
            "totalMonthly": 1154,
            "budgetTier": 2500,
            "featured": 8,
      },
      {
            "id": "be",
            "slug": "be",
            "iso": "BE",
            "englishName": "Belgium",
            "name": "Бельгия",
            "flag": "🇧🇪",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1099,
            "rentFrom": 876,
            "totalMonthly": 1975,
            "budgetTier": 2500,
            "featured": 9,
      },
      {
            "id": "bg",
            "slug": "bg",
            "iso": "BG",
            "englishName": "Bulgaria",
            "name": "Болгария",
            "flag": "🇧🇬",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 692,
            "rentFrom": 376,
            "totalMonthly": 1068,
            "budgetTier": 2500,
            "featured": 10,
      },
      {
            "id": "ba",
            "slug": "ba",
            "iso": "BA",
            "englishName": "Bosnia and Herzegovina",
            "name": "Босния и Герцеговина",
            "flag": "🇧🇦",
            "region": "Балканы",
            "entryDocument": "Загранпаспорт",
            "entryRule": "30 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 659,
            "rentFrom": 210,
            "totalMonthly": 869,
            "budgetTier": 1000,
            "featured": 11,
      },
      {
            "id": "br",
            "slug": "br",
            "iso": "BR",
            "englishName": "Brazil",
            "name": "Бразилия",
            "flag": "🇧🇷",
            "region": "Южная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 530,
            "rentFrom": 239,
            "totalMonthly": 769,
            "budgetTier": 1000,
            "featured": 12,
      },
      {
            "id": "gb",
            "slug": "gb",
            "iso": "GB",
            "englishName": "United Kingdom",
            "name": "Великобритания",
            "flag": "🇬🇧",
            "region": "Европа",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1071,
            "rentFrom": 1095,
            "totalMonthly": 2166,
            "budgetTier": 2500,
            "featured": 13,
      },
      {
            "id": "hu",
            "slug": "hu",
            "iso": "HU",
            "englishName": "Hungary",
            "name": "Венгрия",
            "flag": "🇭🇺",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 643,
            "rentFrom": 397,
            "totalMonthly": 1040,
            "budgetTier": 2500,
            "featured": 14,
      },
      {
            "id": "vn",
            "slug": "vn",
            "iso": "VN",
            "englishName": "Vietnam",
            "name": "Вьетнам",
            "flag": "🇻🇳",
            "region": "Юго-Восточная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "45 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 430,
            "rentFrom": 260,
            "totalMonthly": 690,
            "budgetTier": 1000,
            "featured": 15,
      },
      {
            "id": "gr",
            "slug": "gr",
            "iso": "GR",
            "englishName": "Greece",
            "name": "Греция",
            "flag": "🇬🇷",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 898,
            "rentFrom": 443,
            "totalMonthly": 1341,
            "budgetTier": 2500,
            "featured": 16,
      },
      {
            "id": "georgia",
            "slug": "ge",
            "iso": "GE",
            "englishName": "Georgia",
            "name": "Грузия",
            "flag": "🇬🇪",
            "region": "Кавказ",
            "entryDocument": "Загранпаспорт",
            "entryRule": "365 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 590,
            "rentFrom": 352,
            "totalMonthly": 942,
            "budgetTier": 1000,
            "featured": 17,
      },
      {
            "id": "dk",
            "slug": "dk",
            "iso": "DK",
            "englishName": "Denmark",
            "name": "Дания",
            "flag": "🇩🇰",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1157,
            "rentFrom": 913,
            "totalMonthly": 2070,
            "budgetTier": 2500,
            "featured": 18,
      },
      {
            "id": "do",
            "slug": "do",
            "iso": "DO",
            "englishName": "Dominican Republic",
            "name": "Доминикана",
            "flag": "🇩🇴",
            "region": "Карибский регион",
            "entryDocument": "Загранпаспорт",
            "entryRule": "60 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 975,
            "rentFrom": 335,
            "totalMonthly": 1310,
            "budgetTier": 2500,
            "featured": 19,
      },
      {
            "id": "eg",
            "slug": "eg",
            "iso": "EG",
            "englishName": "Egypt",
            "name": "Египет",
            "flag": "🇪🇬",
            "region": "Северная Африка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза (по прилёте)",
            "entryTag": "Visa on arrival",
            "livingCost": 344,
            "rentFrom": 104,
            "totalMonthly": 448,
            "budgetTier": 1000,
            "featured": 20,
      },
      {
            "id": "in",
            "slug": "in",
            "iso": "IN",
            "englishName": "India",
            "name": "Индия",
            "flag": "🇮🇳",
            "region": "Южная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 310,
            "rentFrom": 450,
            "totalMonthly": 760,
            "budgetTier": 1000,
            "featured": 21,
      },
      {
            "id": "id",
            "slug": "id",
            "iso": "ID",
            "englishName": "Indonesia",
            "name": "Индонезия",
            "flag": "🇮🇩",
            "region": "Юго-Восточная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза (по прилёте)",
            "entryTag": "Visa on arrival",
            "livingCost": 435,
            "rentFrom": 800,
            "totalMonthly": 1235,
            "budgetTier": 2500,
            "featured": 22,
      },
      {
            "id": "ie",
            "slug": "ie",
            "iso": "IE",
            "englishName": "Ireland",
            "name": "Ирландия",
            "flag": "🇮🇪",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1048,
            "rentFrom": 1598,
            "totalMonthly": 2646,
            "budgetTier": 5000,
            "featured": 23,
      },
      {
            "id": "it",
            "slug": "it",
            "iso": "IT",
            "englishName": "Italy",
            "name": "Италия",
            "flag": "🇮🇹",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1014,
            "rentFrom": 643,
            "totalMonthly": 1657,
            "budgetTier": 2500,
            "featured": 24,
      },
      {
            "id": "kz",
            "slug": "kz",
            "iso": "KZ",
            "englishName": "Kazakhstan",
            "name": "Казахстан",
            "flag": "🇰🇿",
            "region": "Центральная Азия",
            "entryDocument": "Паспорт РФ",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 490,
            "rentFrom": 310,
            "totalMonthly": 800,
            "budgetTier": 1000,
            "featured": 25,
      },
      {
            "id": "ca",
            "slug": "ca",
            "iso": "CA",
            "englishName": "Canada",
            "name": "Канада",
            "flag": "🇨🇦",
            "region": "Северная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1064,
            "rentFrom": 1320,
            "totalMonthly": 2384,
            "budgetTier": 2500,
            "featured": 26,
      },
      {
            "id": "cy",
            "slug": "cy",
            "iso": "CY",
            "englishName": "Cyprus",
            "name": "Кипр",
            "flag": "🇨🇾",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1013,
            "rentFrom": 879,
            "totalMonthly": 1892,
            "budgetTier": 2500,
            "featured": 27,
      },
      {
            "id": "cn",
            "slug": "cn",
            "iso": "CN",
            "englishName": "China",
            "name": "Китай",
            "flag": "🇨🇳",
            "region": "Восточная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 533,
            "rentFrom": 300,
            "totalMonthly": 833,
            "budgetTier": 1000,
            "featured": 28,
      },
      {
            "id": "co",
            "slug": "co",
            "iso": "CO",
            "englishName": "Colombia",
            "name": "Колумбия",
            "flag": "🇨🇴",
            "region": "Южная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 546,
            "rentFrom": 328,
            "totalMonthly": 874,
            "budgetTier": 1000,
            "featured": 29,
      },
      {
            "id": "cr",
            "slug": "cr",
            "iso": "CR",
            "englishName": "Costa Rica",
            "name": "Коста-Рика",
            "flag": "🇨🇷",
            "region": "Центральная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 875,
            "rentFrom": 536,
            "totalMonthly": 1411,
            "budgetTier": 2500,
            "featured": 30,
      },
      {
            "id": "kg",
            "slug": "kg",
            "iso": "KG",
            "englishName": "Kyrgyzstan",
            "name": "Кыргызстан",
            "flag": "🇰🇬",
            "region": "Центральная Азия",
            "entryDocument": "Паспорт РФ",
            "entryRule": "30 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 445,
            "rentFrom": 400,
            "totalMonthly": 845,
            "budgetTier": 1000,
            "featured": 31,
      },
      {
            "id": "lv",
            "slug": "lv",
            "iso": "LV",
            "englishName": "Latvia",
            "name": "Латвия",
            "flag": "🇱🇻",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 946,
            "rentFrom": 345,
            "totalMonthly": 1291,
            "budgetTier": 2500,
            "featured": 32,
      },
      {
            "id": "lt",
            "slug": "lt",
            "iso": "LT",
            "englishName": "Lithuania",
            "name": "Литва",
            "flag": "🇱🇹",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 890,
            "rentFrom": 505,
            "totalMonthly": 1395,
            "budgetTier": 2500,
            "featured": 33,
      },
      {
            "id": "lu",
            "slug": "lu",
            "iso": "LU",
            "englishName": "Luxembourg",
            "name": "Люксембург",
            "flag": "🇱🇺",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1248,
            "rentFrom": 1758,
            "totalMonthly": 3006,
            "budgetTier": 5000,
            "featured": 34,
      },
      {
            "id": "my",
            "slug": "my",
            "iso": "MY",
            "englishName": "Malaysia",
            "name": "Малайзия",
            "flag": "🇲🇾",
            "region": "Юго-Восточная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "30 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 554,
            "rentFrom": 266,
            "totalMonthly": 820,
            "budgetTier": 1000,
            "featured": 35,
      },
      {
            "id": "mt",
            "slug": "mt",
            "iso": "MT",
            "englishName": "Malta",
            "name": "Мальта",
            "flag": "🇲🇹",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 784,
            "rentFrom": 990,
            "totalMonthly": 1774,
            "budgetTier": 2500,
            "featured": 36,
      },
      {
            "id": "mx",
            "slug": "mx",
            "iso": "MX",
            "englishName": "Mexico",
            "name": "Мексика",
            "flag": "🇲🇽",
            "region": "Северная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "eVisa на 180 дней",
            "entryTag": "eVisa",
            "livingCost": 621,
            "rentFrom": 512,
            "totalMonthly": 1133,
            "budgetTier": 2500,
            "featured": 37,
      },
      {
            "id": "md",
            "slug": "md",
            "iso": "MD",
            "englishName": "Moldova",
            "name": "Молдова",
            "flag": "🇲🇩",
            "region": "Европа",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 575,
            "rentFrom": 380,
            "totalMonthly": 955,
            "budgetTier": 1000,
            "featured": 38,
      },
      {
            "id": "nl",
            "slug": "nl",
            "iso": "NL",
            "englishName": "Netherlands",
            "name": "Нидерланды",
            "flag": "🇳🇱",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1194,
            "rentFrom": 1346,
            "totalMonthly": 2540,
            "budgetTier": 5000,
            "featured": 39,
      },
      {
            "id": "nz",
            "slug": "nz",
            "iso": "NZ",
            "englishName": "New Zealand",
            "name": "Новая Зеландия",
            "flag": "🇳🇿",
            "region": "Океания",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 987,
            "rentFrom": 957,
            "totalMonthly": 1944,
            "budgetTier": 2500,
            "featured": 40,
      },
      {
            "id": "no",
            "slug": "no",
            "iso": "NO",
            "englishName": "Norway",
            "name": "Норвегия",
            "flag": "🇳🇴",
            "region": "Северная Европа",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Шенгенская виза",
            "entryTag": "Visa required",
            "livingCost": 1158,
            "rentFrom": 870,
            "totalMonthly": 2028,
            "budgetTier": 2500,
            "featured": 41,
      },
      {
            "id": "ae",
            "slug": "ae",
            "iso": "AE",
            "englishName": "United Arab Emirates",
            "name": "ОАЭ",
            "flag": "🇦🇪",
            "region": "Ближний Восток",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 997,
            "rentFrom": 1170,
            "totalMonthly": 2167,
            "budgetTier": 2500,
            "featured": 42,
      },
      {
            "id": "py",
            "slug": "py",
            "iso": "PY",
            "englishName": "Paraguay",
            "name": "Парагвай",
            "flag": "🇵🇾",
            "region": "Южная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы из 180",
            "entryTag": "Безвиз",
            "livingCost": 550,
            "rentFrom": 345,
            "totalMonthly": 895,
            "budgetTier": 1000,
            "featured": 43,
      },
      {
            "id": "pl",
            "slug": "pl",
            "iso": "PL",
            "englishName": "Poland",
            "name": "Польша",
            "flag": "🇵🇱",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 720,
            "rentFrom": 570,
            "totalMonthly": 1290,
            "budgetTier": 2500,
            "featured": 44,
      },
      {
            "id": "pt",
            "slug": "pt",
            "iso": "PT",
            "englishName": "Portugal",
            "name": "Португалия",
            "flag": "🇵🇹",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 775,
            "rentFrom": 830,
            "totalMonthly": 1605,
            "budgetTier": 2500,
            "featured": 45,
      },
      {
            "id": "ro",
            "slug": "ro",
            "iso": "RO",
            "englishName": "Romania",
            "name": "Румыния",
            "flag": "🇷🇴",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 690,
            "rentFrom": 382,
            "totalMonthly": 1072,
            "budgetTier": 2500,
            "featured": 46,
      },
      {
            "id": "nc",
            "slug": "nc",
            "iso": "NC",
            "englishName": "Northern Cyprus",
            "name": "Северный Кипр",
            "flag": "🇨🇾",
            "region": "Восточное Средиземноморье",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Виза не требуется",
            "entryTag": "Безвиз",
            "livingCost": 642,
            "rentFrom": 410,
            "totalMonthly": 1052,
            "budgetTier": 2500,
            "featured": 47,
      },
      {
            "id": "serbia",
            "slug": "rs",
            "iso": "RS",
            "englishName": "Serbia",
            "name": "Сербия",
            "flag": "🇷🇸",
            "region": "Балканы",
            "entryDocument": "Загранпаспорт",
            "entryRule": "30 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 710,
            "rentFrom": 375,
            "totalMonthly": 1085,
            "budgetTier": 2500,
            "featured": 48,
      },
      {
            "id": "sg",
            "slug": "sg",
            "iso": "SG",
            "englishName": "Singapore",
            "name": "Сингапур",
            "flag": "🇸🇬",
            "region": "Юго-Восточная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1117,
            "rentFrom": 2000,
            "totalMonthly": 3117,
            "budgetTier": 5000,
            "featured": 49,
      },
      {
            "id": "sk",
            "slug": "sk",
            "iso": "SK",
            "englishName": "Slovakia",
            "name": "Словакия",
            "flag": "🇸🇰",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 762,
            "rentFrom": 500,
            "totalMonthly": 1262,
            "budgetTier": 2500,
            "featured": 50,
      },
      {
            "id": "si",
            "slug": "si",
            "iso": "SI",
            "englishName": "Slovenia",
            "name": "Словения",
            "flag": "🇸🇮",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 838,
            "rentFrom": 625,
            "totalMonthly": 1463,
            "budgetTier": 2500,
            "featured": 51,
      },
      {
            "id": "us",
            "slug": "us",
            "iso": "US",
            "englishName": "United States",
            "name": "США",
            "flag": "🇺🇸",
            "region": "Северная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1185,
            "rentFrom": 1340,
            "totalMonthly": 2525,
            "budgetTier": 5000,
            "featured": 52,
      },
      {
            "id": "tj",
            "slug": "tj",
            "iso": "TJ",
            "englishName": "Tajikistan",
            "name": "Таджикистан",
            "flag": "🇹🇯",
            "region": "Центральная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Виза не требуется",
            "entryTag": "Безвиз",
            "livingCost": 431,
            "rentFrom": 205,
            "totalMonthly": 636,
            "budgetTier": 1000,
            "featured": 53,
      },
      {
            "id": "th",
            "slug": "th",
            "iso": "TH",
            "englishName": "Thailand",
            "name": "Таиланд",
            "flag": "🇹🇭",
            "region": "Юго-Восточная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "60 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 590,
            "rentFrom": 290,
            "totalMonthly": 880,
            "budgetTier": 1000,
            "featured": 54,
      },
      {
            "id": "tr",
            "slug": "tr",
            "iso": "TR",
            "englishName": "Turkey",
            "name": "Турция",
            "flag": "🇹🇷",
            "region": "Европа и Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "60 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 590,
            "rentFrom": 600,
            "totalMonthly": 1190,
            "budgetTier": 2500,
            "featured": 55,
      },
      {
            "id": "uz",
            "slug": "uz",
            "iso": "UZ",
            "englishName": "Uzbekistan",
            "name": "Узбекистан",
            "flag": "🇺🇿",
            "region": "Центральная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Виза не нужна при регистрации",
            "entryTag": "Безвиз",
            "livingCost": 444,
            "rentFrom": 355,
            "totalMonthly": 799,
            "budgetTier": 1000,
            "featured": 56,
      },
      {
            "id": "uruguay",
            "slug": "uy",
            "iso": "UY",
            "englishName": "Uruguay",
            "name": "Уругвай",
            "flag": "🇺🇾",
            "region": "Южная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 786,
            "rentFrom": 500,
            "totalMonthly": 1286,
            "budgetTier": 2500,
            "featured": 57,
      },
      {
            "id": "ph",
            "slug": "ph",
            "iso": "PH",
            "englishName": "Philippines",
            "name": "Филиппины",
            "flag": "🇵🇭",
            "region": "Юго-Восточная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "30 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 536,
            "rentFrom": 170,
            "totalMonthly": 706,
            "budgetTier": 1000,
            "featured": 58,
      },
      {
            "id": "fi",
            "slug": "fi",
            "iso": "FI",
            "englishName": "Finland",
            "name": "Финляндия",
            "flag": "🇫🇮",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 982,
            "rentFrom": 675,
            "totalMonthly": 1657,
            "budgetTier": 2500,
            "featured": 59,
      },
      {
            "id": "fr",
            "slug": "fr",
            "iso": "FR",
            "englishName": "France",
            "name": "Франция",
            "flag": "🇫🇷",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1067,
            "rentFrom": 700,
            "totalMonthly": 1767,
            "budgetTier": 2500,
            "featured": 60,
      },
      {
            "id": "hr",
            "slug": "hr",
            "iso": "HR",
            "englishName": "Croatia",
            "name": "Хорватия",
            "flag": "🇭🇷",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 870,
            "rentFrom": 560,
            "totalMonthly": 1430,
            "budgetTier": 2500,
            "featured": 61,
      },
      {
            "id": "montenegro",
            "slug": "me",
            "iso": "ME",
            "englishName": "Montenegro",
            "name": "Черногория",
            "flag": "🇲🇪",
            "region": "Балканы",
            "entryDocument": "Загранпаспорт",
            "entryRule": "30 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 703,
            "rentFrom": 482,
            "totalMonthly": 1185,
            "budgetTier": 2500,
            "featured": 62,
      },
      {
            "id": "cz",
            "slug": "cz",
            "iso": "CZ",
            "englishName": "Czech Republic",
            "name": "Чехия",
            "flag": "🇨🇿",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 920,
            "rentFrom": 690,
            "totalMonthly": 1610,
            "budgetTier": 2500,
            "featured": 63,
      },
      {
            "id": "cl",
            "slug": "cl",
            "iso": "CL",
            "englishName": "Chile",
            "name": "Чили",
            "flag": "🇨🇱",
            "region": "Южная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 652,
            "rentFrom": 360,
            "totalMonthly": 1012,
            "budgetTier": 2500,
            "featured": 64,
      },
      {
            "id": "ch",
            "slug": "ch",
            "iso": "CH",
            "englishName": "Switzerland",
            "name": "Швейцария",
            "flag": "🇨🇭",
            "region": "Европа",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 1775,
            "rentFrom": 1660,
            "totalMonthly": 3435,
            "budgetTier": 5000,
            "featured": 65,
      },
      {
            "id": "se",
            "slug": "se",
            "iso": "SE",
            "englishName": "Sweden",
            "name": "Швеция",
            "flag": "🇸🇪",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 936,
            "rentFrom": 650,
            "totalMonthly": 1586,
            "budgetTier": 2500,
            "featured": 66,
      },
      {
            "id": "lk",
            "slug": "lk",
            "iso": "LK",
            "englishName": "Sri Lanka",
            "name": "Шри-Ланка",
            "flag": "🇱🇰",
            "region": "Южная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "eVisa или виза по прилёте",
            "entryTag": "Visa on arrival / eVisa",
            "livingCost": 540,
            "rentFrom": 140,
            "totalMonthly": 680,
            "budgetTier": 1000,
            "featured": 67,
      },
      {
            "id": "ec",
            "slug": "ec",
            "iso": "EC",
            "englishName": "Ecuador",
            "name": "Эквадор",
            "flag": "🇪🇨",
            "region": "Южная Америка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 508,
            "rentFrom": 260,
            "totalMonthly": 768,
            "budgetTier": 1000,
            "featured": 68,
      },
      {
            "id": "ee",
            "slug": "ee",
            "iso": "EE",
            "englishName": "Estonia",
            "name": "Эстония",
            "flag": "🇪🇪",
            "region": "Европейский союз",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 914,
            "rentFrom": 465,
            "totalMonthly": 1379,
            "budgetTier": 2500,
            "featured": 69,
      },
      {
            "id": "za",
            "slug": "za",
            "iso": "ZA",
            "englishName": "South Africa",
            "name": "ЮАР",
            "flag": "🇿🇦",
            "region": "Южная Африка",
            "entryDocument": "Загранпаспорт",
            "entryRule": "90 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 606,
            "rentFrom": 455,
            "totalMonthly": 1061,
            "budgetTier": 2500,
            "featured": 70,
      },
      {
            "id": "kr",
            "slug": "kr",
            "iso": "KR",
            "englishName": "South Korea",
            "name": "Южная Корея",
            "flag": "🇰🇷",
            "region": "Восточная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "60 дней без визы",
            "entryTag": "Безвиз",
            "livingCost": 1017,
            "rentFrom": 360,
            "totalMonthly": 1377,
            "budgetTier": 2500,
            "featured": 71,
      },
      {
            "id": "jp",
            "slug": "jp",
            "iso": "JP",
            "englishName": "Japan",
            "name": "Япония",
            "flag": "🇯🇵",
            "region": "Восточная Азия",
            "entryDocument": "Загранпаспорт",
            "entryRule": "Нужна виза",
            "entryTag": "Visa required",
            "livingCost": 873,
            "rentFrom": 395,
            "totalMonthly": 1268,
            "budgetTier": 2500,
            "featured": 72,
      }
];

    function buildCatalogCountry(item) {
      return {
        id: item.id,
        catalogIso: item.iso,
        englishName: item.englishName,
        name: item.name,
        flag: item.flag,
        region: item.region,
        subtitle: `Базовая оценка переезда: ${item.entryRule.toLowerCase()}, жизнь около ${item.livingCost} без аренды.`,
        tags: [item.entryTag],
        incomes: [],
        budgetTier: item.budgetTier,
        monthlyBudget: `~${formatUsd(item.totalMonthly)}/мес`,
        incomeLabel: `Жизнь ~${formatUsd(item.livingCost)} + аренда от ${formatUsd(item.rentFrom)}`,
        citizenshipYears: null,
        citizenshipLabel: "Срок натурализации требует отдельной проверки",
        difficulty: null,
        difficultyLabel: "Нет единой оценки",
        tax: "Налоговые правила зависят от резидентства, источника дохода и выбранной формы легализации.",
        residence: "Доступные основания ВНЖ и требования необходимо проверять на странице страны и в официальных источниках.",
        warning: "Данные каталога дают ориентир по въезду и расходам, но не заменяют актуальные правила консульства и миграционной службы.",
        accent: "from-indigoSoft via-paper to-emeraldSoft",
        featured: item.featured,
        catalogData: {
          entryDocument: item.entryDocument,
          entryRule: item.entryRule,
          entryTag: item.entryTag,
          livingCost: item.livingCost,
          rentFrom: item.rentFrom,
          totalMonthly: item.totalMonthly,
        }
      };
    }

    function buildGenericCountryProfile(country) {
      const source = country.catalogData;
      const livingText = source ? `~${formatUsd(source.livingCost)} без аренды` : "Нет данных";
      const rentText = source ? `от ${formatUsd(source.rentFrom)}` : "Нет данных";
      const entryText = source ? `${source.entryDocument}: ${source.entryRule}` : "Проверьте правила въезда";

      return {
        iso: country.catalogIso || country.iso || "",
        englishName: country.englishName || country.name,
        summary: `Для первичного сравнения доступны правила въезда для граждан РФ и базовые расходы. Въезд: ${entryText}. Стоимость жизни: ${livingText}, аренда: ${rentText}.`,
        taxLevel: "Требуется отдельная проверка",
        life: {
          rent: rentText,
          groceries: livingText,
          transport: "Входит в общую оценку",
          healthcare: "Входит в общую оценку",
          pace: "Зависит от города и региона",
          cities: "Выберите город после проверки основания ВНЖ"
        },
        legalization: [
          {
            stage: "Проверить въезд",
            time: source?.entryRule || "До поездки",
            text: `Для граждан РФ в каталоге указано: ${entryText}. Перед вылетом проверьте консульские правила.`
          },
          {
            stage: "Выбрать основание ВНЖ",
            time: "До подачи",
            text: "Сопоставьте работу, учёбу, семью, бизнес, инвестиции, пассивный доход и специальные программы."
          },
          {
            stage: "Собрать документы",
            time: "Зависит от основания",
            text: "Подготовьте справки, апостили, переводы, страховку, подтверждение адреса и финансов."
          },
          {
            stage: "Проверить официальный порядок",
            time: "Перед подачей",
            text: "Используйте сайт миграционной службы или консульства как финальный источник требований."
          }
        ],
        documents: [
          "Паспорт или загранпаспорт",
          "Основание для ВНЖ",
          "Подтверждение дохода или средств",
          "Справка о несудимости",
          "Медицинская страховка",
          "Апостиль и перевод при необходимости"
        ],
        visaMap: null
      };
    }

    countryCatalogEntries.forEach(item => {
      const existing = countries.find(country => country.id === item.id || country.name === item.name);

      if (existing) {
        existing.catalogIso = item.iso;
        existing.englishName = item.englishName;
        existing.featured = item.featured;
        existing.catalogData = {
          entryDocument: item.entryDocument,
          entryRule: item.entryRule,
          entryTag: item.entryTag,
          livingCost: item.livingCost,
          rentFrom: item.rentFrom,
          totalMonthly: item.totalMonthly,
        };
        existing.tags = [...new Set([...(existing.tags || []), item.entryTag])];
      } else {
        countries.push(buildCatalogCountry(item));
      }
    });

    countries.sort((a, b) => (a.featured ?? 999) - (b.featured ?? 999));
    countries.forEach(country => Object.assign(
      country,
      buildGenericCountryProfile(country),
      countryProfiles[country.id] || {}
    ));


    const citizenshipRealityData = {"DE":{"legal":"5 лет законного проживания","setup":"Первый долгосрочный статус: обычно 1–9 месяцев","processing":"Часто 1–3 года после подачи; сильно зависит от города","total":"6–9 лет","sort":7.5,"confidence":"medium","status":"variable","practice":"Главная задержка — муниципальная очередь. В одних городах решение укладывается примерно в год, в перегруженных ведомствах ожидание растягивается на несколько лет.","russian":"Отдельного общего запрета для граждан РФ нет, но банковские документы, происхождение средств и проверки могут усложнить дело.","official":"https://www.make-it-in-germany.com/en/visa-residence/living-permanently/naturalisation","practiceUrl":"https://globalcit.eu/databases/globalcit-citizenship-law-dataset/","updated":"29.07.2026"},"IL":{"legal":"3 года из последних 5 — только для обладателя ПМЖ","setup":"Получение ПМЖ само по себе не является обычным открытым маршрутом","processing":"Индивидуально; решение дискреционное","total":"Нет универсального предсказуемого маршрута","sort":99,"confidence":"low","status":"selective","practice":"Реальные быстрые пути связаны с Законом о возвращении, происхождением или семьёй. Для обычного иностранца без такого основания срок нельзя честно выразить одной цифрой.","russian":"Для граждан РФ результат определяется основанием: алия, супруг/семья или иной специальный статус.","official":"https://www.gov.il/en/service/request_for_citizenship_of_a_person_who_holds_pemanent_residency","practiceUrl":null,"updated":"29.07.2026"},"ES":{"legal":"10 лет законного проживания по общему правилу","setup":"Первый ВНЖ: обычно 1–8 месяцев в зависимости от категории","processing":"Подача, решение, присяга и регистрация: часто ещё 1–4 года","total":"11–14 лет","sort":12.5,"confidence":"medium","status":"variable","practice":"Фраза «гражданство после 10 лет» означает только момент права подать. Реальный документ появляется после решения, присяги и записи в Registro Civil.","russian":"Общего запрета для граждан РФ нет; сложности чаще возникают с визами, банками и доказательством дохода.","official":"https://administracion.gob.es/pag_Home/en/Tu-espacio-europeo/derechos-obligaciones/ciudadanos/residencia/obtencion-nacionalidad.html","practiceUrl":null,"updated":"29.07.2026"},"AU":{"legal":"4 года законного пребывания, включая минимум 1 год PR","setup":"До PR: от прямого получения до нескольких лет по рабочему маршруту","processing":"Обычно до 6 месяцев по большинству дел плюс ожидание церемонии","total":"4.5–8 лет от первого долгосрочного статуса","sort":6.2,"confidence":"high","status":"standard","practice":"Само гражданство обрабатывается сравнительно быстро. Главная переменная — сколько времени займёт получение permanent residence.","russian":"Специального запрета по гражданству РФ нет; важны визовый маршрут, проверки и история поездок.","official":"https://immi.homeaffairs.gov.au/citizenship/citizenship-processing-times/citizenship-processing-times","practiceUrl":"https://immi.homeaffairs.gov.au/citizenship/citizenship-processing-times/citizenship-processing-times","updated":"29.07.2026"},"AT":{"legal":"Обычно 10 лет, из них не менее 5 со статусом поселения","setup":"Первый ВНЖ: обычно 2–8 месяцев","processing":"Часто 1–3 года, включая отказ от прежнего гражданства","total":"11–13 лет","sort":12,"confidence":"medium","status":"strict","practice":"Австрия — один из самых строгих маршрутов: стабильный доход, интеграция и обычно отказ от прежнего гражданства существенно увеличивают фактический срок.","russian":"Для граждан РФ ключевой риск — возможность и последствия отказа от гражданства, а также происхождение средств.","official":"https://www.migration.gv.at/en/living-and-working-in-austria/integration-and-citizenship/citizenship.html","practiceUrl":null,"updated":"29.07.2026"},"AZ":{"legal":"5 лет непрерывного постоянного проживания","setup":"До постоянного статуса нередко требуется предварительный временный этап","processing":"Обычно 6–18 месяцев, но решение индивидуально","total":"7–10 лет","sort":8.5,"confidence":"low","status":"variable","practice":"Официальные 5 лет обычно не равны пяти годам с момента въезда: сначала нужно закрепить подходящий статус проживания.","russian":"Общего публичного запрета нет; двойное гражданство и отказ от прежнего гражданства требуют отдельной проверки.","official":"https://www.migration.gov.az/en/questions","practiceUrl":null,"updated":"29.07.2026"},"AR":{"legal":"2 года непрерывной легальной резиденции без выездов","setup":"Оформление резиденции и DNI: часто 2–9 месяцев, сложные дела дольше","processing":"Новый административный порядок DNM; зрелой статистики сроков пока нет","total":"Ориентир 2.5–4.5 года","sort":3.5,"confidence":"low","status":"new-law","practice":"После реформы 2025 года старые рассказы о двухлетнем судебном процессе больше нельзя автоматически переносить на новые дела. Два года — это ценз; итоговый срок новой административной процедуры ещё формируется.","russian":"Отдельного запрета для граждан РФ нет. Критично сохранить непрерывную легальную резиденцию и не выезжать в квалификационный период.","official":"https://www.argentina.gob.ar/normativa/nacional/ley-346-48854/actualizacion","practiceUrl":"https://www.argentina.gob.ar/noticias/el-gobierno-nacional-puso-en-marcha-una-profunda-reforma-del-regimen-migratorio","updated":"29.07.2026"},"AM":{"legal":"3 года законного постоянного проживания","setup":"Первый статус: часто 1–6 месяцев","processing":"Обычно несколько месяцев, но возможны дополнительные проверки","total":"3.5–5 лет","sort":4.2,"confidence":"medium","status":"standard","practice":"Маршрут короче многих европейских, но фактический срок зависит от непрерывности статуса, языка и проверки документов.","russian":"Для граждан РФ специального запрета не заявлено; двойное гражданство допускается.","official":"https://www.mfa.am/en/citizenship/","practiceUrl":null,"updated":"29.07.2026"},"BE":{"legal":"Обычно 5 лет законного проживания при выполнении интеграционных условий","setup":"Первый ВНЖ зависит от работы, семьи или учёбы","processing":"После полного досье обычно несколько месяцев; возможны возражения прокуратуры","total":"5.5–6.5 лет","sort":6,"confidence":"medium","status":"standard","practice":"При хорошем досье финальная стадия сравнительно короткая. Главный риск — не сам срок, а доказательство языка, работы и социальной интеграции.","russian":"Общего запрета нет; санкционные и банковские проверки могут усложнять доказательства.","official":"https://justice.belgium.be/fr/themes_et_dossiers/personnes_et_familles/nationalite/devenir_belge/declaration_dacquisition/declaration_de_nationalite","practiceUrl":null,"updated":"29.07.2026"},"BG":{"legal":"5 лет после получения постоянного/долгосрочного проживания","setup":"До ПМЖ по обычному пути часто около 5 лет","processing":"Часто ещё 1.5–3 года","total":"11.5–13 лет","sort":12.2,"confidence":"medium","status":"slow","practice":"Рекламные «5 лет» часто начинают считать не с въезда, а уже с ПМЖ. Поэтому обычный путь с нуля почти всегда двузначный.","russian":"Общего запрета нет; отказ от прежнего гражданства и проверки происхождения средств зависят от основания.","official":"https://www.mfa.bg/en/services-travel/consular-services/bulgarian-citizenship","practiceUrl":null,"updated":"29.07.2026"},"BA":{"legal":"Обычно 8 лет зарегистрированного постоянного проживания","setup":"До постоянного статуса требуется предварительная легальная резиденция","processing":"Около 1–2 лет, иногда дольше","total":"9–11 лет","sort":10,"confidence":"low","status":"slow","practice":"Практика менее прозрачна, чем в ЕС; сроки зависят от уровня власти и полноты регистраций.","russian":"Специальный общий запрет не подтверждён; требуется проверка отказа от прежнего гражданства.","official":"https://www.ohr.int/decision-imposing-the-law-on-citizenship-of-bih-3/","practiceUrl":null,"updated":"29.07.2026"},"BR":{"legal":"Обычно 4 года постоянного проживания","setup":"Постоянная резиденция: от нескольких месяцев в зависимости от основания","processing":"Часто 6–18 месяцев после подачи","total":"5–6.5 лет","sort":5.7,"confidence":"medium","status":"standard","practice":"Четыре года — ценз после подходящего статуса. Семья, ребёнок или особые основания могут сократить период.","russian":"Отдельного запрета для граждан РФ нет.","official":"https://www.gov.br/pt-br/servicos/solicitar-naturalizacao","practiceUrl":null,"updated":"29.07.2026"},"GB":{"legal":"Обычно 5 лет до ILR и ещё 12 месяцев до натурализации","setup":"Первый долгосрочный статус зависит от рабочей/семейной визы","processing":"Решение обычно до 6 месяцев, затем церемония","total":"6–7 лет по стандартному пятилетнему маршруту","sort":6.5,"confidence":"high","status":"standard","practice":"Основной срок формирует путь до ILR. После получения ILR натурализация обычно предсказуемее, если соблюдены лимиты отсутствия.","russian":"Общего запрета нет; визовая и финансовая проверка может быть глубже.","official":"https://www.gov.uk/apply-citizenship-indefinite-leave-to-remain","practiceUrl":"https://www.gov.uk/apply-citizenship-indefinite-leave-to-remain/after-youve-applied","updated":"29.07.2026"},"HU":{"legal":"Обычно 8 лет непрерывного проживания","setup":"Первый ВНЖ: обычно несколько месяцев","processing":"Часто 6–18 месяцев","total":"8.5–10 лет","sort":9.2,"confidence":"medium","status":"standard","practice":"Восьмилетний ценз — не гарантия одобрения: важны адрес, доход, язык и отсутствие длительных выездов.","russian":"Публичного общего запрета нет.","official":"https://www.bmbah.hu/index.php?option=com_k2&view=item&layout=item&id=123&Itemid=1772&lang=en","practiceUrl":null,"updated":"29.07.2026"},"VN":{"legal":"Обычно 5 лет постоянного проживания перед подачей","setup":"ПМЖ доступен ограниченному кругу иностранцев","processing":"Дискреционно; устойчивой публичной статистики нет","total":"7–12+ лет, одобрение не гарантировано","sort":10,"confidence":"low","status":"selective","practice":"Главное препятствие — не формальный ценз, а получение ПМЖ и дискреционное решение. Часто требуется отказ от прежнего гражданства.","russian":"Специальный запрет не подтверждён, но обычный путь остаётся селективным для всех иностранцев.","official":"https://vietnamlawmagazine.vn/vietnamese-citizenship-law-4864.html","practiceUrl":null,"updated":"29.07.2026"},"GR":{"legal":"Обычно 7 лет законного проживания","setup":"Первый ВНЖ: 2–10 месяцев по категории","processing":"Экзамен, решение и регистрация нередко занимают 1–3 года","total":"8–10 лет","sort":9,"confidence":"medium","status":"slow","practice":"После семилетнего ценза остаются экзамен, интервью и административная очередь.","russian":"Общего запрета нет; инвестиционные и финансовые документы проверяются внимательнее.","official":"https://www.ypes.gr/g-g-ithageneias/","practiceUrl":null,"updated":"29.07.2026"},"GE":{"legal":"10 лет непрерывного законного проживания","setup":"Первый ВНЖ: часто 1–3 месяца при наличии основания","processing":"Обычно до года, включая экзамены и решение","total":"10.5–12 лет","sort":11.2,"confidence":"medium","status":"standard","practice":"Длительный безвизовый въезд не равен резиденции и не запускает автоматически десятилетний ценз.","russian":"Публичного общего запрета нет; критично иметь именно засчитываемый статус.","official":"https://sda.gov.ge/?page_id=12503&lang=en","practiceUrl":null,"updated":"29.07.2026"},"DK":{"legal":"Обычно 9 лет непрерывного проживания","setup":"Путь до постоянного статуса зависит от работы и интеграции","processing":"Зависит от политического цикла одобрения; часто 1–2 года","total":"10–12 лет","sort":11,"confidence":"medium","status":"strict","practice":"Натурализация оформляется через законопроекты и требует строгого соблюдения языка, занятости, долгов и отсутствия правонарушений.","russian":"Общего запрета нет, но проверки безопасности и происхождения средств возможны.","official":"https://lifeindenmark.borger.dk/settle-in-denmark/danish-citizenship","practiceUrl":null,"updated":"29.07.2026"},"DO":{"legal":"Обычно 2 года после получения постоянной резиденции","setup":"Переход от временной к постоянной резиденции может занять несколько лет","processing":"Президентская/административная процедура непредсказуема","total":"7–10 лет по обычному пути","sort":8.5,"confidence":"low","status":"variable","practice":"Короткий формальный срок начинает работать только после ПМЖ. Реальный путь с первого въезда обычно намного длиннее.","russian":"Отдельного запрета не известно.","official":"https://mip.gob.do/naturalizacion/","practiceUrl":null,"updated":"29.07.2026"},"EG":{"legal":"Обычно 10 лет непрерывного проживания","setup":"Долгосрочная резиденция требует подходящего основания","processing":"Дискреционно; часто 1–3+ года","total":"11–14 лет","sort":12.5,"confidence":"low","status":"selective","practice":"Даже после ценза одобрение не является автоматическим; открытой статистики мало.","russian":"Отдельного общего запрета не подтверждено.","official":"https://www.refworld.org/legal/legislation/natlegbod/1975/en/17027","practiceUrl":null,"updated":"29.07.2026"},"IN":{"legal":"Обычно 11 лет совокупного проживания, включая последний непрерывный год","setup":"Долгосрочный статус зависит от работы, семьи или происхождения","processing":"Часто 1–3 года и более","total":"12–14+ лет","sort":13,"confidence":"medium","status":"strict","practice":"Натурализация редкая, требуется отказ от прежнего гражданства. Формальное соответствие не гарантирует одобрение.","russian":"Специального запрета нет, но двойное гражданство не допускается.","official":"https://indiancitizenshiponline.nic.in/","practiceUrl":null,"updated":"29.07.2026"},"ID":{"legal":"Обычно 5 лет непрерывно или 10 лет с перерывами","setup":"До устойчивого вида на жительство требуется несколько продлений","processing":"Часто 1–3 года; требуется отказ от прежнего гражданства","total":"6–9 лет","sort":7.5,"confidence":"low","status":"strict","practice":"Закон допускает путь, но процедура остаётся бюрократической и не массовой.","russian":"Специального запрета не подтверждено.","official":"https://www.imigrasi.go.id/","practiceUrl":null,"updated":"29.07.2026"},"IE":{"legal":"5 лет засчитываемого проживания из последних 9, включая последний непрерывный год","setup":"Первый засчитываемый статус зависит от работы/семьи; не все студенческие периоды считаются","processing":"Обычно около 9–18 месяцев плюс церемония","total":"5.8–7 лет засчитываемого пути","sort":6.4,"confidence":"high","status":"standard","practice":"Главная ошибка — считать любой период в стране. Важно заранее проверить, является ли конкретный Stamp reckonable residence.","russian":"Общего запрета нет.","official":"https://www.irishimmigration.ie/how-to-become-a-citizen/","practiceUrl":null,"updated":"29.07.2026"},"IT":{"legal":"10 лет законного проживания для большинства граждан не-ЕС","setup":"Первый ВНЖ: обычно несколько месяцев","processing":"По закону до 24–36 месяцев, затем присяга","total":"12–13.5 лет","sort":12.7,"confidence":"high","status":"slow","practice":"Италия — классический пример, где десять лет означают лишь право подать. Само рассмотрение официально может занять до трёх лет.","russian":"Общего запрета нет; документы о доходах и непрерывности регистрации критичны.","official":"https://libertaciviliimmigrazione.dlci.interno.gov.it/servizi-online-cittadinanza","practiceUrl":"https://libertaciviliimmigrazione.dlci.interno.gov.it/servizi-online-cittadinanza","updated":"29.07.2026"},"KZ":{"legal":"Обычно 5 лет постоянного проживания","setup":"Оформление ПМЖ может занять 6–18 месяцев и требует подтверждения платёжеспособности","processing":"Обычно 6–12 месяцев","total":"6.5–8 лет","sort":7.2,"confidence":"medium","status":"standard","practice":"Срок считают от постоянного проживания, а не от любого въезда. Двойное гражданство не допускается.","russian":"Для граждан РФ действует отдельная история соглашений и упрощений, но отказ от российского гражданства остаётся ключевым вопросом.","official":"https://egov.kz/cms/en/articles/citizenship/citizenship_of_kz","practiceUrl":null,"updated":"29.07.2026"},"CA":{"legal":"1 095 дней физического присутствия за 5 лет, минимум 730 дней как PR","setup":"Получение PR: от прямого маршрута до нескольких лет","processing":"Часто 6–14 месяцев после подачи","total":"4.5–8 лет от приезда; быстрее при прямом PR","sort":6.3,"confidence":"high","status":"standard","practice":"Три года — это не три года с момента въезда для всех. Главная переменная — когда человек получает PR; часть временного проживания засчитывается половиной дня.","russian":"Общего запрета нет; security screening может увеличить срок.","official":"https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/adult-minor/who.html","practiceUrl":"https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/adult-minor/who.html","updated":"29.07.2026"},"CY":{"legal":"Обычный путь — около 8 лет; для части высококвалифицированных предусмотрены сокращённые сроки","setup":"Первый ВНЖ: обычно 1–6 месяцев","processing":"Обычные дела могут ждать 1–3 года; ускоренный skilled-route заявлен быстрее","total":"9–11 лет обычно; 4.5–6 лет по подходящему skilled-route","sort":9.8,"confidence":"medium","status":"two-track","practice":"Нельзя переносить рекламный ускоренный срок на всех заявителей. Он относится к ограниченной категории квалифицированных работников.","russian":"Общего запрета нет; банки и проверки происхождения средств могут быть сложнее.","official":"https://www.moi.gov.cy/moi/crmd/crmd.nsf/naturalisation_en/naturalisation_en?OpenDocument","practiceUrl":null,"updated":"29.07.2026"},"CN":{"legal":"Закон не устанавливает массовый предсказуемый маршрут по сроку проживания","setup":"ПМЖ выдаётся крайне избирательно","processing":"Дискреционно, публичных сроков и вероятности почти нет","total":"Нет предсказуемого обычного маршрута","sort":99,"confidence":"low","status":"no-route","practice":"Китайское гражданство через обычную релокацию — исключительный, а не стандартный результат. Обещать паспорт после фиксированного числа лет нельзя.","russian":"Для граждан РФ отдельного доступного массового маршрута нет.","official":"https://en.nia.gov.cn/n147418/n147463/c156086/content.html","practiceUrl":null,"updated":"29.07.2026"},"CO":{"legal":"Обычно 5 лет постоянного/засчитываемого проживания","setup":"Переход к резидентскому статусу занимает от нескольких месяцев до нескольких лет","processing":"Часто 1–2 года","total":"6–8 лет","sort":7,"confidence":"medium","status":"standard","practice":"Срок зависит от типа визы: не каждый временный статус одинаково ведёт к гражданству.","russian":"Отдельного запрета нет.","official":"https://www.cancilleria.gov.co/tramites_servicios/nacionalidad/adquisicion","practiceUrl":null,"updated":"29.07.2026"},"CR":{"legal":"Обычно 7 лет официального проживания","setup":"До устойчивой резиденции: примерно 6–18 месяцев","processing":"Часто 1–2 года","total":"8–10 лет","sort":9,"confidence":"medium","status":"slow","practice":"Семилетний ценз не включает весь период ожидания первого статуса и финальной регистрации.","russian":"Отдельного запрета нет.","official":"https://www.tse.go.cr/naturalizaciones.htm","practiceUrl":null,"updated":"29.07.2026"},"KG":{"legal":"Обычно 5 лет непрерывного проживания","setup":"Первый ВНЖ/ПМЖ зависит от основания и может занять месяцы","processing":"Обычно 6–18 месяцев","total":"6–8 лет","sort":7,"confidence":"low","status":"standard","practice":"Упрощённые соглашения применимы не ко всем; обычный маршрут следует считать отдельно.","russian":"Для некоторых уроженцев бывшего СССР возможны упрощения, но они не универсальны.","official":"https://digital.gov.kg/ky/activities/grazhdanstvo/","practiceUrl":null,"updated":"29.07.2026"},"LV":{"legal":"Обычно 5 лет постоянного проживания после получения ПМЖ","setup":"До ПМЖ по стандартному пути — около 5 лет","processing":"Обычно 6–18 месяцев","total":"10.5–12 лет","sort":11.2,"confidence":"medium","status":"strict","practice":"«Пять лет» часто относятся только к периоду после ПМЖ. Требуются язык, история и отказ/урегулирование прежнего гражданства.","russian":"Для граждан РФ вход в миграционные маршруты и проверки существенно осложнены; нужно проверять актуальные ограничения конкретного статуса.","official":"https://www.pmlp.gov.lv/en/naturalisation","practiceUrl":null,"updated":"29.07.2026"},"LT":{"legal":"Обычно 10 лет постоянного законного проживания","setup":"Первый статус: зависит от работы/семьи","processing":"Около 6–18 месяцев","total":"10.5–12 лет","sort":11.2,"confidence":"medium","status":"strict","practice":"Двойное гражданство разрешено лишь в ограниченных случаях, поэтому финальный этап может затянуться.","russian":"Для граждан РФ визовые и security-проверки значительно строже.","official":"https://www.migracija.lt/en/citizenship-of-the-republic-of-lithuania","practiceUrl":null,"updated":"29.07.2026"},"LU":{"legal":"5 лет законного проживания, последний год непрерывно","setup":"Первый ВНЖ: обычно 1–6 месяцев","processing":"Обычно 8–12 месяцев","total":"5.7–6.5 лет","sort":6.1,"confidence":"high","status":"standard","practice":"При выполнении языка и интеграционного курса финальный процесс относительно предсказуем.","russian":"Общего запрета нет.","official":"https://guichet.public.lu/en/citoyens/citoyennete/nationalite-luxembourgeoise/acquisition-recouvrement/naturalisation.html","practiceUrl":null,"updated":"29.07.2026"},"MY":{"legal":"Обычно 10 лет проживания из последних 12","setup":"Получение долгосрочного/постоянного статуса очень селективно","processing":"Дискреционно; решения могут занимать годы","total":"12–20+ лет, одобрение не гарантировано","sort":16,"confidence":"low","status":"selective","practice":"Формальный ценз не создаёт права на паспорт. Натурализация редкая, требуется малайский язык и отказ от прежнего гражданства.","russian":"Специального запрета не подтверждено; проблема общая для всех иностранцев.","official":"https://www.jpn.gov.my/en/core-business/citizenship/","practiceUrl":null,"updated":"29.07.2026"},"MT":{"legal":"Формально возможна после периода проживания, но решение дискреционное","setup":"Первый ВНЖ зависит от работы, семьи или инвестиций","processing":"Срок и вероятность обычной натурализации непредсказуемы","total":"Ориентир 8–12+ лет без гарантии","sort":10,"confidence":"low","status":"selective","practice":"Обычная натурализация на Мальте не является автоматической после выполнения числа лет. Решение министра остаётся ключевым.","russian":"Проверки средств и санкционные риски особенно важны.","official":"https://komunita.gov.mt/en/services/acquisition-of-citizenship/","practiceUrl":null,"updated":"29.07.2026"},"MX":{"legal":"Обычно 5 лет законного проживания","setup":"Временная/постоянная резиденция: 1–6 месяцев при корректном основании","processing":"Часто 6–18 месяцев","total":"5.5–6.5 лет","sort":6,"confidence":"medium","status":"standard","practice":"Пятилетний срок может сокращаться по семье или происхождению. Нужно учитывать лимиты отсутствия.","russian":"Отдельного запрета нет.","official":"https://sre.gob.mx/tramites-y-servicios/nacionalidad-y-naturalizacion","practiceUrl":null,"updated":"29.07.2026"},"MD":{"legal":"10 лет непрерывного проживания по обычному маршруту","setup":"Первый ВНЖ: обычно несколько месяцев","processing":"До 12 месяцев с возможным продлением","total":"11–12.5 лет","sort":11.7,"confidence":"high","status":"standard","practice":"После реформы обычный ценз увеличен. Старые материалы с более коротким сроком могут быть неактуальны.","russian":"Для лиц с происхождением, семьёй или прежним гражданством возможны отдельные режимы.","official":"https://www.asp.gov.md/ro/servicii/persoane-fizice/17/173","practiceUrl":null,"updated":"29.07.2026"},"NL":{"legal":"Обычно 5 лет непрерывного законного проживания","setup":"Первый ВНЖ: 1–6 месяцев","processing":"Обычно меньше года, законный максимум может быть дольше","total":"5.5–6.5 лет","sort":6,"confidence":"high","status":"standard","practice":"Финальная стадия сравнительно предсказуема, но часто требуется отказ от прежнего гражданства, если нет исключения.","russian":"Общего запрета нет; происхождение средств и санкционные проверки могут усложнить дело.","official":"https://ind.nl/en/dutch-citizenship/becoming-a-dutch-national-through-naturalisation","practiceUrl":null,"updated":"29.07.2026"},"NZ":{"legal":"5 лет как resident с требованиями по дням присутствия","setup":"Получение resident visa может занять от месяцев до нескольких лет","processing":"Обычно 6–18 месяцев","total":"5.5–7.5 лет после resident status; от въезда часто дольше","sort":6.8,"confidence":"high","status":"standard","practice":"Пять лет считаются не от любой визы, а от подходящего resident status. Поэтому маркетинговый срок без контекста вводит в заблуждение.","russian":"Общего запрета нет.","official":"https://www.govt.nz/browse/passports-citizenship-and-identity/nz-citizenship/how-to-apply-for-nz-citizenship/","practiceUrl":null,"updated":"29.07.2026"},"NO":{"legal":"Обычно 8 лет проживания из последних 11","setup":"Первый ВНЖ зависит от работы/семьи","processing":"Часто 8–24 месяца","total":"9–11 лет","sort":10,"confidence":"medium","status":"standard","practice":"Нужно считать только засчитываемые периоды и соблюдать требования к доходу, языку и отсутствию правонарушений.","russian":"Общего запрета нет, но security-проверки могут быть глубже.","official":"https://www.udi.no/en/want-to-apply/citizenship/","practiceUrl":null,"updated":"29.07.2026"},"AE":{"legal":"Нет обычного права подать после фиксированного срока проживания","setup":"Долгосрочные визы не создают автоматического пути к гражданству","processing":"Только номинация и дискреционное решение властей","total":"Нет предсказуемого маршрута","sort":99,"confidence":"high","status":"no-route","practice":"Golden Visa и десятилетия проживания сами по себе не дают заявителю обычного права на паспорт ОАЭ.","russian":"Для граждан РФ действует тот же принцип: гражданство возможно лишь как исключение, а не массовая программа.","official":"https://u.ae/en/information-and-services/passports-and-traveling/emirati-nationality","practiceUrl":null,"updated":"29.07.2026"},"PY":{"legal":"Обычно 3 года постоянного проживания","setup":"Получение постоянной резиденции: от нескольких месяцев","processing":"Судебно-административный этап нередко 1–3 года","total":"4–7 лет","sort":5.5,"confidence":"low","status":"variable","practice":"Трёхлетний ценз — только начало. Реальные дела сильно различаются по суду, доказательствам центра жизни и практике конкретного периода.","russian":"Отдельного запрета нет.","official":"https://www.migraciones.gov.py/","practiceUrl":null,"updated":"29.07.2026"},"PL":{"legal":"Обычный путь часто требует около 5 лет до долгосрочного статуса и ещё 3 года","setup":"Первый ВНЖ и продления: несколько лет до ПМЖ/долгосрочного резидента","processing":"Президентский путь непредсказуем; административный обычно 6–18 месяцев","total":"8–11 лет","sort":9.5,"confidence":"medium","status":"two-track","practice":"Нужно различать признание гражданином по условиям и полностью дискреционное решение президента.","russian":"Для граждан РФ доступ к новым визам и ВНЖ ограничен сильнее, чем сама формальная норма о гражданстве.","official":"https://www.gov.pl/web/mswia-en/apply-to-be-recognised-as-a-polish-citizen","practiceUrl":null,"updated":"29.07.2026"},"PT":{"legal":"С 2026 года для большинства граждан не-ЕС — 10 лет от первой карты; старые pending-дела могут идти по прежним правилам","setup":"Первая карта может задерживаться из-за очередей AIMA","processing":"Национальность нередко рассматривается 2–4+ года из-за большого бэклога","total":"12–15 лет для нового обычного маршрута","sort":13.5,"confidence":"medium","status":"changed-2026","practice":"Старые статьи про «паспорт через 5 лет» больше нельзя применять к новому заявителю без проверки даты и переходных правил.","russian":"Для граждан РФ применяется общий срок не-ЕС; санкционные и банковские проверки могут добавлять сложности.","official":"https://justica.gov.pt/Registos/Nacionalidade/Nacionalidade-portuguesa","practiceUrl":"https://globalcit.eu/databases/globalcit-citizenship-law-dataset/","updated":"29.07.2026"},"RO":{"legal":"Обычно 8 лет законного проживания","setup":"Первый ВНЖ: 1–6 месяцев","processing":"Часто 1.5–3 года","total":"10–12 лет","sort":11,"confidence":"medium","status":"slow","practice":"Восстановление по происхождению — отдельный маршрут и не должно смешиваться с обычной натурализацией.","russian":"Общего запрета на обычную натурализацию нет; происхождение может дать отдельное основание.","official":"https://cetatenie.just.ro/","practiceUrl":null,"updated":"29.07.2026"},"NC":{"legal":"Северный Кипр не является общепризнанным государством","setup":"Местный статус не равен гражданству Республики Кипр или ЕС","processing":"Международно признаваемый паспорт по обычной релокации здесь не формируется","total":"Нет отдельного общепризнанного паспортного маршрута","sort":99,"confidence":"high","status":"disputed","practice":"Любое обещание «паспорта Северного Кипра» нужно отделять от гражданства Турции и Республики Кипр. Документ ТРСК имеет крайне ограниченное признание.","russian":"Для граждан РФ это не путь к паспорту ЕС.","official":"https://www.un.org/press/en/1983/sc635.doc.htm","practiceUrl":null,"updated":"29.07.2026"},"RS":{"legal":"Обычный путь — около 3 лет до ПМЖ и затем требуемый период/условия натурализации","setup":"Временный статус и ПМЖ: обычно несколько лет","processing":"Для обычных дел срок непредсказуем; часть российских заявлений была фактически заморожена","total":"6–9+ лет по закону, но для граждан РФ результат нестабилен","sort":8,"confidence":"medium","status":"unstable","practice":"Считать Сербию гарантированным паспортным маршрутом нельзя. В 2025 фиксировались зависшие обычные дела россиян, включая людей после отказа от гражданства. При этом исключительные выдачи «в интересах Сербии» продолжаются и не являются доступной заявителю программой.","russian":"Высокий риск: обычная натурализация граждан РФ на практике непредсказуема. Полного законодательного запрета нет, но зависание и политическое влияние подтверждены кейсами.","official":"https://www.mup.gov.rs/wps/portal/en/information/Citizenship","practiceUrl":"https://balkaninsight.com/2025/12/04/serbia-is-stalling-citizenship-for-some-russians-leaving-them-stateless/bi/","updated":"29.07.2026"},"SG":{"legal":"Подать можно после 2 лет PR, но это лишь право на рассмотрение","setup":"Получение PR само по себе селективно и обычно занимает годы от приезда","processing":"ICA заявляет до 12 месяцев; одобрение дискреционное","total":"5–10+ лет, без гарантии","sort":7.5,"confidence":"medium","status":"selective","practice":"Два года PR нельзя рекламировать как «паспорт за два года». Сначала нужно получить PR, затем пройти селективный отбор; отказ может быть без подробной мотивировки.","russian":"Специального запрета нет; решение зависит от профиля, дохода, семьи и интеграции.","official":"https://www.ica.gov.sg/reside/citizenship","practiceUrl":"https://www.ica.gov.sg/reside/citizenship","updated":"29.07.2026"},"SK":{"legal":"Обычно 8 лет постоянного проживания","setup":"До постоянного статуса стандартно около 5 лет","processing":"Часто 1–2 года","total":"13–15 лет","sort":14,"confidence":"medium","status":"slow","practice":"Восемь лет часто считают уже после ПМЖ, поэтому общий срок от первого ВНЖ значительно больше.","russian":"Общего запрета нет; актуальные визовые ограничения нужно проверять отдельно.","official":"https://www.minv.sk/?statne-obcianstvo-1","practiceUrl":null,"updated":"29.07.2026"},"SI":{"legal":"Обычно 10 лет проживания, из них последние 5 непрерывно","setup":"Первый ВНЖ: несколько месяцев","processing":"Обычно 1–2 года","total":"11–12.5 лет","sort":11.8,"confidence":"medium","status":"standard","practice":"Интеграция, язык и отказ от прежнего гражданства могут быть важнее формального окончания десятилетия.","russian":"Общего запрета нет.","official":"https://www.gov.si/en/topics/citizenship/","practiceUrl":null,"updated":"29.07.2026"},"US":{"legal":"Обычно 5 лет как lawful permanent resident; 3 года для части супругов граждан","setup":"Получение Green Card: от месяцев до многих лет в зависимости от категории","processing":"Натурализация часто 8–18 месяцев","total":"6–12+ лет от приезда; 5.8–7 лет при быстрой Green Card","sort":8,"confidence":"high","status":"route-dependent","practice":"Пять лет считаются после Green Card, а не после любой визы. Поэтому полный срок определяется очередью и категорией иммиграции.","russian":"Общего запрета нет; security checks и история поездок могут увеличить срок.","official":"https://www.uscis.gov/citizenship/learn-about-citizenship/citizenship-and-naturalization","practiceUrl":null,"updated":"29.07.2026"},"TJ":{"legal":"Обычно 5 лет постоянного проживания","setup":"До постоянного статуса требуется подходящее основание","processing":"Обычно 1–3 года","total":"6–9 лет","sort":7.5,"confidence":"low","status":"variable","practice":"Открытых подробных данных о фактических сроках мало; диапазон следует считать оценочным.","russian":"Для части граждан бывшего СССР возможны отдельные основания, но они не универсальны.","official":"https://mfa.tj/en/main/consular-services/citizenship","practiceUrl":null,"updated":"29.07.2026"},"TH":{"legal":"Для обычного пути обычно требуется несколько лет ПМЖ перед натурализацией","setup":"Сначала рабочий/семейный статус, затем квотируемый PR; часто не менее 3 лет до PR","processing":"Натурализация может занимать 2–5 лет","total":"7–12+ лет","sort":9.5,"confidence":"low","status":"selective","practice":"Популярные долгосрочные визы и Thailand Privilege не создают автоматического пути к паспорту. Узкое место — PR и дискреционное рассмотрение.","russian":"Специального запрета нет.","official":"https://www.bora.dopa.go.th/CallCenter1548/index.php/menu-citizenship","practiceUrl":null,"updated":"29.07.2026"},"TR":{"legal":"Обычно 5 лет непрерывного законного проживания","setup":"Первый ВНЖ: 1–4 месяца, но туристические продления нестабильны","processing":"Часто 1–2.5 года","total":"6–7.5 лет","sort":6.8,"confidence":"medium","status":"variable","practice":"Не каждый ВНЖ одинаково надёжен для долгого маршрута. Непрерывность, работа, доход и фактическая интеграция проверяются отдельно.","russian":"Общего запрета нет; практика ВНЖ для россиян менялась и может влиять на старт пути.","official":"https://www.nvi.gov.tr/turk-vatandasliginin-kazanilmasi","practiceUrl":null,"updated":"29.07.2026"},"UZ":{"legal":"Обычно 5 лет постоянного проживания","setup":"Получение ПМЖ: несколько месяцев или дольше","processing":"Обычно 1–2 года","total":"6–8 лет","sort":7,"confidence":"low","status":"standard","practice":"Требуется устойчивый статус, доход и обычно урегулирование прежнего гражданства.","russian":"Для отдельных уроженцев и семей возможны специальные условия.","official":"https://my.gov.uz/en/service/124","practiceUrl":null,"updated":"29.07.2026"},"UY":{"legal":"3 года habitual residence с семьёй в Уругвае или 5 лет без неё","setup":"Резиденция и cédula: обычно 1–6 месяцев, сложные досье дольше","processing":"Corte Electoral, свидетели и документы: часто ещё 12–24+ месяца","total":"4–4.5 года с семьёй / 6–7 лет без семьи","sort":5.5,"confidence":"medium","status":"standard","practice":"Агентское «гражданство за 3 года» описывает лишь минимальный ценз части заявителей. Готовый документ появляется позже, а привычное проживание нужно реально доказывать.","russian":"Отдельного запрета для граждан РФ нет.","official":"https://www.gub.uy/tramites/carta-ciudadania-ciudadania-legal-uruguaya","practiceUrl":null,"updated":"29.07.2026"},"PH":{"legal":"Обычно 10 лет проживания перед судебной натурализацией","setup":"Долгосрочная резиденция зависит от семьи, работы или инвестиций","processing":"Суд и последующие этапы часто 2–5 лет","total":"12–15+ лет","sort":13.5,"confidence":"low","status":"slow","practice":"Это судебный и редкий процесс; рекламировать десять лет как гарантированный паспорт нельзя.","russian":"Отдельного запрета нет.","official":"https://lawphil.net/statutes/comacts/ca1936/ca_473_1936.html","practiceUrl":null,"updated":"29.07.2026"},"FI":{"legal":"С 2024–2026 общий ценз увеличен до 8 лет для большинства заявителей","setup":"Первый ВНЖ: обычно 1–9 месяцев","processing":"Часто 1–2.5 года","total":"9–10.5 лет","sort":9.8,"confidence":"high","status":"changed","practice":"Старые гайды с пятилетним сроком больше не отражают общий маршрут. Нужно учитывать язык, доход и новые правила.","russian":"Новые визы и часть миграционных каналов для граждан РФ ограничены сильнее; уже имеющийся засчитываемый статус оценивается по действующим правилам.","official":"https://migri.fi/en/finnish-citizenship","practiceUrl":null,"updated":"29.07.2026"},"FR":{"legal":"Обычно 5 лет привычного и законного проживания","setup":"Первый ВНЖ: 2–9 месяцев","processing":"Часто 12–30 месяцев в зависимости от префектуры","total":"6–7.5 лет","sort":6.8,"confidence":"medium","status":"variable","practice":"Пять лет — момент возможной подачи, а не срок паспорта. Префектура, интервью, интеграция и декрет добавляют значительный буфер.","russian":"Общего запрета нет; security и финансовые проверки возможны.","official":"https://www.service-public.fr/particuliers/vosdroits/F2213","practiceUrl":null,"updated":"29.07.2026"},"HR":{"legal":"Обычно 8 лет непрерывного проживания и постоянный статус","setup":"Первый ВНЖ: несколько месяцев","processing":"Обычно 1–3 года","total":"9–11 лет","sort":10,"confidence":"medium","status":"standard","practice":"Язык, культура и непрерывность проживания важны; финальное решение не мгновенное.","russian":"Общего запрета нет.","official":"https://mup.gov.hr/aliens-281621/citizenship/281629","practiceUrl":null,"updated":"29.07.2026"},"ME":{"legal":"Обычно 10 лет законного непрерывного проживания","setup":"Первый ВНЖ: 1–4 месяца","processing":"Часто 1–3 года; отказ от прежнего гражданства","total":"11–13 лет","sort":12,"confidence":"medium","status":"strict","practice":"Недвижимость или компания дают ВНЖ, но не превращают десятилетний путь в быстрый паспорт.","russian":"Отдельного полного запрета не заявлено, но практика может зависеть от политики и проверки безопасности.","official":"https://www.gov.me/en/article/admission-to-montenegrin-citizenship","practiceUrl":null,"updated":"29.07.2026"},"CZ":{"legal":"Обычно около 5 лет до ПМЖ и затем дальнейший ценз/условия гражданства","setup":"До ПМЖ стандартно около 5 лет","processing":"Часто 1–2 года","total":"11–12 лет","sort":11.5,"confidence":"medium","status":"slow","practice":"Маркетинговые «5 лет» обычно означают путь к ПМЖ, а не к паспорту.","russian":"Новые визовые маршруты для граждан РФ серьёзно ограничены; для уже проживающих возможны усиленные проверки.","official":"https://mv.gov.cz/mvcren/article/granting-citizenship-of-the-czech-republic.aspx","practiceUrl":null,"updated":"29.07.2026"},"CL":{"legal":"Обычно 5 лет засчитываемого проживания","setup":"Временная и постоянная резиденция: часто 1–2 года суммарно","processing":"Натурализация нередко 1–3 года","total":"7–9 лет","sort":8,"confidence":"medium","status":"slow","practice":"Пятилетний срок и финальная обработка идут раздельно; реальный указ о гражданстве может ждать значительно дольше.","russian":"Отдельного запрета нет.","official":"https://serviciomigraciones.cl/nacionalizacion/","practiceUrl":null,"updated":"29.07.2026"},"CH":{"legal":"10 лет проживания; дополнительно кантональные и коммунальные условия","setup":"Первый ВНЖ зависит от работы/семьи и квот","processing":"Обычно 1–3 года на трёх уровнях власти","total":"11–13 лет","sort":12,"confidence":"high","status":"strict","practice":"Даже при федеральном цензе важны кантон, коммуна, язык и локальная интеграция. Поэтому сроки заметно различаются по месту.","russian":"Общего запрета нет; происхождение средств и санкционные проверки важны.","official":"https://www.sem.admin.ch/sem/en/home/integration-einbuergerung/schweizer-werden/ordentlich.html","practiceUrl":null,"updated":"29.07.2026"},"SE":{"legal":"С 6 июня 2026 общий минимум — 8 лет","setup":"Первый ВНЖ зависит от работы/семьи","processing":"Бэклог может добавлять 1–3+ года","total":"9–11+ лет","sort":10,"confidence":"high","status":"changed-2026","practice":"Новые требования применяются и к части ранее поданных, но не решённых дел без переходного периода. Старые пятилетние оценки устарели.","russian":"Общего запрета нет, но проверки личности и безопасности могут длиться дольше.","official":"https://www.migrationsverket.se/en/you-want-to-apply/swedish-citizenship/citizenship-for-adults/citizenship-for-adults.html","practiceUrl":"https://www.migrationsverket.se/nyheter/news-archive/2026-05-06-new-rules-for-swedish-citizenship-from-6-june-2026.html","updated":"29.07.2026"},"LK":{"legal":"Формальные основания существуют, но обычная натурализация дискреционна","setup":"Долгосрочный статус зависит от семьи, работы или инвестиций","processing":"Стабильной публичной статистики нет","total":"Ориентир 6–10+ лет без гарантии","sort":8,"confidence":"low","status":"selective","practice":"Количество лет само по себе не создаёт автоматического права на гражданство.","russian":"Отдельного запрета не известно.","official":"https://www.immigration.gov.lk/","practiceUrl":null,"updated":"29.07.2026"},"EC":{"legal":"Обычно 3 года постоянной резиденции","setup":"До постоянной резиденции обычно требуется временный этап","processing":"Часто 6–18 месяцев","total":"5–7 лет","sort":6,"confidence":"medium","status":"standard","practice":"Трёхлетний срок начинается не с туристического въезда, а с постоянного статуса.","russian":"Отдельного запрета нет.","official":"https://www.gob.ec/mremh/tramites/carta-naturalizacion","practiceUrl":null,"updated":"29.07.2026"},"EE":{"legal":"Обычно 8 лет проживания, из них 5 на постоянной основе","setup":"Первый ВНЖ: несколько месяцев","processing":"Обычно 6–18 месяцев","total":"9–10.5 лет","sort":9.8,"confidence":"medium","status":"strict","practice":"Требуются язык, доход и отказ/урегулирование прежнего гражданства. Сроки начинаются только с засчитываемого проживания.","russian":"Миграционные ограничения и security-проверки для граждан РФ существенно строже.","official":"https://www.politsei.ee/en/instructions/estonian-citizenship-for-an-adult","practiceUrl":null,"updated":"29.07.2026"},"ZA":{"legal":"Обычно 5 лет после получения постоянной резиденции","setup":"Само получение PR может занять несколько лет","processing":"Натурализация и выдача документов могут добавить 1–3 года","total":"7–10+ лет","sort":8.5,"confidence":"low","status":"slow","practice":"Пять лет считаются после PR. Задержки Home Affairs делают полный путь значительно длиннее.","russian":"Отдельного запрета нет.","official":"https://www.dha.gov.za/index.php/civic-services/citizenship","practiceUrl":null,"updated":"29.07.2026"},"KR":{"legal":"Обычно 5 лет непрерывного проживания","setup":"Подходящий долгосрочный статус: от нескольких месяцев","processing":"Часто 1–2 года, включая интервью и проверки","total":"6–8 лет","sort":7,"confidence":"medium","status":"standard","practice":"Доход, корейский язык и интеграция важны; двойное гражданство разрешено не во всех случаях.","russian":"Отдельного запрета нет.","official":"https://www.hikorea.go.kr/","practiceUrl":null,"updated":"29.07.2026"},"JP":{"legal":"Обычно 5 лет непрерывного проживания","setup":"Рабочий/семейный статус: несколько месяцев","processing":"Часто 1–2 года; требуется отказ от прежнего гражданства","total":"6–8 лет","sort":7,"confidence":"medium","status":"strict","practice":"Формальный пятилетний ценз не отменяет длительную подготовку досье, интервью и проверку налогов/пенсий.","russian":"Отдельного запрета нет; отказ от российского гражданства и документирование дохода критичны.","official":"https://www.moj.go.jp/EN/MINJI/minji78.html","practiceUrl":null,"updated":"29.07.2026"}};
    const GLOBALCIT_SOURCE_URL = "https://globalcit.eu/databases/globalcit-citizenship-law-dataset/";

    function getRealityConfidenceMeta(confidence) {
      if (confidence === "high") return { label: "Высокая уверенность", classes: "bg-emeraldSoft text-emerald border-emerald/20" };
      if (confidence === "medium") return { label: "Средняя уверенность", classes: "bg-indigoSoft text-indigo border-indigo/20" };
      return { label: "Низкая уверенность", classes: "bg-amberSoft text-amber border-amber/20" };
    }

    function getRealityStatusMeta(status) {
      const map = {
        standard: ["Обычный маршрут", "bg-emeraldSoft text-emerald"],
        variable: ["Сильно зависит от практики", "bg-indigoSoft text-indigo"],
        strict: ["Строгий маршрут", "bg-amberSoft text-amber"],
        slow: ["Долгая бюрократия", "bg-amberSoft text-amber"],
        selective: ["Селективное решение", "bg-roseSoft text-ink"],
        unstable: ["Практика нестабильна", "bg-roseSoft text-ink"],
        "no-route": ["Нет обычного маршрута", "bg-roseSoft text-ink"],
        disputed: ["Непризнанный маршрут", "bg-roseSoft text-ink"],
        "new-law": ["Новая процедура", "bg-indigoSoft text-indigo"],
        "changed-2026": ["Правила изменены в 2026", "bg-amberSoft text-amber"],
        changed: ["Правила недавно изменены", "bg-amberSoft text-amber"],
        "two-track": ["Несколько разных маршрутов", "bg-indigoSoft text-indigo"],
        "route-dependent": ["Срок зависит от первого статуса", "bg-indigoSoft text-indigo"]
      };
      const entry = map[status] || ["Оценочный маршрут", "bg-canvas text-muted"];
      return { label: entry[0], classes: entry[1] };
    }

    function buildApplicantCasesUrl(country) {
      const query = `${country.englishName || country.name} citizenship naturalization timeline applicant experience 2025 2026`;
      return `https://www.reddit.com/search/?q=${encodeURIComponent(query)}&sort=new`;
    }

    function getRealitySources(country) {
      const reality = country.reality;
      const sources = [
        { label: "GLOBALCIT: сравнительная база законов", url: GLOBALCIT_SOURCE_URL, icon: "database" },
        { label: "Свежие кейсы заявителей", url: buildApplicantCasesUrl(country), icon: "messages-square" }
      ];
      if (reality?.official) sources.unshift({ label: "Официальный порядок", url: reality.official, icon: "landmark" });
      if (reality?.practiceUrl && reality.practiceUrl !== reality.official) sources.push({ label: "Практика и изменения", url: reality.practiceUrl, icon: "newspaper" });
      return sources;
    }

    function buildRealityRoadmap(country) {
      const reality = country.reality;
      if (["no-route", "disputed", "selective"].includes(reality.status) && reality.sort >= 90) {
        return [
          { stage: "Получить подходящее основание", time: reality.setup, text: "Обычное проживание само по себе не создаёт гарантированного права на гражданство." },
          { stage: "Проверить доступность маршрута", time: reality.legal, text: reality.practice },
          { stage: "Дискреционное решение", time: reality.processing, text: "Не планируйте отказ от текущего гражданства или крупные расходы до письменного решения компетентного органа." }
        ];
      }
      return [
        { stage: "Первый засчитываемый статус", time: reality.setup, text: "Сначала нужно получить статус, с которого действительно идёт квалификационный срок. Туристический въезд и ожидание записи часто не считаются." },
        { stage: "Обязательное проживание", time: reality.legal, text: "Это законодательный минимум, а не обещание готового паспорта. Нужно соблюдать лимиты отсутствия, доход, налоги и интеграционные требования." },
        { stage: "Рассмотрение гражданства", time: reality.processing, text: reality.practice },
        { stage: "Реальный итог", time: reality.total, text: `Практический диапазон от начала подходящего маршрута. Уверенность оценки: ${getRealityConfidenceMeta(reality.confidence).label.toLowerCase()}.` }
      ];
    }

    countries.forEach(country => {
      const iso = country.catalogIso || country.iso;
      const fallback = {
        legal: "Требует отдельной проверки",
        setup: "Зависит от основания первого ВНЖ",
        processing: "Нет устойчивой открытой статистики",
        total: "Реальный диапазон пока не установлен",
        sort: 99,
        confidence: "low",
        status: "variable",
        practice: "Для этой страны недостаточно сопоставимых свежих кейсов. Сайт не будет придумывать точный срок.",
        russian: "Проверьте текущие ограничения для граждан РФ отдельно.",
        official: null,
        practiceUrl: null,
        updated: "29.07.2026"
      };
      country.reality = citizenshipRealityData[iso] || fallback;
      country.citizenshipYears = Number.isFinite(country.reality.sort) && country.reality.sort < 90 ? country.reality.sort : null;
      country.citizenshipLabel = country.reality.total;
      country.realityRoadmap = buildRealityRoadmap(country);
    });



    const state = {
      search: "",
      budget: "all",
      income: "all",
      citizenship: "all",
      sort: "featured",
      compare: []
    };

    const filterLabels = {
      budget: {
        "1000": "Бюджет до $1k",
        "2500": "Бюджет $1k–2.5k",
        "5000": "Бюджет $2.5k+"
      },
      income: {
        remote: "Удалёнка",
        rentista: "Рента",
        investor: "Инвестор",
        marriage: "Брак"
      },
      citizenship: {
        fast: "До 5 лет реально",
        medium: "5–8 лет реально",
        long: "9+ лет реально"
      }
    };


    let activeProfileCountryId = null;
    let activeProfileTab = "overview";
    let profileMapInstance = null;
    let profileMapCountryId = null;
    let profileMapRenderToken = 0;
    let profileMapAssetsPromise = null;

    const PRODUCT_STORAGE = {
      matcher: "relocation-open-book-matcher-v1",
      cases: "relocation-open-book-cases-v1",
      route: "relocation-open-book-route-v1",
      documents: "relocation-open-book-documents-v1",
      followed: "relocation-open-book-followed-v1",
      snapshots: "relocation-open-book-snapshots-v1",
      history: "relocation-open-book-history-v1",
      seen: "relocation-open-book-seen-v1",
      reports: "relocation-open-book-reports-v1",
      profileMode: "relocation-open-book-profile-mode-v1",
      compareScenario: "relocation-open-book-compare-scenario-v1"
    };

    let matcherStep = 0;
    let matcherAnswers = {
      budget: 2500,
      income: "remote",
      targetYears: 8,
      family: "solo",
      presence: "full",
      russianRisk: "medium"
    };
    let matcherResults = [];
    let activeCaseCountryId = null;
    let activeReportCountryId = null;
    let activeHistoryCountryId = null;
    let activeHistoryFactKey = null;
    let profileViewMode = readStorage(PRODUCT_STORAGE.profileMode, "detail");
    let compareScenario = readStorage(PRODUCT_STORAGE.compareScenario, "all");
    let sharedPlanParams = null;

    function readStorage(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
      } catch {
        return fallback;
      }
    }

    function writeStorage(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.warn("Не удалось сохранить локальные данные.", error);
      }
    }

    const savedMatcherProfile = readStorage(PRODUCT_STORAGE.matcher, null);
    if (savedMatcherProfile) matcherAnswers = { ...matcherAnswers, ...savedMatcherProfile };

    const countryGrid = document.getElementById("countryGrid");
    const emptyState = document.getElementById("emptyState");
    const globalSearch = document.getElementById("globalSearch");
    const resultsCount = document.getElementById("resultsCount");
    const activeFiltersBar = document.getElementById("activeFiltersBar");
    const activeFilterCount = document.getElementById("activeFilterCount");
    const desktopSort = document.getElementById("desktopSort");
    const mobileSortSelect = document.getElementById("mobileSortSelect");
    const mobileSortLabel = document.getElementById("mobileSortLabel");

    function getCountry(countryId) {
      return countries.find(country => country.id === countryId) || null;
    }

    function citizenshipBucket(years) {
      if (!Number.isFinite(years)) return "unknown";
      if (years < 5) return "fast";
      if (years <= 8) return "medium";
      return "long";
    }

    function matchesSearch(country) {
      if (!state.search.trim()) return true;

      const query = state.search.trim().toLowerCase();
      const haystack = [
        country.name,
        country.region,
        country.subtitle,
        country.monthlyBudget,
        country.incomeLabel,
        country.citizenshipLabel,
        country.residence,
        country.catalogData?.entryDocument,
        country.catalogData?.entryRule,
        country.catalogData?.entryTag,
        country.catalogData?.livingCost,
        country.catalogData?.rentFrom,
        country.reality?.legal,
        country.reality?.setup,
        country.reality?.processing,
        country.reality?.total,
        country.reality?.practice,
        country.reality?.russian,
        ...country.tags
      ].join(" ").toLowerCase();

      return haystack.includes(query);
    }

    function matchesBudget(country) {
      if (state.budget === "all") return true;
      return country.budgetTier === Number(state.budget);
    }

    function matchesIncome(country) {
      if (state.income === "all") return true;
      if (!Array.isArray(country.incomes) || country.incomes.length === 0) return true;
      return country.incomes.includes(state.income);
    }

    function matchesCitizenship(country) {
      if (state.citizenship === "all") return true;
      return citizenshipBucket(country.citizenshipYears) === state.citizenship;
    }

    function getFilteredCountries() {
      const filtered = countries.filter(country =>
        matchesSearch(country) &&
        matchesBudget(country) &&
        matchesIncome(country) &&
        matchesCitizenship(country)
      );

      return [...filtered].sort((a, b) => {
        if (state.sort === "budgetAsc") return a.budgetTier - b.budgetTier;
        if (state.sort === "citizenshipAsc") return (a.citizenshipYears ?? 999) - (b.citizenshipYears ?? 999);
        if (state.sort === "difficultyAsc") return (a.difficulty ?? 999) - (b.difficulty ?? 999);
        return a.featured - b.featured;
      });
    }

    function difficultyTone(value) {
      if (!Number.isFinite(value)) return { bar: "bg-muted", text: "text-muted", soft: "bg-canvas" };
      if (value <= 35) return { bar: "bg-emerald", text: "text-emerald", soft: "bg-emeraldSoft" };
      if (value <= 60) return { bar: "bg-indigo", text: "text-indigo", soft: "bg-indigoSoft" };
      return { bar: "bg-amber", text: "text-amber", soft: "bg-amberSoft" };
    }

    function tagTone(tag) {
      if (["Fast-track", "Low-cost"].includes(tag)) return "bg-emeraldSoft text-emerald";
      if (["Nomad", "Remote", "EU"].includes(tag)) return "bg-indigoSoft text-indigo";
      if (["Family route", "Rentista", "Property"].includes(tag)) return "bg-amberSoft text-amber";
      return "bg-canvas text-muted";
    }


    const FACT_LABELS = {
      budget: "Бюджет",
      setup: "Первый статус",
      legal: "Минимум закона",
      processing: "Срок рассмотрения",
      total: "Реальный итог",
      russian: "Практика для граждан РФ",
      difficulty: "Сложность ВНЖ",
      visaMap: "Визовая карта",
      tax: "Налоги",
      cases: "Новые кейсы заявителей"
    };

    function getCountryFactSnapshot(country) {
      return {
        budget: country.monthlyBudget || "",
        setup: country.reality?.setup || "",
        legal: country.reality?.legal || "",
        processing: country.reality?.processing || "",
        total: country.reality?.total || "",
        russian: country.reality?.russian || "",
        difficulty: Number.isFinite(country.difficulty) ? `${country.difficulty}/100` : "Нет единой оценки",
        visaMap: country.visaMap?.sourceTimestamp || country.visaMap?.sourceFileTitle || "Динамическая карта",
        tax: country.tax || "",
        cases: getCountryCases(country.id).length,
        updated: country.reality?.updated || ""
      };
    }

    function syncCountryDataHistory() {
      const previousSnapshots = readStorage(PRODUCT_STORAGE.snapshots, {});
      const history = readStorage(PRODUCT_STORAGE.history, {});
      const nextSnapshots = {};

      countries.forEach(country => {
        const current = getCountryFactSnapshot(country);
        const previous = previousSnapshots[country.id];
        nextSnapshots[country.id] = current;

        if (!previous) return;

        Object.keys(FACT_LABELS).forEach(key => {
          if (String(previous[key] ?? "") === String(current[key] ?? "")) return;
          if (!Array.isArray(history[country.id])) history[country.id] = [];
          history[country.id].unshift({
            id: `${country.id}-${key}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            factKey: key,
            label: FACT_LABELS[key],
            oldValue: previous[key] || "Нет данных",
            newValue: current[key] || "Нет данных",
            detectedAt: new Date().toISOString(),
            sourceUpdated: current.updated || null
          });
          history[country.id] = history[country.id].slice(0, 60);
        });
      });

      writeStorage(PRODUCT_STORAGE.snapshots, nextSnapshots);
      writeStorage(PRODUCT_STORAGE.history, history);
    }

    function getCountryHistory(countryId, factKey = null) {
      const history = readStorage(PRODUCT_STORAGE.history, {});
      const entries = Array.isArray(history[countryId]) ? history[countryId] : [];
      return factKey ? entries.filter(entry => entry.factKey === factKey) : entries;
    }

    function getCountryChangesSinceSeen(countryId) {
      const seen = readStorage(PRODUCT_STORAGE.seen, {});
      const seenAt = seen[countryId] ? Date.parse(seen[countryId]) : 0;
      return getCountryHistory(countryId).filter(entry => Date.parse(entry.detectedAt) > seenAt);
    }

    function getRelevantFollowedChanges(countryId) {
      const followed = getFollowedCountries()[countryId];
      if (!followed) return [];
      const preferences = followed.preferences || {};
      const groups = {
        rules: new Set(["setup", "legal", "processing", "total", "difficulty", "visaMap", "tax"]),
        russian: new Set(["russian"]),
        cases: new Set(["cases"]),
        income: new Set(["budget"])
      };
      const enabledFacts = new Set();

      Object.entries(groups).forEach(([preference, keys]) => {
        if (preferences[preference] !== false) {
          keys.forEach(key => enabledFacts.add(key));
        }
      });

      return getCountryChangesSinceSeen(countryId).filter(entry => enabledFacts.has(entry.factKey));
    }

    function markCountrySeen(countryId) {
      if (!countryId) return;
      const seen = readStorage(PRODUCT_STORAGE.seen, {});
      seen[countryId] = new Date().toISOString();
      writeStorage(PRODUCT_STORAGE.seen, seen);
      updateUpdatesBadge();
    }

    function calculateDataQuality(country) {
      let score = 30;
      const sources = getRealitySources(country);

      score += Math.min(24, sources.length * 6);
      if (country.reality?.updated) score += 8;
      if (country.visaMap?.generatedFromWikipediaSvg || country.visaMap?.sourceMap) score += 10;
      if (country.tax && country.life) score += 9;
      if (country.reality?.confidence === "high") score += 12;
      else if (country.reality?.confidence === "medium") score += 7;
      else score += 2;

      const cases = getCountryCases(country.id);
      score += Math.min(6, cases.length * 2);
      return Math.max(25, Math.min(98, Math.round(score)));
    }

    function getQualityMeta(score) {
      if (score >= 85) return { label: "Высокое качество", classes: "text-emerald" };
      if (score >= 68) return { label: "Хорошее покрытие", classes: "text-indigo" };
      return { label: "Нужна проверка", classes: "text-amber" };
    }

    function getMainObstacle(country) {
      const risk = getRussiaRiskMeta(country);
      const status = country.reality?.status || "";

      if (status === "no-route" || status === "disputed") {
        return "Обычный предсказуемый путь к паспорту отсутствует";
      }
      if (risk.level === "high") {
        return "Нестабильная практика для граждан РФ";
      }
      if (/непрерыв|без выезд|отсутств|habitual/i.test(`${country.warning} ${country.reality?.practice}`)) {
        return "Нужно реально и почти непрерывно жить в стране";
      }
      if (/доход|средств|инвест/i.test(`${country.warning} ${country.incomeLabel}`)) {
        return "Нужно убедительно подтвердить доход и его происхождение";
      }
      if (/язык|интеграц/i.test(`${country.warning} ${country.reality?.practice}`)) {
        return "Язык и интеграция могут задержать финальный этап";
      }
      return String(country.warning || "Главные ограничения зависят от выбранного основания").split(/[.!?]/)[0];
    }

    function getFollowedCountries() {
      return readStorage(PRODUCT_STORAGE.followed, {});
    }

    function isCountryFollowed(countryId) {
      return Boolean(getFollowedCountries()[countryId]);
    }

    function toggleCountryFollow(countryId) {
      const followed = getFollowedCountries();

      if (followed[countryId]) {
        delete followed[countryId];
        showToast("Страна удалена из отслеживания");
      } else {
        followed[countryId] = {
          followedAt: new Date().toISOString(),
          preferences: {
            rules: true,
            russian: true,
            cases: true,
            income: true
          }
        };
        showToast("Страна добавлена в отслеживание");
      }

      writeStorage(PRODUCT_STORAGE.followed, followed);
      updateProfileFollowButton();
      updateUpdatesBadge();
    }

    function getFollowedUnseenCount() {
      const followed = getFollowedCountries();
      return Object.keys(followed).reduce(
        (sum, countryId) => sum + getRelevantFollowedChanges(countryId).length,
        0
      );
    }

    function updateUpdatesBadge() {
      const badge = document.getElementById("headerUpdatesCount");
      if (!badge) return;
      const count = getFollowedUnseenCount();
      badge.dataset.count = String(count);
      badge.textContent = count > 99 ? "99+" : String(count);
    }

    function updateProfileFollowButton() {
      const button = document.getElementById("profileFollowButton");
      if (!button || !activeProfileCountryId) return;
      const followed = isCountryFollowed(activeProfileCountryId);
      button.classList.toggle("text-indigo", followed);
      button.classList.toggle("border-indigo/30", followed);
      button.setAttribute("aria-pressed", String(followed));
      button.setAttribute("aria-label", followed ? "Не следить за страной" : "Следить за страной");
      button.setAttribute("title", followed ? "Страна отслеживается" : "Следить за страной");
      button.innerHTML = `<i data-lucide="${followed ? "bell-ring" : "bell-plus"}" class="h-4.5 w-4.5"></i>`;
      lucide.createIcons();
    }

    function updateProfileModeButtons() {
      document.getElementById("profileBriefModeButton")?.setAttribute("aria-pressed", String(profileViewMode === "brief"));
      document.getElementById("profileDetailModeButton")?.setAttribute("aria-pressed", String(profileViewMode === "detail"));
    }

    function setProfileViewMode(mode) {
      profileViewMode = mode === "brief" ? "brief" : "detail";
      writeStorage(PRODUCT_STORAGE.profileMode, profileViewMode);
      updateProfileModeButtons();

      if (profileViewMode === "brief" && activeProfileTab !== "overview") {
        activeProfileTab = "overview";
        updateProfileTabs();
      }

      if (activeProfileCountryId) renderProfileTab();
    }

    function getNextCountryAction(country) {
      const routeState = getRouteState(country.id);
      const routeSteps = [
        ...country.realityRoadmap.map(step => ({
          id: `route-${step.stage}`,
          title: step.stage,
          note: step.text
        })),
        ...country.documents.map(document => ({
          id: `document-${document}`,
          title: `Подготовить: ${document}`,
          note: "Проверить срок действия, апостиль и требования к переводу."
        }))
      ];

      const next = routeSteps.find(step => !routeState[step.id]);
      const completed = routeSteps.filter(step => routeState[step.id]).length;
      return {
        next,
        completed,
        total: routeSteps.length,
        progress: routeSteps.length ? Math.round(completed / routeSteps.length * 100) : 0
      };
    }

    function renderNextActionBar(country) {
      const bar = document.getElementById("nextActionBar");
      if (!bar || !country) return;
      const action = getNextCountryAction(country);

      if (!action.next) {
        bar.classList.remove("hidden");
        bar.innerHTML = `
          <div class="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div class="flex min-w-0 items-center gap-3">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emeraldSoft text-emerald"><i data-lucide="circle-check-big" class="h-5 w-5"></i></span>
              <div class="next-action-copy min-w-0"><p class="text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald">Маршрут отмечен</p><p class="truncate text-sm font-bold">Все шаги в текущем плане выполнены</p></div>
            </div>
            <button class="next-action-open-plan h-10 shrink-0 rounded-xl border border-line px-4 text-xs font-bold" type="button">Открыть план</button>
          </div>`;
      } else {
        bar.classList.remove("hidden");
        bar.innerHTML = `
          <div class="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div class="flex min-w-0 items-center gap-3">
              <div class="fit-ring next-action-progress shrink-0" style="--fit-value:${action.progress}"><span class="text-[10px] font-extrabold">${action.progress}%</span></div>
              <div class="next-action-copy min-w-0">
                <p class="text-[10px] font-extrabold uppercase tracking-[0.14em] text-indigo">Ваш следующий шаг</p>
                <p class="truncate text-sm font-bold">${action.next.title}</p>
              </div>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <button class="next-action-open-plan hidden h-10 rounded-xl border border-line px-4 text-xs font-bold sm:inline-flex sm:items-center" type="button">Все шаги</button>
              <button class="next-action-complete h-10 rounded-xl bg-indigo px-4 text-xs font-bold text-white" data-step-id="${encodeURIComponent(action.next.id)}" type="button">Готово</button>
            </div>
          </div>`;
      }

      bar.querySelector(".next-action-open-plan")?.addEventListener("click", () => switchProfileTab("plan"));
      bar.querySelector(".next-action-complete")?.addEventListener("click", button => {
        const routeState = getRouteState(country.id);
        routeState[decodeURIComponent(button.currentTarget.dataset.stepId)] = true;
        saveRouteState(country.id, routeState);
        renderNextActionBar(country);
        if (activeProfileTab === "plan") renderPlanTab(country);
        showToast("Шаг отмечен готовым");
      });
      lucide.createIcons();
    }

    function renderChangesBanner(country) {
      const changes = getCountryChangesSinceSeen(country.id);
      if (!changes.length) return "";

      return `
        <div class="change-banner mb-6 p-4 sm:p-5">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex min-w-0 gap-3">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper text-indigo"><i data-lucide="history" class="h-5 w-5"></i></span>
              <div>
                <p class="text-xs font-extrabold uppercase tracking-[0.14em] text-indigo">С прошлого визита изменилось: ${changes.length}</p>
                <p class="mt-2 text-sm font-semibold">${changes.slice(0, 2).map(change => change.label).join(" · ")}${changes.length > 2 ? ` и ещё ${changes.length - 2}` : ""}</p>
              </div>
            </div>
            <button class="open-all-history h-10 shrink-0 rounded-xl border border-indigo/20 bg-paper px-4 text-xs font-bold text-indigo" type="button">Посмотреть</button>
          </div>
        </div>`;
    }

    function factActionButtons(country, factKey) {
      return `
        <div class="fact-actions">
          <button class="fact-action open-fact-history" data-country-id="${country.id}" data-fact-key="${factKey}" type="button" aria-label="История этого значения" title="История изменений">
            <i data-lucide="history" class="h-3.5 w-3.5"></i>
          </button>
          <button class="fact-action report-fact" data-country-id="${country.id}" data-fact-key="${factKey}" type="button" aria-label="Сообщить об ошибке" title="Сообщить об ошибке">
            <i data-lucide="flag" class="h-3.5 w-3.5"></i>
          </button>
        </div>`;
    }

    function bindFactActions(container = document) {
      container.querySelectorAll(".open-fact-history").forEach(button => {
        button.addEventListener("click", () => openHistoryModal(button.dataset.countryId, button.dataset.factKey));
      });

      container.querySelectorAll(".report-fact").forEach(button => {
        button.addEventListener("click", () => openReportModal(button.dataset.countryId, button.dataset.factKey));
      });

      container.querySelector(".open-all-history")?.addEventListener("click", () => openHistoryModal(activeProfileCountryId, null));
    }

    function renderCountries() {
      const filteredCountries = getFilteredCountries();

      resultsCount.textContent = `${filteredCountries.length} ${pluralizeCountries(filteredCountries.length)}`;
      emptyState.classList.toggle("hidden", filteredCountries.length !== 0);
      countryGrid.classList.toggle("hidden", filteredCountries.length === 0);

      countryGrid.innerHTML = filteredCountries.map(country => {
        const selected = state.compare.includes(country.id);

        return `
          <article id="country-${country.id}" class="country-card catalog-country-card group overflow-hidden rounded-2xl border border-line bg-paper">
            <div class="h-1.5 bg-gradient-to-r ${country.accent}"></div>
            <div class="p-5 sm:p-6">
              <div class="flex items-start justify-between gap-4">
                <div class="flex min-w-0 items-center gap-3">
                  <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-line bg-canvas text-3xl">${country.flag}</span>
                  <div class="min-w-0">
                    <p class="eyebrow-label truncate">${country.region}</p>
                    <h3 class="country-title mt-1 truncate">${country.name}</h3>
                  </div>
                </div>

                <button class="compare-toggle grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-paper transition" data-country-id="${country.id}" aria-pressed="${selected}" type="button" title="${selected ? "Убрать из сравнения" : "Добавить к сравнению"}">
                  <i data-lucide="${selected ? "check" : "plus"}" class="h-4 w-4"></i>
                </button>
              </div>

              <div class="mt-5 flex min-h-[26px] flex-wrap gap-2">
                ${country.tags.map(tag => `<span class="catalog-tag rounded-full px-2.5 py-1 ${tagTone(tag)}">${tag}</span>`).join("")}
                <span class="catalog-tag rounded-full px-2.5 py-1 ${getRealityStatusMeta(country.reality.status).classes}">${getRealityStatusMeta(country.reality.status).label}</span>
              </div>

              <div class="mt-4 flex items-center justify-between gap-3">
                <span class="quality-meter ${getQualityMeta(calculateDataQuality(country)).classes}">
                  <span class="quality-dot"></span>
                  Данные ${calculateDataQuality(country)}%
                </span>
                <span class="text-[10px] font-semibold text-muted">Обновлено: ${country.reality.updated}</span>
              </div>

              ${country.catalogData ? `
                <div class="mt-5 flex items-start gap-2 rounded-xl border border-line bg-canvas px-3.5 py-3">
                  <i data-lucide="plane" class="mt-0.5 h-4 w-4 shrink-0 text-indigo"></i>
                  <div class="min-w-0">
                    <p class="metric-caption">Въезд для граждан РФ</p>
                    <p class="metric-value">${country.catalogData.entryRule}</p>
                  </div>
                </div>
              ` : ""}

              <div class="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-line">
                <div class="bg-canvas p-4">
                  <div class="flex items-center gap-2 text-muted"><i data-lucide="wallet-cards" class="h-4 w-4"></i><span class="metric-caption">Бюджет</span></div>
                  <p class="metric-value">${country.monthlyBudget}</p>
                </div>
                <div class="bg-canvas p-4">
                  <div class="flex items-center gap-2 text-muted"><i data-lucide="hourglass" class="h-4 w-4"></i><span class="metric-caption">Реальный путь</span></div>
                  <p class="metric-value">${country.citizenshipLabel}</p>
                </div>
              </div>

              <div class="obstacle-line mt-4 px-4 py-3">
                <p class="text-[10px] font-extrabold uppercase tracking-[0.13em] text-amber">Главный стоп‑фактор</p>
                <p class="mt-1 text-xs font-semibold leading-5">${getMainObstacle(country)}</p>
              </div>

              <button class="open-profile primary-action mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold" data-country-id="${country.id}" type="button">
                Открыть профиль
                <i data-lucide="arrow-up-right" class="h-4 w-4"></i>
              </button>
            </div>
          </article>
        `;
      }).join("");

      bindCountryActions();
      lucide.createIcons();
    }

    function bindCountryActions() {
      document.querySelectorAll(".compare-toggle[data-country-id]").forEach(button => {
        button.addEventListener("click", event => {
          event.stopPropagation();
          toggleCompare(button.dataset.countryId);
        });
      });

      document.querySelectorAll(".open-profile").forEach(button => {
        button.addEventListener("click", () => openCountryProfile(button.dataset.countryId));
      });
    }

    function pluralizeCountries(count) {
      if (count % 10 === 1 && count % 100 !== 11) return "страна";
      if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return "страны";
      return "стран";
    }

    function setFilter(group, value) {
      state[group] = value;

      document.querySelectorAll(`.${group}-filter`).forEach(button => {
        const active = button.dataset.value === value;
        button.setAttribute("aria-pressed", String(active));
        button.classList.toggle("text-muted", !active);
      });

      renderAll();
    }

    function renderActiveFilters() {
      const items = [];

      if (state.budget !== "all") items.push({ group: "budget", label: filterLabels.budget[state.budget] });
      if (state.income !== "all") items.push({ group: "income", label: filterLabels.income[state.income] });
      if (state.citizenship !== "all") items.push({ group: "citizenship", label: filterLabels.citizenship[state.citizenship] });
      if (state.search.trim()) items.push({ group: "search", label: `Поиск: ${state.search.trim()}` });

      activeFilterCount.textContent = items.filter(item => item.group !== "search").length;
      activeFiltersBar.classList.toggle("hidden", items.length === 0);
      activeFiltersBar.classList.toggle("flex", items.length > 0);

      activeFiltersBar.innerHTML = items.map(item => `
        <button
          class="inline-flex items-center gap-2 rounded-full border border-indigo/15 bg-indigoSoft px-3 py-2 text-xs font-semibold text-indigo"
          data-remove-filter="${item.group}"
          type="button"
        >
          ${item.label}
          <i data-lucide="x" class="h-3.5 w-3.5"></i>
        </button>
      `).join("");

      document.querySelectorAll("[data-remove-filter]").forEach(button => {
        button.addEventListener("click", () => {
          const group = button.dataset.removeFilter;

          if (group === "search") {
            state.search = "";
            globalSearch.value = "";
          } else {
            setFilter(group, "all");
            return;
          }

          renderAll();
        });
      });
    }

    function resetFilters() {
      state.search = "";
      state.budget = "all";
      state.income = "all";
      state.citizenship = "all";
      state.sort = "featured";

      globalSearch.value = "";
      desktopSort.value = "featured";
      mobileSortSelect.value = "featured";
      mobileSortLabel.textContent = "Рекомендованные";

      ["budget", "income", "citizenship"].forEach(group => {
        document.querySelectorAll(`.${group}-filter`).forEach(button => {
          const active = button.dataset.value === "all";
          button.setAttribute("aria-pressed", String(active));
          button.classList.toggle("text-muted", !active);
        });
      });

      renderAll();
    }

    function updateSort(value) {
      state.sort = value;
      desktopSort.value = value;
      mobileSortSelect.value = value;
      mobileSortLabel.textContent = {
        featured: "Рекомендованные",
        budgetAsc: "Сначала дешевле",
        citizenshipAsc: "Быстрее паспорт",
        difficultyAsc: "Проще ВНЖ"
      }[value];

      renderCountries();
    }

    function toggleCompare(countryId) {
      const alreadySelected = state.compare.includes(countryId);

      if (alreadySelected) {
        state.compare = state.compare.filter(id => id !== countryId);
      } else {
        if (state.compare.length >= 3) {
          showToast("Можно сравнить максимум три страны");
          return;
        }

        state.compare.push(countryId);
      }

      renderAll();
      updateProfileCompareButton();
    }

    function removeFromCompare(countryId) {
      state.compare = state.compare.filter(id => id !== countryId);
      renderAll();
    }

    function clearCompare() {
      state.compare = [];
      renderAll();
    }

    function selectedCountries() {
      return state.compare
        .map(id => countries.find(country => country.id === id))
        .filter(Boolean);
    }

    function renderCompare() {
      const selected = selectedCountries();
      const compareDrawer = document.getElementById("compareDrawer");
      const compareDrawerItems = document.getElementById("compareDrawerItems");
      const heroShortlist = document.getElementById("heroShortlist");
      const headerCompareCount = document.getElementById("headerCompareCount");
      const openCompareModalButton = document.getElementById("openCompareModalButton");
      const heroCompareButton = document.getElementById("heroCompareButton");

      headerCompareCount.textContent = selected.length;
      compareDrawer.classList.toggle("hidden", selected.length === 0);
      compareDrawer.classList.toggle("drawer-enter", selected.length > 0);

      openCompareModalButton.disabled = selected.length < 2;
      heroCompareButton.disabled = selected.length < 2;

      compareDrawerItems.innerHTML = selected.map(country => `
        <span class="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-2 text-xs font-semibold">
          <span class="text-base">${country.flag}</span>
          ${country.name}
          <button
            class="remove-compare text-muted transition hover:text-ink"
            data-country-id="${country.id}"
            type="button"
            aria-label="Убрать ${country.name} из сравнения"
          >
            <i data-lucide="x" class="h-3.5 w-3.5"></i>
          </button>
        </span>
      `).join("");

      if (selected.length === 0) {
        heroShortlist.innerHTML = `
          <div class="rounded-xl border border-dashed border-line bg-canvas px-4 py-5 text-center">
            <p class="text-sm font-semibold text-muted">Пока ничего не выбрано</p>
            <p class="mt-1 text-xs leading-5 text-muted">Нажмите «Сравнить» на карточке страны.</p>
          </div>
        `;
      } else {
        heroShortlist.innerHTML = selected.map(country => `
          <div class="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3">
            <div class="flex min-w-0 items-center gap-3">
              <span class="text-2xl">${country.flag}</span>
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold">${country.name}</p>
                <p class="truncate text-xs text-muted">${country.monthlyBudget}</p>
              </div>
            </div>

            <button
              class="remove-compare grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-paper hover:text-ink"
              data-country-id="${country.id}"
              type="button"
              aria-label="Убрать ${country.name}"
            >
              <i data-lucide="x" class="h-4 w-4"></i>
            </button>
          </div>
        `).join("");
      }

      document.querySelectorAll(".remove-compare").forEach(button => {
        button.addEventListener("click", () => removeFromCompare(button.dataset.countryId));
      });

      lucide.createIcons();
    }

    function openCompareModal() {
      const selected = selectedCountries();
      if (selected.length < 2) {
        showToast("Выберите хотя бы две страны");
        return;
      }

      const modal = document.getElementById("compareModal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.classList.add("overflow-hidden");
      renderCompareTable();
      lucide.createIcons();
    }

    function closeCompareModal() {
      const modal = document.getElementById("compareModal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      if (document.getElementById("countryProfileModal").classList.contains("hidden")) document.body.classList.remove("overflow-hidden");
    }


    function populateProfileCountrySelect() {
      const select = document.getElementById("profileCountrySelect");
      select.innerHTML = countries.map(country => `<option value="${country.id}">${country.flag} ${country.name}</option>`).join("");
    }

    function openCountryProfile(countryId) {
      const country = countries.find(item => item.id === countryId);
      if (!country) return;

      if (activeProfileCountryId && activeProfileCountryId !== countryId) destroyProfileMap();

      activeProfileCountryId = countryId;
      activeProfileTab = "overview";
      document.getElementById("profileCountryFlag").textContent = country.flag;
      document.getElementById("profileCountryRegion").textContent = country.region;
      document.getElementById("profileCountryName").textContent = country.name;
      document.getElementById("profileCountrySelect").value = country.id;
      document.getElementById("countryProfileModal").classList.remove("hidden");
      document.body.classList.add("overflow-hidden");
      updateProfileCompareButton();
      updateProfileFollowButton();
      updateProfileModeButtons();
      updateProfileTabs();
      renderProfileTab();
      renderNextActionBar(country);
      document.getElementById("profileScrollArea").scrollTop = 0;
      lucide.createIcons();
    }

    function closeCountryProfile() {
      destroyProfileMap();
      markCountrySeen(activeProfileCountryId);
      activeProfileCountryId = null;
      activeProfileTab = "overview";
      document.getElementById("countryProfileModal").classList.add("hidden");
      if (document.getElementById("compareModal").classList.contains("hidden")) document.body.classList.remove("overflow-hidden");
    }

    function updateProfileCompareButton() {
      const button = document.getElementById("profileCompareButton");
      if (!button || !activeProfileCountryId) return;
      const selected = state.compare.includes(activeProfileCountryId);
      button.setAttribute("aria-pressed", String(selected));
      button.innerHTML = `<i data-lucide="${selected ? "check" : "plus"}" class="h-4 w-4"></i><span class="hidden lg:inline">${selected ? "Выбрано" : "Сравнить"}</span>`;
      lucide.createIcons();
    }

    function updateProfileTabs() {
      document.querySelectorAll(".profile-tab").forEach(button => button.setAttribute("aria-selected", String(button.dataset.profileTab === activeProfileTab)));
    }

    function switchProfileTab(tab) {
      if (activeProfileTab === "map" && tab !== "map") destroyProfileMap();
      if (tab !== "overview" && profileViewMode === "brief") {
        profileViewMode = "detail";
        writeStorage(PRODUCT_STORAGE.profileMode, profileViewMode);
        updateProfileModeButtons();
      }
      activeProfileTab = tab;
      updateProfileTabs();
      renderProfileTab();
      document.getElementById("profileScrollArea").scrollTop = 0;
    }

    function renderProfileTab() {
      const country = countries.find(item => item.id === activeProfileCountryId);
      if (!country) return;
      if (activeProfileTab === "overview") renderOverviewTab(country);
      if (activeProfileTab === "map") renderMapTab(country);
      if (activeProfileTab === "legalization") renderLegalizationTab(country);
      if (activeProfileTab === "life") renderLifeTab(country);
      if (activeProfileTab === "practice") renderPracticeTab(country);
      if (activeProfileTab === "plan") renderPlanTab(country);
      renderNextActionBar(country);
      lucide.createIcons();
    }


    function renderBriefOverview(country) {
      const matchProfile = readStorage(PRODUCT_STORAGE.matcher, null);
      const match = matchProfile ? scoreCountryForMatcher(country, matchProfile) : null;
      const risk = getRussiaRiskMeta(country);
      const quality = calculateDataQuality(country);
      const changesBanner = renderChangesBanner(country);

      document.getElementById("profileTabContent").innerHTML = `
        ${changesBanner}
        <div class="mx-auto max-w-5xl space-y-5">
          <section class="suite-card p-5 sm:p-8">
            <div class="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div class="max-w-3xl">
                <p class="profile-kicker">Коротко и по делу</p>
                <h3 class="mt-3 font-display text-3xl font-extrabold tracking-[-0.045em] sm:text-5xl">${country.name}: стоит ли рассматривать</h3>
                <p class="mt-5 text-sm leading-7 text-muted">${country.summary}</p>
              </div>
              ${match ? `<div class="fit-ring shrink-0" style="--fit-value:${match.score}"><span class="font-display text-lg font-extrabold">${match.score}%</span></div>` : ""}
            </div>

            <div class="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <article class="suite-card-soft p-4"><p class="metric-caption">Реальный путь</p><p class="mt-2 text-sm font-extrabold leading-6">${country.reality.total}</p>${factActionButtons(country, "total")}</article>
              <article class="suite-card-soft p-4"><p class="metric-caption">Бюджет</p><p class="mt-2 text-sm font-extrabold">${country.monthlyBudget}</p>${factActionButtons(country, "budget")}</article>
              <article class="suite-card-soft p-4"><p class="metric-caption">Риск для РФ</p><p class="mt-2 text-sm font-extrabold">${risk.label}</p>${factActionButtons(country, "russian")}</article>
              <article class="suite-card-soft p-4"><p class="metric-caption">Качество данных</p><p class="mt-2 text-sm font-extrabold">${quality}%</p><p class="mt-1 text-[11px] text-muted">${getQualityMeta(quality).label}</p></article>
            </div>

            <div class="obstacle-line mt-5 px-5 py-4">
              <p class="text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber">Главный стоп‑фактор</p>
              <p class="mt-2 text-sm font-bold">${getMainObstacle(country)}</p>
            </div>
          </section>

          <section class="grid gap-4 md:grid-cols-3">
            <button class="brief-open-tab suite-card p-5 text-left transition hover:-translate-y-0.5" data-target-tab="legalization" type="button">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-indigoSoft text-indigo"><i data-lucide="route" class="h-5 w-5"></i></span>
              <p class="mt-4 text-sm font-extrabold">Лучший следующий раздел</p>
              <p class="mt-2 text-xs leading-5 text-muted">Посмотреть полный путь ВНЖ, ПМЖ и гражданства.</p>
            </button>
            <button class="brief-open-tab suite-card p-5 text-left transition hover:-translate-y-0.5" data-target-tab="practice" type="button">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-emeraldSoft text-emerald"><i data-lucide="users-round" class="h-5 w-5"></i></span>
              <p class="mt-4 text-sm font-extrabold">Проверить практику</p>
              <p class="mt-2 text-xs leading-5 text-muted">Кейсы, риски, изменения и причины отказов.</p>
            </button>
            <button class="brief-open-tab suite-card p-5 text-left transition hover:-translate-y-0.5" data-target-tab="plan" type="button">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-amberSoft text-amber"><i data-lucide="list-checks" class="h-5 w-5"></i></span>
              <p class="mt-4 text-sm font-extrabold">Собрать личный план</p>
              <p class="mt-2 text-xs leading-5 text-muted">Чек‑лист, документы и полный бюджет маршрута.</p>
            </button>
          </section>
        </div>`;

      document.querySelectorAll(".brief-open-tab").forEach(button => {
        button.addEventListener("click", () => switchProfileTab(button.dataset.targetTab));
      });
      bindFactActions(document.getElementById("profileTabContent"));
      lucide.createIcons();
    }

    function renderOverviewTab(country) {
      if (profileViewMode === "brief") {
        renderBriefOverview(country);
        return;
      }

      const hasDifficulty = Number.isFinite(country.difficulty);
      const tone = difficultyTone(country.difficulty);
      const source = country.catalogData;

      document.getElementById("profileTabContent").innerHTML = `
        ${renderChangesBanner(country)}
        <div class="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <section class="overflow-hidden rounded-[24px] border border-line bg-paper shadow-card">
            <div class="relative overflow-hidden border-b border-line p-6 sm:p-9">
              <div class="absolute -right-20 -top-28 h-64 w-64 rounded-full bg-indigo/10 blur-3xl"></div>
              <p class="relative text-xs font-extrabold uppercase tracking-[0.18em] text-indigo">Country overview</p>
              <h3 class="relative mt-4 max-w-4xl font-display text-3xl font-extrabold leading-tight tracking-[-0.045em] sm:text-5xl">${country.subtitle}</h3>
              <p class="relative mt-6 max-w-3xl text-sm leading-7 text-muted sm:text-base">${country.summary}</p>
              <div class="relative mt-7 flex flex-wrap gap-2">${country.tags.map(tag => `<span class="rounded-full px-3 py-1.5 text-xs font-bold ${tagTone(tag)}">${tag}</span>`).join("")}</div>
            </div>

            <div class="grid gap-px bg-line sm:grid-cols-3">
              <article class="bg-paper p-5 sm:p-6">
                <div class="flex items-center gap-2 text-muted"><i data-lucide="wallet-cards" class="h-4 w-4"></i><span class="text-[10px] font-extrabold uppercase tracking-[0.14em]">Бюджет</span></div>
                <p class="mt-3 font-display text-2xl font-extrabold">${country.monthlyBudget}</p>
                <p class="mt-2 text-xs leading-5 text-muted">${country.incomeLabel}</p>
              </article>
              <article class="bg-paper p-5 sm:p-6">
                <div class="flex items-center gap-2 text-muted"><i data-lucide="hourglass" class="h-4 w-4"></i><span class="text-[10px] font-extrabold uppercase tracking-[0.14em]">Реальный путь</span></div>
                <p class="mt-3 text-lg font-extrabold leading-6">${country.citizenshipLabel}</p>
                <p class="mt-2 text-xs leading-5 text-muted">${country.reality?.status === "no-route" || country.reality?.status === "disputed" ? "Обычный маршрут отсутствует" : "ВНЖ + ценз + рассмотрение + документы"}</p>
              </article>
              <article class="bg-paper p-5 sm:p-6">
                <div class="flex items-center gap-2 text-muted"><i data-lucide="gauge" class="h-4 w-4"></i><span class="text-[10px] font-extrabold uppercase tracking-[0.14em]">Сложность ВНЖ</span></div>
                ${hasDifficulty ? `
                  <div class="mt-3 flex items-center justify-between"><p class="font-display text-2xl font-extrabold">${country.difficulty}/100</p><span class="rounded-full px-2.5 py-1 text-xs font-bold ${tone.soft} ${tone.text}">${country.difficultyLabel}</span></div>
                  <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-line"><div class="h-full rounded-full ${tone.bar}" style="width:${country.difficulty}%"></div></div>
                ` : `
                  <p class="mt-3 font-display text-xl font-extrabold">Нет единой оценки</p>
                  <p class="mt-2 text-xs leading-5 text-muted">Сложность зависит от выбранного основания ВНЖ.</p>
                `}
              </article>
            </div>

            <div class="border-t border-line p-5 sm:p-7">
              <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p class="text-xs font-extrabold uppercase tracking-[0.18em] text-indigo">Закон vs реальность</p>
                  <h4 class="mt-2 font-display text-2xl font-extrabold tracking-[-0.035em]">Полный путь, а не рекламный минимум</h4>
                </div>
                <div class="flex flex-wrap gap-2">
                  <span class="rounded-full border px-3 py-1.5 text-[11px] font-bold ${getRealityConfidenceMeta(country.reality.confidence).classes}">${getRealityConfidenceMeta(country.reality.confidence).label}</span>
                  <span class="rounded-full px-3 py-1.5 text-[11px] font-bold ${getRealityStatusMeta(country.reality.status).classes}">${getRealityStatusMeta(country.reality.status).label}</span>
                </div>
              </div>

              <div class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <article class="rounded-2xl border border-line bg-canvas p-4">
                  <p class="text-[10px] font-extrabold uppercase tracking-[0.13em] text-muted">Первый статус</p>
                  <p class="mt-2 text-sm font-bold leading-6">${country.reality.setup}</p>
                  ${factActionButtons(country, "setup")}
                </article>
                <article class="rounded-2xl border border-line bg-canvas p-4">
                  <p class="text-[10px] font-extrabold uppercase tracking-[0.13em] text-muted">Минимум закона</p>
                  <p class="mt-2 text-sm font-bold leading-6">${country.reality.legal}</p>
                  ${factActionButtons(country, "legal")}
                </article>
                <article class="rounded-2xl border border-line bg-canvas p-4">
                  <p class="text-[10px] font-extrabold uppercase tracking-[0.13em] text-muted">После подачи</p>
                  <p class="mt-2 text-sm font-bold leading-6">${country.reality.processing}</p>
                  ${factActionButtons(country, "processing")}
                </article>
                <article class="rounded-2xl border border-indigo/20 bg-indigoSoft p-4">
                  <p class="text-[10px] font-extrabold uppercase tracking-[0.13em] text-indigo">Реальный итог</p>
                  <p class="mt-2 text-sm font-extrabold leading-6 text-ink">${country.reality.total}</p>
                  ${factActionButtons(country, "total")}
                </article>
              </div>

              <div class="mt-5 rounded-2xl border border-line bg-canvas p-5">
                <div class="flex gap-3">
                  <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper text-indigo"><i data-lucide="users-round" class="h-5 w-5"></i></span>
                  <div>
                    <p class="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">Что происходит на практике</p>
                    <p class="mt-2 text-sm leading-7 text-ink">${country.reality.practice}</p>
                  </div>
                </div>
              </div>

              <div class="mt-3 rounded-2xl border border-amber/20 bg-amberSoft p-5">
                <div class="flex gap-3">
                  <i data-lucide="shield-alert" class="mt-0.5 h-5 w-5 shrink-0 text-amber"></i>
                  <div>
                    <p class="text-xs font-extrabold uppercase tracking-[0.14em] text-amber">Для граждан РФ</p>
                    <p class="mt-2 text-sm font-semibold leading-7 text-ink">${country.reality.russian}</p>
                  </div>
                </div>
              </div>

              <div class="mt-5 flex flex-wrap gap-2">
                ${getRealitySources(country).map(source => `<a class="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-xs font-bold text-muted transition hover:border-indigo/30 hover:text-indigo" href="${source.url}" target="_blank" rel="noreferrer"><i data-lucide="${source.icon}" class="h-3.5 w-3.5"></i>${source.label}</a>`).join("")}
                <span class="inline-flex items-center rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-bold text-muted">Обновлено: ${country.reality.updated}</span>
              </div>
            </div>
          </section>

          <aside class="space-y-5">
            ${renderCompactFitCard(country)}
            <article class="rounded-[24px] border border-line bg-paper p-6 shadow-card">
              <div class="flex items-center justify-between gap-4">
                <span class="grid h-11 w-11 place-items-center rounded-xl bg-emeraldSoft text-emerald"><i data-lucide="database-zap" class="h-5 w-5"></i></span>
                <span class="quality-meter ${getQualityMeta(calculateDataQuality(country)).classes}"><span class="quality-dot"></span>${calculateDataQuality(country)}%</span>
              </div>
              <h4 class="mt-5 font-display text-xl font-bold">Качество данных</h4>
              <p class="mt-3 text-sm leading-7 text-muted">${getQualityMeta(calculateDataQuality(country)).label}. Учитываются источники, свежесть, визовая карта, полнота практики и реальные кейсы.</p>
            </article>
            <article class="rounded-[24px] border border-line bg-paper p-6 shadow-card">
              <span class="grid h-11 w-11 place-items-center rounded-xl bg-indigoSoft text-indigo"><i data-lucide="badge-check" class="h-5 w-5"></i></span>
              <h4 class="mt-5 font-display text-xl font-bold">Легальный статус</h4>
              <p class="mt-3 text-sm leading-7 text-muted">${country.residence}</p>
            </article>

            ${source ? `
              <article class="rounded-[24px] border border-line bg-paper p-6 shadow-card">
                <div class="flex items-center justify-between gap-4">
                  <span class="grid h-11 w-11 place-items-center rounded-xl bg-emeraldSoft text-emerald"><i data-lucide="database" class="h-5 w-5"></i></span>
                  <span class="rounded-full bg-canvas px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Каталог</span>
                </div>
                <h4 class="mt-5 font-display text-xl font-bold">Базовые данные каталога</h4>
                <dl class="mt-5 space-y-4 text-sm">
                  <div class="grid grid-cols-[112px_1fr] gap-3"><dt class="text-muted">Въезд из РФ</dt><dd class="font-semibold">${source.entryDocument}: ${source.entryRule}</dd></div>
                  <div class="grid grid-cols-[112px_1fr] gap-3"><dt class="text-muted">Жизнь</dt><dd class="font-semibold">~${formatUsd(source.livingCost)} без аренды</dd></div>
                  <div class="grid grid-cols-[112px_1fr] gap-3"><dt class="text-muted">Аренда</dt><dd class="font-semibold">от ${formatUsd(source.rentFrom)}</dd></div>
                </dl>
              </article>
            ` : ""}

            <article class="rounded-[24px] border border-amber/20 bg-amberSoft p-6">
              <div class="flex items-start gap-3"><span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper/70 text-amber"><i data-lucide="triangle-alert" class="h-5 w-5"></i></span><div><p class="text-xs font-extrabold uppercase tracking-[0.15em] text-amber">Главный риск</p><p class="mt-3 text-sm font-semibold leading-7 text-ink">${country.warning}</p></div></div>
            </article>

            <button class="open-map-tab flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo px-5 text-sm font-semibold text-white transition hover:bg-indigoDark" type="button"><i data-lucide="earth" class="h-4 w-4"></i>Открыть карту паспорта</button>
          </aside>
        </div>`;

      document.querySelector(".open-map-tab")?.addEventListener("click", () => switchProfileTab("map"));
      document.querySelector(".open-matcher-from-profile")?.addEventListener("click", openMatcher);
      bindFactActions(document.getElementById("profileTabContent"));
    }

    function renderVisaLegendItem(status, label, count = null) {
      const palette = {
        home: "#002377",
        freedom: "#FFD966",
        idCard: "#1191E5",
        free: "#22B14C",
        voa: "#B5E61D",
        evisa: "#61C7A1",
        voaOrEvisa: "#79D343",
        required: "#C0C0C0",
        restricted: "#555555"
      };

      const descriptions = {
        home: "Домашняя страна",
        freedom: "Свобода проживания и доступа к рынку труда",
        idCard: "Поездка по внутренней ID-карте",
        free: "Без предварительной визы",
        voa: "Оформление по прибытии",
        evisa: "Предварительное онлайн-разрешение",
        voaOrEvisa: "Доступна по прибытии или онлайн",
        required: "Предварительная консульская виза",
        restricted: "Въезд запрещён или существенно ограничен"
      };

      return `
        <div class="flex items-start gap-3">
          <span class="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full" style="background:${palette[status]}"></span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-3">
              <p class="text-xs font-bold">${label}</p>
              ${Number.isFinite(count) ? `<span class="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-bold text-muted">${count}</span>` : ""}
            </div>
            <p class="mt-1 text-[11px] leading-4 text-muted">${descriptions[status]}</p>
          </div>
        </div>
      `;
    }

    function renderInteractiveMapTab(country) {
      const map = country.visaMap;
      const sourceArticle = map.sourceArticle || "#";
      const sourceMap = map.sourceMap || "#";
      const hasRestricted = Array.isArray(map.restricted) && map.restricted.length > 0;
      const legendRows = [
        ["home", "Home Country"],
        ["freedom", "Freedom of Movement"],
        ["idCard", "ID Card Travel"],
        ["free", "Visa Not Required"],
        ["voa", "Visa on Arrival"],
        ["evisa", "eVisa"],
        ["voaOrEvisa", "Visa on Arrival or eVisa"],
        ["required", "Visa Required"],
        ...(hasRestricted ? [["restricted", "Admission Refused / Restricted"]] : [])
      ];

      document.getElementById("profileTabContent").innerHTML = `
        <div class="grid gap-6 xl:grid-cols-[1fr_270px]">
          <section class="relative overflow-hidden rounded-[24px] border border-line bg-paper shadow-card">
            <div class="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-2xl">${country.flag}</span>
                  <p class="font-display text-xl font-extrabold">Паспорт ${country.name}</p>
                </div>
                <p class="mt-2 text-xs leading-5 text-muted">
                  Цветовые категории извлечены из актуальной SVG-карты Wikipedia / Wikimedia Commons и отрисованы в едином интерфейсе сайта.
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded-full border border-emerald/20 bg-emeraldSoft px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-emerald">
                  SVG → ISO → jsVectorMap
                </span>
                <span class="inline-flex items-center gap-2 text-xs font-semibold text-muted">
                  <i data-lucide="move" class="h-4 w-4"></i>
                  Перетаскивание и масштаб
                </span>
              </div>
            </div>

            <div class="relative min-h-[390px] bg-canvas p-3 sm:p-5">
              <div id="countryVisaMap" aria-label="Визовая карта паспорта ${country.name}"></div>

              <div id="profileMapLoading" class="absolute inset-5 grid place-items-center rounded-2xl border border-dashed border-line bg-paper/90">
                <div class="text-center">
                  <span class="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-indigoSoft text-indigo">
                    <i data-lucide="loader-circle" class="h-5 w-5 animate-spin"></i>
                  </span>
                  <p class="mt-4 text-sm font-bold">Строим интерактивную карту</p>
                  <p class="mt-2 text-xs text-muted">Подготавливаем ISO-коды и цветовые категории.</p>
                </div>
              </div>

              <div id="profileMapFallback" class="absolute inset-5 hidden place-items-center rounded-2xl border border-dashed border-line bg-paper/95 p-6 text-center">
                <div>
                  <span class="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-indigoSoft text-indigo">
                    <i data-lucide="map-off" class="h-5 w-5"></i>
                  </span>
                  <p class="mt-4 text-sm font-bold">Карта не загрузилась</p>
                  <p class="mt-2 max-w-sm text-xs leading-5 text-muted">Проверьте интернет-соединение и повторите загрузку.</p>
                  <button id="retryProfileMap" class="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-xs font-bold text-white" type="button">
                    <i data-lucide="refresh-cw" class="h-4 w-4"></i>
                    Повторить
                  </button>
                </div>
              </div>
            </div>
          </section>

          <aside class="rounded-[24px] border border-line bg-paper p-5 shadow-card sm:p-6">
            <p class="text-xs font-extrabold uppercase tracking-[0.16em] text-muted">Легенда</p>
            <div class="mt-5 space-y-4">
              ${legendRows.map(([status, label]) => renderVisaLegendItem(status, label, (map[status] || []).length)).join("")}
            </div>

            <div class="mt-7 rounded-xl border border-amber/20 bg-amberSoft p-4">
              <div class="flex gap-2.5">
                <i data-lucide="info" class="mt-0.5 h-4 w-4 shrink-0 text-amber"></i>
                <div>
                  <p class="text-[11px] leading-5 text-amber">
                    Wikipedia используется как источник категорий, а не как готовая картинка. Островные государства и Карибы показаны отдельными интерактивными маркерами.
                  </p>
                  <div class="mt-3 rounded-lg border border-amber/20 bg-paper/55 p-3 text-[10px] leading-5 text-muted">
                    <p><strong class="text-ink">Сверка SVG:</strong> ${map.recognizedCountries || 0} из ${map.detectedIsoCountries || map.recognizedCountries || 0} ISO-регионов.</p>
                    <p class="mt-1"><strong class="text-ink">Не распознано:</strong> ${(map.unclassifiedCodes || []).length}; низкая уверенность: ${(map.uncertainCodes || []).length}.</p>
                    ${map.sourceTimestamp ? `<p class="mt-1"><strong class="text-ink">Версия файла:</strong> ${new Date(map.sourceTimestamp).toLocaleDateString("ru-RU")}</p>` : ""}
                  </div>
                  <div class="mt-3 flex flex-col gap-2">
                    <a class="inline-flex items-center gap-1.5 text-[11px] font-bold underline underline-offset-4" href="${sourceArticle}" target="_blank" rel="noreferrer">
                      <i data-lucide="external-link" class="h-3.5 w-3.5"></i>
                      Статья Wikipedia
                    </a>
                    <a class="inline-flex items-center gap-1.5 text-[11px] font-bold underline underline-offset-4" href="${sourceMap}" target="_blank" rel="noreferrer">
                      <i data-lucide="image" class="h-3.5 w-3.5"></i>
                      Исходная SVG-карта
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      `;

      document.getElementById("retryProfileMap")?.addEventListener("click", () => renderProfileMap(country, true));
      lucide.createIcons();
      void renderProfileMap(country);
    }

    function renderMapTab(country) {
      if (!country.visaMap?.generatedFromWikipediaSvg) {
        renderWikipediaVectorMapLoader(country);
        return;
      }

      renderInteractiveMapTab(country);
    }


    const wikipediaVisaMapCache = new Map();
    const wikipediaVisaArticleOverrides = {
      NC: "Visa requirements for French citizens"
    };

    const wikipediaVisaDataCache = new Map();

    function renderWikipediaVectorMapLoader(country) {
      destroyProfileMap();

      document.getElementById("profileTabContent").innerHTML = `
        <div class="grid gap-6 xl:grid-cols-[1fr_270px]">
          <section class="relative overflow-hidden rounded-[24px] border border-line bg-paper shadow-card">
            <div class="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-2xl">${country.flag}</span>
                  <p class="font-display text-xl font-extrabold">Паспорт ${country.name}</p>
                </div>
                <p class="mt-2 text-xs leading-5 text-muted">
                  Получаем актуальную SVG-карту Wikipedia, извлекаем цвета и ISO-коды, затем строим собственную интерактивную карту.
                </p>
              </div>
              <span class="rounded-full border border-indigo/20 bg-indigoSoft px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-indigo">
                Wikipedia data pipeline
              </span>
            </div>

            <div class="relative min-h-[520px] bg-canvas p-4 sm:p-6">
              <div id="wikipediaVectorLoading" class="grid min-h-[470px] place-items-center rounded-2xl border border-dashed border-line bg-paper/80">
                <div class="max-w-md text-center">
                  <span class="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-indigoSoft text-indigo">
                    <i data-lucide="loader-circle" class="h-5 w-5 animate-spin"></i>
                  </span>
                  <p class="mt-4 text-sm font-bold">Собираем интерактивную карту</p>
                  <p id="wikipediaVectorLoadingText" class="mt-2 text-xs leading-5 text-muted">
                    Ищем статью и исходный SVG-файл визовых требований.
                  </p>
                  <div class="mx-auto mt-5 h-1.5 max-w-xs overflow-hidden rounded-full bg-line">
                    <div id="wikipediaVectorProgress" class="h-full w-[18%] rounded-full bg-indigo transition-[width] duration-500"></div>
                  </div>
                </div>
              </div>

              <div id="wikipediaVectorFallback" class="hidden min-h-[470px] place-items-center rounded-2xl border border-dashed border-line bg-paper/90 p-6 text-center">
                <div>
                  <span class="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-indigoSoft text-indigo">
                    <i data-lucide="map-off" class="h-5 w-5"></i>
                  </span>
                  <p class="mt-4 text-sm font-bold">Не удалось преобразовать SVG-карту</p>
                  <p id="wikipediaVectorErrorText" class="mt-2 max-w-md text-xs leading-5 text-muted">
                    Повторите загрузку. Исходная картинка паспорта или карта Wikipedia на странице не показывается.
                  </p>
                  <button id="retryWikipediaVectorMap" class="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-xs font-bold text-white" type="button">
                    <i data-lucide="refresh-cw" class="h-4 w-4"></i>
                    Повторить
                  </button>
                </div>
              </div>
            </div>
          </section>

          <aside class="space-y-5">
            <article class="rounded-[24px] border border-line bg-paper p-6 shadow-card">
              <span class="grid h-11 w-11 place-items-center rounded-xl bg-indigoSoft text-indigo">
                <i data-lucide="workflow" class="h-5 w-5"></i>
              </span>
              <h4 class="mt-5 font-display text-xl font-bold">Как это работает</h4>
              <ol class="mt-4 space-y-4 text-sm leading-6 text-muted">
                <li class="flex gap-3"><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-canvas text-[10px] font-bold">1</span><span>Находим статью Visa requirements for … citizens.</span></li>
                <li class="flex gap-3"><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-canvas text-[10px] font-bold">2</span><span>Получаем оригинальный SVG-файл с Wikimedia Commons.</span></li>
                <li class="flex gap-3"><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-canvas text-[10px] font-bold">3</span><span>Читаем цвета каждого ISO-региона и переводим их в визовые категории.</span></li>
                <li class="flex gap-3"><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-canvas text-[10px] font-bold">4</span><span>Рисуем единый современный jsVectorMap с tooltip и масштабом.</span></li>
              </ol>
            </article>

            <article class="rounded-[24px] border border-amber/20 bg-amberSoft p-5">
              <p class="text-xs font-extrabold uppercase tracking-[0.14em] text-amber">Без копирования интерфейса</p>
              <p class="mt-3 text-xs leading-6 text-amber">
                На странице не отображается исходная картинка Wikipedia. Используются только извлечённые данные категорий.
              </p>
            </article>
          </aside>
        </div>
      `;

      document.getElementById("retryWikipediaVectorMap")?.addEventListener("click", () => {
        wikipediaVisaMapCache.delete(country.id);
        wikipediaVisaDataCache.delete(country.id);
        void loadWikipediaVectorVisaData(country, true);
      });

      lucide.createIcons();
      void loadWikipediaVectorVisaData(country);
    }

    function normalizeWikiText(value = "") {
      return String(value)
        .replace(/^File:/i, "")
        .replace(/[_–—-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
    }

    function scoreVisaArticle(result, country) {
      const title = normalizeWikiText(result?.title);
      const snippet = normalizeWikiText(result?.snippet);
      const englishName = normalizeWikiText(country.englishName || country.name);
      let score = 0;

      if (/^visa requirements for .+ citizens$/.test(title)) score += 200;
      else if (/^visa requirements for .+ passport holders$/.test(title)) score += 180;
      else if (title.includes("visa requirements")) score += 100;

      if (englishName && (title.includes(englishName) || snippet.includes(englishName))) score += 45;
      if (snippet.includes("citizens of " + englishName)) score += 35;
      if (title.includes("visa policy")) score -= 250;

      return score;
    }

    function scoreVisaMapFile(fileTitle, articleTitle) {
      const title = normalizeWikiText(fileTitle);
      const article = normalizeWikiText(articleTitle);
      const nationality = article
        .replace(/^visa requirements for /, "")
        .replace(/ citizens$/, "")
        .replace(/ passport holders$/, "")
        .trim();

      let score = 0;

      if (/visa.*requirements|requirements.*visa/.test(title)) score += 220;
      if (title.includes("citizens") || title.includes("passport holders")) score += 45;
      if (title.includes(" map")) score += 35;
      if (title.endsWith(".svg")) score += 45;
      else if (title.endsWith(".png")) score += 25;

      if (nationality && title.includes(nationality)) score += 70;

      const articleStem = article
        .replace(/\.(svg|png|jpg|jpeg|webp)$/i, "")
        .trim();
      const titleStem = title
        .replace(/\.(svg|png|jpg|jpeg|webp)$/i, "")
        .trim();

      if (titleStem === articleStem) score += 100;

      if (/visa policy/.test(title)) score -= 180;
      if (!/visa.*requirements|requirements.*visa/.test(title) && /(passport|cover|biometric|identity card|flag|coat of arms|stamp)/.test(title)) score -= 400;
      if (/(new cover|passport cover|biometric passport|specimen passport)/.test(title)) score -= 450;
      if (!/\.(svg|png|jpg|jpeg|webp)$/i.test(title)) score -= 100;

      return score;
    }

    async function fetchJson(url) {
      const response = await fetch(url, {
        mode: "cors",
        credentials: "omit",
        headers: { "Accept": "application/json" }
      });

      if (!response.ok) {
        throw new Error(`MediaWiki API returned ${response.status}`);
      }

      return response.json();
    }

    async function findWikipediaVisaArticle(country) {
      const overrideTitle = wikipediaVisaArticleOverrides[country.catalogIso || country.iso || ""];
      if (overrideTitle) return overrideTitle;

      const queryText = `Visa requirements ${country.englishName || country.name} citizens`;
      const apiUrl =
        `https://en.wikipedia.org/w/api.php?action=query&list=search` +
        `&srsearch=${encodeURIComponent(queryText)}` +
        `&srnamespace=0&srlimit=12&format=json&origin=*`;

      const payload = await fetchJson(apiUrl);
      const results = payload.query?.search || [];

      const ranked = results
        .map(result => ({ result, score: scoreVisaArticle(result, country) }))
        .sort((a, b) => b.score - a.score);

      const best = ranked[0];

      if (!best || best.score < 100) {
        throw new Error("Не найдена подходящая статья о визовых требованиях");
      }

      return best.result.title;
    }

    async function getArticleImageTitles(articleTitle) {
      const apiUrl =
        `https://en.wikipedia.org/w/api.php?action=query&prop=images` +
        `&titles=${encodeURIComponent(articleTitle)}` +
        `&imlimit=500&format=json&origin=*`;

      const payload = await fetchJson(apiUrl);
      const page = Object.values(payload.query?.pages || {})[0];
      return (page?.images || []).map(item => item.title).filter(Boolean);
    }

    async function searchCommonsMapFiles(articleTitle) {
      const apiUrl =
        `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
        `&gsrsearch=${encodeURIComponent(articleTitle)}` +
        `&gsrnamespace=6&gsrlimit=30` +
        `&prop=imageinfo&iiprop=url%7Cmime%7Ctimestamp%7Csha1&iiurlwidth=2200` +
        `&format=json&origin=*`;

      const payload = await fetchJson(apiUrl);
      return Object.values(payload.query?.pages || {}).map(page => ({
        title: page.title,
        imageinfo: page.imageinfo?.[0] || null
      }));
    }

    async function getCommonsImageInfo(fileTitle) {
      const apiUrl =
        `https://commons.wikimedia.org/w/api.php?action=query` +
        `&titles=${encodeURIComponent(fileTitle)}` +
        `&prop=imageinfo&iiprop=url%7Cmime%7Ctimestamp%7Csha1&iiurlwidth=2200` +
        `&format=json&origin=*`;

      const payload = await fetchJson(apiUrl);
      const page = Object.values(payload.query?.pages || {})[0];
      return page?.imageinfo?.[0] || null;
    }

    async function resolveWikipediaVisaMap(country) {
      if (wikipediaVisaMapCache.has(country.id)) {
        return wikipediaVisaMapCache.get(country.id);
      }

      const articleTitle = await findWikipediaVisaArticle(country);
      const articleUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(articleTitle.replace(/ /g, "_"))}`;
      const embeddedFiles = await getArticleImageTitles(articleTitle);

      const rankedEmbedded = embeddedFiles
        .map(title => ({ title, score: scoreVisaMapFile(title, articleTitle) }))
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score);

      let fileTitle = rankedEmbedded[0]?.title || null;
      let imageInfo = fileTitle ? await getCommonsImageInfo(fileTitle) : null;

      if (!imageInfo?.thumburl && !imageInfo?.url) {
        const commonsCandidates = await searchCommonsMapFiles(articleTitle);
        const rankedCommons = commonsCandidates
          .map(item => ({
            ...item,
            score: scoreVisaMapFile(item.title, articleTitle)
          }))
          .filter(item => item.score > 0 && (item.imageinfo?.thumburl || item.imageinfo?.url))
          .sort((a, b) => b.score - a.score);

        const bestCommons = rankedCommons[0];
        fileTitle = bestCommons?.title || null;
        imageInfo = bestCommons?.imageinfo || null;
      }

      if (!fileTitle || (!imageInfo?.thumburl && !imageInfo?.url)) {
        throw new Error("В визовой статье не найден файл карты");
      }

      const resolved = {
        articleTitle,
        articleUrl,
        fileTitle,
        imageUrl: imageInfo.thumburl || imageInfo.url,
        originalUrl: imageInfo.url,
        filePageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle.replace(/ /g, "_"))}`,
        sourceTimestamp: imageInfo.timestamp || null,
        sourceSha1: imageInfo.sha1 || null
      };

      wikipediaVisaMapCache.set(country.id, resolved);
      return resolved;
    }

    const canonicalVisaColorAliases = {
      home: ["#002377", "#003399", "#183B66", "#143D73"],
      freedom: ["#FFD966", "#FFCC33", "#F4C542", "#EFC75E"],
      idCard: ["#1191E5", "#0099DD", "#1D9BF0", "#2B8FD5"],
      free: ["#22B14C", "#16B364", "#1EB980", "#24A957"],
      voa: ["#B5E61D", "#A8D933", "#8FD14F", "#9BCD32"],
      evisa: ["#73D0AA", "#61C7A1", "#16B8B1", "#6FCDB1", "#63C7A5"],
      voaOrEvisa: ["#79D343", "#72C94A", "#6DBE45", "#7BCB45"],
      required: ["#C0C0C0", "#B8BEC8", "#BDBDBD", "#C7CBD1"],
      restricted: ["#555555", "#4D4D4D", "#333333", "#000000"]
    };

    function setWikipediaVectorProgress(percent, text) {
      const bar = document.getElementById("wikipediaVectorProgress");
      const label = document.getElementById("wikipediaVectorLoadingText");
      if (bar) bar.style.width = `${Math.max(0, Math.min(100, percent))}%`;
      if (label && text) label.textContent = text;
    }

    function parseCssDeclarations(value = "") {
      const result = {};
      String(value).split(";").forEach(part => {
        const separatorIndex = part.indexOf(":");
        if (separatorIndex === -1) return;
        const key = part.slice(0, separatorIndex).trim().toLowerCase();
        const val = part.slice(separatorIndex + 1).trim();
        if (key) result[key] = val;
      });
      return result;
    }

    function buildSvgClassStyleMap(svgDocument) {
      const classMap = new Map();
      const styleText = [...svgDocument.querySelectorAll("style")]
        .map(node => node.textContent || "")
        .join("\n")
        .replace(/\/\*[\s\S]*?\*\//g, "");

      const rulePattern = /([^{}]+)\{([^{}]*)\}/g;
      let match;
      let order = 0;

      while ((match = rulePattern.exec(styleText))) {
        const selectors = match[1].split(",").map(value => value.trim());
        const declarations = parseCssDeclarations(match[2]);

        selectors.forEach(selector => {
          const classMatch = selector.match(/^\.([A-Za-z0-9_-]+)$/);
          if (!classMatch) return;
          classMap.set(classMatch[1], { ...declarations, __order: order });
        });

        order += 1;
      }

      return classMap;
    }

    function normalizeCssColor(value) {
      if (!value) return null;
      const color = String(value).trim().toUpperCase();

      if (color === "NONE" || color === "TRANSPARENT" || color.startsWith("URL(")) return null;

      if (/^#[0-9A-F]{3}$/.test(color)) {
        return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`;
      }

      if (/^#[0-9A-F]{6}$/.test(color)) return color;

      const rgbMatch = color.match(/^RGBA?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/);
      if (rgbMatch) {
        const toHex = component => Math.max(0, Math.min(255, Math.round(Number(component))))
          .toString(16)
          .padStart(2, "0")
          .toUpperCase();
        return `#${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`;
      }

      const named = {
        BLACK: "#000000",
        WHITE: "#FFFFFF",
        GRAY: "#808080",
        GREY: "#808080",
        SILVER: "#C0C0C0"
      };

      return named[color] || null;
    }

    function getSvgElementFill(element, classStyleMap) {
      let current = element;

      while (current && current.nodeType === 1) {
        const inlineStyle = parseCssDeclarations(current.getAttribute("style") || "");
        let fill = inlineStyle.fill || current.getAttribute("fill");
        let opacity = inlineStyle["fill-opacity"] || current.getAttribute("fill-opacity");

        if (!fill) {
          const classes = (current.getAttribute("class") || "").split(/\s+/).filter(Boolean);
          const matchingRules = classes
            .map(className => classStyleMap.get(className))
            .filter(Boolean)
            .sort((first, second) => (first.__order || 0) - (second.__order || 0));

          matchingRules.forEach(classRules => {
            if (classRules.fill) fill = classRules.fill;
            if (classRules["fill-opacity"] != null) opacity = classRules["fill-opacity"];
          });
        }

        if (opacity != null) {
          const parsedOpacity = Number.parseFloat(opacity);
          if (Number.isFinite(parsedOpacity) && parsedOpacity <= 0.01) return null;
        }

        const normalizedFill = normalizeCssColor(fill);
        if (normalizedFill) return normalizedFill;

        current = current.parentElement;
      }

      return null;
    }

    function hexToRgb(color) {
      const normalized = normalizeCssColor(color);
      if (!normalized) return null;
      return [
        Number.parseInt(normalized.slice(1, 3), 16),
        Number.parseInt(normalized.slice(3, 5), 16),
        Number.parseInt(normalized.slice(5, 7), 16)
      ];
    }

    function colorDistance(first, second) {
      return Math.sqrt(
        ((first[0] - second[0]) ** 2) +
        ((first[1] - second[1]) ** 2) +
        ((first[2] - second[2]) ** 2)
      );
    }

    const canonicalVisaColorEntries = Object.entries(canonicalVisaColorAliases)
      .flatMap(([status, colors]) => colors.map(color => ({
        status,
        rgb: hexToRgb(color)
      })))
      .filter(entry => entry.rgb);

    function classifyWikipediaVisaColor(color) {
      const rgb = hexToRgb(color);
      if (!rgb) return null;

      let best = null;

      canonicalVisaColorEntries.forEach(entry => {
        const distance = colorDistance(rgb, entry.rgb);
        if (!best || distance < best.distance) {
          best = { status: entry.status, distance };
        }
      });

      return best?.status || null;
    }

    function getSvgShapeWeight(element) {
      const tag = element.tagName?.toLowerCase();

      if (tag === "path") {
        return Math.max(1, Math.min(2000, (element.getAttribute("d") || "").length / 40));
      }

      if (tag === "polygon" || tag === "polyline") {
        return Math.max(1, Math.min(600, (element.getAttribute("points") || "").length / 20));
      }

      const width = Number.parseFloat(element.getAttribute("width") || "0");
      const height = Number.parseFloat(element.getAttribute("height") || "0");
      if (width > 0 && height > 0) return Math.min(1000, Math.sqrt(width * height));

      return 1;
    }

    function extractCountryFillFromSvgRoot(countryRoot, classStyleMap) {
      const shapeSelector = "path, polygon, polyline, rect, circle, ellipse";
      const rootTag = countryRoot.tagName?.toLowerCase();

      if (["path", "polygon", "polyline", "rect", "circle", "ellipse"].includes(rootTag)) {
        const rootFill = getSvgElementFill(countryRoot, classStyleMap);
        if (rootFill && rootFill !== "#FFFFFF") return rootFill;
      }

      const colorWeights = new Map();

      countryRoot.querySelectorAll(shapeSelector).forEach(shape => {
        const fill = getSvgElementFill(shape, classStyleMap);
        if (!fill || fill === "#FFFFFF") return;
        colorWeights.set(fill, (colorWeights.get(fill) || 0) + getSvgShapeWeight(shape));
      });

      return [...colorWeights.entries()]
        .sort((first, second) => second[1] - first[1])[0]?.[0] || null;
    }

    const ISO_ALPHA2_CODES = new Set([
      "AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ",
      "BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ",
      "CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ",
      "DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR",
      "GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY",
      "HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP",
      "KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY",
      "MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ",
      "NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY",
      "QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ",
      "TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ",
      "VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW","XK"
    ]);

    function extractIsoCodeFromSvgId(rawId = "") {
      const normalized = String(rawId).trim().toUpperCase();
      if (ISO_ALPHA2_CODES.has(normalized)) return normalized;

      const separated = normalized.match(/^([A-Z]{2})(?:[-_:].+)$/);
      if (separated && ISO_ALPHA2_CODES.has(separated[1])) return separated[1];

      const suffix = normalized.match(/(?:^|[-_:])([A-Z]{2})$/);
      if (suffix && ISO_ALPHA2_CODES.has(suffix[1])) return suffix[1];

      return null;
    }

    function collectSvgCountryRoots(svgDocument) {
      const rootsByCode = new Map();

      svgDocument.querySelectorAll("[id]").forEach(element => {
        const code = extractIsoCodeFromSvgId(element.getAttribute("id"));
        if (!code) return;
        if (!rootsByCode.has(code)) rootsByCode.set(code, []);
        rootsByCode.get(code).push(element);
      });

      rootsByCode.forEach((roots, code) => {
        const topLevelRoots = roots.filter(
          root => !roots.some(other => other !== root && other.contains(root))
        );
        rootsByCode.set(code, topLevelRoots.length ? topLevelRoots : roots);
      });

      return rootsByCode;
    }

    function classifyWikipediaVisaColorDetailed(color) {
      const rgb = hexToRgb(color);
      if (!rgb) return null;

      let best = null;

      canonicalVisaColorEntries.forEach(entry => {
        const distance = colorDistance(rgb, entry.rgb);
        if (!best || distance < best.distance) {
          best = { status: entry.status, distance };
        }
      });

      return best;
    }

    function parseWikipediaSvgVisaMap(svgText, country, resolved) {
      const parser = new DOMParser();
      const svgDocument = parser.parseFromString(svgText, "image/svg+xml");

      if (svgDocument.querySelector("parsererror")) {
        throw new Error("Wikimedia SVG не удалось разобрать");
      }

      const classStyleMap = buildSvgClassStyleMap(svgDocument);
      const groups = {
        home: [],
        freedom: [],
        idCard: [],
        free: [],
        voa: [],
        evisa: [],
        voaOrEvisa: [],
        required: [],
        restricted: []
      };

      const rootsByCode = collectSvgCountryRoots(svgDocument);
      const codeStatus = {};
      const unclassifiedCodes = [];
      const uncertainCodes = [];

      rootsByCode.forEach((countryRoots, code) => {
        const votes = new Map();
        const distances = new Map();

        countryRoots.forEach(root => {
          const fill = extractCountryFillFromSvgRoot(root, classStyleMap);
          const classification = classifyWikipediaVisaColorDetailed(fill);
          if (!classification || !groups[classification.status]) return;

          votes.set(
            classification.status,
            (votes.get(classification.status) || 0) + Math.max(1, getSvgShapeWeight(root))
          );
          distances.set(
            classification.status,
            Math.min(distances.get(classification.status) ?? Infinity, classification.distance)
          );
        });

        const status = [...votes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

        if (!status) {
          unclassifiedCodes.push(code);
          return;
        }

        codeStatus[code] = status;
        groups[status].push(code);

        if ((distances.get(status) ?? 0) > 82) {
          uncertainCodes.push(code);
        }
      });

      const homeCode = String(country.catalogIso || country.iso || "").toUpperCase();

      if (homeCode) {
        Object.values(groups).forEach(codes => {
          let index = codes.indexOf(homeCode);
          while (index !== -1) {
            codes.splice(index, 1);
            index = codes.indexOf(homeCode);
          }
        });

        groups.home.push(homeCode);
        codeStatus[homeCode] = "home";
      }

      Object.keys(groups).forEach(status => {
        groups[status] = [...new Set(groups[status])].sort();
      });

      const recognizedCountries = Object.values(groups)
        .reduce((sum, codes) => sum + codes.length, 0);
      const detectedIsoCountries = rootsByCode.size;

      if (recognizedCountries < 40) {
        throw new Error(`Из SVG удалось распознать только ${recognizedCountries} ISO-регионов`);
      }

      return {
        ...groups,
        details: {},
        codeStatus,
        sourceArticle: resolved.articleUrl,
        sourceMap: resolved.filePageUrl,
        sourceOriginal: resolved.originalUrl,
        sourceFileTitle: resolved.fileTitle,
        sourceTimestamp: resolved.sourceTimestamp || null,
        sourceSha1: resolved.sourceSha1 || null,
        generatedFromWikipediaSvg: true,
        recognizedCountries,
        detectedIsoCountries,
        unclassifiedCodes: [...new Set(unclassifiedCodes)].sort(),
        uncertainCodes: [...new Set(uncertainCodes)].sort(),
        sourceParity: detectedIsoCountries
          ? recognizedCountries / detectedIsoCountries
          : 0
      };
    }

    async function fetchWikipediaSvgText(url) {
      const response = await fetch(url, {
        mode: "cors",
        credentials: "omit",
        headers: {
          "Accept": "image/svg+xml,text/xml,application/xml;q=0.9,*/*;q=0.5"
        }
      });

      if (!response.ok) {
        throw new Error(`Wikimedia SVG returned ${response.status}`);
      }

      const contentType = response.headers.get("content-type") || "";
      const text = await response.text();

      if (!contentType.includes("svg") && !text.includes("<svg")) {
        throw new Error("Источник не вернул SVG-карту");
      }

      return text;
    }

    async function resolveWikipediaVisaData(country, forceReload = false) {
      if (!forceReload && wikipediaVisaDataCache.has(country.id)) {
        return wikipediaVisaDataCache.get(country.id);
      }

      setWikipediaVectorProgress(22, "Ищем подходящую визовую статью и SVG-файл.");
      const resolved = await resolveWikipediaVisaMap(country);

      if (!resolved.originalUrl || !/\.svg(?:\?|$)/i.test(resolved.originalUrl)) {
        throw new Error("Для этой страны найдено растровое изображение вместо SVG-карты");
      }

      setWikipediaVectorProgress(48, "Загружаем оригинальный SVG с Wikimedia Commons.");
      const svgText = await fetchWikipediaSvgText(resolved.originalUrl);

      setWikipediaVectorProgress(74, "Извлекаем ISO-коды и сопоставляем цвета с визовыми категориями.");
      const visaMap = parseWikipediaSvgVisaMap(svgText, country, resolved);

      wikipediaVisaDataCache.set(country.id, visaMap);
      return visaMap;
    }

    async function loadWikipediaVectorVisaData(country, forceReload = false) {
      const token = ++profileMapRenderToken;
      const fallback = document.getElementById("wikipediaVectorFallback");
      const loading = document.getElementById("wikipediaVectorLoading");
      const errorText = document.getElementById("wikipediaVectorErrorText");
      const previousMap = country.visaMap;

      loading?.classList.remove("hidden");
      loading?.classList.add("grid");
      fallback?.classList.add("hidden");
      fallback?.classList.remove("grid");
      setWikipediaVectorProgress(12, "Ищем статью и исходный SVG-файл визовых требований.");

      try {
        const visaMap = await resolveWikipediaVisaData(country, forceReload);

        if (
          token !== profileMapRenderToken ||
          activeProfileCountryId !== country.id ||
          activeProfileTab !== "map"
        ) {
          return;
        }

        setWikipediaVectorProgress(100, `Распознано ${visaMap.recognizedCountries} ISO-регионов. Строим карту.`);
        country.visaMap = visaMap;

        window.setTimeout(() => {
          if (
            activeProfileCountryId === country.id &&
            activeProfileTab === "map"
          ) {
            renderInteractiveMapTab(country);
          }
        }, 180);
      } catch (error) {
        if (token !== profileMapRenderToken) return;

        console.warn("Wikipedia SVG → jsVectorMap error", error);

        if (previousMap && previousMap.home && previousMap.free) {
          country.visaMap = {
            ...previousMap,
            generatedFromWikipediaSvg: true,
            sourceArticle: previousMap.sourceArticle || "#",
            sourceMap: previousMap.sourceMap || "#"
          };
          showToast("Не удалось обновить SVG. Показана последняя встроенная версия карты.");
          renderInteractiveMapTab(country);
          return;
        }

        if (errorText) errorText.textContent = error?.message || "Неизвестная ошибка обработки SVG-карты.";
        loading?.classList.add("hidden");
        loading?.classList.remove("grid");
        fallback?.classList.remove("hidden");
        fallback?.classList.add("grid");
        lucide.createIcons();
      }
    }

    function renderLegalizationTab(country) {
      const confidence = getRealityConfidenceMeta(country.reality.confidence);
      const status = getRealityStatusMeta(country.reality.status);
      document.getElementById("profileTabContent").innerHTML = `
        <div class="grid gap-6 xl:grid-cols-[1fr_340px]">
          <section class="roadmap-shell rounded-[24px] border border-line bg-paper p-5 shadow-card sm:p-8">
            <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p class="profile-kicker">Практический маршрут</p>
                <h3 class="profile-heading text-balance">Реальный путь до паспорта в ${country.name}</h3>
                <p class="profile-lead text-pretty">Считаем не формальный ценз в законе, а весь маршрут: первый засчитываемый статус, обязательное проживание, административную очередь, решение, присягу и выпуск документов.</p>
              </div>
              <div class="flex flex-wrap gap-2">
                <span class="rounded-full border px-3 py-1.5 text-[11px] font-bold ${confidence.classes}">${confidence.label}</span>
                <span class="rounded-full px-3 py-1.5 text-[11px] font-bold ${status.classes}">${status.label}</span>
              </div>
            </div>

            <div class="mt-8 space-y-4">
              ${country.realityRoadmap.map((step, index) => `<article class="roadmap-card ${index === country.realityRoadmap.length - 1 ? "is-final" : ""} grid gap-4 rounded-2xl border border-line p-5 sm:grid-cols-[54px_1fr_auto] sm:items-start"><span class="roadmap-index ${index === country.realityRoadmap.length - 1 ? "is-final" : ""}">${String(index + 1).padStart(2, "0")}</span><div><p class="roadmap-title">${step.stage}</p><p class="roadmap-copy text-pretty">${step.text}</p></div><span class="roadmap-time">${step.time}</span></article>`).join("")}
            </div>

            <div class="roadmap-summary mt-7 rounded-2xl border border-indigo/20 p-6 sm:p-7">
              <p class="profile-kicker">Итоговая оценка</p>
              <p class="mt-3 font-display text-4xl font-extrabold tracking-[-0.05em] text-ink">${country.reality.total}</p>
              <p class="mt-3 max-w-3xl text-sm leading-7 text-muted text-pretty">${country.reality.practice}</p>
            </div>
          </section>

          <aside class="space-y-5">
            <article class="rounded-[24px] border border-line bg-paper p-6 shadow-card">
              <span class="grid h-11 w-11 place-items-center rounded-xl bg-emeraldSoft text-emerald"><i data-lucide="files" class="h-5 w-5"></i></span>
              <h4 class="mt-5 font-display text-xl font-bold">Базовые документы</h4>
              <ul class="mt-5 divide-y divide-line">${country.documents.map((document, index) => `<li class="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-canvas text-[10px] font-bold text-muted">${index + 1}</span><span class="text-sm font-semibold">${document}</span></li>`).join("")}</ul>
            </article>

            <article class="rounded-[24px] border border-amber/20 bg-amberSoft p-6">
              <p class="text-xs font-extrabold uppercase tracking-[0.15em] text-amber">Риск для граждан РФ</p>
              <p class="mt-3 text-sm font-semibold leading-7">${country.reality.russian}</p>
            </article>

            <article class="rounded-[24px] border border-line bg-paper p-6 shadow-card">
              <p class="text-xs font-extrabold uppercase tracking-[0.15em] text-muted">Источники и проверка</p>
              <div class="mt-4 space-y-2">${getRealitySources(country).map(source => `<a class="flex items-center gap-2 rounded-xl border border-line bg-canvas px-3 py-3 text-xs font-bold text-muted transition hover:text-indigo" href="${source.url}" target="_blank" rel="noreferrer"><i data-lucide="${source.icon}" class="h-4 w-4"></i>${source.label}</a>`).join("")}</div>
              <p class="mt-4 text-[11px] leading-5 text-muted">Диапазон — аналитическая оценка, а не гарантия. Он обновляется при изменении закона или появлении достаточного числа свежих кейсов.</p>
            </article>
          </aside>
        </div>`;
      lucide.createIcons();
    }

    function renderLifeTab(country) {
      const costs = [
        ["Аренда", country.life.rent, "house"],
        [country.catalogData ? "Жизнь без аренды" : "Продукты", country.life.groceries, "shopping-basket"],
        ["Транспорт", country.life.transport, "bus-front"],
        ["Медицина", country.life.healthcare, "heart-pulse"]
      ];

      document.getElementById("profileTabContent").innerHTML = `
        <div class="grid gap-6 xl:grid-cols-[1fr_0.78fr]">
          <section class="rounded-[24px] border border-line bg-paper p-5 shadow-card sm:p-8">
            <p class="profile-kicker">Налоги и стоимость жизни</p>
            <h3 class="mt-3 font-display text-3xl font-extrabold tracking-[-0.04em]">Налоги и жизнь в ${country.name}</h3>
            <div class="mt-8 grid gap-3 sm:grid-cols-2">${costs.map(([label, value, icon]) => `<article class="rounded-2xl border border-line bg-canvas p-5"><div class="flex items-center gap-2 text-muted"><i data-lucide="${icon}" class="h-4 w-4"></i><span class="text-[10px] font-extrabold uppercase tracking-[0.14em]">${label}</span></div><p class="mt-3 font-display text-2xl font-extrabold">${value}</p><p class="mt-1 text-xs text-muted">Ориентир в месяц</p></article>`).join("")}</div>

            <div class="mt-6 rounded-2xl border border-line p-6"><div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"><div><p class="text-xs font-extrabold uppercase tracking-[0.15em] text-muted">Налоговый профиль</p><p class="mt-3 font-display text-2xl font-bold">${country.taxLevel}</p></div><span class="grid h-11 w-11 place-items-center rounded-xl bg-indigoSoft text-indigo"><i data-lucide="landmark" class="h-5 w-5"></i></span></div><p class="mt-5 text-sm leading-7 text-muted">${country.tax}</p></div>

            ${country.catalogData ? `<div class="mt-6 rounded-2xl border border-emerald/20 bg-emeraldSoft p-5"><p class="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald">Базовая оценка расходов</p><p class="mt-2 text-sm font-semibold">Жизнь ~${formatUsd(country.catalogData.livingCost)} без аренды, аренда от ${formatUsd(country.catalogData.rentFrom)}</p><p class="mt-2 text-xs leading-5 text-muted">Используйте значения только для первичного сравнения городов и сценариев переезда.</p></div>` : ""}

            <div class="mt-8">
              <div class="flex items-end justify-between gap-4">
                <div>
                  <p class="profile-kicker">Уровень города</p>
                  <h4 class="mt-2 font-display text-2xl font-extrabold">Где начинать жизнь</h4>
                </div>
                <span class="text-[11px] font-semibold text-muted">Относительный сценарный индекс</span>
              </div>
              <div class="mt-4 grid gap-3 md:grid-cols-3">${buildCityProfiles(country).map(city => `
                <article class="city-card p-5">
                  <div class="relative z-10">
                    <div class="flex items-center justify-between gap-3">
                      <p class="font-display text-lg font-bold">${city.name}</p>
                      <span class="rounded-full bg-paper px-2.5 py-1 text-[10px] font-bold text-muted">${city.indexLabel}</span>
                    </div>
                    <p class="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-muted">Месячный сценарий</p>
                    <p class="mt-1 font-display text-2xl font-extrabold">${formatUsd(city.monthly)}</p>
                    <p class="mt-3 text-xs leading-5 text-muted">${city.note}</p>
                  </div>
                </article>`).join("")}</div>
            </div>
          </section>

          <aside class="space-y-5">
            <article class="rounded-[24px] border border-line bg-paper p-6 shadow-card"><span class="grid h-11 w-11 place-items-center rounded-xl bg-emeraldSoft text-emerald"><i data-lucide="map-pin-house" class="h-5 w-5"></i></span><h4 class="mt-5 font-display text-xl font-bold">Где жить</h4><p class="mt-3 text-sm leading-7 text-muted">${country.life.cities}</p></article>
            <article class="rounded-[24px] border border-line bg-paper p-6 shadow-card"><span class="grid h-11 w-11 place-items-center rounded-xl bg-indigoSoft text-indigo"><i data-lucide="coffee" class="h-5 w-5"></i></span><h4 class="mt-5 font-display text-xl font-bold">Темп жизни</h4><p class="mt-3 text-sm leading-7 text-muted">${country.life.pace}</p></article>
            <article class="rounded-[24px] border border-amber/20 bg-amberSoft p-6"><p class="text-xs font-extrabold uppercase tracking-[0.15em] text-amber">Бюджетный ориентир</p><p class="mt-3 text-sm font-semibold leading-7">Цены зависят от города, сезона, состава семьи и курса валют. Каталожные цифры не являются персональным финансовым расчётом.</p></article>
          </aside>
        </div>`;
    }


    function parseMoneyNumbers(value) {
      const normalized = String(value || "").replace(/,/g, "");
      const values = [...normalized.matchAll(/\$?\s*(\d+(?:\.\d+)?)/g)]
        .map(match => Number(match[1]))
        .filter(Number.isFinite);
      return values;
    }

    function getMonthlyBudgetMidpoint(country) {
      if (country.catalogData?.livingCost) {
        return Number(country.catalogData.livingCost) + Number(country.catalogData.rentFrom || 0);
      }

      const values = parseMoneyNumbers(country.monthlyBudget);
      if (!values.length) return 1600;
      if (values.length === 1) return values[0];
      return Math.round((values[0] + values[1]) / 2);
    }

    function getRussiaRiskMeta(country) {
      const text = `${country.reality?.russian || ""} ${country.reality?.status || ""}`.toLowerCase();

      if (/замороз|запрет|непредсказ|существенно строже|высокий риск|не гарант/.test(text)) {
        return { level: "high", label: "Высокий риск", score: 78, classes: "bg-amberSoft text-amber border-amber/20" };
      }

      if (/огранич|сложн|провер|санкц|дольше|строг/.test(text)) {
        return { level: "medium", label: "Средний риск", score: 48, classes: "bg-indigoSoft text-indigo border-indigo/20" };
      }

      return { level: "low", label: "Ниже среднего", score: 24, classes: "bg-emeraldSoft text-emerald border-emerald/20" };
    }

    function scoreCountryForMatcher(country, profile = matcherAnswers) {
      let score = 30;
      const reasons = [];
      const budget = Number(profile.budget || 2500);
      const countryBudget = Number(country.budgetTier || getMonthlyBudgetMidpoint(country));

      if (countryBudget <= budget) {
        score += 24;
        reasons.push("вписывается в бюджет");
      } else if (countryBudget <= budget * 1.25) {
        score += 10;
        reasons.push("бюджет близок");
      } else {
        score -= 16;
      }

      if (profile.income === "all" || country.incomes?.includes(profile.income)) {
        score += 18;
        reasons.push("подходит источник дохода");
      } else {
        score -= 10;
      }

      const targetYears = Number(profile.targetYears || 99);
      if (Number.isFinite(country.reality?.sort) && country.reality.sort <= targetYears) {
        score += 18;
        reasons.push("срок подходит");
      } else if (Number.isFinite(country.reality?.sort) && country.reality.sort <= targetYears + 2) {
        score += 7;
      } else {
        score -= 12;
      }

      if (profile.family === "family" && country.tags?.some(tag => /family|сем/i.test(tag))) {
        score += 8;
        reasons.push("есть семейный маршрут");
      }

      const residenceText = `${country.warning || ""} ${country.reality?.practice || ""}`.toLowerCase();
      if (profile.presence === "flexible" && /непрерыв|без выезд|habitual|отсутств/.test(residenceText)) {
        score -= 18;
      } else if (profile.presence === "full") {
        score += 6;
      }

      const risk = getRussiaRiskMeta(country);
      const tolerance = profile.russianRisk || "medium";
      if (tolerance === "low" && risk.level === "high") score -= 24;
      if (tolerance === "low" && risk.level === "low") score += 8;
      if (tolerance === "medium" && risk.level !== "high") score += 5;

      score = Math.max(4, Math.min(98, Math.round(score)));
      if (!reasons.length) reasons.push("нужна ручная проверка маршрута");

      return { score, reasons, risk };
    }

    function renderCompactFitCard(country) {
      const profile = readStorage(PRODUCT_STORAGE.matcher, null);

      if (!profile) {
        return `
          <article class="rounded-[24px] border border-indigo/20 bg-indigoSoft p-6">
            <span class="grid h-11 w-11 place-items-center rounded-xl bg-paper text-indigo"><i data-lucide="sparkles" class="h-5 w-5"></i></span>
            <h4 class="mt-5 font-display text-xl font-bold">Подходит ли вам ${country.name}?</h4>
            <p class="mt-3 text-sm leading-6 text-muted">Ответьте на шесть коротких вопросов — сайт сравнит бюджет, источник дохода, срок и риск для граждан РФ.</p>
            <button class="open-matcher-from-profile mt-5 h-11 rounded-xl bg-indigo px-4 text-sm font-semibold text-white" type="button">Рассчитать совместимость</button>
          </article>`;
      }

      const match = scoreCountryForMatcher(country, profile);
      return `
        <article class="rounded-[24px] border border-indigo/20 bg-indigoSoft p-6">
          <div class="flex items-center gap-4">
            <div class="fit-ring" style="--fit-value:${match.score}"><span class="font-display text-lg font-extrabold">${match.score}%</span></div>
            <div>
              <p class="profile-kicker">Ваш сценарий</p>
              <h4 class="mt-1 font-display text-xl font-bold">Персональная совместимость</h4>
            </div>
          </div>
          <div class="mt-5 flex flex-wrap gap-2">${match.reasons.slice(0, 3).map(reason => `<span class="rounded-full border border-indigo/15 bg-paper px-3 py-1.5 text-[11px] font-bold text-indigo">${reason}</span>`).join("")}</div>
          <button class="open-matcher-from-profile mt-5 text-xs font-bold text-indigo underline underline-offset-4" type="button">Изменить ответы</button>
        </article>`;
    }

    function getCountryCases(countryId) {
      const allCases = readStorage(PRODUCT_STORAGE.cases, {});
      return Array.isArray(allCases[countryId]) ? allCases[countryId] : [];
    }

    function saveCountryCase(countryId, caseData) {
      const allCases = readStorage(PRODUCT_STORAGE.cases, {});
      const cases = Array.isArray(allCases[countryId]) ? allCases[countryId] : [];
      allCases[countryId] = [{ ...caseData, id: crypto.randomUUID?.() || String(Date.now()), createdAt: new Date().toISOString(), verification: "self-reported" }, ...cases];
      writeStorage(PRODUCT_STORAGE.cases, allCases);

      const snapshots = readStorage(PRODUCT_STORAGE.snapshots, {});
      const previousCount = Number(snapshots[countryId]?.cases || 0);
      const nextCount = allCases[countryId].length;

      if (previousCount !== nextCount) {
        const history = readStorage(PRODUCT_STORAGE.history, {});
        if (!Array.isArray(history[countryId])) history[countryId] = [];
        history[countryId].unshift({
          id: `${countryId}-cases-${Date.now()}`,
          factKey: "cases",
          label: FACT_LABELS.cases,
          oldValue: String(previousCount),
          newValue: String(nextCount),
          detectedAt: new Date().toISOString(),
          sourceUpdated: new Date().toLocaleDateString("ru-RU")
        });
        history[countryId] = history[countryId].slice(0, 60);
        writeStorage(PRODUCT_STORAGE.history, history);

        snapshots[countryId] = {
          ...(snapshots[countryId] || {}),
          cases: nextCount
        };
        writeStorage(PRODUCT_STORAGE.snapshots, snapshots);
        updateUpdatesBadge();
      }
    }

    function median(values) {
      const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
      if (!sorted.length) return null;
      const middle = Math.floor(sorted.length / 2);
      return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
    }

    function buildOfficeStats(cases) {
      const groups = new Map();

      cases.forEach(item => {
        const office = item.office || "Не указан";
        if (!groups.has(office)) groups.set(office, []);
        groups.get(office).push(item);
      });

      return [...groups.entries()].map(([office, entries]) => ({
        office,
        cases: entries.length,
        medianStatus: median(entries.map(item => Number(item.statusMonths))),
        medianTotal: median(entries.map(item => Number(item.totalMonths)))
      })).sort((a, b) => b.cases - a.cases);
    }

    function buildRefusalReasons(country, cases) {
      const reasons = [
        { title: "Неполный или противоречивый пакет", detail: "Справки, апостили, переводы и анкеты должны совпадать по датам и написанию данных." },
        { title: "Не подтверждён источник средств", detail: country.incomeLabel || "Ведомство может запросить происхождение денег и регулярность поступлений." },
        { title: "Нарушены сроки проживания", detail: /выезд|отсутств|непрерыв/i.test(country.warning || "") ? country.warning : "Длительные отсутствия могут прервать или не засчитать квалификационный период." },
        { title: "Основание перестало действовать", detail: "Работа, компания, учёба или семейная связь должны сохраняться на требуемом этапе." }
      ];

      const caseCounts = new Map();
      cases.forEach(item => {
        if (item.blocker && item.blocker !== "Нет") {
          caseCounts.set(item.blocker, (caseCounts.get(item.blocker) || 0) + 1);
        }
      });

      return { reasons, caseCounts };
    }

    function buildChangeLog(country) {
      const status = getRealityStatusMeta(country.reality.status);
      const changes = [{
        date: country.reality.updated || "Дата не указана",
        title: "Проверен полный путь до паспорта",
        detail: `Оценка: ${country.reality.total}. Статус практики: ${status.label}.`,
        tone: country.reality.status === "new-law" || String(country.reality.status).includes("changed") ? "warning" : "normal"
      }];

      if (country.reality.processing) {
        changes.push({
          date: "Текущая практика",
          title: "Уточнено ожидание после подачи",
          detail: country.reality.processing,
          tone: "normal"
        });
      }

      return changes;
    }

    function openCaseModal(countryId) {
      activeCaseCountryId = countryId;
      const country = getCountry(countryId);
      document.getElementById("caseModalTitle").textContent = `Добавить кейс — ${country?.name || ""}`;
      const modal = document.getElementById("caseModal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.classList.add("overflow-hidden");
      lucide.createIcons();
    }

    function closeCaseModal() {
      const modal = document.getElementById("caseModal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      if (
        document.getElementById("countryProfileModal").classList.contains("hidden") &&
        document.getElementById("matcherModal").classList.contains("hidden") &&
        document.getElementById("compareModal").classList.contains("hidden")
      ) {
        document.body.classList.remove("overflow-hidden");
      }
    }

    function renderPracticeTab(country) {
      const cases = getCountryCases(country.id);
      const verifiedCount = cases.filter(item => item.verification === "verified").length;
      const selfReportedCount = cases.length - verifiedCount;
      const statusMedian = median(cases.map(item => Number(item.statusMonths)));
      const totalMedian = median(cases.map(item => Number(item.totalMonths)));
      const offices = buildOfficeStats(cases);
      const refusal = buildRefusalReasons(country, cases);
      const risk = getRussiaRiskMeta(country);
      const confidence = getRealityConfidenceMeta(country.reality.confidence);
      const changes = buildChangeLog(country);

      document.getElementById("profileTabContent").innerHTML = `
        <div class="space-y-6">
          <section class="suite-card p-5 sm:p-8">
            <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="profile-kicker">Практика, а не рекламный минимум</p>
                <h3 class="profile-heading text-balance">Что реально происходит в ${country.name}</h3>
                <p class="profile-lead text-pretty">Закон, проверенная практика, изменения правил и структурированные истории заявителей разделены, чтобы слух не выглядел как установленный факт.</p>
              </div>
              <button class="add-country-case h-11 shrink-0 rounded-xl bg-indigo px-4 text-sm font-semibold text-white" type="button">
                Добавить свой кейс
              </button>
            </div>

            <div class="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <article class="case-metric"><p class="metric-caption">Подтверждённые кейсы</p><p class="mt-2 font-display text-3xl font-extrabold">${verifiedCount}</p></article>
              <article class="case-metric"><p class="metric-caption">Самоотчёты</p><p class="mt-2 font-display text-3xl font-extrabold">${selfReportedCount}</p></article>
              <article class="case-metric"><p class="metric-caption">Медиана первого статуса</p><p class="mt-2 font-display text-2xl font-extrabold">${statusMedian == null ? "Нет данных" : `${statusMedian} мес.`}</p></article>
              <article class="case-metric"><p class="metric-caption">Медиана полного процесса</p><p class="mt-2 font-display text-2xl font-extrabold">${totalMedian == null ? "Нет данных" : `${totalMedian} мес.`}</p></article>
            </div>

            ${cases.length === 0 ? `
              <div class="mt-5 rounded-2xl border border-dashed border-line bg-canvas p-5 text-center">
                <p class="text-sm font-bold">Пока нет пользовательских кейсов</p>
                <p class="mt-2 text-xs leading-5 text-muted">Сайт не выдумывает медианы. Они появятся только после структурированных записей заявителей.</p>
              </div>` : `
              <div class="mt-5 space-y-3">${cases.slice(0, 5).map(item => `
                <article class="suite-card-soft p-4">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="flex flex-wrap gap-2">
                      <span class="evidence-badge evidence-unstable"><i data-lucide="user-round" class="h-3.5 w-3.5"></i>Самоотчёт</span>
                      ${item.hasProof ? `<span class="evidence-badge evidence-practice"><i data-lucide="paperclip" class="h-3.5 w-3.5"></i>Есть подтверждение</span>` : ""}
                    </div>
                    <span class="text-[11px] font-semibold text-muted">${new Date(item.createdAt).toLocaleDateString("ru-RU")}</span>
                  </div>
                  <p class="mt-3 text-sm font-bold">${item.route} · ${item.office}</p>
                  <p class="mt-2 text-xs leading-5 text-muted">${item.outcome}; первый статус ${item.statusMonths} мес., общий процесс ${item.totalMonths} мес.</p>
                  ${item.note ? `<p class="mt-3 text-xs leading-5 text-muted">${item.note}</p>` : ""}
                </article>`).join("")}</div>`}
          </section>

          <div class="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <section class="suite-card p-5 sm:p-7">
              <p class="profile-kicker">Уровень доказательности</p>
              <h4 class="mt-2 font-display text-2xl font-extrabold">Факт, практика и нестабильность</h4>
              <div class="mt-6 space-y-3">
                <article class="suite-card-soft p-5">
                  <span class="evidence-badge evidence-law"><i data-lucide="scale" class="h-3.5 w-3.5"></i>Закон</span>
                  <p class="mt-3 text-sm font-bold">${country.reality.legal}</p>
                  <p class="mt-2 text-xs leading-5 text-muted">Первичный источник указан в блоке легализации.</p>
                </article>
                <article class="suite-card-soft p-5">
                  <span class="evidence-badge evidence-practice"><i data-lucide="badge-check" class="h-3.5 w-3.5"></i>Практическая оценка</span>
                  <p class="mt-3 text-sm font-bold">${country.reality.total}</p>
                  <p class="mt-2 text-xs leading-5 text-muted">${country.reality.practice}</p>
                </article>
                <article class="suite-card-soft p-5">
                  <span class="evidence-badge evidence-unstable"><i data-lucide="triangle-alert" class="h-3.5 w-3.5"></i>${confidence.label}</span>
                  <p class="mt-3 text-sm font-bold">Риск для граждан РФ: ${risk.label}</p>
                  <p class="mt-2 text-xs leading-5 text-muted">${country.reality.russian}</p>
                </article>
              </div>
            </section>

            <section class="suite-card p-5 sm:p-7">
              <p class="profile-kicker">Журнал изменений</p>
              <h4 class="mt-2 font-display text-2xl font-extrabold">Что менялось</h4>
              <div class="mt-5 space-y-4">${changes.map(change => `
                <article class="border-l-2 ${change.tone === "warning" ? "border-amber" : "border-indigo"} pl-4">
                  <p class="text-[11px] font-bold text-muted">${change.date}</p>
                  <p class="mt-1 text-sm font-bold">${change.title}</p>
                  <p class="mt-2 text-xs leading-5 text-muted">${change.detail}</p>
                </article>`).join("")}</div>
              <p class="mt-5 text-[11px] leading-5 text-muted">Изменения не генерируются из слухов: запись должна иметь дату и источник либо достаточное число совпадающих кейсов.</p>
            </section>
          </div>

          <div class="grid gap-6 xl:grid-cols-2">
            <section class="suite-card p-5 sm:p-7">
              <p class="profile-kicker">Бюрократия по офисам</p>
              <h4 class="mt-2 font-display text-2xl font-extrabold">Где дела идут быстрее</h4>
              ${offices.length ? `
                <div class="mt-5 overflow-hidden rounded-2xl border border-line">
                  <div class="grid grid-cols-[1fr_90px_110px] bg-canvas px-4 py-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    <span>Офис</span><span>Кейсов</span><span>Медиана</span>
                  </div>
                  ${offices.map(office => `<div class="grid grid-cols-[1fr_90px_110px] border-t border-line px-4 py-3 text-xs"><span class="font-bold">${office.office}</span><span>${office.cases}</span><span>${office.medianTotal == null ? "—" : `${office.medianTotal} мес.`}</span></div>`).join("")}
                </div>` : `
                <div class="mt-5 rounded-2xl border border-dashed border-line bg-canvas p-5">
                  <p class="text-sm font-bold">Недостаточно кейсов для сравнения офисов</p>
                  <p class="mt-2 text-xs leading-5 text-muted">Таблица появится автоматически, когда пользователи укажут город или конкретное ведомство.</p>
                </div>`}
            </section>

            <section class="suite-card p-5 sm:p-7">
              <p class="profile-kicker">Почему могут отказать</p>
              <h4 class="mt-2 font-display text-2xl font-extrabold">Риски до подачи</h4>
              <div class="mt-5 space-y-3">${refusal.reasons.map(reason => `
                <details class="tool-accordion suite-card-soft p-4">
                  <summary class="flex items-center justify-between gap-4">
                    <span class="text-sm font-bold">${reason.title}</span>
                    <i data-lucide="chevron-down" class="accordion-chevron h-4 w-4 text-muted"></i>
                  </summary>
                  <p class="mt-3 text-xs leading-5 text-muted">${reason.detail}</p>
                </details>`).join("")}</div>
              ${refusal.caseCounts.size ? `<div class="mt-5 rounded-xl bg-amberSoft p-4 text-xs text-amber">По локальным самоотчётам чаще всего упоминается: ${[...refusal.caseCounts.entries()].sort((a, b) => b[1] - a[1])[0][0]}.</div>` : ""}
            </section>
          </div>
        </div>`;

      document.querySelector(".add-country-case")?.addEventListener("click", () => openCaseModal(country.id));
      lucide.createIcons();
    }

    function getRouteState(countryId) {
      const all = readStorage(PRODUCT_STORAGE.route, {});
      return all[countryId] || {};
    }

    function saveRouteState(countryId, stateValue) {
      const all = readStorage(PRODUCT_STORAGE.route, {});
      all[countryId] = stateValue;
      writeStorage(PRODUCT_STORAGE.route, all);
    }

    function getDocumentState(countryId) {
      const all = readStorage(PRODUCT_STORAGE.documents, {});
      return all[countryId] || {};
    }

    function saveDocumentState(countryId, stateValue) {
      const all = readStorage(PRODUCT_STORAGE.documents, {});
      all[countryId] = stateValue;
      writeStorage(PRODUCT_STORAGE.documents, all);
    }

    function calculatePlanCost(country) {
      const monthly = Number(document.getElementById("planMonthlyCost")?.value || getMonthlyBudgetMidpoint(country));
      const months = Number(document.getElementById("planMonths")?.value || Math.max(12, Math.round((country.reality.sort || 5) * 12)));
      const oneTime = Number(document.getElementById("planOneTimeCost")?.value || 2500);
      const buffer = Number(document.getElementById("planBuffer")?.value || 15);
      const subtotal = monthly * months + oneTime;
      const total = Math.round(subtotal * (1 + buffer / 100));

      const output = document.getElementById("planCostOutput");
      if (output) {
        output.innerHTML = `
          <p class="text-xs font-extrabold uppercase tracking-[0.14em] text-indigo">Сценарный итог</p>
          <p class="mt-3 font-display text-4xl font-extrabold">${formatUsd(total)}</p>
          <p class="mt-3 text-xs leading-5 text-muted">${formatUsd(monthly)} × ${months} мес. + ${formatUsd(oneTime)} разовых расходов + ${buffer}% резерв.</p>`;
      }
    }

    function renderPlanTab(country) {
      const routeState = getRouteState(country.id);
      const docState = getDocumentState(country.id);
      const routeSteps = [
        ...country.realityRoadmap.map(step => ({ id: `route-${step.stage}`, title: step.stage, note: step.text })),
        ...country.documents.map(document => ({ id: `document-${document}`, title: `Подготовить: ${document}`, note: "Проверить срок действия, апостиль и требования к переводу." }))
      ];
      const completed = routeSteps.filter(step => routeState[step.id]).length;
      const progress = routeSteps.length ? Math.round(completed / routeSteps.length * 100) : 0;
      const defaultMonths = Number(sharedPlanParams?.months) || Math.max(12, Math.min(180, Math.round((country.reality.sort || 5) * 12)));
      const defaultMonthly = Number(sharedPlanParams?.monthly) || getMonthlyBudgetMidpoint(country);
      const defaultOneTime = Number(sharedPlanParams?.oneTime) || 2500;
      const defaultBuffer = Number(sharedPlanParams?.buffer) || 15;

      document.getElementById("profileTabContent").innerHTML = `
        <div class="space-y-6">
          <section class="suite-card p-5 sm:p-8">
            <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="profile-kicker">Персональный маршрут</p>
                <h3 class="profile-heading text-balance">Ваш план по ${country.name}</h3>
                <p class="profile-lead text-pretty">Три простых инструмента: чек-лист пути, проверка документов и калькулятор полного финансового сценария.</p>
              </div>
              <div class="min-w-[220px]">
                <div class="flex items-center justify-between text-xs font-bold"><span>Готовность</span><span>${progress}%</span></div>
                <div class="progress-track mt-2"><div class="progress-fill" style="width:${progress}%"></div></div>
              </div>
            </div>
          </section>

          <div class="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <section class="suite-card p-5 sm:p-7">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <p class="profile-kicker">Конструктор маршрута</p>
                  <h4 class="mt-2 font-display text-2xl font-extrabold">Что делать по шагам</h4>
                </div>
                <button id="resetRoutePlan" class="text-xs font-bold text-muted underline underline-offset-4" type="button">Сбросить</button>
              </div>
              <div class="mt-5 space-y-3">${routeSteps.map((step, index) => `
                <label class="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-canvas p-4 transition hover:border-indigo/30">
                  <input class="route-plan-checkbox mt-1 h-4 w-4 accent-indigo" type="checkbox" data-step-id="${encodeURIComponent(step.id)}" ${routeState[step.id] ? "checked" : ""} />
                  <span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-paper text-[10px] font-extrabold">${String(index + 1).padStart(2, "0")}</span>
                  <span><span class="block text-sm font-bold">${step.title}</span><span class="mt-1 block text-xs leading-5 text-muted">${step.note}</span></span>
                </label>`).join("")}</div>
            </section>

            <div class="space-y-6">
              <section class="suite-card p-5 sm:p-7">
                <p class="profile-kicker">Полная стоимость</p>
                <h4 class="mt-2 font-display text-2xl font-extrabold">Калькулятор пути</h4>
                <p class="mt-3 text-xs leading-5 text-muted">Все значения редактируются. Расчёт не выдаёт каталожную цифру за персональный финансовый совет.</p>
                <div class="mt-5 grid gap-3 sm:grid-cols-2">
                  <label><span class="text-xs font-bold text-muted">Расходы в месяц, $</span><input id="planMonthlyCost" class="suite-input mt-2" type="number" min="0" value="${defaultMonthly}" /></label>
                  <label><span class="text-xs font-bold text-muted">Длительность, месяцев</span><input id="planMonths" class="suite-input mt-2" type="number" min="1" max="360" value="${defaultMonths}" /></label>
                  <label><span class="text-xs font-bold text-muted">Переезд, пошлины, юрист, $</span><input id="planOneTimeCost" class="suite-input mt-2" type="number" min="0" value="${defaultOneTime}" /></label>
                  <label><span class="text-xs font-bold text-muted">Резерв, %</span><input id="planBuffer" class="suite-input mt-2" type="number" min="0" max="100" value="${defaultBuffer}" /></label>
                </div>
                <div id="planCostOutput" class="mt-5 rounded-2xl border border-indigo/20 bg-indigoSoft p-5"></div>
              </section>

              <section class="suite-card p-5 sm:p-7">
                <p class="profile-kicker">Проверка пакета</p>
                <h4 class="mt-2 font-display text-2xl font-extrabold">Документы перед подачей</h4>
                <div class="mt-5 space-y-3">${country.documents.map(document => {
                  const value = docState[document] || "missing";
                  return `<label class="block rounded-xl border border-line bg-canvas p-4">
                    <span class="text-sm font-bold">${document}</span>
                    <select class="document-status suite-select mt-3" data-document="${encodeURIComponent(document)}">
                      <option value="missing" ${value === "missing" ? "selected" : ""}>Нет / ещё не получен</option>
                      <option value="check" ${value === "check" ? "selected" : ""}>Есть, нужно проверить</option>
                      <option value="ready" ${value === "ready" ? "selected" : ""}>Готов и проверен</option>
                    </select>
                  </label>`;
                }).join("")}</div>
                <div id="documentWarnings" class="mt-5"></div>
              </section>
            </div>
          </div>
        </div>`;

      document.querySelectorAll(".route-plan-checkbox").forEach(input => {
        input.addEventListener("change", () => {
          const next = getRouteState(country.id);
          next[decodeURIComponent(input.dataset.stepId)] = input.checked;
          saveRouteState(country.id, next);
          renderPlanTab(country);
        });
      });

      document.getElementById("resetRoutePlan")?.addEventListener("click", () => {
        saveRouteState(country.id, {});
        renderPlanTab(country);
      });

      ["planMonthlyCost", "planMonths", "planOneTimeCost", "planBuffer"].forEach(id => {
        document.getElementById(id)?.addEventListener("input", () => calculatePlanCost(country));
      });

      document.querySelectorAll(".document-status").forEach(select => {
        select.addEventListener("change", () => {
          const next = getDocumentState(country.id);
          next[decodeURIComponent(select.dataset.document)] = select.value;
          saveDocumentState(country.id, next);
          renderDocumentWarnings(country);
        });
      });

      calculatePlanCost(country);
      renderDocumentWarnings(country);
      lucide.createIcons();
    }

    function renderDocumentWarnings(country) {
      const stateValue = getDocumentState(country.id);
      const missing = country.documents.filter(document => (stateValue[document] || "missing") === "missing");
      const check = country.documents.filter(document => stateValue[document] === "check");
      const container = document.getElementById("documentWarnings");
      if (!container) return;

      if (!missing.length && !check.length) {
        container.innerHTML = `<div class="rounded-xl border border-emerald/20 bg-emeraldSoft p-4 text-xs font-semibold text-emerald">Базовый пакет отмечен как готовый. Перед подачей всё равно проверьте актуальный список ведомства.</div>`;
        return;
      }

      container.innerHTML = `
        <div class="rounded-xl border border-amber/20 bg-amberSoft p-4">
          <p class="text-xs font-bold text-amber">${missing.length} отсутствует · ${check.length} требует проверки</p>
          <p class="mt-2 text-xs leading-5 text-muted">${missing.slice(0, 3).join(", ")}${missing.length > 3 ? "…" : ""}</p>
          <p class="mt-3 text-[11px] leading-5 text-amber">Типовые проверки: срок действия, апостиль, официальный перевод и совпадение написания имени.</p>
        </div>`;
    }

    function buildCityProfiles(country) {
      const names = String(country.life?.cities || country.name)
        .split(",")
        .map(value => value.trim())
        .filter(Boolean)
        .slice(0, 3);
      const fallbackNames = names.length ? names : [country.name];
      const base = getMonthlyBudgetMidpoint(country);
      const multipliers = [1.08, 0.92, 0.82];
      const labels = ["Столица / главный рынок", "Сбалансированный вариант", "Более доступный сценарий"];

      return fallbackNames.map((name, index) => ({
        name,
        monthly: Math.round(base * (multipliers[index] || 0.85)),
        indexLabel: `${Math.round((multipliers[index] || 0.85) * 100)}%`,
        note: labels[index] || "Сценарный ориентир; реальные цены зависят от района и сезона."
      }));
    }

    const matcherSteps = [
      {
        key: "budget",
        title: "Какой комфортный бюджет на месяц?",
        description: "Считаем жизнь и аренду, но не разовые расходы на переезд.",
        options: [
          { value: 1000, label: "До $1 000", note: "Минимальный бюджет" },
          { value: 2500, label: "$1 000–2 500", note: "Средний бюджет" },
          { value: 5000, label: "$2 500+", note: "Больше свободы выбора" }
        ]
      },
      {
        key: "income",
        title: "На чём основан ваш доход?",
        description: "Выберем страны, где такой маршрут легче документировать.",
        options: [
          { value: "remote", label: "Удалённая работа", note: "Работодатель или клиенты за рубежом" },
          { value: "rentista", label: "Рента / пассивный доход", note: "Пенсия, аренда, дивиденды" },
          { value: "investor", label: "Бизнес / инвестиции", note: "Компания, капитал или недвижимость" },
          { value: "marriage", label: "Семейный маршрут", note: "Супруг, партнёр или близкие родственники" },
          { value: "all", label: "Пока не определился", note: "Не ограничивать подбор" }
        ]
      },
      {
        key: "targetYears",
        title: "Какой реальный срок до паспорта допустим?",
        description: "Используем полный путь, а не только минимальный ценз закона.",
        options: [
          { value: 5, label: "До 5 лет", note: "Очень быстрый маршрут" },
          { value: 8, label: "До 8 лет", note: "Умеренный горизонт" },
          { value: 15, label: "До 15 лет", note: "Срок не главный критерий" }
        ]
      },
      {
        key: "family",
        title: "Вы переезжаете один или с семьёй?",
        description: "Семейный состав влияет на бюджет и доступные основания.",
        options: [
          { value: "solo", label: "Один", note: "Один взрослый" },
          { value: "family", label: "С семьёй", note: "Партнёр или дети" }
        ]
      },
      {
        key: "presence",
        title: "Сколько времени вы готовы жить в стране?",
        description: "Некоторые паспорта требуют почти непрерывного проживания.",
        options: [
          { value: "full", label: "Большую часть года", note: "Страна станет основным домом" },
          { value: "half", label: "Около половины года", note: "Готов соблюдать правило 183 дней" },
          { value: "flexible", label: "Нужна свобода поездок", note: "Не могу долго находиться в одной стране" }
        ]
      },
      {
        key: "russianRisk",
        title: "Как вы относитесь к рискам для граждан РФ?",
        description: "Учитываем банки, консульства, проверки и нестабильную практику.",
        options: [
          { value: "low", label: "Нужен минимальный риск", note: "Предсказуемость важнее скорости" },
          { value: "medium", label: "Готов к умеренным сложностям", note: "Допустимы проверки и задержки" },
          { value: "high", label: "Готов рассматривать сложные маршруты", note: "Не исключать страны из-за риска" }
        ]
      }
    ];

    function openMatcher() {
      matcherStep = 0;
      matcherAnswers = { ...matcherAnswers, ...readStorage(PRODUCT_STORAGE.matcher, {}) };
      document.getElementById("matcherFooter")?.classList.remove("hidden");
      const modal = document.getElementById("matcherModal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.classList.add("overflow-hidden");
      renderMatcherStep();
    }

    function closeMatcher() {
      const modal = document.getElementById("matcherModal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      if (
        document.getElementById("countryProfileModal").classList.contains("hidden") &&
        document.getElementById("caseModal").classList.contains("hidden") &&
        document.getElementById("compareModal").classList.contains("hidden")
      ) {
        document.body.classList.remove("overflow-hidden");
      }
    }

    function renderMatcherStep() {
      const step = matcherSteps[matcherStep];
      const content = document.getElementById("matcherContent");
      const progress = Math.round((matcherStep + 1) / matcherSteps.length * 100);
      document.getElementById("matcherStepLabel").textContent = `Шаг ${matcherStep + 1} из ${matcherSteps.length}`;
      document.getElementById("matcherProgressLabel").textContent = `${progress}%`;
      document.getElementById("matcherProgressBar").style.width = `${progress}%`;
      document.getElementById("matcherBackButton").disabled = matcherStep === 0;
      document.getElementById("matcherNextButton").textContent = matcherStep === matcherSteps.length - 1 ? "Показать страны" : "Дальше";

      content.innerHTML = `
        <div class="mx-auto max-w-2xl">
          <p class="profile-kicker">${step.description}</p>
          <h3 class="mt-3 font-display text-3xl font-extrabold tracking-[-0.045em] sm:text-4xl">${step.title}</h3>
          <div class="mt-7 grid gap-3 sm:grid-cols-2">${step.options.map(option => `
            <button class="matcher-choice choice-card" data-value="${String(option.value)}" aria-pressed="${String(matcherAnswers[step.key]) === String(option.value)}" type="button">
              <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-canvas text-indigo"><i data-lucide="${String(matcherAnswers[step.key]) === String(option.value) ? "check" : "circle"}" class="h-4 w-4"></i></span>
              <span><span class="block text-sm font-bold">${option.label}</span><span class="mt-1 block text-xs leading-5 text-muted">${option.note}</span></span>
            </button>`).join("")}</div>
        </div>`;

      document.querySelectorAll(".matcher-choice").forEach(button => {
        button.addEventListener("click", () => {
          const raw = button.dataset.value;
          matcherAnswers[step.key] = ["budget", "targetYears"].includes(step.key) ? Number(raw) : raw;
          renderMatcherStep();
        });
      });
      lucide.createIcons();
    }

    function finishMatcher() {
      writeStorage(PRODUCT_STORAGE.matcher, matcherAnswers);
      matcherResults = countries
        .map(country => ({ country, ...scoreCountryForMatcher(country, matcherAnswers) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 6);
      renderMatcherResults();
      renderAll();
      if (activeProfileCountryId && activeProfileTab === "overview") renderProfileTab();
    }

    function renderMatcherResults() {
      const content = document.getElementById("matcherContent");
      document.getElementById("matcherStepLabel").textContent = "Ваш результат";
      document.getElementById("matcherProgressLabel").textContent = "100%";
      document.getElementById("matcherProgressBar").style.width = "100%";
      document.getElementById("matcherFooter").classList.add("hidden");

      content.innerHTML = `
        <div>
          <div class="mx-auto max-w-2xl text-center">
            <p class="profile-kicker">Персональный shortlist</p>
            <h3 class="mt-3 font-display text-3xl font-extrabold tracking-[-0.045em] sm:text-4xl">Лучшие совпадения по вашим условиям</h3>
            <p class="mt-4 text-sm leading-6 text-muted">Рейтинг не заменяет юридическую проверку. Он помогает убрать заведомо неподходящие варианты.</p>
          </div>

          <div class="mt-8 grid gap-4 md:grid-cols-2">${matcherResults.map((result, index) => `
            <article class="suite-card p-5">
              <div class="flex items-start justify-between gap-4">
                <div class="flex items-center gap-3"><span class="text-3xl">${result.country.flag}</span><div><p class="text-[10px] font-bold uppercase tracking-[0.13em] text-muted">№ ${index + 1} · ${result.country.region}</p><h4 class="mt-1 font-display text-xl font-extrabold">${result.country.name}</h4></div></div>
                <div class="fit-ring !h-14 !w-14" style="--fit-value:${result.score}"><span class="text-sm font-extrabold">${result.score}%</span></div>
              </div>
              <div class="mt-4 flex flex-wrap gap-2">${result.reasons.slice(0, 3).map(reason => `<span class="rounded-full bg-indigoSoft px-2.5 py-1 text-[10px] font-bold text-indigo">${reason}</span>`).join("")}</div>
              <div class="mt-4 grid grid-cols-2 gap-3 text-xs"><div class="rounded-xl bg-canvas p-3"><p class="text-muted">Реальный путь</p><p class="mt-1 font-bold">${result.country.reality.total}</p></div><div class="rounded-xl bg-canvas p-3"><p class="text-muted">Риск РФ</p><p class="mt-1 font-bold">${result.risk.label}</p></div></div>
              <div class="mt-4 grid grid-cols-2 gap-2"><button class="matcher-open-country h-10 rounded-xl bg-ink text-xs font-bold text-white" data-country-id="${result.country.id}" type="button">Открыть профиль</button><button class="matcher-add-compare h-10 rounded-xl border border-line text-xs font-bold" data-country-id="${result.country.id}" type="button">В сравнение</button></div>
            </article>`).join("")}</div>

          <div class="mt-7 flex flex-wrap justify-center gap-3">
            <button id="restartMatcher" class="h-11 rounded-xl border border-line px-4 text-sm font-semibold" type="button">Изменить ответы</button>
            <button id="shareMatcherResults" class="h-11 rounded-xl border border-line px-4 text-sm font-semibold" type="button"><span class="inline-flex items-center gap-2"><i data-lucide="share-2" class="h-4 w-4"></i>Поделиться</span></button>
            <button id="closeMatcherResults" class="h-11 rounded-xl bg-indigo px-5 text-sm font-semibold text-white" type="button">Готово</button>
          </div>
        </div>`;

      document.querySelectorAll(".matcher-open-country").forEach(button => button.addEventListener("click", () => {
        closeMatcher();
        openCountryProfile(button.dataset.countryId);
      }));
      document.querySelectorAll(".matcher-add-compare").forEach(button => button.addEventListener("click", () => toggleCompare(button.dataset.countryId)));
      document.getElementById("restartMatcher")?.addEventListener("click", () => {
        matcherStep = 0;
        document.getElementById("matcherFooter").classList.remove("hidden");
        renderMatcherStep();
      });
      document.getElementById("shareMatcherResults")?.addEventListener("click", () => shareUrl(buildShareUrl("matcher"), "Мой подбор стран — Relocation Open Book"));
      document.getElementById("closeMatcherResults")?.addEventListener("click", closeMatcher);
      lucide.createIcons();
    }


    function renderUpdatesModal() {
      const content = document.getElementById("updatesModalContent");
      const followed = getFollowedCountries();
      const followedCountries = Object.keys(followed).map(getCountry).filter(Boolean);

      if (!followedCountries.length) {
        content.innerHTML = `
          <div class="grid min-h-[330px] place-items-center rounded-2xl border border-dashed border-line bg-canvas p-6 text-center">
            <div>
              <span class="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-indigoSoft text-indigo"><i data-lucide="bell-plus" class="h-5 w-5"></i></span>
              <h3 class="mt-5 font-display text-xl font-bold">Вы пока не следите ни за одной страной</h3>
              <p class="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">Откройте профиль и нажмите иконку колокольчика. Изменения будут обнаруживаться при обновлении базы сайта.</p>
            </div>
          </div>`;
        lucide.createIcons();
        return;
      }

      content.innerHTML = `
        <div class="space-y-4">${followedCountries.map(country => {
          const changes = getRelevantFollowedChanges(country.id);
          const preferences = followed[country.id].preferences || {};
          return `
            <article class="suite-card p-5">
              <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <button class="updates-open-country flex min-w-0 items-center gap-3 text-left" data-country-id="${country.id}" type="button">
                  <span class="text-3xl">${country.flag}</span>
                  <span class="min-w-0"><span class="block truncate font-display text-lg font-extrabold">${country.name}</span><span class="mt-1 block text-xs text-muted">${changes.length ? `${changes.length} непрочитанных изменений` : "Новых изменений нет"}</span></span>
                </button>
                <button class="updates-unfollow text-xs font-bold text-muted underline underline-offset-4" data-country-id="${country.id}" type="button">Не следить</button>
              </div>
              ${changes.length ? `<div class="mt-4 rounded-xl border border-indigo/15 bg-indigoSoft p-4">${changes.slice(0, 3).map(change => `<p class="text-xs leading-5"><strong>${change.label}:</strong> ${change.oldValue} → ${change.newValue}</p>`).join("")}</div>` : ""}
              <div class="mt-4 grid gap-2 sm:grid-cols-4">
                ${[
                  ["rules", "Правила"],
                  ["russian", "Риск РФ"],
                  ["cases", "Новые кейсы"],
                  ["income", "Доход"]
                ].map(([key, label]) => `
                  <label class="flex items-center gap-2 rounded-xl border border-line bg-canvas px-3 py-2.5 text-[11px] font-bold">
                    <input class="follow-preference h-4 w-4 accent-indigo" data-country-id="${country.id}" data-preference="${key}" type="checkbox" ${preferences[key] !== false ? "checked" : ""} />
                    ${label}
                  </label>`).join("")}
              </div>
            </article>`;
        }).join("")}</div>`;

      content.querySelectorAll(".updates-open-country").forEach(button => {
        button.addEventListener("click", () => {
          closeUpdatesModal();
          openCountryProfile(button.dataset.countryId);
        });
      });
      content.querySelectorAll(".updates-unfollow").forEach(button => {
        button.addEventListener("click", () => {
          toggleCountryFollow(button.dataset.countryId);
          renderUpdatesModal();
        });
      });
      content.querySelectorAll(".follow-preference").forEach(input => {
        input.addEventListener("change", () => {
          const current = getFollowedCountries();
          const item = current[input.dataset.countryId];
          if (!item) return;
          item.preferences = item.preferences || {};
          item.preferences[input.dataset.preference] = input.checked;
          writeStorage(PRODUCT_STORAGE.followed, current);
        });
      });
      lucide.createIcons();
    }

    function openUpdatesModal() {
      const modal = document.getElementById("updatesModal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.classList.add("overflow-hidden");
      renderUpdatesModal();
    }

    function closeUpdatesModal() {
      const modal = document.getElementById("updatesModal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      if (
        document.getElementById("countryProfileModal").classList.contains("hidden") &&
        document.getElementById("matcherModal").classList.contains("hidden") &&
        document.getElementById("caseModal").classList.contains("hidden") &&
        document.getElementById("reportModal").classList.contains("hidden") &&
        document.getElementById("historyModal").classList.contains("hidden") &&
        document.getElementById("compareModal").classList.contains("hidden")
      ) {
        document.body.classList.remove("overflow-hidden");
      }
    }

    function openReportModal(countryId, factKey = "general") {
      const country = getCountry(countryId);
      if (!country) return;
      activeReportCountryId = country.id;
      document.getElementById("reportCountry").value = country.name;
      document.getElementById("reportFact").value = FACT_LABELS[factKey] ? factKey : "general";
      document.getElementById("reportSource").value = "";
      document.getElementById("reportNote").value = "";
      const modal = document.getElementById("reportModal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.classList.add("overflow-hidden");
    }

    function closeReportModal() {
      const modal = document.getElementById("reportModal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      activeReportCountryId = null;
    }

    function openHistoryModal(countryId, factKey = null) {
      const country = getCountry(countryId);
      if (!country) return;
      activeHistoryCountryId = countryId;
      activeHistoryFactKey = factKey;
      const snapshot = getCountryFactSnapshot(country);
      const entries = getCountryHistory(countryId, factKey);
      const title = factKey ? FACT_LABELS[factKey] : "Все ключевые показатели";
      const currentValue = factKey ? snapshot[factKey] : null;

      document.getElementById("historyModalTitle").textContent = `${country.name}: ${title}`;
      document.getElementById("historyModalContent").innerHTML = `
        ${factKey ? `
          <article class="rounded-2xl border border-indigo/20 bg-indigoSoft p-5">
            <p class="text-[10px] font-extrabold uppercase tracking-[0.14em] text-indigo">Текущее значение</p>
            <p class="mt-3 text-sm font-extrabold leading-6">${currentValue || "Нет данных"}</p>
            <p class="mt-2 text-xs text-muted">В самой базе указано обновление: ${country.reality.updated || "дата не указана"}.</p>
          </article>` : ""}

        <div class="history-timeline mt-6 space-y-5">
          ${entries.length ? entries.map(entry => `
            <article class="history-event">
              <p class="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">${new Date(entry.detectedAt).toLocaleString("ru-RU")}</p>
              <p class="mt-1 text-sm font-bold">${entry.label}</p>
              <div class="mt-2 rounded-xl border border-line bg-canvas p-4 text-xs leading-5">
                <p><span class="text-muted">Было:</span> ${entry.oldValue}</p>
                <p class="mt-2"><span class="text-muted">Стало:</span> <strong>${entry.newValue}</strong></p>
              </div>
            </article>`).join("") : `
            <article class="history-event">
              <p class="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Текущая версия</p>
              <p class="mt-1 text-sm font-bold">Изменений между сохранёнными версиями пока не обнаружено</p>
              <p class="mt-2 text-xs leading-5 text-muted">История заполнится автоматически после обновления данных на сайте. Предыдущие значения не будут тихо перезаписаны.</p>
            </article>`}
        </div>`;

      const modal = document.getElementById("historyModal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.classList.add("overflow-hidden");
      lucide.createIcons();
    }

    function closeHistoryModal() {
      const modal = document.getElementById("historyModal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      activeHistoryCountryId = null;
      activeHistoryFactKey = null;
    }

    function buildShareUrl(type = "profile") {
      const url = new URL(window.location.href);
      url.search = "";
      url.hash = "";

      if (type === "compare") {
        url.searchParams.set("compare", state.compare.join(","));
        url.searchParams.set("scenario", compareScenario);
      } else if (type === "matcher") {
        const profile = readStorage(PRODUCT_STORAGE.matcher, matcherAnswers);
        Object.entries(profile).forEach(([key, value]) => url.searchParams.set(`m_${key}`, String(value)));
      } else if (activeProfileCountryId) {
        url.searchParams.set("country", activeProfileCountryId);
        url.searchParams.set("tab", activeProfileTab);
        url.searchParams.set("mode", profileViewMode);

        if (activeProfileTab === "plan") {
          const fields = {
            monthly: document.getElementById("planMonthlyCost")?.value,
            months: document.getElementById("planMonths")?.value,
            oneTime: document.getElementById("planOneTimeCost")?.value,
            buffer: document.getElementById("planBuffer")?.value
          };
          Object.entries(fields).forEach(([key, value]) => {
            if (value != null && value !== "") url.searchParams.set(key, value);
          });
        }
      }

      return url.toString();
    }

    async function shareUrl(url, title) {
      try {
        if (navigator.share) {
          await navigator.share({ title, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        showToast("Ссылка скопирована");
      } catch (error) {
        if (error?.name !== "AbortError") {
          const temporary = document.createElement("textarea");
          temporary.value = url;
          document.body.appendChild(temporary);
          temporary.select();
          document.execCommand("copy");
          temporary.remove();
          showToast("Ссылка скопирована");
        }
      }
    }

    function getCompareMetricsForScenario() {
      const all = [
        { key: "fit", label: "Совместимость", getter: country => {
          const profile = readStorage(PRODUCT_STORAGE.matcher, null);
          return profile ? `${scoreCountryForMatcher(country, profile).score}%` : "Заполните подбор";
        }},
        { key: "budget", label: "Бюджет", getter: country => country.monthlyBudget },
        { key: "entry", label: "Въезд для граждан РФ", getter: country => country.catalogData ? `${country.catalogData.entryDocument}: ${country.catalogData.entryRule}` : "Проверьте консульство" },
        { key: "legal", label: "Минимум закона", getter: country => country.reality.legal },
        { key: "setup", label: "Первый засчитываемый статус", getter: country => country.reality.setup },
        { key: "processing", label: "Рассмотрение после подачи", getter: country => country.reality.processing },
        { key: "total", label: "Реальный путь до паспорта", getter: country => country.reality.total },
        { key: "confidence", label: "Уверенность оценки", getter: country => getRealityConfidenceMeta(country.reality.confidence).label },
        { key: "russian", label: "Практика для граждан РФ", getter: country => country.reality.russian },
        { key: "difficulty", label: "Сложность ВНЖ", getter: country => Number.isFinite(country.difficulty) ? `${country.difficultyLabel} · ${country.difficulty}/100` : "Нет единой оценки" },
        { key: "cost", label: "Базовые расходы", getter: country => country.catalogData ? `Жизнь ~${formatUsd(country.catalogData.livingCost)} + аренда от ${formatUsd(country.catalogData.rentFrom)}` : "Нет данных" },
        { key: "obstacle", label: "Главный стоп‑фактор", getter: country => getMainObstacle(country) }
      ];

      const keys = {
        all: all.map(item => item.key),
        passport: ["fit", "legal", "setup", "processing", "total", "confidence", "russian", "obstacle"],
        budget: ["fit", "budget", "cost", "difficulty", "obstacle"],
        family: ["fit", "budget", "setup", "total", "russian", "obstacle"],
        remote: ["fit", "entry", "budget", "setup", "total", "russian", "obstacle"]
      }[compareScenario] || all.map(item => item.key);

      return all.filter(item => keys.includes(item.key));
    }

    function renderCompareTable() {
      const selected = selectedCountries();
      const metrics = getCompareMetricsForScenario();
      const wrap = document.getElementById("compareTableWrap");

      wrap.innerHTML = `
        <div class="mb-5 flex flex-wrap gap-2">
          ${[
            ["all", "Всё"],
            ["passport", "Паспорт"],
            ["budget", "Бюджет"],
            ["family", "Семья"],
            ["remote", "Удалёнка"]
          ].map(([value, label]) => `<button class="scenario-chip rounded-full border border-line bg-paper px-3.5 py-2 text-xs font-bold text-muted" data-scenario="${value}" aria-pressed="${compareScenario === value}" type="button">${label}</button>`).join("")}
        </div>
        <div class="min-w-[760px] overflow-hidden rounded-2xl border border-line">
          <div class="grid border-b border-line bg-canvas" style="grid-template-columns: 210px repeat(${selected.length}, minmax(190px, 1fr));">
            <div class="p-4 text-xs font-bold uppercase tracking-[0.14em] text-muted">Параметр</div>
            ${selected.map(country => `
              <div class="border-l border-line p-4">
                <div class="flex items-center gap-3">
                  <span class="text-3xl">${country.flag}</span>
                  <div><p class="font-display text-lg font-bold">${country.name}</p><p class="mt-1 text-xs text-muted">${country.region}</p></div>
                </div>
              </div>`).join("")}
          </div>
          ${metrics.map((metric, index) => `
            <div class="grid ${index !== metrics.length - 1 ? "border-b border-line" : ""}" style="grid-template-columns: 210px repeat(${selected.length}, minmax(190px, 1fr));">
              <div class="bg-canvas/60 p-4 text-xs font-bold uppercase tracking-[0.12em] text-muted">${metric.label}</div>
              ${selected.map(country => `<div class="border-l border-line p-4 text-sm font-medium leading-6">${metric.getter(country)}</div>`).join("")}
            </div>`).join("")}
        </div>`;

      wrap.querySelectorAll(".scenario-chip").forEach(button => {
        button.addEventListener("click", () => {
          compareScenario = button.dataset.scenario;
          writeStorage(PRODUCT_STORAGE.compareScenario, compareScenario);
          renderCompareTable();
          lucide.createIcons();
        });
      });
    }

    function restoreSharedState() {
      const params = new URLSearchParams(window.location.search);
      const compare = params.get("compare");
      const countryId = params.get("country");
      const matcherKeys = ["budget", "income", "targetYears", "family", "presence", "russianRisk"];
      const sharedMatcher = {};

      matcherKeys.forEach(key => {
        const value = params.get(`m_${key}`);
        if (value != null) sharedMatcher[key] = ["budget", "targetYears"].includes(key) ? Number(value) : value;
      });

      if (Object.keys(sharedMatcher).length) {
        matcherAnswers = { ...matcherAnswers, ...sharedMatcher };
        writeStorage(PRODUCT_STORAGE.matcher, matcherAnswers);
        renderAll();
      }

      if (compare) {
        state.compare = compare.split(",").filter(id => getCountry(id)).slice(0, 3);
        compareScenario = params.get("scenario") || compareScenario;
        renderAll();
        if (state.compare.length >= 2) openCompareModal();
        return;
      }

      if (countryId && getCountry(countryId)) {
        profileViewMode = params.get("mode") === "brief" ? "brief" : "detail";
        sharedPlanParams = {
          monthly: params.get("monthly"),
          months: params.get("months"),
          oneTime: params.get("oneTime"),
          buffer: params.get("buffer")
        };
        openCountryProfile(countryId);
        const tab = params.get("tab");
        if (["overview", "map", "legalization", "life", "practice", "plan"].includes(tab)) {
          switchProfileTab(tab);
        }
      }
    }

    function destroyProfileMap() {
      profileMapRenderToken += 1;
      if (profileMapInstance && typeof profileMapInstance.destroy === "function") {
        try { profileMapInstance.destroy(); } catch (error) { console.warn("Не удалось уничтожить карту.", error); }
      }
      profileMapInstance = null;
      profileMapCountryId = null;
      const container = document.getElementById("countryVisaMap");
      if (container) container.innerHTML = "";
    }

    async function ensureProfileMapAssets() {
      if (typeof window.jsVectorMap === "function" && visaMapAssetsReady) return;
      if (profileMapAssetsPromise) return profileMapAssetsPromise;
      profileMapAssetsPromise = (async () => {
        loadVisaMapStyles().catch(error => console.warn(error));
        await loadVisaMapCore();
        const mapUrls = [...new Set(visaMapAssetSources.map(source => source.mapUrl))];
        let lastError = null;
        for (const url of mapUrls) {
          try { await loadExternalScript(url); visaMapAssetsReady = true; return; } catch (error) { lastError = error; }
        }
        throw lastError || new Error("Файл мировой карты не загрузился");
      })();
      try { await profileMapAssetsPromise; } finally { profileMapAssetsPromise = null; }
    }

    function getProfileVisaStatus(country, code) {
      const map = country.visaMap;
      if (map.home.includes(code)) return "home";
      if ((map.freedom || []).includes(code)) return "freedom";
      if ((map.idCard || []).includes(code)) return "idCard";
      if (map.free.includes(code)) return "free";
      if ((map.voaOrEvisa || []).includes(code)) return "voaOrEvisa";
      if (map.voa.includes(code)) return "voa";
      if ((map.evisa || []).includes(code)) return "evisa";
      if ((map.restricted || []).includes(code)) return "restricted";
      return "required";
    }

    function buildProfileVisaValues(country) {
      const values = {};
      ["home", "freedom", "idCard", "free", "voaOrEvisa", "voa", "evisa", "required", "restricted"].forEach(group => (country.visaMap[group] || []).forEach(code => { values[code] = group; }));
      return values;
    }

    const islandMarkerCoordinates = {
      AG:[17.06,-61.8],AI:[18.22,-63.05],AW:[12.52,-69.97],BB:[13.19,-59.54],
      BL:[17.9,-62.83],BM:[32.3,-64.75],BQ:[12.18,-68.25],BS:[25.03,-77.4],
      CW:[12.17,-68.99],DM:[15.42,-61.37],GD:[12.12,-61.68],GP:[16.25,-61.58],
      HT:[18.97,-72.29],JM:[18.11,-77.3],KN:[17.36,-62.78],KY:[19.31,-81.25],
      LC:[13.91,-60.98],MF:[18.07,-63.05],MQ:[14.64,-61.02],MS:[16.74,-62.19],
      PR:[18.22,-66.59],SX:[18.04,-63.06],TC:[21.69,-71.8],TT:[10.69,-61.22],
      VC:[13.25,-61.2],VG:[18.42,-64.64],VI:[18.34,-64.9],

      AS:[-14.27,-170.7],CK:[-21.24,-159.78],FJ:[-17.71,178.07],
      FM:[7.43,150.55],GU:[13.44,144.79],KI:[1.87,-157.36],MH:[7.13,171.18],
      MP:[15.1,145.67],NC:[-20.9,165.62],NF:[-29.04,167.95],NR:[-0.52,166.93],
      NU:[-19.05,-169.87],PF:[-17.68,-149.41],PN:[-24.37,-128.32],
      PW:[7.51,134.58],SB:[-9.65,160.16],TK:[-9.2,-171.85],TO:[-21.18,-175.2],
      TV:[-7.11,177.65],VU:[-15.38,166.96],WF:[-13.77,-177.16],WS:[-13.76,-172.1],

      BH:[26.07,50.56],BN:[4.54,114.73],CC:[-12.16,96.87],CV:[16.0,-24.0],
      CX:[-10.49,105.63],FK:[-51.8,-59.52],FO:[61.89,-6.91],GG:[49.46,-2.58],
      GI:[36.14,-5.35],GS:[-54.43,-36.59],HK:[22.32,114.17],IM:[54.24,-4.55],
      IO:[-6.34,71.88],JE:[49.21,-2.13],KM:[-11.65,43.33],LI:[47.14,9.52],
      MC:[43.74,7.42],MG:[-18.77,46.87],MO:[22.2,113.54],MT:[35.94,14.38],
      MU:[-20.35,57.55],MV:[3.2,73.22],RE:[-21.12,55.54],SC:[-4.68,55.49],
      SG:[1.35,103.82],SH:[-15.97,-5.7],SM:[43.94,12.46],ST:[0.19,6.61],
      TF:[-49.28,69.35],VA:[41.9,12.45],YT:[-12.83,45.17]
    };

    function getCountryDisplayName(code) {
      try {
        return new Intl.DisplayNames(["ru"], { type: "region" }).of(code) || code;
      } catch {
        return code;
      }
    }

    function buildIslandVisaMarkers(country) {
      const markers = [];
      const markerValues = {};

      Object.entries(islandMarkerCoordinates).forEach(([code, coords]) => {
        const status = getProfileVisaStatus(country, code);
        const explicitlyPresent = Object.values(country.visaMap || {})
          .some(value => Array.isArray(value) && value.includes(code));

        if (!explicitlyPresent && status === "required") return;

        const index = markers.length;
        markers.push({
          name: getCountryDisplayName(code),
          coords,
          code
        });
        markerValues[index] = status;
      });

      return { markers, markerValues };
    }

    async function renderProfileMap(country, forceReload = false) {
      destroyProfileMap();
      const token = ++profileMapRenderToken;
      const loading = document.getElementById("profileMapLoading");
      const fallback = document.getElementById("profileMapFallback");
      loading?.classList.remove("hidden");
      fallback?.classList.add("hidden");
      fallback?.classList.remove("grid");
      if (forceReload) {
        visaMapAssetsReady = false;
        profileMapAssetsPromise = null;
        document.querySelectorAll("script[data-visa-map-src]").forEach(script => script.remove());
      }

      try {
        await ensureProfileMapAssets();
        if (token !== profileMapRenderToken || activeProfileCountryId !== country.id || activeProfileTab !== "map" || !document.getElementById("countryVisaMap")) return;
        const darkMapTheme = getActiveTheme() === "dark";
        const scale = {
          home: darkMapTheme ? "#315CA8" : "#002377",
          freedom: darkMapTheme ? "#D8AD3E" : "#FFD966",
          idCard: darkMapTheme ? "#238ED0" : "#1191E5",
          free: darkMapTheme ? "#20A960" : "#22B14C",
          voa: darkMapTheme ? "#83B93C" : "#B5E61D",
          evisa: darkMapTheme ? "#32A98D" : "#61C7A1",
          voaOrEvisa: darkMapTheme ? "#62AD45" : "#79D343",
          required: darkMapTheme ? "#465166" : "#C0C0C0",
          restricted: darkMapTheme ? "#242B38" : "#555555"
        };
        const meta = { home: "Home Country", freedom: "Freedom of Movement", idCard: "ID Card Travel", free: "Visa Not Required", voa: "Visa on Arrival", evisa: "eVisa", voaOrEvisa: "Visa on Arrival or eVisa", required: "Visa Required", restricted: "Admission Refused / Restricted" };
        const statusDescriptions = { home: "домашняя страна", freedom: "свобода передвижения и доступа к рынку труда", idCard: "въезд по ID-карте", free: "предварительная виза не требуется", voa: "виза оформляется по прибытии", evisa: "требуется электронная виза", voaOrEvisa: "виза доступна по прибытии или онлайн", required: "требуется предварительная виза", restricted: "въезд запрещён или существенно ограничен" };
        const { markers: islandMarkers, markerValues } = buildIslandVisaMarkers(country);
        let lastError = null;
        for (const mapKey of VISA_MAP_KEYS) {
          try {
            profileMapInstance = new window.jsVectorMap({
              selector: "#countryVisaMap",
              map: mapKey,
              backgroundColor: "transparent",
              zoomButtons: true,
              zoomOnScroll: false,
              draggable: true,
              markers: islandMarkers,
              markerStyle: {
                initial: {
                  r: 4.2,
                  stroke: darkMapTheme ? "#101724" : "#FFFFFF",
                  strokeWidth: 1.1,
                  fillOpacity: 1
                },
                hover: {
                  r: 5.2,
                  strokeWidth: 1.4,
                  cursor: "pointer"
                }
              },
              regionStyle: {
                initial: {
                  fill: scale.required,
                  fillOpacity: 1,
                  stroke: darkMapTheme ? "#101724" : "#FFFFFF",
                  strokeWidth: 0.55,
                  strokeOpacity: 1
                },
                hover: {
                  fillOpacity: 0.82,
                  cursor: "pointer"
                }
              },
              series: {
                regions: [{
                  attribute: "fill",
                  scale,
                  values: buildProfileVisaValues(country)
                }],
                markers: [{
                  attribute: "fill",
                  scale,
                  values: markerValues
                }]
              },
              onLoaded(map) {
                profileMapCountryId = country.id;
                requestAnimationFrame(() => {
                  if (typeof map.updateSize === "function") map.updateSize();
                });
              },
              onRegionTooltipShow(event, tooltip, code) {
                const name = typeof tooltip.text === "function" ? tooltip.text() : code;
                const status = getProfileVisaStatus(country, code);
                const detail = country.visaMap.details?.[code] || statusDescriptions[status];

                if (typeof tooltip.text === "function") {
                  tooltip.text(`${name} — ${meta[status]}: ${detail}`);
                }
              },
              onMarkerTooltipShow(event, tooltip, index) {
                const marker = islandMarkers[index];
                if (!marker) return;

                const status = markerValues[index] || "required";
                const detail = country.visaMap.details?.[marker.code] || statusDescriptions[status];

                if (typeof tooltip.text === "function") {
                  tooltip.text(`${marker.name} — ${meta[status]}: ${detail}`);
                }
              }
            });
            loading?.classList.add("hidden");
            fallback?.classList.add("hidden");
            return;
          } catch (error) {
            lastError = error;
            if (profileMapInstance && typeof profileMapInstance.destroy === "function") { try { profileMapInstance.destroy(); } catch {} }
            profileMapInstance = null;
            const node = document.getElementById("countryVisaMap");
            if (node) node.innerHTML = "";
          }
        }
        throw lastError || new Error("Мировая карта не зарегистрирована");
      } catch (error) {
        if (token !== profileMapRenderToken) return;
        console.error("Ошибка карты профиля:", error);
        loading?.classList.add("hidden");
        fallback?.classList.remove("hidden");
        fallback?.classList.add("grid");
        lucide.createIcons();
      }
    }

    function showQuickView(country) {
      if (!state.compare.includes(country.id) && state.compare.length < 3) {
        showToast(`${country.name}: ${country.monthlyBudget} · ${country.citizenshipLabel}`);
      } else {
        showToast(`${country.name}: ${country.warning}`);
      }
    }

    let toastTimer;
    function showToast(message) {
      const toast = document.getElementById("toast");
      toast.textContent = message;
      toast.classList.remove("hidden");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.add("hidden"), 2600);
    }

    function renderAll() {
      renderCountries();
      renderActiveFilters();
      renderCompare();
      lucide.createIcons();
    }

    function openMobileFilters() {
      document.getElementById("mobileFilterOverlay").classList.remove("hidden");
      const drawer = document.getElementById("mobileFilterDrawer");
      drawer.classList.remove("hidden");
      drawer.classList.add("filter-drawer-enter");
      document.body.classList.add("overflow-hidden");
    }

    function closeMobileFilters() {
      document.getElementById("mobileFilterOverlay").classList.add("hidden");
      document.getElementById("mobileFilterDrawer").classList.add("hidden");
      if (document.getElementById("countryProfileModal").classList.contains("hidden") && document.getElementById("compareModal").classList.contains("hidden")) document.body.classList.remove("overflow-hidden");
    }

    document.querySelectorAll(".budget-filter").forEach(button => {
      button.addEventListener("click", () => setFilter("budget", button.dataset.value));
    });

    document.querySelectorAll(".income-filter").forEach(button => {
      button.addEventListener("click", () => setFilter("income", button.dataset.value));
    });


    const THEME_STORAGE_KEY = "relocation-open-book-theme";

    function getActiveTheme() {
      return document.documentElement.classList.contains("dark") ? "dark" : "light";
    }

    function updateThemeButton() {
      const button = document.getElementById("themeToggleButton");
      if (!button) return;

      const dark = getActiveTheme() === "dark";
      const label = dark ? "Включить светлую тему" : "Включить тёмную тему";
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
      button.setAttribute("aria-pressed", String(dark));
    }

    function applyTheme(theme, persist = true) {
      const normalizedTheme = theme === "dark" ? "dark" : "light";
      const dark = normalizedTheme === "dark";

      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.dataset.theme = normalizedTheme;

      const themeMeta = document.getElementById("themeColorMeta");
      if (themeMeta) {
        themeMeta.setAttribute("content", dark ? "#080C15" : "#F7F8FC");
      }

      if (persist) {
        try {
          localStorage.setItem(THEME_STORAGE_KEY, normalizedTheme);
        } catch (error) {
          console.warn("Не удалось сохранить тему.", error);
        }
      }

      updateThemeButton();

      if (
        activeProfileTab === "map" &&
        activeProfileCountryId &&
        !document.getElementById("countryProfileModal")?.classList.contains("hidden")
      ) {
        const activeCountry = getCountry(activeProfileCountryId);
        if (activeCountry?.visaMap?.generatedFromWikipediaSvg) {
          requestAnimationFrame(() => renderProfileMap(activeCountry));
        }
      } else if (profileMapInstance && typeof profileMapInstance.updateSize === "function") {
        requestAnimationFrame(() => profileMapInstance?.updateSize?.());
      }
    }

    function toggleTheme() {
      applyTheme(getActiveTheme() === "dark" ? "light" : "dark");
    }

    document.getElementById("themeToggleButton")?.addEventListener("click", toggleTheme);
    applyTheme(getActiveTheme(), false);

    document.querySelectorAll(".citizenship-filter").forEach(button => {
      button.addEventListener("click", () => setFilter("citizenship", button.dataset.value));
    });

    globalSearch.addEventListener("input", event => {
      state.search = event.target.value;
      renderAll();
    });

    globalSearch.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        state.search = "";
        globalSearch.value = "";
        renderAll();
      }
    });

    document.addEventListener("keydown", event => {
      const isCommandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

      if (isCommandK) {
        event.preventDefault();
        globalSearch.focus();
      }

      if (event.key === "Escape") {
        if (!document.getElementById("historyModal").classList.contains("hidden")) closeHistoryModal();
        else if (!document.getElementById("reportModal").classList.contains("hidden")) closeReportModal();
        else if (!document.getElementById("updatesModal").classList.contains("hidden")) closeUpdatesModal();
        else if (!document.getElementById("caseModal").classList.contains("hidden")) closeCaseModal();
        else if (!document.getElementById("matcherModal").classList.contains("hidden")) closeMatcher();
        else if (!document.getElementById("countryProfileModal").classList.contains("hidden")) closeCountryProfile();
        else if (!document.getElementById("compareModal").classList.contains("hidden")) closeCompareModal();
        else if (!document.getElementById("mobileFilterDrawer").classList.contains("hidden")) closeMobileFilters();
      }
    });

    desktopSort.addEventListener("change", event => updateSort(event.target.value));
    mobileSortSelect.addEventListener("change", event => updateSort(event.target.value));

    document.getElementById("mobileSortButton").addEventListener("click", openMobileFilters);
    document.getElementById("mobileFilterButton").addEventListener("click", openMobileFilters);
    document.getElementById("mobileFilterSummaryButton").addEventListener("click", openMobileFilters);
    document.getElementById("closeMobileFilter").addEventListener("click", closeMobileFilters);
    document.getElementById("mobileFilterOverlay").addEventListener("click", closeMobileFilters);
    document.getElementById("applyMobileFilters").addEventListener("click", closeMobileFilters);

    document.getElementById("resetFiltersDesktop").addEventListener("click", resetFilters);
    document.getElementById("resetFiltersMobile").addEventListener("click", resetFilters);
    document.getElementById("emptyResetButton").addEventListener("click", resetFilters);

    document.getElementById("headerMatcherButton")?.addEventListener("click", openMatcher);
    document.getElementById("heroMatcherButton")?.addEventListener("click", openMatcher);
    document.getElementById("closeMatcherButton")?.addEventListener("click", closeMatcher);
    document.getElementById("matcherBackdrop")?.addEventListener("click", closeMatcher);
    document.getElementById("matcherBackButton")?.addEventListener("click", () => {
      if (matcherStep > 0) {
        matcherStep -= 1;
        renderMatcherStep();
      }
    });
    document.getElementById("matcherNextButton")?.addEventListener("click", () => {
      if (matcherStep < matcherSteps.length - 1) {
        matcherStep += 1;
        renderMatcherStep();
      } else {
        finishMatcher();
      }
    });

    document.getElementById("closeCaseButton")?.addEventListener("click", closeCaseModal);
    document.getElementById("caseBackdrop")?.addEventListener("click", closeCaseModal);
    document.getElementById("caseForm")?.addEventListener("submit", event => {
      event.preventDefault();
      if (!activeCaseCountryId) return;

      saveCountryCase(activeCaseCountryId, {
        route: document.getElementById("caseRoute").value,
        nationality: document.getElementById("caseNationality").value.trim(),
        office: document.getElementById("caseOffice").value.trim(),
        outcome: document.getElementById("caseOutcome").value,
        statusMonths: Number(document.getElementById("caseStatusMonths").value),
        totalMonths: Number(document.getElementById("caseTotalMonths").value),
        blocker: document.getElementById("caseBlocker").value,
        note: document.getElementById("caseNote").value.trim(),
        hasProof: document.getElementById("caseHasProof").checked
      });

      document.getElementById("caseForm").reset();
      closeCaseModal();
      showToast("Кейс сохранён как локальный самоотчёт");
      if (activeProfileCountryId === activeCaseCountryId && activeProfileTab === "practice") {
        renderPracticeTab(getCountry(activeCaseCountryId));
      }
    });

    document.getElementById("headerUpdatesButton")?.addEventListener("click", openUpdatesModal);
    document.getElementById("closeUpdatesButton")?.addEventListener("click", closeUpdatesModal);
    document.getElementById("updatesBackdrop")?.addEventListener("click", closeUpdatesModal);

    document.getElementById("closeReportButton")?.addEventListener("click", closeReportModal);
    document.getElementById("reportBackdrop")?.addEventListener("click", closeReportModal);
    document.getElementById("reportForm")?.addEventListener("submit", event => {
      event.preventDefault();
      const country = getCountry(activeReportCountryId);
      if (!country) return;
      const reports = readStorage(PRODUCT_STORAGE.reports, []);
      reports.unshift({
        id: crypto.randomUUID?.() || String(Date.now()),
        countryId: country.id,
        countryName: country.name,
        factKey: document.getElementById("reportFact").value,
        reason: document.getElementById("reportReason").value,
        source: document.getElementById("reportSource").value.trim(),
        note: document.getElementById("reportNote").value.trim(),
        createdAt: new Date().toISOString(),
        status: "local-draft"
      });
      writeStorage(PRODUCT_STORAGE.reports, reports.slice(0, 100));
      closeReportModal();
      showToast("Отчёт сохранён для модерации");
    });

    document.getElementById("closeHistoryButton")?.addEventListener("click", closeHistoryModal);
    document.getElementById("historyBackdrop")?.addEventListener("click", closeHistoryModal);
    document.getElementById("shareCompareButton")?.addEventListener("click", () => {
      shareUrl(buildShareUrl("compare"), "Сравнение стран — Relocation Open Book");
    });

    document.getElementById("clearCompareButton").addEventListener("click", clearCompare);
    document.getElementById("openCompareModalButton").addEventListener("click", openCompareModal);
    document.getElementById("heroCompareButton").addEventListener("click", openCompareModal);
    document.getElementById("headerCompareButton").addEventListener("click", () => {
      if (state.compare.length >= 2) openCompareModal();
      else document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("closeCompareModal").addEventListener("click", closeCompareModal);
    document.getElementById("compareModalBackdrop").addEventListener("click", closeCompareModal);

    document.getElementById("closeCountryProfile").addEventListener("click", closeCountryProfile);
    document.getElementById("profileBackdrop").addEventListener("click", closeCountryProfile);
    document.getElementById("profileCountrySelect").addEventListener("change", event => openCountryProfile(event.target.value));
    document.getElementById("profileCompareButton").addEventListener("click", () => { if (activeProfileCountryId) toggleCompare(activeProfileCountryId); updateProfileCompareButton(); });
    document.getElementById("profileFollowButton")?.addEventListener("click", () => {
      if (activeProfileCountryId) toggleCountryFollow(activeProfileCountryId);
    });
    document.getElementById("profileShareButton")?.addEventListener("click", () => {
      const country = getCountry(activeProfileCountryId);
      shareUrl(buildShareUrl("profile"), country ? `${country.name} — Relocation Open Book` : "Relocation Open Book");
    });
    document.getElementById("profileReportButton")?.addEventListener("click", () => {
      if (activeProfileCountryId) openReportModal(activeProfileCountryId, "general");
    });
    document.getElementById("profileBriefModeButton")?.addEventListener("click", () => setProfileViewMode("brief"));
    document.getElementById("profileDetailModeButton")?.addEventListener("click", () => setProfileViewMode("detail"));
    document.querySelectorAll(".profile-tab").forEach(button => button.addEventListener("click", () => switchProfileTab(button.dataset.profileTab)));



    document.getElementById("randomCountryButton").addEventListener("click", () => {
      const filtered = getFilteredCountries();
      const pool = filtered.length ? filtered : countries;
      const country = pool[Math.floor(Math.random() * pool.length)];
      openCountryProfile(country.id);
    });

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    document.querySelectorAll(".fade-up").forEach(element => observer.observe(element));

    window.addEventListener("resize", () => { if (profileMapInstance && typeof profileMapInstance.updateSize === "function") profileMapInstance.updateSize(); });

    document.getElementById("currentYear").textContent = new Date().getFullYear();
    populateProfileCountrySelect();
    syncCountryDataHistory();
    updateUpdatesBadge();
    updateProfileModeButtons();

    renderAll();
    restoreSharedState();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Service worker registration failed', error));
  });
}
