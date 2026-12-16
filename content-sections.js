"use strict";

/*
 * Islamiyat published-content libraries.
 * Public rendering is read-only and accepts only published records.
 * All untrusted database values are inserted with textContent.
 */
(function () {
  const sectionMap = {
    hadith: ["hadith"],
    adhkar: ["adhkar"],
    dua: ["dua"],
    tafsir: ["tafsir"],
    seerah: ["seerah"],
    fiqh: ["fiqh"],
    articles: ["article"],
    library: ["article"]
  };

  const PAGE_SIZE = 200;      // rows fetched per request
  const RENDER_STEP = 30;     // entries rendered per "show more"
  const SEARCH_DELAY = 200;   // debounce in ms

  const labels = {
    ar: {
      search: "ابحث داخل هذه المكتبة...",
      searchLabel: "البحث داخل المكتبة",
      count: "مادة",
      more: "عرض المزيد",
      noItems: "لا يوجد محتوى منشور في هذا القسم حاليًا. ستظهر المواد بعد مراجعة مصادرها واعتمادها.",
      noResults: "لا توجد نتائج تطابق عبارة البحث.",
      loadError: "تعذر تحميل المكتبة حاليًا. يرجى المحاولة لاحقًا.",
      source: "المصدر",
      openReference: "عرض المصدر",
      narrator: "الراوي",
      reference: "التخريج والمرجع",
      explanation: "الشرح",
      meaning: "المعنى",
      timing: "وقت الذكر وفضله",
      author: "المؤلف",
      book_title: "عنوان الكتاب",
      description: "نبذة",
      surah: "السورة",
      ayah: "الآية",
      tafsir_source: "مصدر التفسير",
      topics: "موضوعات هذا الباب",
      items: "العناصر",
      sections: "الموضوعات",
      timeline: "محطات زمنية",
      originalText: "النص العربي",
      translation: "ترجمة توضيحية"
    },
    en: {
      search: "Search this library...",
      searchLabel: "Search this library",
      count: "items",
      more: "Show more",
      noItems: "No published content is available in this section yet. Items will appear after source review and approval.",
      noResults: "No results match your search.",
      loadError: "The library could not be loaded. Please try again later.",
      source: "Source",
      openReference: "Open source",
      narrator: "Narrator",
      reference: "Reference",
      explanation: "Explanation",
      meaning: "Meaning",
      timing: "Timing and virtue",
      author: "Author",
      book_title: "Book title",
      description: "Description",
      surah: "Surah",
      ayah: "Verse",
      tafsir_source: "Tafsir source",
      topics: "Topics",
      items: "Items",
      sections: "Subjects",
      timeline: "Timeline",
      originalText: "Arabic original",
      translation: "English translation"
    }
  };

  // "reference" is intentionally NOT here: it is shown once, in the source block.
  const detailKeys = [
    "narrator", "explanation", "meaning", "timing",
    "author", "book_title", "description", "surah", "ayah", "tafsir_source"
  ];

  const groupKeys = ["topics", "items", "sections", "timeline"];
  let libraryStates = [];
  let libraryErrors = [];

  function renderLibraryError(container) {
    container.textContent = labels[language()].loadError;
  }

  function language() {
    return document.documentElement.lang === "en" ? "en" : "ar";
  }

  function addText(parent, tag, value, className, direction) {
    if (typeof value !== "string" || !value.trim()) return;
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (direction) node.dir = direction;
    node.textContent = value.trim();
    parent.appendChild(node);
  }

  function addDetail(parent, key, value, t, lang) {
    const localizedValue = lang === "en" && typeof value?.[key + "_en"] === "string"
      ? value[key + "_en"] : value?.[key];
    if (typeof localizedValue !== "string" || !localizedValue.trim()) return;
    const line = document.createElement("p");
    line.className = "content-detail";
    const label = document.createElement("strong");
    label.textContent = t[key] + ": ";
    line.appendChild(label);
    line.appendChild(document.createTextNode(localizedValue.trim()));
    parent.appendChild(line);
  }

  function appendContent(parent, value, t, lang) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return;

    const arabicText = value.text_ar || value.body_ar || value.text || value.body;
    const englishText = value.text_en || value.body_en;
    if (lang === "en" && englishText) {
      addText(parent, "p", englishText, "content-body content-translation", "ltr");
      if (arabicText) addText(parent, "p", arabicText, "content-body content-original", "rtl");
    } else {
      addText(parent, "p", arabicText, "content-body content-original", "rtl");
      if (englishText) addText(parent, "p", englishText, "content-body content-translation", "ltr");
    }

    detailKeys.forEach(key => addDetail(parent, key, value, t, lang));

    const arabicParagraphs = Array.isArray(value.paragraphs) ? value.paragraphs : [];
    const englishParagraphs = Array.isArray(value.paragraphs_en) ? value.paragraphs_en : [];
    const paragraphGroups = lang === "en"
      ? [[englishParagraphs, "ltr"], [arabicParagraphs, "rtl"]]
      : [[arabicParagraphs, "rtl"], [englishParagraphs, "ltr"]];
    paragraphGroups.forEach(([paragraphs, direction]) => {
      paragraphs.forEach(paragraph => {
        addText(parent, "p", paragraph, direction === "ltr"
          ? "content-body content-translation" : "content-body content-original", direction);
      });
    });

    groupKeys.forEach(key => {
      if (!Array.isArray(value[key]) || !value[key].length) return;
      addText(parent, "h4", t[key], "content-subheading");
      const list = document.createElement("ul");
      list.className = key === "timeline" ? "content-list content-timeline" : "content-list";
      value[key].forEach(entry => {
        let line = "";
        if (typeof entry === "string") {
          line = entry;
        } else if (entry && typeof entry === "object") {
          const title = lang === "en" ? (entry.title_en || entry.title) : entry.title;
          const text = lang === "en" ? (entry.text_en || entry.text) : entry.text;
          const body = lang === "en" ? (entry.body_en || entry.body) : entry.body;
          const place = lang === "en" ? (entry.place_en || entry.place) : entry.place;
          const period = lang === "en" ? (entry.period_en || entry.period) : entry.period;
          line = [title, text, body, place, period]
            .filter(part => typeof part === "string" && part.trim()).join(" — ");
        }
        addText(list, "li", line);
      });
      if (list.childNodes.length) parent.appendChild(list);
    });
  }

  function renderEntry(item, t, lang) {
    const article = document.createElement("article");
    article.className = "content-entry";
    const content = item.content && typeof item.content === "object" && !Array.isArray(item.content)
      ? item.content : {};
    const title = lang === "en"
      ? (item.title_en || content.title_en || item.title) : item.title;
    const summary = lang === "en"
      ? (item.summary_en || content.summary_en || item.summary) : item.summary;
    addText(article, "h3", title);
    addText(article, "p", summary, "content-summary", lang === "en" ? "ltr" : "rtl");

    const body = document.createElement("div");
    body.className = "content-entry-body";
    appendContent(body, item.content, t, lang);
    if (body.childNodes.length) article.appendChild(body);

    const reference = typeof content.reference === "string" ? content.reference.trim() : "";
    const hasLink = typeof item.source_url === "string" && /^https:\/\//i.test(item.source_url);
    if (item.source_name || reference || hasLink) {
      const source = document.createElement("div");
      source.className = "content-source";
      if (item.source_name) {
        const sourceName = document.createElement("span");
        sourceName.className = "content-source-name";
        sourceName.textContent = item.source_name;
        source.appendChild(sourceName);
      }
      if (reference) {
        const citation = document.createElement("span");
        citation.className = "content-source-reference";
        citation.textContent = reference;
        source.appendChild(citation);
      }
      if (hasLink) {
        const link = document.createElement("a");
        link.href = item.source_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = t.openReference;
        link.setAttribute("aria-label", t.openReference + (item.source_name ? ": " + item.source_name : ""));
        source.appendChild(link);
      }
      article.appendChild(source);
    }
    return article;
  }

  /* ---------- Search ---------- */

  // Removes tashkeel/tatweel and unifies alef, yaa and taa marbuta forms.
  function normalizeText(value) {
    return String(value)
      .toLocaleLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Collects only string VALUES (not JSON keys or punctuation).
  function collectStrings(value, out, depth) {
    if (depth > 6 || value == null) return;
    if (typeof value === "string") {
      out.push(value);
    } else if (Array.isArray(value)) {
      value.forEach(entry => collectStrings(entry, out, depth + 1));
    } else if (typeof value === "object") {
      Object.values(value).forEach(entry => collectStrings(entry, out, depth + 1));
    }
  }

  const searchCache = new WeakMap();

  function searchableText(item) {
    let cached = searchCache.get(item);
    if (cached !== undefined) return cached;
    const parts = [item.title, item.title_en, item.summary, item.summary_en, item.source_name];
    collectStrings(item.content, parts, 0);
    cached = normalizeText(parts.filter(Boolean).join(" "));
    searchCache.set(item, cached);
    return cached;
  }

  /* ---------- Merge of the two "justice and excellence" articles ---------- */

  // Combine the published justice-and-excellence entries into one visitor-facing article.
  // Both records cite the same Quranic passage; all distinct paragraphs are retained (Arabic and English).
  function mergeJusticeArticles(items) {
    const isJusticeArticle = item => item.content_type === "article" &&
      /العدل\s*و\s*ال[إا]حسان/.test([item.title, item.summary].filter(Boolean).join(" "));
    const matches = items.filter(isJusticeArticle);
    if (matches.length < 2) return items;

    const primary = matches[0];
    const mergedContent = { ...(primary.content && typeof primary.content === "object" ? primary.content : {}) };

    const collectParagraphs = key => {
      const result = [];
      matches.forEach(item => {
        const values = item.content && Array.isArray(item.content[key]) ? item.content[key] : [];
        values.forEach(paragraph => {
          if (typeof paragraph === "string" && paragraph.trim() && !result.includes(paragraph.trim())) {
            result.push(paragraph.trim());
          }
        });
      });
      return result;
    };

    mergedContent.paragraphs = collectParagraphs("paragraphs");
    const englishParagraphs = collectParagraphs("paragraphs_en");
    if (englishParagraphs.length) mergedContent.paragraphs_en = englishParagraphs;
    mergedContent.reference = "سورة النحل، الآية 90";

    const merged = {
      ...primary,
      title: "العدل والإحسان في الحياة اليومية",
      summary: "معنى العدل والإحسان وتطبيقاتهما في البيت والعمل والمعاملات، في ضوء الآية 90 من سورة النحل.",
      title_en: "Justice and Excellence in Daily Life",
      summary_en: "The meaning of justice and excellence (ihsan) and how they apply at home, at work and in dealings, in light of Surah An-Nahl, verse 90.",
      content: mergedContent
    };

    const ids = new Set(matches.map(item => item.id));
    const firstIndex = items.findIndex(item => ids.has(item.id));
    const result = items.filter(item => !ids.has(item.id));
    result.splice(Math.max(0, firstIndex), 0, merged);
    return result;
  }

  /* ---------- Rendering ---------- */

  function renderState(state) {
    const lang = language();
    const t = labels[lang];
    const query = normalizeText(state.query);
    const matches = state.items.filter(item => !query || searchableText(item).includes(query));

    state.results.replaceChildren();
    if (!state.items.length) {
      addText(state.results, "p", t.noItems, "content-empty");
    } else if (!matches.length) {
      addText(state.results, "p", t.noResults, "content-empty");
    } else {
      matches.slice(0, state.limit).forEach(item => state.results.appendChild(renderEntry(item, t, lang)));
      if (matches.length > state.limit) {
        const more = document.createElement("button");
        more.type = "button";
        more.className = "content-library-more";
        more.textContent = t.more;
        more.addEventListener("click", () => {
          state.limit += RENDER_STEP;
          renderState(state);
        });
        state.results.appendChild(more);
      }
    }
    state.count.textContent = matches.length + " / " + state.items.length + " " + t.count;
    state.input.placeholder = t.search;
    state.input.setAttribute("aria-label", t.searchLabel);
    state.count.setAttribute("aria-label", t.count);
  }

  function setupLibrary(container, items) {
    let state = libraryStates.find(entry => entry.container === container);
    if (state) {
      state.items = items;
      state.limit = RENDER_STEP;
      renderState(state);
      return;
    }

    const tools = document.createElement("div");
    tools.className = "content-library-tools";

    const input = document.createElement("input");
    input.type = "search";
    input.className = "content-library-search";

    const count = document.createElement("span");
    count.className = "content-library-count";
    count.setAttribute("aria-live", "polite");

    const results = document.createElement("div");
    results.className = "content-library-results";

    tools.append(input, count);
    container.replaceChildren(tools, results);

    state = { container, items, input, count, results, query: "", limit: RENDER_STEP, timer: null };
    libraryStates.push(state);
    input.addEventListener("input", () => {
      clearTimeout(state.timer);
      state.timer = setTimeout(() => {
        state.query = input.value;
        state.limit = RENDER_STEP;
        renderState(state);
      }, SEARCH_DELAY);
    });
    renderState(state);
  }

  function showCachedLibraries(containers, cachedBySlug) {
    containers.forEach(container => {
      const slug = container.dataset.contentSlug;
      const cached = cachedBySlug.get(slug);
      if (cached && Array.isArray(cached.items)) {
        setupLibrary(container, cached.items);
      }
    });
  }

  /* ---------- Loading ---------- */

  async function load() {
    const client = window.supabaseClient;
    const containers = Array.from(document.querySelectorAll(".content-items[data-content-slug]"));
    if (!containers.length) return;

    const offlineStore = window.IslamiyatOfflineStore;
    const cachedBySlug = new Map();
    if (offlineStore?.getLibrary) {
      await Promise.all(containers.map(async container => {
        const slug = container.dataset.contentSlug;
        try {
          const cached = await offlineStore.getLibrary(slug);
          if (cached && Array.isArray(cached.items)) cachedBySlug.set(slug, cached);
        } catch (error) {
          console.warn("Islamiyat local library read failed:", slug, error);
        }
      }));
    }
    showCachedLibraries(containers, cachedBySlug);

    if (!client) {
      libraryErrors = containers.filter(container => !cachedBySlug.has(container.dataset.contentSlug));
      libraryErrors.forEach(renderLibraryError);
      return;
    }

    try {
      const categoriesPromise = client.from("categories").select("id,slug").eq("is_active", true);
      const itemsPromise = (async () => {
        const allItems = [];
        let from = 0;
        while (true) {
          // Secondary order by id keeps pagination stable when published_at ties.
          const { data, error } = await client.from("content_items")
            .select("id,category_id,content_type,title,summary,content,source_name,source_url,authenticity_status,published_at")
            .eq("status", "published")
            .order("published_at", { ascending: false })
            .order("id", { ascending: true })
            .range(from, from + PAGE_SIZE - 1);
          if (error) throw error;
          const page = data || [];
          allItems.push(...page);
          if (page.length < PAGE_SIZE) break;
          from += PAGE_SIZE;
        }
        return { data: allItems, error: null };
      })();
      const [categoriesResult, itemsResult] = await Promise.all([categoriesPromise, itemsPromise]);
      if (categoriesResult.error) throw categoriesResult.error;
      if (itemsResult.error) throw itemsResult.error;

      const categoryIds = new Map((categoriesResult.data || []).map(row => [row.slug, row.id]));
      const items = itemsResult.data || [];
      libraryErrors = [];
      containers.forEach(container => {
        const slug = container.dataset.contentSlug;
        const allowedTypes = sectionMap[slug] || [];
        const categoryId = categoryIds.get(slug);
        let matches = items.filter(item => {
          if (slug === "library") return Boolean(categoryId) && item.category_id === categoryId;
          return allowedTypes.includes(item.content_type) &&
            (!categoryId || !item.category_id || item.category_id === categoryId);
        });
        // Merge applies to both article views so they stay consistent.
        if (slug === "articles" || slug === "library") matches = mergeJusticeArticles(matches);
        setupLibrary(container, matches);
        if (offlineStore?.saveLibrary) {
          offlineStore.saveLibrary(slug, matches).catch(error => {
            console.warn("Islamiyat local library save failed:", slug, error);
          });
        }
      });
    } catch (error) {
      console.error("Islamiyat content loading error:", error);
      libraryErrors = containers.filter(container => !cachedBySlug.has(container.dataset.contentSlug));
      libraryErrors.forEach(renderLibraryError);
    }
  }

  const languageObserver = new MutationObserver(() => {
    libraryStates.forEach(renderState);
    libraryErrors.forEach(renderLibraryError);
  });
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  function bootContentLibraries() {
    load();
  }

  // Support normal loading and late execution after a cached-page restore.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootContentLibraries, { once: true });
  } else {
    bootContentLibraries();
  }
})();
