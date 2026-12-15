"use strict";

/*
 * ==========================================
 * ISLAMIYAT - MAIN APPLICATION
 * Arabic / English
 * Version: 3.0.0
 * Supabase Quran Integration
 * ==========================================
 */

const Islamiyat = {

  version: "3.0.0",

  language: "ar",

  quranSurahs: [],

  quranRequestId: 0,

  // Keep complete text-export state outside DOM controls so language rerenders
  // cannot lose progress or permit a second concurrent export.
  fullQuranDownloadState: { inProgress: false, message: "" },

  quranAudio: null,
  quranAudioVerses: [],
  quranAudioIndex: -1,
  quranAudioSurah: 0,

  // Keep complete-save progress outside rendered controls so language changes
  // cannot detach the active operation or lose its result.
  completeQuranSaveState: { inProgress: false, stage: "idle", checked: 0 },
  requiredOfflineShellCache: "islamiyat-pwa-v40-quran-audio-refresh-20261212",

  translations: {

    ar: {
      brand: "إسلاميات",
      tagline: "نور العلم والذكر والهداية",
      nav: ["الرئيسية", "القرآن الكريم", "الأقسام", "عن المنصة", "استوديو الفيديو", "مملكة الصور"],
      languageButton: "English",
      menuLabel: "فتح القائمة",

      heroLabel: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      heroTitle: "إسلاميات",
      heroSubtitle: "نور العلم والذكر والهداية",

      heroDescription:
        "رحلة إيمانية تجمع القرآن الكريم والسنة النبوية والأذكار والأدعية والعلوم الإسلامية في مكان واحد، بمصادر موثوقة وتجربة رقمية تليق بعظمة العلم النافع.",

      discover: "اذهب إلى القرآن الكريم",

      searchPlaceholder: "ابحث في أقسام إسلاميات...",
      searchLabel: "بحث",

      journey: "رحلتك إلى المعرفة",
      sectionsTitle: "أقسام المنصة",
      sectionsDescription: "أبواب متنوعة للعلم والعبادة والمعرفة الإسلامية.",

      categories: [
        ["القرآن الكريم", "كتاب الله وتلاوة آياته وتدبر معانيه."],
        ["الحديث النبوي", "السنة النبوية والأحاديث ومصادرها."],
        ["الأذكار", "أذكار الصباح والمساء والأذكار اليومية."],
        ["الأدعية", "الأدعية المأثورة من القرآن والسنة."],
        ["التفسير", "تفسير الآيات وفهم معاني القرآن الكريم."],
        ["السيرة النبوية", "سيرة الرسول ﷺ ومواقفه ودروسه العظيمة."],
        ["الفقه الإسلامي", "العبادات والمعاملات والأحكام الشرعية."],
        ["المقالات الإسلامية", "موضوعات نافعة ومعرفة إسلامية موثقة."],
        ["المكتبة الإسلامية", "الكتب والمراجع والمصادر العلمية."],
        ["مملكة الصور الإسلامية", "مكتبة الصور والتصاميم الإسلامية واستوديو الإبداع البصري."],
        ["استوديو الفيديو الإسلامي", "أنشئ معاينة لمقطع قصير بخلفيتك وصوتك، وصدّره من جهازك عند دعم المتصفح."]
      ],

      quranEyebrow: "كلام الله تعالى",
      quranTitle: "القرآن الكريم",
      quranNote: "جارٍ تجهيز القرآن الكريم...",

      selectSurah: "اختر السورة",
      searchSurah: "اكتب اسم السورة أو رقمها للبحث...",
      verses: "آية",
      juz: "الجزء",
      page: "الصفحة",
      sajda: "موضع سجدة",

      loadingSurahs: "جارٍ تحميل سور القرآن الكريم...",
      loadingVerses: "جارٍ تحميل الآيات...",
      loadedVerses: "تم تحميل الآيات بنجاح.",
      noSurahs: "لا توجد سور متاحة في قاعدة البيانات.",
      noVerses: "لا توجد آيات مسجلة لهذه السورة.",
      quranError: "تعذر تحميل القرآن الكريم. تحقق من الاتصال وصلاحيات القراءة.",
      quranTextIntegrityError: "توقف عرض السورة لحماية النص القرآني: توجد آية ببيانات تالفة. جارٍ مراجعة المصدر وتصحيحها.",
      databaseError: "تعذر الاتصال بقاعدة البيانات.",

      hadithEyebrow: "هدي النبي ﷺ",
      hadithTitle: "السنة النبوية",
      hadithText: "نتطلع إلى تقديم الأحاديث النبوية مع مصادرها وتخريجها وبيان درجتها وفق المراجع المعتمدة.",

      adhkarEyebrow: "طمأنينة القلب",
      adhkarTitle: "الأذكار",
      adhkarText: "أذكار الصباح والمساء والأذكار اليومية من المصادر الموثوقة.",

      duaEyebrow: "الدعاء عبادة",
      duaTitle: "الأدعية",
      duaText: "أدعية القرآن الكريم والأدعية النبوية المأثورة.",

      tafsirEyebrow: "تدبر وفهم",
      tafsirTitle: "التفسير",
      tafsirText: "فهم معاني الآيات بالرجوع إلى كتب التفسير المعتمدة.",

      seerahEyebrow: "السيرة العطرة",
      seerahTitle: "السيرة النبوية",
      seerahText: "رحلة في سيرة الرسول محمد ﷺ ومراحل حياته المباركة.",

      fiqhEyebrow: "فقه وعبادة",
      fiqhTitle: "الفقه الإسلامي",
      fiqhText: "موضوعات فقهية منظمة مع توثيق المصادر وبيان مواضع الخلاف عند الحاجة.",

      articlesEyebrow: "علم ومعرفة",
      articlesTitle: "المقالات الإسلامية",
      articlesText: "مقالات هادفة وموثوقة في العلوم والمعارف الإسلامية.",

      libraryEyebrow: "كنوز المعرفة",
      libraryTitle: "المكتبة الإسلامية",
      libraryText: "كتب ومراجع علمية إسلامية مرتبة حسب التخصص.",

      aboutEyebrow: "رسالتنا",
      aboutTitle: "العلم النافع والأمانة",
      aboutText: "نسعى إلى تقديم محتوى إسلامي موثوق، يجمع بين صحة المعلومة وسهولة الوصول واحترام عقل الزائر ووقته.",

      values: [
        ["المصداقية", "الرجوع إلى المصادر الموثوقة."],
        ["الأمانة", "الدقة في نقل النصوص الشرعية."],
        ["العلم النافع", "معرفة يسهل الوصول إليها."]
      ],

      footerTagline: "نور العلم والذكر والهداية",
      footerLinks: ["الرئيسية", "الأقسام", "عن المنصة"],
      footerPrayer: "نسأل الله أن يجعل هذا العمل خالصًا لوجهه الكريم وأن ينفع به عباده.",

      backToTop: "العودة إلى الأعلى",
      noResults: "لم نعثر على أقسام تطابق بحثك."
    },

    en: {
      brand: "Islamiyat",
      tagline: "The Light of Knowledge, Remembrance and Guidance",

      nav: ["Home", "The Holy Quran", "Sections", "About", "Video Studio", "Image Kingdom"],
      languageButton: "العربية",
      menuLabel: "Open menu",

      heroLabel: "IN THE NAME OF ALLAH, THE MOST MERCIFUL",
      heroTitle: "Islamiyat",
      heroSubtitle: "The Light of Knowledge, Remembrance and Guidance",

      heroDescription:
        "A spiritual journey bringing together the Holy Quran, Prophetic Sunnah, remembrance, supplications and Islamic knowledge in one trusted place.",

      discover: "Go to the Holy Quran",

      searchPlaceholder: "Search Islamiyat sections...",
      searchLabel: "Search",

      journey: "Your Journey to Knowledge",
      sectionsTitle: "Our Sections",
      sectionsDescription: "A variety of paths to Islamic knowledge and worship.",

      categories: [
        ["The Holy Quran", "The Book of Allah, its recitation and reflection."],
        ["Prophetic Hadith", "The Sunnah, Hadith and their sources."],
        ["Daily Remembrance", "Morning, evening and daily supplications."],
        ["Supplications", "Authentic supplications from the Quran and Sunnah."],
        ["Quran Interpretation", "Understanding the meanings of Quranic verses."],
        ["Prophet's Biography", "The life and teachings of Prophet Muhammad ﷺ."],
        ["Islamic Jurisprudence", "Worship, transactions and Islamic rulings."],
        ["Islamic Articles", "Useful and documented Islamic knowledge."],
        ["Islamic Library", "Islamic books, references and resources."],
        ["Islamic Image Kingdom", "An Islamic visual library and creative design workspace."],
        ["Islamic Video Studio", "Create a short-video preview with your own background and audio, then export it when your browser supports it."]
      ],

      quranEyebrow: "The Words of Allah",
      quranTitle: "The Holy Quran",
      quranNote: "Loading the Holy Quran...",

      selectSurah: "Select a Surah",
      searchSurah: "Search by Surah name or number...",
      verses: "Verses",
      juz: "Juz",
      page: "Page",
      sajda: "Prostration verse",

      loadingSurahs: "Loading Quran chapters...",
      loadingVerses: "Loading verses...",
      loadedVerses: "Verses loaded successfully.",
      noSurahs: "No Surahs available in the database.",
      noVerses: "No verses found for this Surah.",
      quranError: "Unable to load the Quran. Check connection and read permissions.",
      quranTextIntegrityError: "This Surah was not displayed to protect Quran accuracy: a verse record is corrupted and requires source verification.",
      databaseError: "Unable to connect to the database.",

      hadithEyebrow: "The Prophet's Guidance ﷺ",
      hadithTitle: "Prophetic Sunnah",
      hadithText: "Explore Prophetic Hadith with their sources, references and authentication.",

      adhkarEyebrow: "Peace of Heart",
      adhkarTitle: "Daily Remembrance",
      adhkarText: "Morning, evening and daily remembrance from trusted sources.",

      duaEyebrow: "Supplication is Worship",
      duaTitle: "Supplications",
      duaText: "Supplications from the Holy Quran and authentic Prophetic traditions.",

      tafsirEyebrow: "Reflection and Understanding",
      tafsirTitle: "Quran Interpretation",
      tafsirText: "Understand Quranic meanings through recognized books of interpretation.",

      seerahEyebrow: "The Blessed Biography",
      seerahTitle: "Prophet's Biography",
      seerahText: "Discover the life and journey of Prophet Muhammad ﷺ.",

      fiqhEyebrow: "Islamic Law and Worship",
      fiqhTitle: "Islamic Jurisprudence",
      fiqhText: "Organized topics with documented sources and clarification of scholarly differences.",

      articlesEyebrow: "Knowledge and Learning",
      articlesTitle: "Islamic Articles",
      articlesText: "Meaningful and reliable articles on Islamic knowledge.",

      libraryEyebrow: "Treasures of Knowledge",
      libraryTitle: "Islamic Library",
      libraryText: "Islamic books and scholarly references organized by subject.",

      aboutEyebrow: "Our Mission",
      aboutTitle: "Beneficial Knowledge and Integrity",
      aboutText: "We aim to provide reliable Islamic content through accurate information, easy access and respect for our visitors.",

      values: [
        ["Credibility", "Relying on trusted sources."],
        ["Integrity", "Accuracy in transmitting religious texts."],
        ["Beneficial Knowledge", "Knowledge made easy to access."]
      ],

      footerTagline: "The Light of Knowledge, Remembrance and Guidance",
      footerLinks: ["Home", "Sections", "About"],
      footerPrayer: "May Allah make this work sincerely for His sake and benefit His servants.",

      backToTop: "Back to top",
      noResults: "No sections match your search."
    }
  },

  /*
   * INITIALIZATION
   */

  init() {
    this.updateYear();
    this.setupNavigation();
    this.setupSearch();
    this.setupLanguage();
    this.setupBackToTop();
    this.setupMobileMenu();
    this.setupQuranFontControls();

    this.applyLanguage(this.getSavedLanguage());

    // Load Quran after applying the initial language.
    this.loadQuran();

    console.log("Islamiyat initialized:", this.version);
  },

  /*
   * QURAN READING FONT CONTROLS
   */

  setupQuranFontControls() {
    const root = document.documentElement;
    const decrease = document.getElementById("quran-font-decrease");
    const reset = document.getElementById("quran-font-reset");
    const increase = document.getElementById("quran-font-increase");
    const minimum = 22;
    const maximum = 40;
    const defaultSize = 30;
    let fontSize = defaultSize;

    try {
      const savedSize = Number(localStorage.getItem("islamiyat-quran-font-size"));
      if (Number.isFinite(savedSize) && savedSize >= minimum && savedSize <= maximum) {
        fontSize = savedSize;
      }
    } catch {
      // Use the default size when local storage is unavailable.
    }

    const applyFontSize = (nextSize) => {
      fontSize = Math.min(maximum, Math.max(minimum, nextSize));
      root.style.setProperty("--quran-font-size", fontSize + "px");
      try {
        localStorage.setItem("islamiyat-quran-font-size", String(fontSize));
      } catch {
        // Reading controls remain usable without saved preferences.
      }
      if (decrease) decrease.disabled = fontSize <= minimum;
      if (increase) increase.disabled = fontSize >= maximum;
    };

    if (decrease) decrease.addEventListener("click", () => applyFontSize(fontSize - 2));
    if (increase) increase.addEventListener("click", () => applyFontSize(fontSize + 2));
    if (reset) reset.addEventListener("click", () => applyFontSize(defaultSize));

    applyFontSize(fontSize);
  },

  /*
   * YEAR
   */

  updateYear() {
    const year = document.getElementById("current-year");

    if (year) {
      year.textContent = new Date().getFullYear();
    }
  },

  /*
   * LANGUAGE STORAGE
   */

  getSavedLanguage() {
    try {
      const saved = localStorage.getItem("islamiyat-language");
      return saved === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  },

  setupLanguage() {
    const button = document.getElementById("language-button");

    if (!button) return;

    button.addEventListener("click", () => {
      const nextLanguage = this.language === "ar" ? "en" : "ar";

      this.applyLanguage(nextLanguage);

      try {
        localStorage.setItem("islamiyat-language", nextLanguage);
      } catch {
        // Continue without saving the preference.
      }
    });
  },

  /*
   * APPLY LANGUAGE
   */

  applyLanguage(language) {
    const lang = language === "en" ? "en" : "ar";
    const t = this.translations[lang];

    this.language = lang;

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.title = lang === "ar"
      ? "إسلاميات | نور العلم والذكر والهداية"
      : "Islamiyat | Knowledge, Remembrance and Guidance";

    this.setText(".brand-text strong", t.brand);
    this.setText(".brand-text small", t.tagline);

    document.querySelectorAll(".main-nav a").forEach((link, i) => {
      if (t.nav[i]) link.textContent = t.nav[i];
    });

    const languageButton = document.getElementById("language-button");

    if (languageButton) {
      languageButton.textContent = t.languageButton;
    }

    const menuButton = document.getElementById("menu-button");

    if (menuButton) {
      menuButton.setAttribute("aria-label", t.menuLabel);
    }

    this.setText(".hero-label", t.heroLabel);
    this.setText(".hero-content h1", t.heroTitle);
    this.setText(".hero-content h2", t.heroSubtitle);
    this.setText(".hero-content > p", t.heroDescription);

    const discover = document.querySelector(".primary-button");

    if (discover) {
      const arrow = document.createElement("span");

      arrow.textContent = lang === "ar" ? "←" : "→";

      discover.replaceChildren(
        document.createTextNode(t.discover + " "),
        arrow
      );
    }

    const search = document.getElementById("site-search");

    if (search) {
      search.placeholder = t.searchPlaceholder;
      search.setAttribute("aria-label", t.searchLabel);
    }

    this.setText(".sections-section .section-eyebrow", t.journey);

    this.setText(
      ".sections-section .section-heading h2",
      t.sectionsTitle
    );

    this.setText(
      ".sections-section .section-heading p",
      t.sectionsDescription
    );

    document.querySelectorAll(".category-card").forEach((card, i) => {
      if (!t.categories[i]) return;

      const heading = card.querySelector("h3");
      const paragraph = card.querySelector("p");

      if (heading) heading.textContent = t.categories[i][0];
      if (paragraph) paragraph.textContent = t.categories[i][1];
    });

    const sections = [
      ["#quran", t.quranEyebrow, t.quranTitle, null],
      ["#hadith", t.hadithEyebrow, t.hadithTitle, t.hadithText],
      ["#adhkar", t.adhkarEyebrow, t.adhkarTitle, t.adhkarText],
      ["#dua", t.duaEyebrow, t.duaTitle, t.duaText],
      ["#tafsir", t.tafsirEyebrow, t.tafsirTitle, t.tafsirText],
      ["#seerah", t.seerahEyebrow, t.seerahTitle, t.seerahText],
      ["#fiqh", t.fiqhEyebrow, t.fiqhTitle, t.fiqhText],
      ["#articles", t.articlesEyebrow, t.articlesTitle, t.articlesText],
      ["#library", t.libraryEyebrow, t.libraryTitle, t.libraryText]
    ];

    sections.forEach(([selector, eyebrow, title, description]) => {
      const section = document.querySelector(selector);

      if (!section) return;

      const eyebrowElement = section.querySelector(".section-eyebrow");
      const titleElement = section.querySelector("h2");

      if (eyebrowElement) eyebrowElement.textContent = eyebrow;
      if (titleElement) titleElement.textContent = title;

      if (description) {
        const paragraph = section.querySelector("p");

        if (paragraph) paragraph.textContent = description;
      }
    });

    // Preserve the Quran browser when switching languages.
    const quranContainer = document.getElementById("quran-content");

    if (quranContainer) {
      if (this.quranSurahs.length > 0) {
        const previousSelect = quranContainer.querySelector(
          "#quran-surah-select"
        );

        const selectedNumber = previousSelect
          ? Number(previousSelect.value)
          : this.quranSurahs[0].surah_number;

        this.renderQuranBrowser(
          quranContainer,
          this.quranSurahs,
          selectedNumber
        );
      } else {
        quranContainer.textContent = t.quranNote;
      }
    }

    this.setText(".about-section .section-eyebrow", t.aboutEyebrow);
    this.setText(".about-section > h2", t.aboutTitle);
    this.setText(".about-section > p", t.aboutText);

    document.querySelectorAll(".value-item").forEach((item, i) => {
      if (!t.values[i]) return;

      const heading = item.querySelector("h3");
      const paragraph = item.querySelector("p");

      if (heading) heading.textContent = t.values[i][0];
      if (paragraph) paragraph.textContent = t.values[i][1];
    });

    this.setText(".site-footer h2", t.brand);

    this.setText(
      ".site-footer > p:not(.copyright):not(.footer-prayer)",
      t.footerTagline
    );

    this.setText(".footer-prayer", t.footerPrayer);

    document.querySelectorAll(".footer-links a").forEach((link, i) => {
      if (t.footerLinks[i]) {
        link.textContent = t.footerLinks[i];
      }
    });

    const backButton = document.getElementById("back-to-top");

    if (backButton) {
      backButton.setAttribute("aria-label", t.backToTop);
    }

    this.updateSearch();
  },

  /*
   * TEXT HELPER
   */

  setText(selector, value, index = null) {
    const elements = document.querySelectorAll(selector);

    if (index !== null) {
      if (elements[index]) {
        elements[index].textContent = value;
      }

      return;
    }

    elements.forEach(element => {
      element.textContent = value;
    });
  },

  /*
   * NAVIGATION
   */

  setupNavigation() {
    document.querySelectorAll('nav a[href^="#"]').forEach(link => {
      link.addEventListener("click", event => {
        const target = document.querySelector(link.getAttribute("href"));

        if (target) {
          event.preventDefault();

          target.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });

          this.closeMobileMenu();
        }
      });
    });
  },

  /*
   * MOBILE MENU
   */

  setupMobileMenu() {
    const button = document.getElementById("menu-button");
    const nav = document.querySelector(".main-nav");

    if (!button || !nav) return;

    button.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");

      button.setAttribute("aria-expanded", String(isOpen));

      button.setAttribute(
        "aria-label",
        isOpen
          ? (this.language === "ar" ? "إغلاق القائمة" : "Close menu")
          : this.translations[this.language].menuLabel
      );
    });

    document.addEventListener("click", event => {
      if (
        !nav.contains(event.target) &&
        !button.contains(event.target)
      ) {
        this.closeMobileMenu();
      }
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        this.closeMobileMenu();
      }
    });
  },

  closeMobileMenu() {
    const nav = document.querySelector(".main-nav");
    const button = document.getElementById("menu-button");

    if (!nav || !button) return;

    nav.classList.remove("is-open");

    button.setAttribute("aria-expanded", "false");

    button.setAttribute(
      "aria-label",
      this.translations[this.language].menuLabel
    );
  },

  /*
   * SEARCH
   */

  setupSearch() {
    const input = document.getElementById("site-search");

    if (!input) return;

    input.addEventListener("input", () => {
      this.updateSearch();
    });
  },

  updateSearch() {
    const input = document.getElementById("site-search");
    const cards = document.querySelectorAll(".category-card");

    if (!input || !cards.length) return;

    const query = input.value.trim().toLocaleLowerCase();

    let visibleCount = 0;

    cards.forEach(card => {
      const content = card.textContent.toLocaleLowerCase();
      const matches = content.includes(query);

      card.hidden = !matches;

      if (matches) visibleCount++;
    });

    let message = document.getElementById("search-no-results");

    if (!message) {
      message = document.createElement("p");

      message.id = "search-no-results";
      message.className = "search-no-results";

      const grid = document.querySelector(".categories-grid");

      if (grid) {
        grid.insertAdjacentElement("afterend", message);
      }
    }

    if (message) {
      message.textContent = this.translations[this.language].noResults;

      message.hidden = query === "" || visibleCount > 0;
    }
  },

  /*
   * BACK TO TOP
   */

  setupBackToTop() {
    const button = document.getElementById("back-to-top");

    if (!button) return;

    const updateVisibility = () => {
      button.classList.toggle(
        "is-visible",
        window.scrollY > 350
      );
    };

    window.addEventListener("scroll", updateVisibility, {
      passive: true
    });

    button.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });

    updateVisibility();
  },

  /*
   * ==========================================
   * SUPABASE - QURAN
   * ==========================================
   */

  async loadQuran() {
    const container = document.getElementById("quran-content");

    if (!container) return;

    const client = window.supabaseClient;
    const t = this.translations[this.language];

    container.setAttribute("aria-busy", "true");

    container.textContent = t.loadingSurahs;

    if (!client) {
      try {
        const savedSurahs = await window.IslamiyatOfflineStore?.getSurahs();
        if (Array.isArray(savedSurahs) && savedSurahs.length) {
          this.quranSurahs = savedSurahs;
          this.renderQuranBrowser(container, savedSurahs, savedSurahs[0].surah_number);
          container.setAttribute("aria-busy", "false");
          return;
        }
      } catch (storageError) {
        console.warn("Islamiyat offline Quran index unavailable:", storageError);
      }
      container.setAttribute("aria-busy", "false");
      container.textContent = t.databaseError;
      return;
    }

    try {
      const { data, error } = await client
        .from("quran_surahs")
        .select(
          "surah_number,name_ar,revelation_type,ayah_count"
        )
        .order("surah_number", { ascending: true });

      if (error) throw error;

      if (!Array.isArray(data) || data.length === 0) {
        container.setAttribute("aria-busy", "false");
        container.textContent = t.noSurahs;
        return;
      }

      this.quranSurahs = data;

      try {
        await window.IslamiyatOfflineStore?.saveSurahs(data);
      } catch (storageError) {
        console.warn("Islamiyat could not cache the Surah list:", storageError);
      }

      this.renderQuranBrowser(
        container,
        data,
        data[0].surah_number
      );

    } catch (error) {
      console.error("Islamiyat Quran loading error:", error);

      try {
        const savedSurahs = await window.IslamiyatOfflineStore?.getSurahs();
        if (Array.isArray(savedSurahs) && savedSurahs.length) {
          this.quranSurahs = savedSurahs;
          this.renderQuranBrowser(container, savedSurahs, savedSurahs[0].surah_number);
          container.setAttribute("aria-busy", "false");
          return;
        }
      } catch (storageError) {
        console.warn("Islamiyat offline Quran index unavailable:", storageError);
      }

      container.setAttribute("aria-busy", "false");
      container.textContent = this.translations[this.language].quranError;
    }
  },

  /*
   * RENDER SURAH SELECTOR
   */

  async getOfflineShellReadiness() {
    if (!("serviceWorker" in navigator) || typeof MessageChannel !== "function") {
      return { ready: false, reason: "unsupported" };
    }

    let registration;
    try {
      registration = await navigator.serviceWorker.getRegistration();
    } catch (_) {
      return { ready: false, reason: "registration-unavailable" };
    }

    const worker = navigator.serviceWorker.controller || registration?.active;
    if (!worker) return { ready: false, reason: "no-active-worker" };

    return new Promise(resolve => {
      const channel = new MessageChannel();
      const timeout = setTimeout(() => {
        channel.port1.close();
        resolve({ ready: false, reason: "status-timeout" });
      }, 2500);

      channel.port1.onmessage = event => {
        clearTimeout(timeout);
        channel.port1.close();
        resolve(event.data || { ready: false, reason: "empty-status" });
      };

      try {
        worker.postMessage({ type: "GET_SHELL_STATUS" }, [channel.port2]);
      } catch (_) {
        clearTimeout(timeout);
        channel.port1.close();
        resolve({ ready: false, reason: "status-message-failed" });
      }
    });
  },

  getCompleteQuranSaveMessage() {
    const state = this.completeQuranSaveState;
    const ar = this.language === "ar";
    if (state.stage === "starting") return ar
      ? "جارٍ تنزيل القرآن كاملًا والتحقق من الآيات قبل الحفظ على الهاتف..."
      : "Downloading the complete Quran and validating every verse before saving on this device...";
    if (state.stage === "checking") return ar
      ? "تم فحص " + state.checked + " من 6236 آية..."
      : "Checked " + state.checked + " of 6,236 verses...";
    if (state.stage === "saved") return ar
      ? "تم حفظ القرآن الكريم كاملًا، وتم التحقق من جاهزية ملفات التطبيق للعمل دون إنترنت."
      : "The complete Quran is saved, and the application shell is verified for offline startup.";
    if (state.stage === "saved-online-only") return ar
      ? "تم حفظ نص القرآن على الهاتف، لكن لم نتأكد بعد من جاهزية التطبيق دون إنترنت. ابق متصلًا، حدّث الصفحة، وأعد فتح التطبيق قبل الاعتماد على وضع عدم الاتصال."
      : "The Quran text is saved on this device, but offline app startup is not verified. Stay online, refresh, and reopen the app before relying on offline mode.";
    if (state.stage === "update-required") return ar
      ? "يلزم تحديث ملفات إسلاميات. أغلق نوافذ التطبيق القديمة، واتصل بالإنترنت ثم أعد فتح الموقع قبل الحفظ."
      : "Islamiyat needs an app update. Close older app tabs, reconnect, and reopen the site before saving.";
    if (state.stage === "failed") return ar
      ? "لم يكتمل حفظ القرآن كاملًا. لم نعرض رسالة نجاح؛ تحقق من الاتصال ومساحة التخزين ثم أعد المحاولة."
      : "The complete Quran was not saved. Check your connection and device storage, then try again.";
    return "";
  },

  updateCompleteQuranSaveUI() {
    const button = document.querySelector(".quran-full-offline-save");
    const status = document.querySelector(".quran-full-offline-status");
    if (button) button.disabled = this.completeQuranSaveState.inProgress;
    if (status) status.textContent = this.getCompleteQuranSaveMessage();
  },

  updateFullQuranDownloadUI() {
    const button = document.querySelector(".quran-full-download-button");
    const status = document.querySelector(".quran-full-download-status");
    if (button) button.disabled = this.fullQuranDownloadState.inProgress;
    if (status) status.textContent = this.fullQuranDownloadState.message;
  },

  renderQuranBrowser(container, surahs, selectedNumber) {
    const t = this.translations[this.language];

    container.replaceChildren();

    const wrapper = document.createElement("div");
    wrapper.className = "quran-browser";

    const label = document.createElement("label");

    label.htmlFor = "quran-surah-select";
    label.textContent = t.selectSurah;

    const search = document.createElement("input");
    search.type = "search";
    search.id = "quran-surah-search";
    search.className = "quran-surah-search";
    search.placeholder = t.searchSurah;
    search.setAttribute("aria-label", t.searchSurah);
    search.autocomplete = "off";

    const select = document.createElement("select");
    select.id = "quran-surah-select";
    select.className = "quran-surah-select";

    surahs.forEach(surah => {
      const option = document.createElement("option");

      option.value = String(surah.surah_number);

      option.textContent =
        `${surah.surah_number}. ${surah.name_ar} (${surah.ayah_count} ${t.verses})`;

      if (Number(surah.surah_number) === Number(selectedNumber)) {
        option.selected = true;
      }

      select.appendChild(option);
    });

    const offlineSave = document.createElement("button");
    offlineSave.type = "button";
    offlineSave.className = "quran-offline-save";
    offlineSave.textContent = this.language === "ar"
      ? "⬇ تنزيل السورة المحددة وحفظها دون إنترنت"
      : "⬇ Download the selected Surah for offline reading";
    offlineSave.addEventListener("click", () => {
      this.loadSurahVerses(Number(select.value), details, verses, status, true);
    });

    const fullDownloadButton = document.createElement("button");
    fullDownloadButton.type = "button";
    fullDownloadButton.className = "quran-download-button quran-full-download-button";
    fullDownloadButton.textContent = this.language === "ar"
      ? "⬇ تنزيل القرآن الكريم كاملًا (114 سورة)"
      : "⬇ Download the complete Quran (114 Surahs)";
    fullDownloadButton.disabled = this.fullQuranDownloadState.inProgress;

    const fullDownloadStatus = document.createElement("p");
    fullDownloadStatus.className = "quran-status quran-full-download-status";
    fullDownloadStatus.setAttribute("role", "status");
    fullDownloadStatus.setAttribute("aria-live", "polite");
    fullDownloadStatus.textContent = this.fullQuranDownloadState.message;

    const fullOfflineButton = document.createElement("button");
    fullOfflineButton.type = "button";
    fullOfflineButton.className = "quran-offline-save quran-full-offline-save";
    fullOfflineButton.textContent = this.language === "ar"
      ? "⬇ حفظ القرآن الكريم كاملًا دون إنترنت (114 سورة)"
      : "⬇ Save the complete Quran for offline reading (114 Surahs)";

    fullOfflineButton.disabled = this.completeQuranSaveState.inProgress;

    const fullOfflineStatus = document.createElement("p");
    fullOfflineStatus.className = "quran-status quran-full-offline-status";
    fullOfflineStatus.setAttribute("role", "status");
    fullOfflineStatus.setAttribute("aria-live", "polite");
    fullOfflineStatus.textContent = this.getCompleteQuranSaveMessage();

    const sourceCredit = document.createElement("p");
    sourceCredit.className = "quran-source-credit";
    sourceCredit.append(document.createTextNode(
      this.language === "ar" ? "مرجع النص والتحقق: " : "Quran text and verification source: "
    ));
    const sourceLink = document.createElement("a");
    sourceLink.href = "https://tanzil.net";
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Tanzil Project (Uthmani 1.1)";
    sourceCredit.appendChild(sourceLink);

    const details = document.createElement("div");
    details.className = "quran-surah-details";

    const status = document.createElement("p");
    status.className = "quran-status";

    const audioControls = document.createElement("div");
    audioControls.className = "quran-audio-controls";
    audioControls.id = "quran-audio-controls";
    audioControls.setAttribute("aria-label", this.language === "ar" ? "مشغل تلاوة القرآن" : "Quran recitation player");

    const verses = document.createElement("div");
    verses.className = "quran-verses";
    verses.id = "quran-verses";

    wrapper.append(
      label,
      search,
      select,
      offlineSave,
      fullOfflineButton,
      fullOfflineStatus,
      sourceCredit,
      fullDownloadButton,
      fullDownloadStatus,
      details,
      status,
      audioControls,
      verses
    );

    container.appendChild(wrapper);

    fullOfflineButton.addEventListener("click", async () => {
      if (this.completeQuranSaveState.inProgress) return;
      this.completeQuranSaveState = { inProgress: true, stage: "starting", checked: 0 };
      this.updateCompleteQuranSaveUI();
      try {
        const client = window.supabaseClient;
        const offlineStore = window.IslamiyatOfflineStore;
        if (
          !client ||
          offlineStore?.version !== 3 ||
          typeof offlineStore?.saveCompleteQuran !== "function"
        ) {
          this.completeQuranSaveState.stage = "update-required";
          return;
        }

        const orderedSurahs = [...this.quranSurahs].sort(
          (a, b) => Number(a.surah_number) - Number(b.surah_number)
        );

        const allVerses = [];
        const pageSize = 500;
        // Keyset pagination by Surah and Ayah avoids gaps or duplicates even
        // when the API returns fewer rows than requested because of a row cap.
        for (const surahInfo of orderedSurahs) {
          const surahNumber = Number(surahInfo.surah_number);
          let lastAyahNumber = 0;
          while (true) {
            const { data, error } = await client
              .from("quran_verses")
              .select("surah_number,ayah_number,text_uthmani,juz_number,page_number,hizb_quarter,sajda")
              .eq("surah_number", surahNumber)
              .gt("ayah_number", lastAyahNumber)
              .order("ayah_number", { ascending: true })
              .range(0, pageSize - 1);
            if (error) throw error;
            if (!Array.isArray(data) || data.length === 0) break;
            const nextLastAyahNumber = Number(data[data.length - 1].ayah_number);
            if (!Number.isInteger(nextLastAyahNumber) || nextLastAyahNumber <= lastAyahNumber) {
              throw new Error("Quran pagination did not advance for Surah " + surahNumber);
            }
            allVerses.push(...data);
            lastAyahNumber = nextLastAyahNumber;
            this.completeQuranSaveState.stage = "checking";
            this.completeQuranSaveState.checked = allVerses.length;
            this.updateCompleteQuranSaveUI();
          }
        }
        if (
          orderedSurahs.length !== 114 ||
          allVerses.length !== 6236 ||
          orderedSurahs.some((surah, index) => Number(surah.surah_number) !== index + 1)
        ) {
          throw new Error("Unexpected Quran surah or verse record count.");
        }

        const grouped = new Map();
        for (const verse of allVerses) {
          const number = Number(verse.surah_number);
          if (!grouped.has(number)) grouped.set(number, []);
          grouped.get(number).push(verse);
        }

        for (const surahInfo of orderedSurahs) {
          const number = Number(surahInfo.surah_number);
          const versesForSurah = grouped.get(number) || [];
          const integrity = window.IslamiyatQuranIntegrity?.validateVerses(
            versesForSurah,
            surahInfo.ayah_count
          );
          if (!integrity?.valid) {
            throw new Error("Quran integrity check failed for surah " + number);
          }
        }
        if (grouped.size !== 114) {
          throw new Error("Unexpected Quran surah grouping.");
        }

        // Compare every verse against the verbatim Tanzil Uthmani 1.1 source.
        // Only documented presentation marks are ignored by the comparator;
        // the displayed and saved text_uthmani values remain unchanged.
        const referenceResponse = await fetch("./quran-uthmani-1.1.txt");
        if (!referenceResponse.ok) {
          throw new Error("The independent Tanzil Uthmani 1.1 reference is unavailable.");
        }
        const referenceText = await referenceResponse.text();
        const referenceCheck = window.IslamiyatQuranIntegrity?.compareVersesToReference(
          allVerses,
          orderedSurahs,
          referenceText
        );
        if (!referenceCheck?.valid) {
          throw new Error(
            "Independent Quran reference comparison failed: " +
            (referenceCheck?.reason || "reference validator unavailable") +
            (referenceCheck?.surah ? " at Surah " + referenceCheck.surah : "") +
            (referenceCheck?.ayah ? ", verse " + referenceCheck.ayah : "")
          );
        }

        // Commit both indexes and all verses in one IndexedDB transaction.
        // A failed save must not report success or leave a partially saved Quran.
        await offlineStore.saveCompleteQuran(orderedSurahs, allVerses);
        const shellStatus = await this.getOfflineShellReadiness();
        this.completeQuranSaveState.stage =
          shellStatus?.ready && shellStatus.cacheName === this.requiredOfflineShellCache
            ? "saved"
            : "saved-online-only";
      } catch (error) {
        console.error("Complete Quran offline save failed:", error);
        this.completeQuranSaveState.stage =
          String(error?.message || "").includes("Close older Islamiyat tabs")
            ? "update-required"
            : "failed";
      } finally {
        this.completeQuranSaveState.inProgress = false;
        this.updateCompleteQuranSaveUI();
      }
    });

    fullDownloadButton.addEventListener("click", async () => {
      if (this.fullQuranDownloadState.inProgress) return;
      this.fullQuranDownloadState.inProgress = true;
      this.fullQuranDownloadState.message = this.language === "ar"
        ? "جارٍ تنزيل الآيات والتحقق من سلامة النص القرآني..."
        : "Downloading verses and verifying Quran text integrity...";
      this.updateFullQuranDownloadUI();
      try {
        const client = window.supabaseClient;
        if (!client) throw new Error("Supabase client unavailable");

        const orderedSurahs = [...this.quranSurahs].sort(
          (a, b) => Number(a.surah_number) - Number(b.surah_number)
        );

        const allVerses = [];
        const pageSize = 500;
        // Keyset pagination by Surah and Ayah avoids gaps or duplicates even
        // when the API returns fewer rows than requested because of a row cap.
        for (const surahInfo of orderedSurahs) {
          const surahNumber = Number(surahInfo.surah_number);
          let lastAyahNumber = 0;
          while (true) {
            const { data, error } = await client
              .from("quran_verses")
              .select("surah_number,ayah_number,text_uthmani")
              .eq("surah_number", surahNumber)
              .gt("ayah_number", lastAyahNumber)
              .order("ayah_number", { ascending: true })
              .range(0, pageSize - 1);
            if (error) throw error;
            if (!Array.isArray(data) || data.length === 0) break;
            const nextLastAyahNumber = Number(data[data.length - 1].ayah_number);
            if (!Number.isInteger(nextLastAyahNumber) || nextLastAyahNumber <= lastAyahNumber) {
              throw new Error("Quran pagination did not advance for Surah " + surahNumber);
            }
            allVerses.push(...data);
            lastAyahNumber = nextLastAyahNumber;
            this.fullQuranDownloadState.message = this.language === "ar"
              ? "تم تحميل " + allVerses.length + " آية، جارٍ التحقق..."
              : allVerses.length + " verses loaded; verifying...";
            this.updateFullQuranDownloadUI();
          }
        }
        if (orderedSurahs.length !== 114 || allVerses.length !== 6236) {
          throw new Error("Unexpected Quran record count: " + allVerses.length);
        }

        const grouped = new Map();
        for (const verse of allVerses) {
          const number = Number(verse.surah_number);
          if (!grouped.has(number)) grouped.set(number, []);
          grouped.get(number).push(verse);
        }

        // Independently compare every exported verse with the bundled Tanzil Uthmani 1.1 reference.
        const referenceResponse = await fetch("./quran-uthmani-1.1.txt");
        if (!referenceResponse.ok) {
          throw new Error("The independent Tanzil Uthmani 1.1 reference is unavailable.");
        }
        const referenceText = await referenceResponse.text();
        const referenceCheck = window.IslamiyatQuranIntegrity?.compareVersesToReference(
          allVerses,
          orderedSurahs,
          referenceText
        );
        if (!referenceCheck?.valid) {
          throw new Error(
            "Independent Quran reference comparison failed: " +
            (referenceCheck?.reason || "reference validator unavailable") +
            (referenceCheck?.surah ? " at Surah " + referenceCheck.surah : "") +
            (referenceCheck?.ayah ? ", verse " + referenceCheck.ayah : "")
          );
        }

        const output = [
          "إسلاميات | القرآن الكريم كاملًا",
          "114 سورة | 6236 آية",
          ""
        ];
        for (const surahInfo of orderedSurahs) {
          const number = Number(surahInfo.surah_number);
          const versesForSurah = grouped.get(number) || [];
          const integrity = window.IslamiyatQuranIntegrity?.validateVerses(
            versesForSurah,
            surahInfo.ayah_count
          );
          if (!integrity?.valid) {
            throw new Error("Quran integrity check failed for surah " + number);
          }

          output.push("سورة " + surahInfo.name_ar);
          output.push(...versesForSurah.map(
            verse => verse.text_uthmani + " ﴿" + verse.ayah_number + "﴾"
          ));
          output.push("");
        }

        const blob = new Blob(["\uFEFF", output.join("\n")], {
          type: "text/plain;charset=utf-8"
        });
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = "islamiyat-holy-quran-complete-114-surahs.txt";
        link.rel = "noopener";
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);

        this.fullQuranDownloadState.message = this.language === "ar"
          ? "تم التحقق من القرآن كاملًا وبدأ تنزيل الملف. ستجده في مجلد التنزيلات."
          : "The complete Quran was verified and the download started. Check your Downloads folder.";
        this.updateFullQuranDownloadUI();
      } catch (error) {
        console.error("Complete Quran download failed:", error);
        this.fullQuranDownloadState.message = this.language === "ar"
          ? "توقف التنزيل حفاظًا على صحة النص القرآني. تحقق من الاتصال وقاعدة البيانات ثم أعد المحاولة."
          : "Download stopped to protect Quran accuracy. Check the connection and database, then retry.";
        this.updateFullQuranDownloadUI();
      } finally {
        this.fullQuranDownloadState.inProgress = false;
        this.updateFullQuranDownloadUI();
      }
    });

    search.addEventListener("input", () => {
      const query = search.value.trim().toLocaleLowerCase();
      Array.from(select.options).forEach(option => {
        const matches = !query || option.textContent.toLocaleLowerCase().includes(query) ||
          option.value.includes(query);
        option.hidden = !matches;
      });
      const selected = select.selectedOptions[0];
      if (selected && selected.hidden) {
        const firstMatch = Array.from(select.options).find(option => !option.hidden);
        if (firstMatch) {
          select.value = firstMatch.value;
          select.dispatchEvent(new Event("change"));
        }
      }
    });

    select.addEventListener("change", () => {
      this.loadSurahVerses(
        Number(select.value),
        details,
        verses,
        status
      );
    });

    this.loadSurahVerses(
      Number(select.value),
      details,
      verses,
      status
    );
  },

  /*
   * LOAD VERSES
   */

  stopQuranAudio() {
    if (this.quranAudio) {
      this.quranAudio.pause();
      this.quranAudio.removeAttribute("src");
      this.quranAudio.load();
    }
    this.quranAudio = null;
    this.quranAudioVerses = [];
    this.quranAudioIndex = -1;
    this.quranAudioSurah = 0;
    document.querySelectorAll(".quran-verse-item.is-playing").forEach(item => item.classList.remove("is-playing"));
  },

  /* Verse-by-verse recitation by Mishary Rashid Alafasy (Hafs, 128 kbps). */
  setupQuranAudio(verses, surahNumber, verseContainer, status) {
    const host = document.getElementById("quran-audio-controls");
    if (!host) return;

    this.stopQuranAudio();
    this.quranAudioVerses = verses;
    this.quranAudioSurah = Number(surahNumber);

    const audio = document.createElement("audio");
    audio.controls = true;
    audio.preload = "none";
    audio.className = "quran-audio-element";
    audio.setAttribute("aria-label", this.language === "ar" ? "تلاوة مشاري العفاسي" : "Mishary Alafasy recitation");
    this.quranAudio = audio;

    const heading = document.createElement("p");
    heading.className = "quran-audio-credit";
    heading.textContent = this.language === "ar"
      ? "التلاوة الصوتية: الشيخ مشاري راشد العفاسي — رواية حفص"
      : "Recitation: Sheikh Mishary Rashid Alafasy — Hafs";
    const source = document.createElement("a");
    source.href = "https://everyayah.com/data/Alafasy_128kbps/";
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.textContent = "EveryAyah.com";
    source.setAttribute("aria-label", this.language === "ar" ? "مصدر ملفات التلاوة: EveryAyah" : "Recitation audio source: EveryAyah");
    const backupSource = document.createElement("a");
    backupSource.href = "https://github.com/The-Quran-Project/Quran-Audio";
    backupSource.target = "_blank";
    backupSource.rel = "noopener noreferrer";
    backupSource.textContent = this.language === "ar" ? "المصدر الاحتياطي: The Quran Project" : "Backup source: The Quran Project";
    backupSource.setAttribute("aria-label", this.language === "ar" ? "مصدر التلاوة الاحتياطي: The Quran Project" : "Backup recitation audio source: The Quran Project");

    const actions = document.createElement("div");
    actions.className = "quran-audio-actions";
    const makeButton = (label, action, disabled = false) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.disabled = disabled;
      button.addEventListener("click", action);
      return button;
    };

    const previous = makeButton(this.language === "ar" ? "الآية السابقة" : "Previous verse", () => playAt(this.quranAudioIndex < 0 ? 0 : this.quranAudioIndex - 1));
    const playAll = makeButton(this.language === "ar" ? "ابدأ التلاوة" : "Start recitation", () => playAt(this.quranAudioIndex < 0 ? 0 : this.quranAudioIndex));
    const next = makeButton(this.language === "ar" ? "الآية التالية" : "Next verse", () => playAt(this.quranAudioIndex < 0 ? 0 : this.quranAudioIndex + 1));
    actions.append(previous, playAll, next);

    const nowPlaying = document.createElement("p");
    nowPlaying.className = "quran-audio-now-playing";
    nowPlaying.setAttribute("aria-live", "polite");
    nowPlaying.textContent = this.language === "ar" ? "اختر آية للاستماع أو ابدأ التلاوة." : "Choose a verse or start recitation.";

    const pad = value => String(value).padStart(3, "0");
    const updateVerseHighlight = activeIndex => {
      verseContainer.querySelectorAll(".quran-verse-item").forEach((item, itemIndex) => {
        const active = itemIndex === activeIndex;
        item.classList.toggle("is-playing", active);
        const button = item.querySelector(".quran-verse-play");
        if (button) button.setAttribute("aria-pressed", String(active));
      });
    };
    let retryScheduled = false;
    let retryTimer = null;
    let activeRetryCount = 0;
    let activeIndex = -1;
    let playAttemptId = 0;
    let activeSource = "";
    let activeSourceKind = "primary";
    let userPaused = false;

    const isCurrentMediaSource = () => (
      this.quranAudio === audio &&
      Boolean(activeSource) &&
      audio.currentSrc === activeSource
    );

    const showBuffering = () => {
      if (this.language === "ar") {
        nowPlaying.textContent = "جارٍ تحميل التلاوة الصوتية...";
      } else {
        nowPlaying.textContent = "Loading recitation audio...";
      }
    };

    const showManualRetryMessage = () => {
      nowPlaying.textContent = this.language === "ar"
        ? "تعذر تحميل التلاوة أثناء الإيقاف. اضغط «ابدأ التلاوة» أو اختر الآية لبدء تحميل جديد."
        : "The recitation could not load while paused. Select Start Recitation or choose the verse to load it again.";
    };

    const retryCurrentVerse = (attemptId = playAttemptId, source = activeSource) => {
      if (
        retryScheduled ||
        userPaused ||
        this.quranAudio !== audio ||
        activeIndex < 0 ||
        attemptId !== playAttemptId ||
        !source ||
        source !== activeSource ||
        !isCurrentMediaSource()
      ) return;
      if (activeRetryCount >= 1) {
        nowPlaying.textContent = this.language === "ar"
          ? "تعذر تحميل هذه الآية بعد إعادة المحاولة. تحقق من الاتصال ثم اضغط «ابدأ التلاوة» أو اختر الآية مرة أخرى."
          : "This verse could not load after one retry. Check your connection, then select Start Recitation or choose the verse again.";
        return;
      }

      retryScheduled = true;
      nowPlaying.textContent = this.language === "ar"
        ? "توقف التحميل مؤقتًا؛ جارٍ إعادة محاولة تشغيل الآية..."
        : "Audio loading stalled; retrying this verse...";
      const failedIndex = activeIndex;
      const failedAttemptId = attemptId;
      const failedSource = source;
      retryTimer = window.setTimeout(() => {
        retryTimer = null;
        if (
          userPaused ||
          (audio.paused && !audio.error) ||
          this.quranAudio !== audio ||
          this.quranAudioIndex !== failedIndex ||
          playAttemptId !== failedAttemptId ||
          activeSource !== failedSource ||
          !isCurrentMediaSource()
        ) return;
        retryScheduled = false;
        playAt(failedIndex, 1);
      }, 900);
    };

    const playAt = (index, retryCount = 0) => {
      if (index < 0 || index >= this.quranAudioVerses.length || this.quranAudio !== audio) return;
      const attemptId = ++playAttemptId;
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
        retryTimer = null;
      }
      activeIndex = index;
      activeRetryCount = retryCount;
      retryScheduled = false;
      userPaused = false;
      this.quranAudioIndex = index;
      const verse = this.quranAudioVerses[index];
      activeSourceKind = "primary";
      activeSource = `https://everyayah.com/data/Alafasy_128kbps/${pad(this.quranAudioSurah)}${pad(verse.ayah_number)}.mp3`;
      audio.src = activeSource;
      nowPlaying.textContent = this.language === "ar"
        ? `يُتلى الآن: الآية ${verse.ayah_number} — مشاري العفاسي`
        : `Now playing: verse ${verse.ayah_number} — Mishary Alafasy`;
      updateVerseHighlight(index);
      const active = verseContainer.children[index];
      if (active) active.scrollIntoView({ behavior: "smooth", block: "nearest" });
      audio.load();
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(error => {
          if (this.quranAudio !== audio || this.quranAudioIndex !== index || playAttemptId !== attemptId) return;
          if (error && error.name === "AbortError") return;
          if (userPaused) {
            // Report a real failure without overriding the listener's Pause decision.
            showManualRetryMessage();
            return;
          }
          if (error && error.name === "NotAllowedError") {
            nowPlaying.textContent = this.language === "ar"
              ? "اضغط زر التشغيل داخل المشغل لبدء التلاوة."
              : "Press Play in the audio player to start recitation.";
            return;
          }
          retryCurrentVerse();
        });
      }
    };

    audio.addEventListener("play", () => {
      // A native Play action is an explicit request to resume the current source.
      if (isCurrentMediaSource() && !audio.paused) {
        userPaused = false;
        updateVerseHighlight(this.quranAudioIndex);
      }
    });

    audio.addEventListener("playing", () => {
      if (!isCurrentMediaSource()) return;
      userPaused = false;
      retryScheduled = false;
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
        retryTimer = null;
      }
      const verse = this.quranAudioVerses[this.quranAudioIndex];
      if (!verse || this.quranAudio !== audio) return;
      nowPlaying.textContent = this.language === "ar"
        ? `يُتلى الآن: الآية ${verse.ayah_number} — مشاري العفاسي`
        : `Now playing: verse ${verse.ayah_number} — Mishary Alafasy`;
    });

    audio.addEventListener("pause", () => {
      // Ignore pauses from a previous source or an ended verse.
      if (!isCurrentMediaSource() || audio.ended) return;
      updateVerseHighlight(-1);

      // A media error may itself pause the element. Cancel any queued retry
      // and offer manual recovery instead of leaving a stale retry message.
      if (audio.error) {
        if (retryTimer !== null) {
          window.clearTimeout(retryTimer);
          retryTimer = null;
        }
        retryScheduled = false;
        showManualRetryMessage();
        return;
      }

      // A normal native Pause is the listener's decision.
      userPaused = true;
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
        retryTimer = null;
      }
      retryScheduled = false;
    });

    audio.addEventListener("waiting", () => {
      if (isCurrentMediaSource() && !userPaused) showBuffering();
    });
    audio.addEventListener("stalled", () => {
      // A stalled download is not proof that the media failed. Keep buffering
      // visible, but schedule one bounded recovery if no future audio is buffered.
      if (!isCurrentMediaSource() || userPaused) return;
      if (audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
        showBuffering();
        retryCurrentVerse();
      }
    });

    audio.addEventListener("ended", () => {
      if (!isCurrentMediaSource()) return;
      if (this.quranAudioIndex < this.quranAudioVerses.length - 1) {
        playAt(this.quranAudioIndex + 1);
      } else {
        updateVerseHighlight(-1);
        nowPlaying.textContent = this.language === "ar" ? "انتهت تلاوة السورة." : "Surah recitation finished.";
      }
    });

    audio.addEventListener("error", () => {
      // Ignore late failures from an older source or a replaced audio element.
      if (!isCurrentMediaSource() || !audio.error) return;
      if (userPaused) {
        showManualRetryMessage();
        return;
      }

      // Preserve the exact same verse and reciter when the primary host fails.
      if (activeSourceKind === "primary") {
        const verse = this.quranAudioVerses[activeIndex];
        if (!verse) return;
        activeSourceKind = "backup";
        activeSource = `https://the-quran-project.github.io/Quran-Audio/Data/1/${this.quranAudioSurah}_${verse.ayah_number}.mp3`;
        const fallbackAttemptId = playAttemptId;
        audio.src = activeSource;
        nowPlaying.textContent = this.language === "ar"
          ? "تعذر المصدر الأساسي؛ جارٍ تجربة المصدر الاحتياطي للآية نفسها..."
          : "Primary source failed; trying the backup for the same verse...";
        audio.load();
        const fallbackPromise = audio.play();
        if (fallbackPromise && typeof fallbackPromise.catch === "function") {
          fallbackPromise.catch(error => {
            if (this.quranAudio !== audio || playAttemptId !== fallbackAttemptId || activeSourceKind !== "backup") return;
            if (error && error.name === "AbortError") return;
            if (error && error.name === "NotAllowedError") {
              nowPlaying.textContent = this.language === "ar"
                ? "اضغط زر التشغيل داخل المشغل لمتابعة التلاوة."
                : "Press Play in the audio player to continue recitation.";
              return;
            }
            retryCurrentVerse(fallbackAttemptId, activeSource);
          });
        }
        return;
      }

      // A single bounded retry is allowed after the backup source also fails.
      retryCurrentVerse(playAttemptId, activeSource);
    });

    host.replaceChildren(heading, source, backupSource, actions, audio, nowPlaying);
    verseContainer.querySelectorAll(".quran-verse-play").forEach(button => {
      button.addEventListener("click", () => playAt(Number(button.dataset.ayahIndex)));
    });
  },

  async loadSurahVerses(surahNumber, details, verses, status, saveForOffline = false) {
    this.stopQuranAudio();
    const client = window.supabaseClient;
    const t = this.translations[this.language];
    const quranContainer = document.getElementById("quran-content");

    if (quranContainer) quranContainer.setAttribute("aria-busy", "true");

    const surah = this.quranSurahs.find(
      item => Number(item.surah_number) === Number(surahNumber)
    );

    if (!surah) {
      if (quranContainer) quranContainer.setAttribute("aria-busy", "false");
      status.textContent = t.noSurahs;
      return;
    }

    // Prevent old requests from replacing newer selections.
    const requestId = ++this.quranRequestId;

    details.textContent =
      `${surah.name_ar} - ${surah.ayah_count} ${t.verses}`;

    verses.replaceChildren();

    status.textContent = t.loadingVerses;

    try {
      let data = null;
      let loadedFromOffline = false;
      let cachedLocally = false;

      if (client) {
        try {
          const response = await client
            .from("quran_verses")
            .select(
              "surah_number,ayah_number,text_uthmani,juz_number,page_number,hizb_quarter,sajda"
            )
            .eq("surah_number", surahNumber)
            .order("ayah_number", { ascending: true });

          if (response.error) throw response.error;
          data = response.data;
          if (!Array.isArray(data) || data.length === 0) {
            throw new Error("Online Quran source returned no verses; trying the saved local copy.");
          }
        } catch (networkError) {
          console.warn("Islamiyat online Quran request failed or returned no verses; trying local copy.", networkError);
          data = await window.IslamiyatOfflineStore?.getVerses(surahNumber);
          loadedFromOffline = Array.isArray(data) && data.length > 0;
          if (!loadedFromOffline) throw networkError;
        }
      } else {
        data = await window.IslamiyatOfflineStore?.getVerses(surahNumber);
        loadedFromOffline = Array.isArray(data) && data.length > 0;
      }

      if (requestId !== this.quranRequestId) return;

      if (!Array.isArray(data) || data.length === 0) {
        if (quranContainer) quranContainer.setAttribute("aria-busy", "false");
        status.textContent = t.noVerses;
        return;
      }

      const integrity = window.IslamiyatQuranIntegrity?.validateVerses(data, surah.ayah_count);
      if (!integrity?.valid) {
        console.error("Quran verse integrity check failed:", {
          surah: surahNumber,
          integrity
        });
        if (quranContainer) quranContainer.setAttribute("aria-busy", "false");
        status.textContent = t.quranTextIntegrityError;
        return;
      }

      // Cache online verses only after the Quran integrity check succeeds.
      // Never overwrite a previously verified local copy with malformed data.
      if (!loadedFromOffline) {
        try {
          if (window.IslamiyatOfflineStore?.saveVerses) {
            await window.IslamiyatOfflineStore.saveVerses(data);
            cachedLocally = true;
          } else {
            throw new Error("Local Quran storage is unavailable.");
          }
        } catch (storageError) {
          console.warn("Islamiyat could not cache verified Quran verses:", storageError);
        }
      }

      const fragment = document.createDocumentFragment();

      data.forEach(verse => {
        const article = document.createElement("article");

        article.className = "quran-verse-item";

        const playButton = document.createElement("button");
        playButton.type = "button";
        playButton.className = "quran-verse-play";
        playButton.dataset.ayahIndex = String(data.indexOf(verse));
        playButton.textContent = this.language === "ar" ? "▶ استمع لهذه الآية" : "▶ Listen to this verse";
        playButton.setAttribute("aria-label", this.language === "ar" ? `استمع إلى الآية ${verse.ayah_number} بصوت مشاري العفاسي` : `Listen to verse ${verse.ayah_number} by Mishary Alafasy`);

        const text = document.createElement("p");

        text.className = "quran-verse-text";
        text.dir = "rtl";
        text.lang = "ar";

        text.textContent =
          `${verse.text_uthmani || ""} ﴿${verse.ayah_number}﴾`;

        article.append(playButton, text);

        const metadata = document.createElement("div");

        metadata.className = "quran-verse-metadata";

        metadata.textContent =
          `${t.juz}: ${verse.juz_number ?? "—"} | ` +
          `${t.page}: ${verse.page_number ?? "—"}`;

        article.appendChild(metadata);

        if (verse.sajda === true) {
          const sajda = document.createElement("span");

          sajda.className = "quran-sajda";
          sajda.textContent = t.sajda;

          article.appendChild(sajda);
        }

        fragment.appendChild(article);
      });

      if (requestId !== this.quranRequestId) return;

      verses.appendChild(fragment);
      this.setupQuranAudio(data, surahNumber, verses, status);

      if (saveForOffline) {
        status.textContent = cachedLocally || loadedFromOffline
          ? (this.language === "ar" ? "تم حفظ نص السورة على هذا الجهاز للقراءة دون إنترنت؛ التلاوة الصوتية تحتاج اتصالًا بالإنترنت حاليًا." : "The Surah text is saved on this device for offline reading; recitation audio currently requires an internet connection.")
          : (this.language === "ar" ? "تعذر حفظ السورة محلياً. تحقق من مساحة التخزين وإعدادات المتصفح." : "Could not save this Surah locally. Check browser storage and available space.");
      } else {
        status.textContent = loadedFromOffline
          ? `${this.language === "ar" ? "تُعرض نسخة محفوظة على هذا الجهاز دون إنترنت" : "Showing the copy saved on this device offline"} (${data.length})`
          : `${t.loadedVerses} (${data.length})`;
      }

      if (quranContainer) quranContainer.setAttribute("aria-busy", "false");

    } catch (error) {
      if (requestId !== this.quranRequestId) return;

      console.error("Islamiyat verse loading error:", error);

      if (quranContainer) quranContainer.setAttribute("aria-busy", "false");
      status.textContent = t.quranError;
    }
  }

};


/*
 * ==========================================
 * START APPLICATION
 * ==========================================
 */

function startIslamiyatApplication() {
  Islamiyat.init();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startIslamiyatApplication, { once: true });
} else {
  startIslamiyatApplication();
}

window.Islamiyat = Islamiyat;
