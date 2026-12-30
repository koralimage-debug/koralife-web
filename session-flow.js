"use strict";
(function (root) {
  const LANGS = ["en", "es", "fr", "pt", "ar", "yo", "ig", "ha"];
  const INDEX_KEY = "koralife.greetingIndex";
  const SEEN_KEY = "koralife.liveSeen";

  const TOD = {
    en: { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening" },
    es: { morning: "Buenos días", afternoon: "Buenas tardes", evening: "Buenas noches" },
    fr: { morning: "Bonjour", afternoon: "Bon après-midi", evening: "Bonsoir" },
    pt: { morning: "Bom dia", afternoon: "Boa tarde", evening: "Boa noite" },
    ar: { morning: "صباح الخير", afternoon: "طاب يومك", evening: "مساء الخير" },
    yo: { morning: "Ẹ káàárọ̀", afternoon: "Ẹ káàsán", evening: "Ẹ kúùrọ̀lẹ́" },
    ig: { morning: "Ụtụtụ ọma", afternoon: "Ehihie ọma", evening: "Mgbede ọma" }
  };

  const GUIDE = {
    en: { Maya: "Maya", Daniel: "Leo" },
    es: { Maya: "Maya", Daniel: "Leo" },
    fr: { Maya: "Maya", Daniel: "Leo" },
    pt: { Maya: "Maya", Daniel: "Leo" },
    ar: { Maya: "مايا", Daniel: "ليو" },
    yo: { Maya: "Maya", Daniel: "Leo" },
    ig: { Maya: "Maya", Daniel: "Leo" }
  };

  const TOPICS = {
    marriage: { en: "marriage and relationships", es: "el matrimonio y las relaciones", fr: "le mariage et les relations", pt: "o casamento e os relacionamentos", ar: "الزواج والعلاقات", yo: "ìgbéyàwó àti ìbáṣepọ̀", ig: "alụmdi na nwunye na mmekọrịta" },
    family: { en: "family and parenting", es: "la familia y la crianza", fr: "la famille et la parentalité", pt: "a família e a criação dos filhos", ar: "الأسرة وتربية الأبناء", yo: "ìdílé àti ìtọ́jú ọmọ", ig: "ezinụlọ na ịzụ ụmụ" },
    work: { en: "work and purpose", es: "el trabajo y el propósito", fr: "le travail et le sens de la vie", pt: "o trabalho e o propósito", ar: "العمل والهدف", yo: "iṣẹ́ àti ète", ig: "ọrụ na ebumnuche" },
    change: { en: "life transitions", es: "los cambios de vida", fr: "les transitions de vie", pt: "as mudanças de vida", ar: "تحولات الحياة", yo: "ìyípadà ìgbésí ayé", ig: "mgbanwe ndụ" },
    confidence: { en: "confidence", es: "la confianza", fr: "la confiance en soi", pt: "a confiança", ar: "الثقة بالنفس", yo: "ìgboyà", ig: "ntụkwasị obi" },
    loss: { en: "loss and grief", es: "la pérdida y el duelo", fr: "la perte et le deuil", pt: "a perda e o luto", ar: "الفقدان والحزن", yo: "òfò àti ìbànújẹ́", ig: "mfu na iru uju" },
    illness: { en: "illness and caregiving", es: "la enfermedad y el cuidado", fr: "la maladie et l'accompagnement", pt: "a doença e o cuidado", ar: "المرض والرعاية", yo: "àìsàn àti ìtọ́jú", ig: "ọrịa na nlekọta" },
    distress: { en: "feeling low or overwhelmed", es: "sentirse bajo de ánimo o abrumado", fr: "le découragement ou le sentiment d'être dépassé", pt: "sentir-se desanimado ou sobrecarregado", ar: "الشعور بالإحباط أو الإرهاق", yo: "ìrẹ̀wẹ̀sì tàbí ìdààmú", ig: "ịda mbà n'obi ma ọ bụ ịda mba" },
    singleparent: { en: "parenting on your own", es: "criar a los hijos en solitario", fr: "élever ses enfants seul", pt: "criar os filhos sozinho", ar: "تربية الأبناء وحدك", yo: "dídàgbà ọmọ nìkan", ig: "ịzụ ụmụ naanị gị" },
    financial: { en: "money worries", es: "las preocupaciones de dinero", fr: "les soucis d'argent", pt: "as preocupações com dinheiro", ar: "القلق بشأن المال", yo: "àníyàn owó", ig: "nchegbu ego" },
    addiction: { en: "addiction and recovery", es: "la adicción y la recuperación", fr: "la dépendance et le rétablissement", pt: "a dependência e a recuperação", ar: "الإدمان والتعافي", yo: "ìgbẹ́kùn àti ìmúpadàbọ̀", ig: "ịṅụbiga mmanya ókè na mgbake" }
  };

  const PHASES = {
    en: { encouragement: "Encouragement", prayer: "Prayer / reflection", closure: "Warm closure" },
    es: { encouragement: "Ánimo", prayer: "Oración / reflexión", closure: "Cierre cálido" },
    fr: { encouragement: "Encouragement", prayer: "Prière / réflexion", closure: "Clôture chaleureuse" },
    pt: { encouragement: "Encorajamento", prayer: "Oração / reflexão", closure: "Encerramento acolhedor" },
    ar: { encouragement: "تشجيع", prayer: "صلاة / تأمل", closure: "ختام دافئ" },
    yo: { encouragement: "Ìṣírí", prayer: "Àdúrà / àṣàrò", closure: "Ìparí pẹ̀lẹ́" },
    ig: { encouragement: "Nkwado", prayer: "Ekpere / ntugharị uche", closure: "Mmechi dị nro" }
  };

  const INVITE = {
    en: {
      title: "Your five peaceful minutes are complete",
      body: "Free live sessions are five minutes. If you would like longer, unhurried conversations, you can explore Koralife plans.",
      button: "Explore Koralife plans"
    },
    es: {
      title: "Tus cinco minutos de paz han terminado",
      body: "Las sesiones en vivo gratuitas duran cinco minutos. Si deseas conversaciones más largas y sin prisa, puedes explorar los planes de Koralife.",
      button: "Explorar los planes de Koralife"
    },
    fr: {
      title: "Vos cinq minutes paisibles sont terminées",
      body: "Les sessions en direct gratuites durent cinq minutes. Si vous souhaitez des conversations plus longues et sans hâte, vous pouvez découvrir les formules Koralife.",
      button: "Découvrir les formules Koralife"
    },
    pt: {
      title: "Seus cinco minutos de paz terminaram",
      body: "As sessões ao vivo gratuitas duram cinco minutos. Se você quiser conversas mais longas e sem pressa, pode conhecer os planos do Koralife.",
      button: "Conhecer os planos do Koralife"
    },
    ar: {
      title: "اكتملت دقائقك الخمس الهادئة",
      body: "الجلسات المباشرة المجانية مدتها خمس دقائق. إذا رغبت في محادثات أطول وأكثر هدوءًا، يمكنك الاطلاع على خطط Koralife.",
      button: "اطّلع على خطط Koralife"
    },
    yo: {
      title: "Ìṣẹ́jú márùn-ún àlàáfíà rẹ ti parí",
      body: "Ìpè láìsanwó jẹ́ ìṣẹ́jú márùn-ún. Bí o bá fẹ́ ìjíròrò tó gùn, láìkanjú, o lè wo àwọn ètò Koralife.",
      button: "Wo àwọn ètò Koralife"
    },
    ig: {
      title: "Nkeji ise nke udo gị agwụla",
      body: "Oku ndụ n'efu bụ nkeji ise. Ọ bụrụ na ịchọrọ mkparịta ụka dị ogologo, nke na-enweghị ngwa ngwa, ị nwere ike ilele atụmatụ Koralife.",
      button: "Lelee atụmatụ Koralife"
    }
  };

  const OPENERS = {
    en: {
      first: [
        (c) => c.tod + c.name + ". I'm " + c.guide + ", and I'm glad you're here" + c.topic + ". We have five peaceful minutes together: time to talk and be encouraged, a short prayer or quiet reflection if you would like, and a warm close.",
        (c) => c.tod + c.name + ". Take a gentle breath. These five peaceful minutes are yours" + c.topic + ": time to talk and be encouraged, a short prayer or quiet reflection if you wish, and a warm close.",
        (c) => "Hello" + c.name + ". Welcome to this quiet space" + c.topic + ". We'll share five peaceful minutes, with time to talk and be encouraged, a short optional prayer or quiet reflection, and a gentle close.",
        (c) => c.tod + c.name + ". You can speak freely here" + c.topic + ". For five peaceful minutes we will talk and find encouragement, leave room for a short prayer or quiet reflection if you'd like, and close warmly."
      ],
      returning: [
        (c) => c.tod + c.name + ". Welcome back. I'm " + c.guide + ", and it's good to be with you again" + c.topic + ". We have five peaceful minutes together: time to talk and be encouraged, a short prayer or quiet reflection if you would like, and a warm close.",
        (c) => c.tod + c.name + ". It's lovely to have you back. These five peaceful minutes are here for you again" + c.topic + ": time to talk and be encouraged, a short prayer or quiet reflection if you wish, and a warm close.",
        (c) => "Hello again" + c.name + ". " + c.tod + ". Thank you for returning" + c.topic + ". We'll share five peaceful minutes, with time to talk and be encouraged, a short optional prayer or quiet reflection, and a gentle close.",
        (c) => c.tod + c.name + ". Welcome back to this quiet space" + c.topic + ". For five peaceful minutes we will talk and find encouragement, leave room for a short prayer or quiet reflection if you'd like, and close warmly."
      ]
    },
    es: {
      first: [
        (c) => c.tod + c.name + ". Soy " + c.guide + ", y me alegra que estés aquí" + c.topic + ". Tenemos cinco minutos de paz juntos: tiempo para hablar y recibir ánimo, una oración breve o una reflexión tranquila si lo deseas, y un cierre cálido.",
        (c) => c.tod + c.name + ". Respira con calma. Estos cinco minutos de paz son tuyos" + c.topic + ": tiempo para hablar y recibir ánimo, una oración breve o una reflexión tranquila si quieres, y un cierre cálido.",
        (c) => "Hola" + c.name + ". " + c.tod + ". Te doy la bienvenida a este espacio tranquilo" + c.topic + ". Compartiremos cinco minutos de paz, con tiempo para hablar y recibir ánimo, una oración breve o una reflexión tranquila si lo deseas, y un cierre suave.",
        (c) => c.tod + c.name + ". Aquí puedes hablar con libertad" + c.topic + ". Durante cinco minutos de paz hablaremos y encontraremos ánimo, dejaremos espacio para una oración breve o una reflexión tranquila si lo deseas, y cerraremos con calidez."
      ],
      returning: [
        (c) => c.tod + c.name + ". Qué gusto verte de nuevo. Soy " + c.guide + ", y es bueno estar contigo otra vez" + c.topic + ". Tenemos cinco minutos de paz juntos: tiempo para hablar y recibir ánimo, una oración breve o una reflexión tranquila si lo deseas, y un cierre cálido.",
        (c) => c.tod + c.name + ". Qué alegría tenerte de vuelta. Estos cinco minutos de paz están aquí para ti otra vez" + c.topic + ": tiempo para hablar y recibir ánimo, una oración breve o una reflexión tranquila si quieres, y un cierre cálido.",
        (c) => "Hola de nuevo" + c.name + ". " + c.tod + ". Gracias por volver" + c.topic + ". Compartiremos cinco minutos de paz, con tiempo para hablar y recibir ánimo, una oración breve o una reflexión tranquila si lo deseas, y un cierre suave.",
        (c) => c.tod + c.name + ". Qué gusto recibirte de nuevo en este espacio tranquilo" + c.topic + ". Durante cinco minutos de paz hablaremos y encontraremos ánimo, dejaremos espacio para una oración breve o una reflexión tranquila si lo deseas, y cerraremos con calidez."
      ]
    },
    fr: {
      first: [
        (c) => c.tod + c.name + ". Je suis " + c.guide + ", et c'est une joie de vous accueillir" + c.topic + ". Nous avons cinq minutes paisibles ensemble : le temps de parler et d'être encouragé, une courte prière ou une réflexion calme si vous le souhaitez, et une clôture chaleureuse.",
        (c) => c.tod + c.name + ". Prenez une respiration douce. Ces cinq minutes paisibles sont à vous" + c.topic + " : le temps de parler et d'être encouragé, une courte prière ou une réflexion calme si vous le voulez, et une clôture chaleureuse.",
        (c) => "C'est bon de vous voir" + c.name + ". " + c.tod + ". Bienvenue dans cet espace calme" + c.topic + ". Nous partagerons cinq minutes paisibles, avec le temps de parler et d'être encouragé, une courte prière facultative ou une réflexion calme, et une fin douce.",
        (c) => c.tod + c.name + ". Vous pouvez parler librement ici" + c.topic + ". Pendant cinq minutes paisibles, nous parlerons et trouverons de l'encouragement, nous laisserons place à une courte prière ou une réflexion calme si vous le souhaitez, et nous terminerons avec chaleur."
      ],
      returning: [
        (c) => c.tod + c.name + ". Bon retour. Je suis " + c.guide + ", et c'est bon de vous retrouver" + c.topic + ". Nous avons cinq minutes paisibles ensemble : le temps de parler et d'être encouragé, une courte prière ou une réflexion calme si vous le souhaitez, et une clôture chaleureuse.",
        (c) => c.tod + c.name + ". C'est un plaisir de vous revoir. Ces cinq minutes paisibles sont de nouveau pour vous" + c.topic + " : le temps de parler et d'être encouragé, une courte prière ou une réflexion calme si vous le voulez, et une clôture chaleureuse.",
        (c) => "Rebonjour" + c.name + ". " + c.tod + ". Merci d'être revenu" + c.topic + ". Nous partagerons cinq minutes paisibles, avec le temps de parler et d'être encouragé, une courte prière facultative ou une réflexion calme, et une fin douce.",
        (c) => c.tod + c.name + ". Bon retour dans cet espace calme" + c.topic + ". Pendant cinq minutes paisibles, nous parlerons et trouverons de l'encouragement, nous laisserons place à une courte prière ou une réflexion calme si vous le souhaitez, et nous terminerons avec chaleur."
      ]
    },
    pt: {
      first: [
        (c) => c.tod + c.name + ". Eu sou " + c.guide + ", e fico feliz que você esteja aqui" + c.topic + ". Temos cinco minutos de paz juntos: tempo para conversar e receber encorajamento, uma oração breve ou uma reflexão tranquila se você quiser, e um encerramento acolhedor.",
        (c) => c.tod + c.name + ". Respire com calma. Estes cinco minutos de paz são seus" + c.topic + ": tempo para conversar e receber encorajamento, uma oração breve ou uma reflexão tranquila se desejar, e um encerramento acolhedor.",
        (c) => "Olá" + c.name + ". " + c.tod + ". É bom receber você neste espaço tranquilo" + c.topic + ". Vamos compartilhar cinco minutos de paz, com tempo para conversar e receber encorajamento, uma oração breve opcional ou uma reflexão tranquila, e um encerramento suave.",
        (c) => c.tod + c.name + ". Aqui você pode falar com liberdade" + c.topic + ". Durante cinco minutos de paz vamos conversar e encontrar encorajamento, deixar espaço para uma oração breve ou uma reflexão tranquila se você quiser, e encerrar com carinho."
      ],
      returning: [
        (c) => c.tod + c.name + ". Que bom ter você de volta. Eu sou " + c.guide + ", e é bom estar com você de novo" + c.topic + ". Temos cinco minutos de paz juntos: tempo para conversar e receber encorajamento, uma oração breve ou uma reflexão tranquila se você quiser, e um encerramento acolhedor.",
        (c) => c.tod + c.name + ". É uma alegria ver você novamente. Estes cinco minutos de paz estão aqui para você outra vez" + c.topic + ": tempo para conversar e receber encorajamento, uma oração breve ou uma reflexão tranquila se desejar, e um encerramento acolhedor.",
        (c) => "Olá de novo" + c.name + ". " + c.tod + ". Obrigado por voltar" + c.topic + ". Vamos compartilhar cinco minutos de paz, com tempo para conversar e receber encorajamento, uma oração breve opcional ou uma reflexão tranquila, e um encerramento suave.",
        (c) => c.tod + c.name + ". É bom receber você de volta neste espaço tranquilo" + c.topic + ". Durante cinco minutos de paz vamos conversar e encontrar encorajamento, deixar espaço para uma oração breve ou uma reflexão tranquila se você quiser, e encerrar com carinho."
      ]
    },
    ar: {
      first: [
        (c) => c.tod + c.name + ". أنا " + c.guide + "، ويسعدني أنك هنا" + c.topic + ". لدينا خمس دقائق هادئة معًا: وقت للحديث والتشجيع، وصلاة قصيرة أو تأمل هادئ إن رغبت، ثم ختام دافئ.",
        (c) => c.tod + c.name + ". لنأخذ نفسًا هادئًا. هذه الدقائق الخمس الهادئة لك" + c.topic + ": وقت للحديث والتشجيع، وصلاة قصيرة أو تأمل هادئ إن أحببت، ثم ختام دافئ.",
        (c) => "مرحبًا" + c.name + ". " + c.tod + ". أهلًا بك في هذا المكان الهادئ" + c.topic + ". سنقضي خمس دقائق هادئة، فيها وقت للحديث والتشجيع، وصلاة قصيرة اختيارية أو تأمل هادئ، ثم ختام لطيف.",
        (c) => c.tod + c.name + ". يمكنك أن تتحدث هنا بحرية" + c.topic + ". خلال خمس دقائق هادئة سنتحدث ونجد التشجيع، ونترك مجالًا لصلاة قصيرة أو تأمل هادئ إن رغبت، ونختتم بدفء."
      ],
      returning: [
        (c) => c.tod + c.name + ". أهلًا بعودتك. أنا " + c.guide + "، ويسعدني أن نلتقي مرة أخرى" + c.topic + ". لدينا خمس دقائق هادئة معًا: وقت للحديث والتشجيع، وصلاة قصيرة أو تأمل هادئ إن رغبت، ثم ختام دافئ.",
        (c) => c.tod + c.name + ". سعيد بعودتك. هذه الدقائق الخمس الهادئة لك من جديد" + c.topic + ": وقت للحديث والتشجيع، وصلاة قصيرة أو تأمل هادئ إن أحببت، ثم ختام دافئ.",
        (c) => "مرحبًا مجددًا" + c.name + ". " + c.tod + ". شكرًا لعودتك" + c.topic + ". سنقضي خمس دقائق هادئة، فيها وقت للحديث والتشجيع، وصلاة قصيرة اختيارية أو تأمل هادئ، ثم ختام لطيف.",
        (c) => c.tod + c.name + ". أهلًا بعودتك إلى هذا المكان الهادئ" + c.topic + ". خلال خمس دقائق هادئة سنتحدث ونجد التشجيع، ونترك مجالًا لصلاة قصيرة أو تأمل هادئ إن رغبت، ونختتم بدفء."
      ]
    },
    yo: {
      first: [
        (c) => c.tod + c.name + ". Èmi ni " + c.guide + ", inú mi sì dùn pé o wà níbí" + c.topic + ". A ní ìṣẹ́jú márùn-ún àlàáfíà papọ̀: àkókò láti sọ̀rọ̀ kí a sì gba ìṣírí, àdúrà kúkúrú tàbí àṣàrò tó dákẹ́ bí o bá fẹ́, àti ìparí pẹ̀lẹ́.",
        (c) => c.tod + c.name + ". Jọ̀wọ́ mí sílẹ̀ díẹ̀. Ìṣẹ́jú márùn-ún àlàáfíà yìí jẹ́ tìrẹ" + c.topic + ": àkókò láti sọ̀rọ̀ kí a sì gba ìṣírí, àdúrà kúkúrú tàbí àṣàrò tó dákẹ́ bí o bá fẹ́, àti ìparí pẹ̀lẹ́.",
        (c) => "Ẹ n lẹ́ o" + c.name + ". " + c.tod + ". Káàbọ̀ sí ibi ìdákẹ́jẹ́ yìí" + c.topic + ". A ó pin ìṣẹ́jú márùn-ún àlàáfíà, pẹ̀lú àkókò láti sọ̀rọ̀ kí a sì gba ìṣírí, àdúrà kúkúrú tí a lè yan tàbí àṣàrò tó dákẹ́, àti ìparí tó rọ̀.",
        (c) => c.tod + c.name + ". O lè sọ̀rọ̀ ní òmìnira níbí" + c.topic + ". Fún ìṣẹ́jú márùn-ún àlàáfíà, a ó sọ̀rọ̀ a ó sì rí ìṣírí, a ó fi ààyè sílẹ̀ fún àdúrà kúkúrú tàbí àṣàrò tó dákẹ́ bí o bá fẹ́, a ó sì parí pẹ̀lẹ́."
      ],
      returning: [
        (c) => c.tod + c.name + ". Káàbọ̀ padà. Èmi ni " + c.guide + ", ó sì dára láti wà pẹ̀lú rẹ lẹ́ẹ̀kan sí i" + c.topic + ". A ní ìṣẹ́jú márùn-ún àlàáfíà papọ̀: àkókò láti sọ̀rọ̀ kí a sì gba ìṣírí, àdúrà kúkúrú tàbí àṣàrò tó dákẹ́ bí o bá fẹ́, àti ìparí pẹ̀lẹ́.",
        (c) => c.tod + c.name + ". Inú mi dùn pé o padà wá. Ìṣẹ́jú márùn-ún àlàáfíà yìí wà fún ọ lẹ́ẹ̀kan sí i" + c.topic + ": àkókò láti sọ̀rọ̀ kí a sì gba ìṣírí, àdúrà kúkúrú tàbí àṣàrò tó dákẹ́ bí o bá fẹ́, àti ìparí pẹ̀lẹ́.",
        (c) => "Ẹ n lẹ́ o, a tún pàdé" + c.name + ". " + c.tod + ". O ṣeun pé o padà" + c.topic + ". A ó pin ìṣẹ́jú márùn-ún àlàáfíà, pẹ̀lú àkókò láti sọ̀rọ̀ kí a sì gba ìṣírí, àdúrà kúkúrú tí a lè yan tàbí àṣàrò tó dákẹ́, àti ìparí tó rọ̀.",
        (c) => c.tod + c.name + ". Káàbọ̀ padà sí ibi ìdákẹ́jẹ́ yìí" + c.topic + ". Fún ìṣẹ́jú márùn-ún àlàáfíà, a ó sọ̀rọ̀ a ó sì rí ìṣírí, a ó fi ààyè sílẹ̀ fún àdúrà kúkúrú tàbí àṣàrò tó dákẹ́ bí o bá fẹ́, a ó sì parí pẹ̀lẹ́."
      ]
    },
    ig: {
      first: [
        (c) => c.tod + c.name + ". Abụ m " + c.guide + ", obi dị m ụtọ na ị nọ ebe a" + c.topic + ". Anyị nwere nkeji ise nke udo ọnụ: oge ikwu okwu na ịnata nkwado, ekpere dị mkpirikpi ma ọ bụ ntugharị uche dị jụụ ma ọ bụrụ na ịchọrọ, na mmechi dị nro.",
        (c) => c.tod + c.name + ". Kuru ume nwayọọ. Nkeji ise nke udo a bụ nke gị" + c.topic + ": oge ikwu okwu na ịnata nkwado, ekpere dị mkpirikpi ma ọ bụ ntugharị uche dị jụụ ma ọ bụrụ na ịchọrọ, na mmechi dị nro.",
        (c) => "Nnọọ" + c.name + ". " + c.tod + ". Nọrọ nwayọọ n'ebe a dị jụụ" + c.topic + ". Anyị ga-enwe nkeji ise nke udo, nwere oge ikwu okwu na ịnata nkwado, ekpere dị mkpirikpi nke ị nwere ike ịhọrọ ma ọ bụ ntugharị uche dị jụụ, na mmechi dị nwayọọ.",
        (c) => c.tod + c.name + ". Ị nwere ike ikwu okwu n'efu ebe a" + c.topic + ". N'ime nkeji ise nke udo, anyị ga-ekwu okwu ma nweta nkwado, hapụ ohere maka ekpere dị mkpirikpi ma ọ bụ ntugharị uche dị jụụ ma ọ bụrụ na ịchọrọ, ma mechie ya n'ụzọ dị nro."
      ],
      returning: [
        (c) => c.tod + c.name + ". Nnọọ ọzọ. Abụ m " + c.guide + ", ọ dị mma ịnọnyere gị ọzọ" + c.topic + ". Anyị nwere nkeji ise nke udo ọnụ: oge ikwu okwu na ịnata nkwado, ekpere dị mkpirikpi ma ọ bụ ntugharị uche dị jụụ ma ọ bụrụ na ịchọrọ, na mmechi dị nro.",
        (c) => c.tod + c.name + ". Obi dị m ụtọ na ị laghachiri. Nkeji ise nke udo a dịịrị gị ọzọ" + c.topic + ": oge ikwu okwu na ịnata nkwado, ekpere dị mkpirikpi ma ọ bụ ntugharị uche dị jụụ ma ọ bụrụ na ịchọrọ, na mmechi dị nro.",
        (c) => "Nnọọ ọzọ" + c.name + ". " + c.tod + ". Daalụ maka ịlaghachi" + c.topic + ". Anyị ga-enwe nkeji ise nke udo, nwere oge ikwu okwu na ịnata nkwado, ekpere dị mkpirikpi nke ị nwere ike ịhọrọ ma ọ bụ ntugharị uche dị jụụ, na mmechi dị nwayọọ.",
        (c) => c.tod + c.name + ". Nnọọ ọzọ na ebe a dị jụụ" + c.topic + ". N'ime nkeji ise nke udo, anyị ga-ekwu okwu ma nweta nkwado, hapụ ohere maka ekpere dị mkpirikpi ma ọ bụ ntugharị uche dị jụụ ma ọ bụrụ na ịchọrọ, ma mechie ya n'ụzọ dị nro."
      ]
    }
  };

  const TOPIC_LEAD = {
    en: (topic) => " You came with " + topic + " on your mind",
    es: (topic) => " Has venido con " + topic + " en mente",
    fr: (topic) => " Vous venez avec " + topic + " à l'esprit",
    pt: (topic) => " Você veio com " + topic + " em mente",
    ar: (topic) => " لقد جئت وفي بالك " + topic + "",
    yo: (topic) => " O wá pẹ̀lú " + topic + " lọ́kàn rẹ",
    ig: (topic) => " Ị bịara na " + topic + " n'obi gị"
  };

  TOD.ha = { morning: "Ina kwana", afternoon: "Barka da rana", evening: "Barka da yamma" };
  GUIDE.ha = { Maya: "Maya", Daniel: "Leo" };
  Object.entries({
    marriage: "aure da alaƙa",
    family: "iyali da kiwon yara",
    work: "aiki da manufar rayuwa",
    change: "sauye-sauyen rayuwa",
    confidence: "ƙwarin gwiwa",
    loss: "rasuwa da baƙin ciki",
    illness: "rashin lafiya da kula da marasa lafiya",
    distress: "baƙin ciki ko yawan damuwa",
    singleparent: "kiwon yara kaɗai",
    financial: "damuwar kuɗi",
    addiction: "jaraba da murmurewa"
  }).forEach(([id, label]) => { TOPICS[id].ha = label; });
  PHASES.ha = { encouragement: "Ƙarfafawa", prayer: "Addu'a / tunani", closure: "Ƙarshen tattaunawa da ƙauna" };
  INVITE.ha = {
    title: "Minti biyar naka na salama sun cika",
    body: "Tattaunawa kai tsaye kyauta tana ɗaukar minti biyar. Idan kana son tattaunawa mai tsawo ba tare da gaggawa ba, za ka iya duba shirye-shiryen Koralife.",
    button: "Duba shirye-shiryen Koralife"
  };
  OPENERS.ha = {
    first: [
      (c) => c.tod + c.name + ". Ni ne " + c.guide + ", kuma ina farin ciki da kasancewarka a nan" + c.topic + ". Muna da minti biyar na salama tare: lokacin magana da samun ƙarfafawa, gajeriyar addu'a ko tunani mai natsuwa idan kana so, da ƙarshe mai ƙauna.",
      (c) => c.tod + c.name + ". Ka ɗauki numfashi a hankali. Waɗannan minti biyar na salama naka ne" + c.topic + ": lokacin magana da samun ƙarfafawa, gajeriyar addu'a ko tunani mai natsuwa idan kana so, da ƙarshe mai ƙauna.",
      (c) => "Sannu" + c.name + ". " + c.tod + ". Barka da zuwa wannan wurin natsuwa" + c.topic + ". Za mu raba minti biyar na salama, tare da lokacin magana da samun ƙarfafawa, gajeriyar addu'a ko tunani idan kana so, da ƙarshe mai laushi.",
      (c) => c.tod + c.name + ". Za ka iya yin magana cikin 'yanci a nan" + c.topic + ". Na tsawon minti biyar na salama za mu yi magana mu kuma sami ƙarfafawa, mu bar wuri ga gajeriyar addu'a ko tunani idan kana so, mu kuma ƙare da ƙauna."
    ],
    returning: [
      (c) => c.tod + c.name + ". Barka da dawowa. Ni ne " + c.guide + ", kuma yana da daɗi in sake kasancewa tare da kai" + c.topic + ". Muna da minti biyar na salama tare: lokacin magana da samun ƙarfafawa, gajeriyar addu'a ko tunani mai natsuwa idan kana so, da ƙarshe mai ƙauna.",
      (c) => c.tod + c.name + ". Ina farin ciki da ka dawo. Waɗannan minti biyar na salama suna nan don kai kuma" + c.topic + ": lokacin magana da samun ƙarfafawa, gajeriyar addu'a ko tunani mai natsuwa idan kana so, da ƙarshe mai ƙauna.",
      (c) => "Sannu kuma" + c.name + ". " + c.tod + ". Na gode da ka dawo" + c.topic + ". Za mu raba minti biyar na salama, tare da lokacin magana da samun ƙarfafawa, gajeriyar addu'a ko tunani idan kana so, da ƙarshe mai laushi.",
      (c) => c.tod + c.name + ". Barka da dawowa wannan wurin natsuwa" + c.topic + ". Na tsawon minti biyar na salama za mu yi magana mu kuma sami ƙarfafawa, mu bar wuri ga gajeriyar addu'a ko tunani idan kana so, mu kuma ƙare da ƙauna."
    ]
  };
  TOPIC_LEAD.ha = (topic) => ". Abin da ke zuciyarka shi ne " + topic;

  function normLang(lang) {
    return LANGS.includes(lang) ? lang : "en";
  }

  function timeOfDay(hour) {
    const h = Number(hour);
    if (h >= 5 && h < 12) return "morning";
    if (h >= 12 && h < 17) return "afternoon";
    return "evening";
  }

  function topicPhrase(lang, topicId) {
    if (!topicId || !TOPICS[topicId]) return "";
    const label = TOPICS[topicId][lang] || TOPICS[topicId].en;
    return TOPIC_LEAD[lang](label);
  }

  function nameBit(name, lang) {
    const n = String(name || "").trim();
    if (!n) return "";
    return (lang === "ar" ? "، " : ", ") + n;
  }

  function nextIndex(count, last) {
    if (!count) return 0;
    const prev = Number.isInteger(last) ? last : -1;
    let i = (prev + 1) % count;
    if (i === prev && count > 1) i = (i + 1) % count;
    return i;
  }

  function readLast(store, lang, pool) {
    if (!store || typeof store.get !== "function") return null;
    try {
      const raw = store.get(INDEX_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      const key = lang + ":" + pool;
      return data && Number.isInteger(data[key]) ? data[key] : (data && Number.isInteger(data.last) ? data.last : null);
    } catch {
      return null;
    }
  }

  function writeLast(store, lang, pool, index, text) {
    if (!store || typeof store.set !== "function") return;
    let data = {};
    try { data = JSON.parse(store.get(INDEX_KEY) || "{}") || {}; } catch { data = {}; }
    data[lang + ":" + pool] = index;
    data.lastText = text;
    data.last = index;
    try { store.set(INDEX_KEY, JSON.stringify(data)); } catch {}
  }

  const TIME_GREETING = {"en": ["We have five free minutes together today, and if you'd like more time, extra talk time is available.", "We can enjoy your free time today, and if you'd like more time, extra talk time is available."], "es": ["Hoy tenemos cinco minutos gratis juntos, y si te gustaría más tiempo, hay tiempo de conversación adicional disponible.", "Podemos disfrutar de tu tiempo gratis de hoy, y si te gustaría más tiempo, hay tiempo de conversación adicional disponible."], "fr": ["Nous avons cinq minutes gratuites ensemble aujourd'hui, et si vous souhaitez plus de temps, du temps de conversation supplémentaire est disponible.", "Nous pouvons profiter de votre temps gratuit aujourd'hui, et si vous souhaitez plus de temps, du temps de conversation supplémentaire est disponible."], "pt": ["Hoje temos cinco minutos grátis juntos e, se você quiser mais tempo, há tempo extra de conversa disponível.", "Podemos aproveitar seu tempo grátis de hoje e, se você quiser mais tempo, há tempo extra de conversa disponível."], "ar": ["لدينا اليوم خمس دقائق مجانية معًا، وإذا رغبت في وقت أطول، فهناك وقت إضافي للمحادثة متاح.", "يمكننا الاستمتاع بوقتك المجاني اليوم، وإذا رغبت في وقت أطول، فهناك وقت إضافي للمحادثة متاح."], "yo": ["A ní ìṣẹ́jú márùn-ún lọ́fẹ̀ẹ́ láti wà papọ̀ lónìí, tí o bá sì fẹ́ àkókò púpọ̀ sí i, àkókò ìfọ̀rọ̀wérọ̀ àfikún wà.", "A lè gbádùn àkókò ọ̀fẹ́ rẹ lónìí, tí o bá sì fẹ́ àkókò púpọ̀ sí i, àkókò ìfọ̀rọ̀wérọ̀ àfikún wà."], "ig": ["Anyị nwere nkeji ise n'efu ịnọkọ ọnụ taa, ọ bụrụkwa na ị chọrọ oge ndị ọzọ, enwere oge nkwurịta okwu ndị ọzọ.", "Anyị nwere ike iji oge gị n'efu taa nwee obi ụtọ, ọ bụrụkwa na ị chọrọ oge ndị ọzọ, enwere oge nkwurịta okwu ndị ọzọ."], "ha": ["Muna da minti biyar kyauta tare yau, kuma idan kana son ƙarin lokaci, akwai ƙarin lokacin magana.", "Za mu iya jin daɗin lokacinka na kyauta na yau, kuma idan kana son ƙarin lokaci, akwai ƙarin lokacin magana."]};
  function timeGreeting(lang, seconds) {
    const times = TIME_GREETING[normLang(lang)] || TIME_GREETING.en;
    return times[seconds >= 300 ? 0 : 1];
  }
  const COMP_GREETING = {en:"This is a complimentary conversation, so take your time.",es:"Esta es una conversación de cortesía; tómate tu tiempo.",fr:"Ceci est une conversation offerte, alors prenez votre temps.",pt:"Esta é uma conversa cortesia, então fique à vontade.",ar:"هذه محادثة مجانية مهداة إليك، لذا خذ وقتك.",yo:"Ìjíròrò ọ̀fẹ́ ni èyí, nítorí náà má ṣe yára.",ig:"Nke a bụ mkparịta ụka e nyere gị n'efu, ya mere were oge gị.",ha:"Wannan tattaunawa ce kyauta, don haka ɗauki lokacinka."};
  function complimentaryGreeting(lang){return COMP_GREETING[normLang(lang)]||COMP_GREETING.en;}
  function addTimeGreeting(text, lang, seconds) {
    const parts = String(text).trim().split(/(?<=[.!?؟])\s+/u);
    // Replace the final sentence, which previously described a five-minute session.
    if (parts.length > 1) parts.splice(parts.length - 1, 1);
    parts.push(timeGreeting(lang, seconds));
    return parts.join(" ");
  }
  function addPrayerTimeGreeting(text, lang, seconds) {
    const parts = String(text).trim().split(/(?<=[.!?؟])\s+/u);
    parts.splice(1, 0, timeGreeting(lang, seconds));
    return parts.join(" ");
  }

  function buildGreeting(options) {
    const opts = options || {};
    const lang = normLang(opts.lang);
    const poolName = opts.returning ? "returning" : "first";
    const pool = OPENERS[lang][poolName];
    const guideKey = opts.guide === "Daniel" ? "Daniel" : "Maya";
    const hour = opts.hour == null ? new Date().getHours() : opts.hour;
    const todKey = timeOfDay(hour);
    const ctx = {
      tod: TOD[lang][todKey],
      name: nameBit(opts.firstName, lang),
      guide: GUIDE[lang][guideKey],
      topic: topicPhrase(lang, opts.topicId)
    };
    let index = nextIndex(pool.length, opts.lastIndex == null ? readLast(opts.store, lang, poolName) : opts.lastIndex);
    let text = pool[index](ctx);
    let lastText = opts.lastText;
    if (lastText == null && opts.store && typeof opts.store.get === "function") {
      try { lastText = (JSON.parse(opts.store.get(INDEX_KEY) || "{}") || {}).lastText || ""; } catch { lastText = ""; }
    }
    if (lastText && text === lastText && pool.length > 1) {
      index = (index + 1) % pool.length;
      text = pool[index](ctx);
    }
    if (typeof opts.freeRemainingSeconds === "number") text = addTimeGreeting(text, lang, opts.freeRemainingSeconds);
    if (opts.store) writeLast(opts.store, lang, poolName, index, text);
    return { text, index, lang, pool: poolName, timeOfDay: todKey };
  }

  function phaseForRemaining(left) {
    const n = Number(left);
    if (n <= 30) return "closure";
    if (n <= 60) return "prayer";
    return "encouragement";
  }

  function phaseLabel(lang, left) {
    const l = normLang(lang);
    return PHASES[l][phaseForRemaining(left)];
  }

  const AGAIN = {"en": "Start another 5-minute session", "es": "Empezar otra sesión de 5 minutos", "fr": "Commencer une autre session de 5 minutes", "pt": "Começar outra sessão de 5 minutos", "ar": "ابدأ جلسة أخرى مدتها 5 دقائق", "yo": "Bẹ̀rẹ̀ ìpàdé ìṣẹ́jú márùn-ún mìíràn", "ig": "Malite oge nkeji ise ọzọ", "ha": "Fara wata tattaunawa ta minti 5"};
  function inviteCopy(lang) {
    const l = normLang(lang);
    return Object.assign({}, INVITE[l], { again: AGAIN[l] });
  }

  const api = {
    LANGS,
    INDEX_KEY,
    SEEN_KEY,
    TOPICS,
    PHASES,
    INVITE,
    timeOfDay,
    nextIndex,
    buildGreeting,
    timeGreeting,
    complimentaryGreeting,
    addPrayerTimeGreeting,
    phaseForRemaining,
    phaseLabel,
    inviteCopy,
    topicPhrase
  };
  root.KoralifeSession = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
