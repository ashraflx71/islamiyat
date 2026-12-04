-- Islamiyat: fourth content expansion pack
-- Contains 3 additional hadith and 6 original educational articles.
-- All rows are DRAFT by design; nothing becomes visible to visitors until reviewed and published.
-- Idempotent by slug. Does not modify Quran tables or existing content.
WITH seed AS (
  SELECT * FROM jsonb_to_recordset($seed$
  [
    {
      "category_slug":"hadith","content_type":"hadith","title":"أي الإسلام خير؟ إطعام الطعام وإفشاء السلام",
      "slug":"hadith-feed-food-spread-salam-001",
      "summary":"حديث صحيح يجمع خصلتين من الخير: إطعام الطعام وإفشاء السلام على من عرفت ومن لم تعرف.",
      "content":{
        "text":"تُطْعِمُ الطَّعَامَ، وَتَقْرَأُ السَّلَامَ عَلَى مَنْ عَرَفْتَ وَمَنْ لَمْ تَعْرِفْ.",
        "narrator":"عبد الله بن عمرو رضي الله عنهما",
        "reference":"صحيح البخاري، حديث رقم 12، كتاب الإيمان",
        "explanation":"يرشد الحديث إلى بذل الطعام، ونشر السلام دون قصره على المعارف؛ وهما من صور حسن المعاملة وإشاعة الألفة.",
        "editorial_note":"مقتطف من جواب النبي ﷺ في بيان خير خصال الإسلام؛ يُراجع سياقه الكامل من المصدر."
      },
      "source_name":"صحيح البخاري","source_url":"https://sunnah.com/bukhari:12","authenticity_status":"صحيح"
    },
    {
      "category_slug":"hadith","content_type":"hadith","title":"من سلك طريقًا يلتمس فيه علمًا",
      "slug":"hadith-seeking-knowledge-path-001",
      "summary":"حديث صحيح في فضل طلب العلم وتفريج الكرب وإعانة المسلم.",
      "content":{
        "text":"وَمَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ.",
        "narrator":"أبو هريرة رضي الله عنه",
        "reference":"صحيح مسلم، حديث رقم 2699a",
        "explanation":"يبين الحديث فضل السعي في طلب العلم النافع، ويأتي ضمن حديث أطول يذكر إعانة المسلم والتيسير على المعسر وفضل مجالس القرآن.",
        "editorial_note":"هذا مقتطف من حديث أطول؛ راجع المصدر للسياق الكامل."
      },
      "source_name":"صحيح مسلم","source_url":"https://sunnah.com/muslim:2699a","authenticity_status":"صحيح"
    },
    {
      "category_slug":"hadith","content_type":"hadith","title":"لا تحقرن من المعروف شيئًا",
      "slug":"hadith-do-not-belittle-good-deed-001",
      "summary":"حديث صحيح يلفت إلى قيمة المعروف ولو بدا يسيرًا، ومنه طلاقة الوجه.",
      "content":{
        "text":"لَا تَحْقِرَنَّ مِنَ الْمَعْرُوفِ شَيْئًا، وَلَوْ أَنْ تَلْقَى أَخَاكَ بِوَجْهٍ طَلْقٍ.",
        "narrator":"أبو ذر رضي الله عنه",
        "reference":"صحيح مسلم، حديث رقم 2626",
        "explanation":"يدعو الحديث إلى عدم الاستهانة بأعمال الخير؛ فالكلمة الطيبة والبشاشة والمعاملة الحسنة أبواب للمعروف."
      },
      "source_name":"صحيح مسلم","source_url":"https://sunnah.com/muslim:2626","authenticity_status":"صحيح"
    },
    {
      "category_slug":"articles","content_type":"article","title":"الرفق والرحمة في التعامل مع الناس",
      "slug":"article-gentleness-mercy-daily-life-001",
      "summary":"تأمل تربوي في قيمة الرفق والرحمة في الأسرة والعمل والمجتمع.",
      "content":{
        "paragraphs":[
          "الرفق خلق كريم يظهر في اختيار الكلمات، والصبر عند الاختلاف، ومراعاة أحوال الناس، والابتعاد عن الإهانة والتعنيف.",
          "وتحتاج الأسرة إلى الرفق كما يحتاج إليه مكان العمل والشارع؛ فحسن الاستماع، واحترام الكبير، والرحمة بالصغير، ومساعدة المحتاج صور عملية لهذا الخلق.",
          "ولا يعني الرفق ترك الحق أو تضييع الحقوق، بل الجمع بين الوضوح والعدل وحسن الأسلوب. وهذه وقفة تربوية عامة وليست فتوى أو تفسيرًا تخصصيًا."
        ],
        "reference":"توجيهات عامة مستفادة من أصول الشريعة في الرحمة وحسن الخلق."
      },
      "source_name":"مقال تحريري تربوي؛ للاستئناس بآية الأنبياء 107","source_url":"https://quran.com/al-anbya/107","authenticity_status":"مقال أصلي يحتاج مراجعة تحريرية قبل النشر"
    },
    {
      "category_slug":"articles","content_type":"article","title":"إفشاء السلام وبناء الألفة بين الناس",
      "slug":"article-spreading-salam-community-001",
      "summary":"كيف يسهم السلام والتحية الطيبة في نشر المودة وتقوية الروابط الاجتماعية.",
      "content":{
        "paragraphs":[
          "السلام تحية تحمل معنى الدعاء بالأمن والرحمة، وهو من الأعمال الظاهرة التي تفتح باب التعارف والمودة بين الناس.",
          "ومن آدابه أن يحرص المسلم على نشره بتواضع، وألا يجعله حكرًا على من يعرف، وأن يقابل الناس بوجه طيب وكلمة حسنة.",
          "وتكتمل قيمة التحية حين تتبعها معاملة صادقة: حفظ الحقوق، وترك الأذى، والوفاء بالوعد، ومساعدة الجار."
        ],
        "reference":"حديث إطعام الطعام وإفشاء السلام، صحيح البخاري رقم 12."
      },
      "source_name":"صحيح البخاري، حديث 12","source_url":"https://sunnah.com/bukhari:12","authenticity_status":"مقال تربوي مستند إلى حديث صحيح؛ مراجعة تحريرية قبل النشر"
    },
    {
      "category_slug":"articles","content_type":"article","title":"الصدق وأثره في استقامة الحياة",
      "slug":"article-truthfulness-integrity-001",
      "summary":"وقفة حول الصدق في القول والوعد والعمل وأثره في الثقة بين الناس.",
      "content":{
        "paragraphs":[
          "الصدق ليس مجرد تجنب الكذب؛ بل يشمل وضوح القول، والوفاء بالوعد، وأداء الأمانة، والاعتراف بالخطأ عند وقوعه.",
          "تقوم الثقة في البيوت وأماكن العمل والمعاملات على الصدق. وإذا أخطأ الإنسان فالمصارحة والإصلاح خير من إخفاء الحقيقة وتوسيع أثر الخطأ.",
          "ومن وسائل تربية النفس على الصدق: التثبت قبل نقل الأخبار، وعدم المبالغة، ومطابقة القول للعمل قدر الاستطاعة."
        ],
        "reference":"سورة التوبة، الآية 119."
      },
      "source_name":"القرآن الكريم","source_url":"https://quran.com/at-tawbah/119","authenticity_status":"مقال تربوي مستند إلى آية قرآنية؛ ليس تفسيرًا تخصصيًا"
    },
    {
      "category_slug":"articles","content_type":"article","title":"صلة الرحم وحفظ روابط الأسرة",
      "slug":"article-keeping-family-ties-001",
      "summary":"معانٍ عملية لصلة الرحم في السؤال والزيارة والمساندة وحسن المعاملة.",
      "content":{
        "paragraphs":[
          "صلة الرحم تكون بالسؤال عن الأقارب، والزيارة بحسب الاستطاعة، ومواساة المحتاج، وإصلاح ذات البين، والكلمة الطيبة.",
          "وقد تختلف ظروف الأسر والمسافات والقدرات؛ لذلك تتنوع صور الصلة، ويحرص المرء على ما يستطيع من غير تكلف أو إضرار.",
          "وعند وجود خلاف، يكون الإصلاح والحوار الهادئ والاستعانة بأهل الحكمة من أسباب حفظ الروابط، مع مراعاة الحقوق ودفع الضرر."
        ],
        "reference":"سورة النساء، الآية 1؛ وسورة الإسراء، الآية 26."
      },
      "source_name":"القرآن الكريم","source_url":"https://quran.com/an-nisa/1","authenticity_status":"مقال تربوي مستند إلى آيات قرآنية؛ ليس فتوى"
    },
    {
      "category_slug":"articles","content_type":"article","title":"آداب طلب العلم والتثبت من المعلومة",
      "slug":"article-etiquette-seeking-knowledge-verification-001",
      "summary":"خطوات عملية للتعلم بتواضع والتحقق من المصادر قبل نشر المعلومات.",
      "content":{
        "paragraphs":[
          "من آداب طلب العلم إخلاص القصد، والتدرج في التعلم، واحترام المعلم، وحسن السؤال، والصبر على المراجعة والتكرار.",
          "وقبل نشر معلومة دينية ينبغي الرجوع إلى مصدرها، والتأكد من نص الحديث ودرجته أو موضع الآية، والتمييز بين النص الشرعي والشرح الشخصي.",
          "ومن الأمانة أن يقول المرء: لا أعلم، وألا ينسب قولًا إلى عالم أو كتاب دون تحقق. فالتثبت يحفظ العلم وحقوق الناس."
        ],
        "reference":"حديث فضل سلوك طريق العلم، صحيح مسلم رقم 2699a."
      },
      "source_name":"صحيح مسلم، حديث 2699a","source_url":"https://sunnah.com/muslim:2699a","authenticity_status":"مقال تربوي تحريري؛ يحتاج مراجعة علمية قبل النشر"
    },
    {
      "category_slug":"articles","content_type":"article","title":"العدل والإحسان في المعاملات اليومية",
      "slug":"article-justice-excellence-daily-transactions-001",
      "summary":"تطبيقات عملية للعدل والإحسان في البيت والعمل والتعامل مع الآخرين.",
      "content":{
        "paragraphs":[
          "العدل أن تعطي كل ذي حق حقه، وألا تحكم على الناس بالهوى أو المصلحة. ويبدأ ذلك من الإنصاف في الكلام، والوفاء بالالتزامات، واحترام حقوق الآخرين.",
          "أما الإحسان فيضيف إلى أداء الواجب بذل المعروف، والرفق، ومساعدة من يحتاج، والتجاوز عن الهفوات التي لا يترتب عليها ضياع حق.",
          "ويمكن تطبيق هذه المعاني في البيع والشراء والعمل والأسرة؛ فيكون الميزان هو الأمانة والإنصاف وحسن الخلق."
        ],
        "reference":"سورة النحل، الآية 90."
      },
      "source_name":"القرآن الكريم","source_url":"https://quran.com/an-nahl/90","authenticity_status":"مقال تربوي مستند إلى آية قرآنية؛ ليس تفسيرًا تخصصيًا"
    },
    {
      "category_slug":"articles","content_type":"article","title":"التيسير ورفع الحرج في حياة المسلم",
      "slug":"article-ease-no-hardship-daily-life-001",
      "summary":"تذكير بأصل التيسير مع الالتزام بالأحكام وعدم إصدار الفتاوى بغير علم.",
      "content":{
        "paragraphs":[
          "من رحمة الله بعباده أن الشريعة جاءت بما يراعي طاقتهم وأحوالهم، وأن أحكام الأعذار والرخص لها ضوابطها وأدلتها.",
          "ولا يصح أن يفتي الإنسان لنفسه أو لغيره بمجرد الرغبة؛ فالمسائل الخاصة، ولا سيما ما يتعلق بالعبادات والحقوق، تُسأل فيها جهة علمية موثوقة مع شرح الحال.",
          "ومن التيسير في التعامل اليومي: الرفق بالناس، وترك التشدد بغير علم، وعدم تحميل الآخرين ما لا يطيقون."
        ],
        "reference":"سورة البقرة، الآية 185."
      },
      "source_name":"القرآن الكريم","source_url":"https://quran.com/al-baqarah/185","authenticity_status":"مقال توعوي عام؛ لا يتضمن فتوى أو تفصيلًا فقهيًا"
    }
  ]
  $seed$::jsonb) AS x(
    category_slug text, content_type text, title text, slug text, summary text,
    content jsonb, source_name text, source_url text, authenticity_status text
  )
)
INSERT INTO public.content_items
(category_id,content_type,title,slug,summary,content,source_name,source_url,authenticity_status,status,published_at)
SELECT c.id,s.content_type,s.title,s.slug,s.summary,s.content,s.source_name,s.source_url,s.authenticity_status,'draft',NULL
FROM seed s
JOIN public.categories c ON c.slug=s.category_slug
ON CONFLICT (slug) DO NOTHING;
