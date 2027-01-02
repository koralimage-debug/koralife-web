"use strict";
(() => {
const data = window.KoralifeDailyPrayerData;
if (!data) return;

const LANGS = ["en","es","fr","pt","ar","yo","ig","ha"];
const LANG_NAME = {English:"en",Spanish:"es",French:"fr",Portuguese:"pt",Arabic:"ar",Yoruba:"yo",Igbo:"ig",Hausa:"ha"};
const FAITHS = [
  ["christian","Christianity"],["muslim","Islam"],["jewish","Judaism"],
  ["hindu","Hinduism"],["buddhist","Buddhism"],["other","Universal / Spiritual"]
];

const CLOSE = {
  christian:{en:"through Jesus Christ our Lord. Amen.",es:"por Jesucristo nuestro Señor. Amén.",fr:"par Jésus-Christ notre Seigneur. Amen.",pt:"por Jesus Cristo, nosso Senhor. Amém.",ar:"بيسوع المسيح ربنا. آمين.",yo:"nípasẹ̀ Jésù Kristi Olúwa wa. Àmín.",ig:"site n'aka Jisọs Kraịst, Onyenwe anyị. Amen."},
  muslim:{en:"O Allah, send peace and blessings upon Prophet Muhammad, and accept this prayer. Ameen.",es:"Oh Allah, concede paz y bendiciones al Profeta Muhammad, y acepta esta súplica. Amén.",fr:"Ô Allah, accorde paix et bénédictions au Prophète Muhammad, et accepte cette prière. Amine.",pt:"Ó Allah, envia paz e bênçãos sobre o Profeta Muhammad, e aceita esta oração. Amém.",ar:"اللهم صلِّ وسلِّم على نبينا محمد، وتقبّل هذا الدعاء. آمين.",yo:"Olórun, fi àlàáfíà àti ìbùkún fún Ànábì Muhammad, kí o sì gba àdúrà yìí. Àmín.",ig:"Chineke, nye udo na ngozi nye Onye Amuma Muhammad, nabata ekpere a. Amen."},
  jewish:{en:"Blessed are You, Adonai, who hears prayer. Amen.",es:"Bendito eres Tú, Adonai, que escuchas la oración. Amén.",fr:"Béni sois-Tu, Adonaï, qui entends la prière. Amen.",pt:"Bendito és Tu, Adonai, que ouves a oração. Amém.",ar:"مبارك أنت يا أدوناي، يا من تسمع الصلاة. آمين.",yo:"Ìbùkún ni fún Ọ, Adonai, ẹni tí ó ń gbọ́ àdúrà. Àmín.",ig:"Ngọzi dịrị Gị, Adonai, onye na-anụ ekpere. Amen."},
  hindu:{en:"Om Shanti, Shanti, Shanti.",es:"Om Shanti, Shanti, Shanti.",fr:"Om Shanti, Shanti, Shanti.",pt:"Om Shanti, Shanti, Shanti.",ar:"أوم شانتي، شانتي، شانتي.",yo:"Om Shanti, Shanti, Shanti.",ig:"Om Shanti, Shanti, Shanti."},
  buddhist:{en:"May you and all beings be safe, peaceful, and free from suffering.",es:"Que tú y todos los seres estén a salvo, en paz y libres de sufrimiento.",fr:"Que toi et tous les êtres soyez en sécurité, en paix et libres de souffrance.",pt:"Que você e todos os seres estejam seguros, em paz e livres do sofrimento.",ar:"لتكن أنت وجميع الكائنات في أمان وسلام، وأحرارًا من المعاناة.",yo:"Kí ìwọ àti gbogbo ẹdá wà ní ààbò, ní àlàáfíà, kí ẹ sì bọ́ lọ́wọ́ ìjìyà.",ig:"Ka gị na ihe niile dị ndụ nwee nchekwa, udo, ma nwee nnwere onwe n'ahụhụ."},
  other:{en:"May peace, clarity, and strength stay with you.",es:"Que la paz, la claridad y la fuerza permanezcan contigo.",fr:"Que la paix, la clarté et la force demeurent avec toi.",pt:"Que a paz, a clareza e a força permaneçam com você.",ar:"ليبقَ السلام والوضوح والقوة معك.",yo:"Kí àlàáfíà, ìmọ́lára àti agbára wà pẹ̀lú rẹ.",ig:"Ka udo, nghọta na ike nọnyere gị."}
};

const OPEN = {
  christian:{
    morning:{en:"Lord, as this morning begins,",es:"Señor, al comenzar esta mañana,",fr:"Seigneur, en ce début de matinée,",pt:"Senhor, ao começar esta manhã,",ar:"يا رب، مع بداية هذا الصباح،",yo:"Olúwa, ní òwúrọ̀ yìí,",ig:"Onyenwe anyị, n'ụtụtụ a,"},
    night:{en:"Lord, as this night settles,",es:"Señor, al llegar la noche,",fr:"Seigneur, en cette nuit qui commence,",pt:"Senhor, ao chegar esta noite,",ar:"يا رب، مع حلول هذا المساء،",yo:"Olúwa, ní alẹ́ yìí,",ig:"Onyenwe anyị, n'abalị a,"}
  },
  muslim:{
    morning:{en:"O Allah, as this morning begins,",es:"Oh Allah, al comenzar esta mañana,",fr:"Ô Allah, en ce début de matinée,",pt:"Ó Allah, ao começar esta manhã,",ar:"اللهم، مع بداية هذا الصباح،",yo:"Allah, ní òwúrọ̀ yìí,",ig:"Allah, n'ụtụtụ a,"},
    night:{en:"O Allah, as this night settles,",es:"Oh Allah, al llegar la noche,",fr:"Ô Allah, en cette nuit qui commence,",pt:"Ó Allah, ao chegar esta noite,",ar:"اللهم، مع حلول هذا المساء،",yo:"Allah, ní alẹ́ yìí,",ig:"Allah, n'abalị a,"}
  },
  jewish:{
    morning:{en:"Holy One, as this morning begins,",es:"Santo, al comenzar esta mañana,",fr:"Saint, en ce début de matinée,",pt:"Santo, ao começar esta manhã,",ar:"أيها القدوس، مع بداية هذا الصباح،",yo:"Ẹni Mímọ́, ní òwúrọ̀ yìí,",ig:"Onye Nsọ, n'ụtụtụ a,"},
    night:{en:"Holy One, as this night settles,",es:"Santo, al llegar la noche,",fr:"Saint, en cette nuit qui commence,",pt:"Santo, ao chegar esta noite,",ar:"أيها القدوس، مع حلول هذا المساء،",yo:"Ẹni Mímọ́, ní alẹ́ yìí,",ig:"Onye Nsọ, n'abalị a,"}
  },
  hindu:{
    morning:{en:"O Divine, as this morning begins,",es:"Oh Divino, al comenzar esta mañana,",fr:"Ô Divin, en ce début de matinée,",pt:"Ó Divino, ao começar esta manhã,",ar:"أيها الإلهي، مع بداية هذا الصباح،",yo:"Olúwa Ọ̀run, ní òwúrọ̀ yìí,",ig:"Chukwu, n'ụtụtụ a,"},
    night:{en:"O Divine, as this night settles,",es:"Oh Divino, al llegar la noche,",fr:"Ô Divin, en cette nuit qui commence,",pt:"Ó Divino, ao chegar esta noite,",ar:"أيها الإلهي، مع حلول هذا المساء،",yo:"Olúwa Ọ̀run, ní alẹ́ yìí,",ig:"Chukwu, n'abalị a,"}
  }
};

const HOLD = {
  christian:{morning:{en:"Stay near me through this day,",es:"quédate cerca de mí durante este día,",fr:"reste près de moi tout au long de ce jour,",pt:"fica perto de mim ao longo deste dia,",ar:"ابقَ قريبًا مني طوال هذا اليوم،",yo:"wà nítòsí mi ní gbogbo ọjọ́ yìí,",ig:"nọnyere m n'ụbọchị a niile,"},night:{en:"watch over me and give me rest,",es:"cuídame y dame descanso,",fr:"veille sur moi et donne-moi le repos,",pt:"cuida de mim e dá-me descanso,",ar:"احرسني وامنحني الراحة،",yo:"ṣọ́ mi kí o sì fún mi ní ìsinmi,",ig:"chee m nche ma nye m ezumike,"}},
  muslim:{morning:{en:"Guide me toward caring people and wise help.",es:"guíame hacia personas que cuidan y hacia una ayuda sabia.",fr:"conduis-moi vers des personnes bienveillantes et une aide sage.",pt:"guia-me até pessoas cuidadosas e uma ajuda sábia.",ar:"واهدني إلى أناس رحماء وإلى عون حكيم.",yo:"tọ́ mi sí àwọn ènìyàn tó nífẹ̀ẹ́ àti ìrànlọ́wọ́ tó ní ọgbọ́n.",ig:"duo m n'aka ndị nwere obiọma na enyemaka nwere amamihe."},night:{en:"Keep me and those I love in Your care through the night.",es:"guárdame a mí y a quienes amo bajo Tu cuidado durante la noche.",fr:"garde-moi, et ceux que j'aime, sous Ta garde pendant la nuit.",pt:"guarda-me e aos que amo sob o Teu cuidado durante a noite.",ar:"احفظني ومن أحب في رعايتك خلال الليل.",yo:"pa èmi àti àwọn tí mo nífẹ̀ẹ́ mọ́ nínú ìtọ́jú Rẹ ní òru.",ig:"debe m na ndị m hụrụ n'anya na nlekọta Gị n'abalị."}},
  jewish:{morning:{en:"Stay near me through this day.",es:"quédate cerca de mí durante este día.",fr:"reste près de moi tout au long de ce jour.",pt:"fica perto de mim ao longo deste dia.",ar:"ابقَ قريبًا مني طوال هذا اليوم.",yo:"wà nítòsí mi ní gbogbo ọjọ́ yìí.",ig:"nọnyere m n'ụbọchị a niile."},night:{en:"Watch over me and give me rest.",es:"cuídame y dame descanso.",fr:"veille sur moi et donne-moi le repos.",pt:"cuida de mim e dá-me descanso.",ar:"احرسني وامنحني الراحة.",yo:"ṣọ́ mi kí o sì fún mi ní ìsinmi.",ig:"chee m nche ma nye m ezumike."}},
  hindu:{morning:{en:"Stay near me through this day.",es:"quédate cerca de mí durante este día.",fr:"reste près de moi tout au long de ce jour.",pt:"fica perto de mim ao longo deste dia.",ar:"ابقَ قريبًا مني طوال هذا اليوم.",yo:"wà nítòsí mi ní gbogbo ọjọ́ yìí.",ig:"nọnyere m n'ụbọchị a niile."},night:{en:"Hold me gently and give me rest.",es:"sostenme con ternura y dame descanso.",fr:"tiens-moi avec douceur et donne-moi le repos.",pt:"sustenta-me com ternura e dá-me descanso.",ar:"احملني بلطف وامنحني الراحة.",yo:"dì mí mú pẹ̀lẹ́ kí o sì fún mi ní ìsinmi.",ig:"jide m nwayọọ ma nye m ezumike."}}
};

const WISH = {
  buddhist:{
    morning:{en:"As this morning begins, may the intention of",es:"Al comenzar esta mañana, que la intención de",fr:"En ce début de matinée, que l'intention de",pt:"Ao começar esta manhã, que a intenção de",ar:"مع بداية هذا الصباح، لتكن نية",yo:"Ní òwúrọ̀ yìí, kí èrò",ig:"N'ụtụtụ a, ka ebumnuche nke"},
    night:{en:"As this night settles, may the intention of",es:"Al llegar la noche, que la intención de",fr:"En cette nuit qui commence, que l'intention de",pt:"Ao chegar esta noite, que a intenção de",ar:"مع حلول هذا المساء، لتكن نية",yo:"Ní alẹ́ yìí, kí èrò",ig:"N'abalị a, ka ebumnuche nke"}
  },
  other:{
    morning:{en:"As this morning begins, may the intention of",es:"Al comenzar esta mañana, que la intención de",fr:"En ce début de matinée, que l'intention de",pt:"Ao começar esta manhã, que a intenção de",ar:"مع بداية هذا الصباح، لتكن نية",yo:"Ní òwúrọ̀ yìí, kí èrò",ig:"N'ụtụtụ a, ka ebumnuche nke"},
    night:{en:"As this night settles, may the intention of",es:"Al llegar la noche, que la intención de",fr:"En cette nuit qui commence, que l'intention de",pt:"Ao chegar esta noite, que a intenção de",ar:"مع حلول هذا المساء، لتكن نية",yo:"Ní alẹ́ yìí, kí èrò",ig:"N'abalị a, ka ebumnuche nke"}
  }
};
const WISH_TAIL = {
  buddhist:{en:"be held with kindness. May the heart stay steady and gentle.",es:"sea sostenida con bondad. Que el corazón permanezca firme y suave.",fr:"soit portée avec bonté. Que le cœur reste stable et doux.",pt:"seja guardada com bondade. Que o coração permaneça firme e suave.",ar:"محمولة بلطف. وليبقَ القلب ثابتًا ولطيفًا.",yo:"wà pẹ̀lú inú rere. Kí ọkàn dúró ṣinṣin kí ó sì pẹ̀lẹ́.",ig:"nọrọ n'obiọma. Ka obi guzosie ike ma dị nwayọọ."},
  other:{en:"stay close. May this moment be gentle and honest.",es:"permanezca cerca. Que este momento sea suave y sincero.",fr:"reste proche. Que ce moment soit doux et sincère.",pt:"permaneça perto. Que este momento seja suave e sincero.",ar:"قريبة. وليكن هذا الوقت لطيفًا وصادقًا.",yo:"wà nítòsí. Kí àkókò yìí pẹ̀lẹ́ kí ó sì jẹ́ òtítọ́.",ig:"nọrọ nso. Ka oge a dị nwayọọ ma bụrụ eziokwu."}
};

function uiLang(){
  const sel = document.getElementById("language");
  return LANG_NAME[sel && sel.value] || "en";
}
function selectedFaith(){
  const sel = document.getElementById("faith");
  const v = sel && sel.value;
  if (v && FAITHS.some(f => f[0] === v)) return v;
  return "christian";
}

function periodForHour(hour){ return hour < 17 ? "morning" : "night"; }
function monthIndex(day, month){
  const d = Math.min(31, Math.max(1, day|0));
  const m = Math.min(12, Math.max(1, month|0));
  return ((d - 1) + (m - 1)) % 31;
}
function nthWeekday(year, monthIndex0, weekday, n){
  const first = new Date(year, monthIndex0, 1).getDay();
  const day = 1 + ((weekday - first + 7) % 7) + (n - 1) * 7;
  return day;
}
function specialId(date){
  const m = date.getMonth() + 1, d = date.getDate(), y = date.getFullYear();
  if (m === 1 && d === 1) return "newyear";
  if (m === 12 && d === 25) return "christmas";
  if (m === 12 && d === 31) return "eve";
  if (m === 11 && d === nthWeekday(y, 10, 4, 4)) return "gratitude";
  if (m === 10 && d === nthWeekday(y, 9, 1, 2)) return "gratitude";
  if (m === 9 && d === 21) return "peace";
  if (m === 10 && d === 10) return "reflection";
  if (m === 3 && d === 20) return "spring";
  if (m === 6 && d === 21) return "summer";
  if (m === 9 && d === 22) return "autumn";
  if (m === 12 && d === 21) return "winter";
  return null;
}

const SPECIAL = {
  newyear:{en:"New Year's Day",es:"Año Nuevo",fr:"Jour de l'An",pt:"Ano Novo",ar:"رأس السنة",yo:"Ọjọ́ Ọdún Tuntun",ig:"Ụbọchị Afọ Ọhụrụ"},
  christmas:{en:"Christmas",es:"Navidad",fr:"Noël",pt:"Natal",ar:"عيد الميلاد",yo:"Kérésìmesì",ig:"Ekeresimesi"},
  eve:{en:"New Year's Eve",es:"Nochevieja",fr:"Saint-Sylvestre",pt:"Véspera de Ano Novo",ar:"ليلة رأس السنة",yo:"Alẹ́ Ọdún Tuntun",ig:"Abalị Afọ Ọhụrụ"},
  gratitude:{en:"Thanksgiving / Gratitude Day",es:"Día de Acción de Gracias",fr:"Jour d'action de grâce",pt:"Dia de Ação de Graças",ar:"يوم الشكر",yo:"Ọjọ́ Ọpẹ́",ig:"Ụbọchị Ekele"},
  peace:{en:"International Day of Peace",es:"Día Internacional de la Paz",fr:"Journée internationale de la paix",pt:"Dia Internacional da Paz",ar:"اليوم الدولي للسلام",yo:"Ọjọ́ Àlàáfíà Káríayé",ig:"Ụbọchị Udo Mba Nile"},
  reflection:{en:"Day of Reflection and Care",es:"Día de reflexión y cuidado",fr:"Journée de réflexion et de soin",pt:"Dia de reflexão e cuidado",ar:"يوم التأمل والرعاية",yo:"Ọjọ́ Àṣàrò àti Ìtọ́jú",ig:"Ụbọchị Ntụgharị Uche na Nlekọta"},
  spring:{en:"Spring reflection",es:"Reflexión de primavera",fr:"Réflexion de printemps",pt:"Reflexão de primavera",ar:"تأمل الربيع",yo:"Àṣàrò ìgbà ìrúwé",ig:"Ntụgharị uche oge opupu ihe ubi"},
  summer:{en:"Summer reflection",es:"Reflexión de verano",fr:"Réflexion d'été",pt:"Reflexão de verão",ar:"تأمل الصيف",yo:"Àṣàrò ìgbà ẹ̀ẹ̀rùn",ig:"Ntụgharị uche oge okpomọkụ"},
  autumn:{en:"Autumn reflection",es:"Reflexión de otoño",fr:"Réflexion d'automne",pt:"Reflexão de outono",ar:"تأمل الخريف",yo:"Àṣàrò ìgbà ìkórè",ig:"Ntụgharị uche oge owuwe ihe ubi"},
  winter:{en:"Winter reflection",es:"Reflexión de invierno",fr:"Réflexion d'hiver",pt:"Reflexão de inverno",ar:"تأمل الشتاء",yo:"Àṣàrò ìgbà òtútù",ig:"Ntụgharị uche oge oyi"}
};
const SPECIAL_ASK = {
  newyear:{en:"bless this new year, and give me a steady heart for the days ahead",es:"bendice este año nuevo, y dame un corazón firme para los días que vienen",fr:"bénis cette nouvelle année, et donne-moi un cœur stable pour les jours à venir",pt:"abençoa este ano novo, e dá-me um coração firme para os dias que vêm",ar:"بارك هذه السنة الجديدة، وامنحني قلبًا ثابتًا للأيام القادمة",yo:"bùkún ọdún tuntun yìí, kí o sì fún mi ní ọkàn tí ó dúró fún àwọn ọjọ́ tí ń bọ̀",ig:"gọzie afọ ọhụrụ a, nyekwa m obi siri ike maka ụbọchị na-abịa"},
  christmas:{en:"fill this day with peace, kindness, and hope for every home",es:"llena este día de paz, bondad y esperanza para cada hogar",fr:"remplis ce jour de paix, de bonté et d'espoir pour chaque foyer",pt:"enche este dia de paz, bondade e esperança para cada casa",ar:"املأ هذا اليوم سلامًا ولطفًا ورجاءً لكل بيت",yo:"fi àlàáfíà, inú rere àti ìrètí kún ọjọ́ yìí fún gbogbo ilé",ig:"mejuo ụbọchị a n'udo, obiọma na olileanya maka ụlọ niile"},
  eve:{en:"help me close this year with gratitude, and step gently into what comes next",es:"ayúdame a cerrar este año con gratitud, y a entrar con suavidad en lo que viene",fr:"aide-moi à clore cette année avec gratitude, et à entrer doucement dans ce qui vient",pt:"ajuda-me a encerrar este ano com gratidão, e a entrar com suavidade no que vem",ar:"أعنّي على ختم هذه السنة بشكر، وعلى الدخول بلطف فيما هو آت",yo:"ràn mí lọ́wọ́ láti fi ọpẹ́ parí ọdún yìí, kí n sì wọ ohun tí ń bọ̀ pẹ̀lẹ́",ig:"nyere m aka iji ekele mechie afọ a, baa nwayọọ n'ihe na-abịa"},
  gratitude:{en:"give me a grateful heart for the care, the people, and the small mercies of this season",es:"dame un corazón agradecido por el cuidado, las personas y las pequeñas misericordias de esta temporada",fr:"donne-moi un cœur reconnaissant pour le soin, les personnes et les petites miséricordes de cette saison",pt:"dá-me um coração agradecido pelo cuidado, pelas pessoas e pelas pequenas misericórdias desta época",ar:"امنحني قلبًا شاكرًا على الرعاية والناس والرحمات الصغيرة في هذا الموسم",yo:"fún mi ní ọkàn ọpẹ́ fún ìtọ́jú, àwọn ènìyàn àti àánú kékeré àsìkò yìí",ig:"nye m obi ekele maka nlekọta, ndị mmadụ na obere ebere nke oge a"},
  peace:{en:"plant peace in my heart, in my home, and among people everywhere",es:"planta paz en mi corazón, en mi hogar y entre las personas de todas partes",fr:"plante la paix dans mon cœur, dans ma maison et parmi les gens partout",pt:"planta paz no meu coração, na minha casa e entre as pessoas em todo o lado",ar:"ازرع السلام في قلبي وفي بيتي وبين الناس في كل مكان",yo:"gbin àlàáfíà sínú ọkàn mi, sínú ilé mi àti láàárín àwọn ènìyàn níbi gbogbo",ig:"kụọ udo n'obi m, n'ụlọ m, na n'etiti ndị mmadụ n'ebe niile"},
  reflection:{en:"be near every heart that is tired, and help me care for my own heart with gentleness",es:"estate cerca de cada corazón cansado, y ayúdame a cuidar el mío con ternura",fr:"sois près de chaque cœur fatigué, et aide-moi à prendre soin du mien avec douceur",pt:"fica perto de cada coração cansado, e ajuda-me a cuidar do meu com gentileza",ar:"كن قريبًا من كل قلب متعب، وأعنّي على رعاية قلبي بلطف",yo:"wà nítòsí gbogbo ọkàn tí ó rẹ̀, kí o sì ràn mí lọ́wọ́ láti tọ́jú ọkàn mi pẹ̀lẹ́",ig:"nọrọ obi ọ bụla ike gwụrụ nso, nyere m aka ilekọta obi m nwayọọ"},
  spring:{en:"help new hope grow gently, the way new life returns in spring",es:"ayuda a que una esperanza nueva crezca con suavidad, como vuelve la vida en primavera",fr:"aide une espérance nouvelle à grandir doucement, comme la vie revient au printemps",pt:"ajuda uma esperança nova a crescer com suavidade, como a vida volta na primavera",ar:"أعن رجاءً جديدًا على النمو بلطف، كما تعود الحياة في الربيع",yo:"ràn ìrètí tuntun lọ́wọ́ láti dàgbà pẹ̀lẹ́, bí ìyè ṣe ń padà ní ìgbà ìrúwé",ig:"nyere olileanya ọhụrụ aka ito nwayọọ, dị ka ndụ si alọghachi n'oge opupu"},
  summer:{en:"give me light, rest, and kindness through these longer days",es:"dame luz, descanso y bondad en estos días más largos",fr:"donne-moi lumière, repos et bonté pendant ces jours plus longs",pt:"dá-me luz, descanso e bondade nestes dias mais longos",ar:"امنحني نورًا وراحة ولطفًا في هذه الأيام الأطول",yo:"fún mi ní ìmọ́lẹ̀, ìsinmi àti inú rere ní àwọn ọjọ́ gígùn yìí",ig:"nye m ìhè, ezumike na obiọma n'ụbọchị ndị a dị ogologo"},
  autumn:{en:"help me release what I no longer need, and keep what is good",es:"ayúdame a soltar lo que ya no necesito, y a guardar lo que es bueno",fr:"aide-moi à lâcher ce dont je n'ai plus besoin, et à garder ce qui est bon",pt:"ajuda-me a soltar o que já não preciso, e a guardar o que é bom",ar:"أعنّي على ترك ما لم أعد أحتاجه، وعلى حفظ ما هو صالح",yo:"ràn mí lọ́wọ́ láti fi ohun tí n kò nílò mọ́ sílẹ̀, kí n sì pa ohun tí ó dára mọ́",ig:"nyere m aka ịhapụ ihe m na-achọkwaghị, debekwa ihe dị mma"},
  winter:{en:"keep me warm in hope, and near to people who care, through the quiet season",es:"mantenme abrigado en la esperanza, y cerca de quienes cuidan, en esta temporada quieta",fr:"garde-moi au chaud dans l'espérance, et près de ceux qui prennent soin, en cette saison calme",pt:"mantém-me aquecido na esperança, e perto de quem cuida, nesta época quieta",ar:"أبقني دافئًا في الرجاء، وقريبًا ممن يعتنون، في هذا الموسم الهادئ",yo:"pa mí mọ́ nínú ìrètí, kí n sì wà nítòsí àwọn tí ń tọ́jú, ní àsìkò tí ó dákẹ́ yìí",ig:"debe m n'okpomọkụ nke olileanya, na nso ndị na-elekọta, n'oge a dị jụụ"}
};

// Hausa daily prayer content
(() => {
  const ha = {
"through Jesus Christ our Lord. Amen.": "ta wurin Yesu Almasihu Ubangijinmu. Amin.",
"O Allah, send peace and blessings upon Prophet Muhammad, and accept this prayer. Ameen.": "Ya Allah, ka saukar da salama da albarka ga Annabi Muhammad, ka kuma karɓi wannan addu'a. Amin.",
"Blessed are You, Adonai, who hears prayer. Amen.": "Albarka a gare Ka, Adonai, wanda ke jin addu'a. Amin.",
"Om Shanti, Shanti, Shanti.": "Om Shanti, Shanti, Shanti.",
"May you and all beings be safe, peaceful, and free from suffering.": "Bari kai da dukan halittu ku kasance cikin aminci, salama, da 'yanci daga wahala.",
"May peace, clarity, and strength stay with you.": "Bari salama, fahimta, da ƙarfi su kasance tare da kai.",
"Lord, as this morning begins,": "Ya Ubangiji, a farkon wannan safiya,",
"Lord, as this night settles,": "Ya Ubangiji, a lokacin da wannan dare ya sauka,",
"O Allah, as this morning begins,": "Ya Allah, a farkon wannan safiya,",
"O Allah, as this night settles,": "Ya Allah, a lokacin da wannan dare ya sauka,",
"Holy One, as this morning begins,": "Mai tsarki, a farkon wannan safiya,",
"Holy One, as this night settles,": "Mai tsarki, a lokacin da wannan dare ya sauka,",
"O Divine, as this morning begins,": "Ya Mai Daukaka, a farkon wannan safiya,",
"O Divine, as this night settles,": "Ya Mai Daukaka, a lokacin da wannan dare ya sauka,",
"Guide me toward caring people and wise help.": "Ka shiryar da ni zuwa ga mutane masu kulawa da taimako mai hikima.",
"Hold me gently and give me rest.": "Ka riƙe ni da laushi ka kuma ba ni hutu.",
"Keep me and those I love in Your care through the night.": "Ka kiyaye ni da waɗanda nake ƙauna a cikin kulawarka a tsawon dare.",
"Stay near me through this day,": "ka kasance kusa da ni a tsawon wannan ranar,",
"Stay near me through this day.": "Ka kasance kusa da ni a tsawon wannan ranar.",
"Watch over me and give me rest.": "Ka tsare ni ka kuma ba ni hutu.",
"watch over me and give me rest,": "ka tsare ni ka kuma ba ni hutu,",
"As this morning begins, may the intention of": "A farkon wannan safiya, bari niyyar",
"As this night settles, may the intention of": "A lokacin da wannan dare ya sauka, bari niyyar",
"be held with kindness. May the heart stay steady and gentle.": "ta kasance cikin alheri. Bari zuciya ta kasance da natsuwa da laushi.",
"stay close. May this moment be gentle and honest.": "ta kasance kusa. Bari wannan lokaci ya kasance da laushi da gaskiya.",
"New Year's Day": "Ranar Sabuwar Shekara",
"Christmas": "Kirsimeti",
"New Year's Eve": "Daren Sabuwar Shekara",
"Thanksgiving / Gratitude Day": "Ranar Godiya",
"International Day of Peace": "Ranar Salama ta Duniya",
"Day of Reflection and Care": "Ranar Tunani da Kulawa",
"Spring reflection": "Tunanin bazara",
"Summer reflection": "Tunanin lokacin rani",
"Autumn reflection": "Tunanin kaka",
"Winter reflection": "Tunanin hunturu",
"be near every heart that is tired, and help me care for my own heart with gentleness": "ka kasance kusa da kowace zuciya da ta gaji, ka kuma taimaka min kula da zuciyata da laushi",
"bless this new year, and give me a steady heart for the days ahead": "ka albarkaci wannan sabuwar shekara, ka kuma ba ni zuciya mai natsuwa ga kwanakin da ke gaba",
"fill this day with peace, kindness, and hope for every home": "ka cika wannan ranar da salama, alheri, da fata ga kowane gida",
"give me a grateful heart for the care, the people, and the small mercies of this season": "ka ba ni zuciyar godiya ga kulawa, mutane, da ƙananan rahamomin wannan lokaci",
"give me light, rest, and kindness through these longer days": "ka ba ni haske, hutu, da alheri a cikin waɗannan kwanaki masu tsawo",
"help me close this year with gratitude, and step gently into what comes next": "ka taimaka min ƙare wannan shekara da godiya, in kuma shiga abin da zai biyo baya a hankali",
"help me release what I no longer need, and keep what is good": "ka taimaka min sakin abin da ba na buƙata kuma, in kuma riƙe abin da yake da kyau",
"help new hope grow gently, the way new life returns in spring": "ka taimaka wa sabuwar fata ta yi girma a hankali, kamar yadda sabuwar rayuwa ke dawowa a bazara",
"keep me warm in hope, and near to people who care, through the quiet season": "ka kiyaye ni cikin dumin fata, da kusa da mutanen da ke kulawa, a wannan lokaci mai natsuwa",
"plant peace in my heart, in my home, and among people everywhere": "ka dasa salama a zuciyata, a gidana, da tsakanin mutane a ko'ina"
};
  function add(o){
    if(!o||typeof o!=="object")return;
    if(typeof o.en==="string"&&typeof o.ig==="string"){
      if(Object.prototype.hasOwnProperty.call(ha,o.en))o.ha=ha[o.en];
      return;
    }
    Object.values(o).forEach(add);
  }
  [CLOSE,OPEN,HOLD,WISH,WISH_TAIL,SPECIAL,SPECIAL_ASK].forEach(add);
})();

function composePrayer(faith, lang, period, ask, title){
  const close = CLOSE[faith][lang];
  if (faith === "buddhist" || faith === "other") {
    const lead = WISH[faith][period][lang];
    const tail = WISH_TAIL[faith][lang];
    return lead + " “" + title + "” " + tail + " " + close;
  }
  const open = OPEN[faith][period][lang];
  const hold = HOLD[faith][period][lang];
  const cleanAsk = String(ask).replace(/[,،;:]\s*$/, "");
  const holdStartsUpper = /^[A-ZÀ-ÖØ-Þ]/.test(hold);
  const joiner = holdStartsUpper ? ". " : ", ";
  return open + " " + cleanAsk + joiner + hold + " " + close;
}

function dayEntry(period, index){
  return data[period][index];
}

function buildPrayer(opts){
  const lang = LANGS.includes(opts.lang) ? opts.lang : "en";
  const faith = FAITHS.some(f => f[0] === opts.faith) ? opts.faith : "christian";
  const period = opts.period === "night" ? "night" : "morning";
  const date = opts.date instanceof Date ? opts.date : new Date();
  const special = opts.special || null;
  if (special && SPECIAL[special]) {
    const title = SPECIAL[special][lang];
    const ask = SPECIAL_ASK[special][lang];
    const idx = monthIndex(date.getDate(), date.getMonth() + 1);
    const src = dayEntry(period, idx);
    return {
      special, day: date.getDate(), index: idx, period, faith, lang,
      title,
      scripture: src.scripture[faith][lang],
      ref: src.ref[faith],
      prayer: composePrayer(faith, lang, period, ask, title),
      badge: SPECIAL[special][lang]
    };
  }
  const day = Math.min(31, Math.max(1, opts.day || date.getDate()));
  const month = opts.month || (date.getMonth() + 1);
  const idx = monthIndex(day, month);
  const src = dayEntry(period, idx);
  const title = src.title[lang];
  return {
    special: null, day, index: idx, period, faith, lang,
    title,
    scripture: src.scripture[faith][lang],
    ref: src.ref[faith],
    prayer: composePrayer(faith, lang, period, src.ask[lang], title),
    badge: ""
  };
}

function musicDefault(faith){ return faith !== "muslim"; }

const UI = {
  en:{title:"Daily Prayer Companion",optional:"Optional — stay with you in prayer through hard times, for all faiths.",morning:"Morning",night:"Night",day:"Day",listen:"Listen / Read aloud",stop:"Stop",musicOn:"Soft music: On",musicOff:"Soft music: Off",islamNote:"Islamic prayers are always voice-only, without background music.",feel:"Are you feeling better?",peaceful:"Yes, more peaceful",lighter:"A little lighter",heavy:"Still heavy — talk with Maya or Leo",peaceReply:"I’m glad there is a little more peace. You can return to this prayer whenever you need it.",lightReply:"A little lighter is still a real step. Be gentle with yourself.",heavyReply:"It is all right if it still feels heavy. Maya or Leo can stay with you in prayer.",pray:"Click to pray",month:"This month’s rotation",special:"Special Day prayer",browse:"Browse any day"},
  es:{title:"Compañero diario de oración",optional:"Opcional: para acompañarte en oración en los tiempos difíciles, para todas las fes.",morning:"Mañana",night:"Noche",day:"Día",listen:"Escuchar / Leer en voz alta",stop:"Detener",musicOn:"Música suave: activada",musicOff:"Música suave: desactivada",islamNote:"La voz sola es lo habitual en las oraciones islámicas. Puedes activar la música suave cuando quieras.",feel:"¿Te sientes mejor?",peaceful:"Sí, más en paz",lighter:"Un poco más ligero",heavy:"Todavía pesado — hablar con Maya o Leo",peaceReply:"Me alegra que haya un poco más de paz. Puedes volver a esta oración cuando la necesites.",lightReply:"Un poco más ligero también es un paso real. Sé tierno contigo.",heavyReply:"Está bien si todavía se siente pesado. Maya o Leo pueden acompañarte en oración.",pray:"Pulsa para orar",month:"La rotación de este mes",special:"Oración de día especial",browse:"Ver cualquier día"},
  fr:{title:"Compagnon de prière quotidien",optional:"Facultatif — pour rester avec vous en prière dans les temps difficiles, pour toutes les fois.",morning:"Matin",night:"Soir",day:"Jour",listen:"Écouter / Lire à voix haute",stop:"Arrêter",musicOn:"Musique douce : activée",musicOff:"Musique douce : désactivée",islamNote:"La voix seule est le choix habituel pour les prières islamiques. Vous pouvez activer la musique douce quand vous voulez.",feel:"Vous sentez-vous mieux ?",peaceful:"Oui, plus paisible",lighter:"Un peu plus léger",heavy:"Encore lourd — parler avec Maya ou Leo",peaceReply:"Je suis heureux qu’il y ait un peu plus de paix. Vous pouvez revenir à cette prière quand vous en avez besoin.",lightReply:"Un peu plus léger est déjà un vrai pas. Soyez doux avec vous-même.",heavyReply:"C’est bien si cela reste lourd. Maya ou Leo peuvent rester avec vous en prière.",pray:"Appuyez pour prier",month:"La rotation de ce mois",special:"Prière de jour spécial",browse:"Parcourir n’importe quel jour"},
  pt:{title:"Companheiro diário de oração",optional:"Opcional — para ficar consigo em oração nos tempos difíceis, para todas as fés.",morning:"Manhã",night:"Noite",day:"Dia",listen:"Ouvir / Ler em voz alta",stop:"Parar",musicOn:"Música suave: ligada",musicOff:"Música suave: desligada",islamNote:"A voz pura é o padrão nas orações islâmicas. Pode ligar a música suave quando quiser.",feel:"Está a sentir-se melhor?",peaceful:"Sim, mais em paz",lighter:"Um pouco mais leve",heavy:"Ainda pesado — falar com Maya ou Leo",peaceReply:"Fico feliz que haja um pouco mais de paz. Pode voltar a esta oração quando precisar.",lightReply:"Um pouco mais leve já é um passo real. Seja gentil consigo.",heavyReply:"Está bem se ainda parecer pesado. Maya ou Leo podem ficar consigo em oração.",pray:"Toque para orar",month:"A rotação deste mês",special:"Oração de dia especial",browse:"Ver qualquer dia"},
  ar:{title:"رفيق الصلاة اليومي",optional:"اختياري — ليبقى معك في الصلاة خلال الأوقات الصعبة، لجميع الأديان.",morning:"الصباح",night:"المساء",day:"اليوم",listen:"استمع / اقرأ بصوت",stop:"إيقاف",musicOn:"موسيقى هادئة: تشغيل",musicOff:"موسيقى هادئة: إيقاف",islamNote:"الصوت وحده هو الافتراضي للصلوات الإسلامية. يمكنك تشغيل الموسيقى الهادئة متى شئت.",feel:"هل تشعر بتحسن؟",peaceful:"نعم، أكثر سلامًا",lighter:"أخف قليلًا",heavy:"ما زال ثقيلًا — تحدث مع مايا أو ليو",peaceReply:"يسعدني أن هناك مزيدًا من السلام. يمكنك العودة إلى هذه الصلاة متى احتجت إليها.",lightReply:"أن تشعر بخفة ولو قليلًا خطوة حقيقية. كن لطيفًا مع نفسك.",heavyReply:"لا بأس إن بقي الأمر ثقيلًا. يمكن لمايا أو ليو أن يبقيا معك في الصلاة.",pray:"انقر للصلاة",month:"تناوب هذا الشهر",special:"صلاة يوم خاص",browse:"تصفح أي يوم"},
  yo:{title:"Alábàáṣepọ̀ Àdúrà Ojoojúmọ́",optional:"Àṣàyàn ni — láti bá ọ gbé nínú àdúrà ní àsìkò tí ó nira, fún gbogbo ìgbàgbọ́.",morning:"Òwúrọ̀",night:"Alẹ́",day:"Ọjọ́",listen:"Gbọ́ / Kà sókè",stop:"Dúró",musicOn:"Orin pẹ̀lẹ́: Tàn",musicOff:"Orin pẹ̀lẹ́: Pa",islamNote:"Ohùn nìkan ni àṣà fún àdúrà Ìmàle. O lè tan orin pẹ̀lẹ́ nígbàkígbà.",feel:"Ṣé ara rẹ yá díẹ̀?",peaceful:"Bẹ́ẹ̀ ni, mo ní àlàáfíà sí i",lighter:"Ó fúyẹ́ díẹ̀",heavy:"Ó ṣì wúwo — bá Maya tàbí Leo sọ̀rọ̀",peaceReply:"Inú mi dùn pé àlàáfíà díẹ̀ ti wà. O lè padà sí àdúrà yìí nígbà tí o bá nílò rẹ̀.",lightReply:"Fífúyẹ́ díẹ̀ ṣì jẹ́ ìgbésẹ̀ tòótọ́. Ṣe pẹ̀lẹ́ sí ara rẹ.",heavyReply:"Kò burú bí ó bá ṣì wúwo. Maya tàbí Leo lè bá ọ gbé nínú àdúrà.",pray:"Tẹ̀ láti gbàdúrà",month:"Yíyípadà oṣù yìí",special:"Àdúrà ọjọ́ pàtàkì",browse:"Wo ọjọ́ èyíkéyìí"},
  ig:{title:"Onye ibe Ekpere Kwa Ụbọchị",optional:"Ọ bụ nhọrọ — ịnọnyere gị n’ekpere n’oge siri ike, maka okpukpe niile.",morning:"Ụtụtụ",night:"Abalị",day:"Ụbọchị",listen:"Gee / Gụọ n’olu",stop:"Kwụsị",musicOn:"Egwu dị nro: Gbanye",musicOff:"Egwu dị nro: Gbanyụọ",islamNote:"Olu naanị bụ ihe a na-eji eme ekpere ndị Alakụba. I nwere ike ịgbanye egwu dị nro mgbe ọ bụla.",feel:"Ahụ ọ dị gị mma karịa?",peaceful:"Ee, udo karịrị",lighter:"Ọ dị mfe ntakịrị",heavy:"Ọ ka dị arọ — gwa Maya ma ọ bụ Leo okwu",peaceReply:"Obi dị m ụtọ na udo dịkwuo. I nwere ike ịlaghachi n’ekpere a mgbe ị chọrọ ya.",lightReply:"Ịdị mfe ntakịrị bụkwa nzọụkwụ eziokwu. Dịrị onwe gị nwayọọ.",heavyReply:"Ọ dị mma ma ọ bụrụ na ọ ka dị arọ. Maya ma ọ bụ Leo nwere ike ịnọnyere gị n’ekpere.",pray:"Pịa ka i kpee ekpere",month:"Ntụgharị nke ọnwa a",special:"Ekpere ụbọchị pụrụ iche",browse:"Lee ụbọchị ọ bụla"},
  ha:{"title": "Abokin Addu'a na Yau da Kullum", "optional": "Zaɓi ne — kasancewa tare da kai cikin addu'a a lokutan wahala, ga dukan addinai.", "morning": "Safiya", "night": "Dare", "day": "Rana", "listen": "Saurara / Karanta da ƙarfi", "stop": "Tsaya", "musicOn": "Kiɗa mai laushi: A kunne", "musicOff": "Kiɗa mai laushi: A kashe", "islamNote": "Murya kaɗai ita ce aka saba da ita ga addu'o'in Musulunci. Za ka iya kunna kiɗa mai laushi kowane lokaci.", "feel": "Kana jin daɗi yanzu?", "peaceful": "I, na fi samun salama", "lighter": "Na ɗan sami sauƙi", "heavy": "Har yanzu yana da nauyi — yi magana da Maya ko Leo", "peaceReply": "Ina farin ciki da ka ɗan sami salama. Za ka iya komawa ga wannan addu'a duk lokacin da kake buƙata.", "lightReply": "Samun ɗan sauƙi har yanzu mataki ne na gaskiya. Ka yi laushi da kanka.", "heavyReply": "Babu laifi idan har yanzu yana da nauyi. Maya ko Leo za su iya kasancewa tare da kai cikin addu'a.", "pray": "Danna don addu'a", "month": "Juyawar wannan watan", "special": "Addu'ar rana ta musamman", "browse": "Duba kowace rana"}
};

const LANG_LABEL = {ha:"Hausa",en:"English",es:"Español",fr:"Français",pt:"Português",ar:"العربية",yo:"Yorùbá",ig:"Igbo"};
const GUIDE_LABEL = {
  en:{Maya:"Maya",Leo:"Leo"},es:{Maya:"Maya",Leo:"Leo"},fr:{Maya:"Maya",Leo:"Leo"},pt:{Maya:"Maya",Leo:"Leo"},
  ar:{Maya:"مايا",Leo:"ليو"},yo:{Maya:"Maya",Leo:"Leo"},ig:{Maya:"Maya",Leo:"Leo"},ha:{Maya:"Maya",Leo:"Leo"}
};

let musicPref = null;
let audioCtx = null;
let musicNodes = [];
let speaking = false;
let state = {day:null, period:null, faith:null, lang:null, useSpecial:true, browsed:false, lovedGroup:null, lovedIndex:null, lovedScroll:false};

function musicEnabled(faith){
  if (faith === "muslim" || faith === "islam") return false;
  if (musicPref === true || musicPref === false) return musicPref;
  return musicDefault(faith);
}
function stopMusic(){
  const nodes=musicNodes;
  musicNodes=[];
  if(!nodes.length)return;
  const master=nodes[nodes.length-1];
  try{
    const now=audioCtx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001,master.gain.value),now);
    master.gain.exponentialRampToValueAtTime(0.0001,now+0.12);
  }catch{}
  nodes.forEach(n=>{try{n.stop(audioCtx.currentTime+0.15);}catch{}});
  setTimeout(()=>nodes.forEach(n=>{try{n.disconnect();}catch{}}),180);
}
function unlockMusic(){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  try{
    if(!audioCtx)audioCtx=new AC();
    if(audioCtx.state==="suspended")audioCtx.resume().catch(()=>{});
  }catch{}
}
function startMusic(){
  stopMusic();
  if(window.KoralifeRadio){
    const radio=window.KoralifeRadio.state();
    if(radio.active&&radio.playing&&radio.track&&(radio.track.faith==="muslim"||radio.track.voiceOnly))return;
  }
  if(window.KoralifeVoice&&window.KoralifeVoice.active){
    const voice=window.KoralifeVoice.active();
    if(voice&&(voice.faith==="muslim"||voice.faith==="islam"))return;
  }
  unlockMusic();
  if(!audioCtx)return;
  const now = audioCtx.currentTime;
  const master = audioCtx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.028, now + 1.2);
  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  master.connect(filter);
  filter.connect(audioCtx.destination);
  [196, 246.94, 293.66].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = i === 1 ? "triangle" : "sine";
    osc.frequency.value = freq;
    const g = audioCtx.createGain();
    g.gain.value = 0.35;
    osc.connect(g); g.connect(master);
    osc.start();
    musicNodes.push(osc);
  });
  musicNodes.push(filter,master);
}
window.KoralifeSoftMusic = {
  start: startMusic,
  unlock: unlockMusic,
  stop: stopMusic,
  enabled: musicEnabled,
  defaultFor: musicDefault,
  setPref(v){ musicPref = v; },
  getPref(){ return musicPref; }
};

function stopSpeech(){
  if(window.KoralifeVoice)window.KoralifeVoice.stop();
  speaking=false;
}

function liveSource(guide){
  const links = [...document.querySelectorAll("[data-live-guide]")];
  return links.find(el => el.getAttribute("data-live-guide") === guide && !el.hasAttribute("data-pray-live")) || links.find(el => el.getAttribute("data-live-guide") === guide);
}

function prayButtons(container, lang, payloadGetter){
  const row = document.createElement("div");
  row.className = "pray-live-row";
  ["Maya","Daniel"].forEach(guide => {
    const src = liveSource(guide);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "secondary maya-live-link" + (guide === "Daniel" ? " daniel-live-link" : "");
    b.setAttribute("data-live-guide", guide);
    b.setAttribute("data-pray-live", "1");
    if (src) {
      b.setAttribute("data-live-agent", src.getAttribute("data-live-agent") || "");
      b.setAttribute("lang", src.getAttribute("lang") || lang);
    }
    const top = document.createElement("span");
    top.className = "live-start-top";
    top.textContent = UI[lang].pray;
    const sub = document.createElement("span");
    sub.className = "live-start-sub";
    const shown = guide === "Daniel" ? "Leo" : "Maya";
    sub.textContent = GUIDE_LABEL[lang][shown] + " (" + LANG_LABEL[lang] + ")";
    b.append(top, sub);
    b.setAttribute("aria-label", UI[lang].pray + " " + sub.textContent);
    b.addEventListener("click", () => {
      const payload = payloadGetter();
      window.KoralifePrayerIntent = payload;
      if (musicEnabled(payload.faith)) startMusic(); else stopMusic();
    }, true);
    row.append(b);
  });
  container.append(row);
}

function listenRow(container, lang, faith, prayer, listenId){
  const row = document.createElement("div");
  row.className = "prayer-listen-row";
  const listen = document.createElement("button");
  listen.type = "button";
  listen.className = "secondary prayer-listen-btn";
  listen.id = listenId;
  listen.textContent = UI[lang].listen;
  const voice=window.KoralifeVoice.dailyVoice(prayer.day);
  window.KoralifeVoice.label(container,voice,lang);
  listen.onclick = () => {
    window.KoralifeVoice.toggle({...prayer,faith,lang},voice,{
      button:listen,label:UI[lang].listen,stopLabel:UI[lang].stop
    });
  };
  const music = document.createElement("button");
  music.type = "button";
  music.className = "secondary prayer-music-toggle";
  music.dataset.faith=faith;music.dataset.onLabel=UI[lang].musicOn;music.dataset.offLabel=UI[lang].musicOff;
  const paint = () => { music.textContent = musicEnabled(faith) ? UI[lang].musicOn : UI[lang].musicOff; music.setAttribute("aria-pressed", String(musicEnabled(faith))); };
  paint();
  if(faith==="muslim"){music.disabled=true;music.textContent="Voice only";}
  music.onclick = () => {window.KoralifeVoice.toggleMusic(faith);paint();};
  row.append(listen, music);
  container.append(row);
  if (faith === "muslim") {
    const note = document.createElement("p");
    note.className = "tiny muted prayer-music-note";
    note.textContent = UI[lang].islamNote;
    container.append(note);
  }
}

function checkin(container, lang){
  const box = document.createElement("div");
  box.className = "prayer-checkin";
  const q = document.createElement("p");
  q.className = "prayer-checkin-q";
  q.textContent = UI[lang].feel;
  const reply = document.createElement("p");
  reply.className = "prayer-checkin-reply";
  reply.hidden = true;
  const row = document.createElement("div");
  row.className = "prayer-checkin-row";
  [["peaceful","peaceReply"],["lighter","lightReply"],["heavy","heavyReply"]].forEach(([k, rk]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "secondary";
    b.textContent = UI[lang][k];
    b.onclick = () => {
      reply.hidden = false;
      reply.textContent = UI[lang][rk];
      if (k === "heavy") {
        const live = container.querySelector("[data-pray-live]");
        if (live) live.focus();
      }
    };
    row.append(b);
  });
  box.append(q, row, reply);
  container.append(box);
}

function currentPayload(){
  const now = new Date();
  const lang = state.lang || uiLang();
  const faith = state.faith || selectedFaith();
  const period = state.period || periodForHour(now.getHours());
  const special = (!state.browsed && state.useSpecial) ? specialId(now) : null;
  const prayer = buildPrayer({date: now, day: state.day || now.getDate(), month: now.getMonth()+1, period, faith, lang, special});
  return {
    faith, lang, period,
    title: prayer.title,
    scripture: prayer.scripture,
    ref: prayer.ref,
    prayer: prayer.prayer,
    feel: UI[lang].feel
  };
}

function scrollToPrayerArea(target){
  if(!target)return;
  const nav=document.querySelector(".main-nav");
  let top=Math.max(59,0);
  if(nav){
    const style=getComputedStyle(nav);
    if(style.position==="sticky"||style.position==="fixed"){
      const offset=parseFloat(style.top)||0;
      top=Math.max(top,offset+nav.getBoundingClientRect().height);
    }
  }
  window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-top-12),behavior:"instant"});
}

// On-demand prayers for difficult times, grouped within Daily Prayer.
const topicalGroups = [
  ["Home and money", [
    ["rent","Rent and eviction"],
    ["mortgage","Mortgage and foreclosure"],
    ["money","Money, debt and job loss"]
  ]],
  ["Mind and heart", [["depression","Depression and discouragement"]]],
  ["Safety and protection", [["abuse","Abuse and safety"]]],
  ["Faith", [["persecution","Persecution for your faith"]]]
];
let topicalSection = null;

function buildTopicalPrayers(){
  if (topicalSection) return topicalSection;
  const clips = window.KoralifeLiveHostClips || {};
  const section = document.createElement("section");
  section.id = "daily-prayer-topics";
  section.className = "daily-prayer-topics";
  section.dir = "ltr";
  section.lang = "en";
  section.setAttribute("aria-labelledby","daily-prayer-topics-title");
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined && text !== null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const heading = el("h3","Prayers for what you're facing");
  heading.id = "daily-prayer-topics-title";
  heading.tabIndex = -1;
  section.append(heading, el("p","Choose a topic and pray with us. Whatever you are going through, only God can solve it.","muted"));

  const audio = document.createElement("audio");
  audio.id = "daily-prayer-topic-audio";
  audio.preload = "none";
  const detail = el("article",null,"daily-prayer-card daily-prayer-topic-detail");
  detail.hidden = true;
  const title = el("h4");
  const row = el("div",null,"prayer-listen-row");
  const play = el("button","Listen to this prayer","secondary prayer-listen-btn");
  play.type = "button";
  play.id = "daily-prayer-topic-play";
  row.append(play);
  const progress = el("div",null,"daily-prayer-topic-progress");
  progress.setAttribute("role","progressbar");
  progress.setAttribute("aria-label","Prayer progress");
  progress.setAttribute("aria-valuemin","0");
  progress.setAttribute("aria-valuemax","100");
  progress.setAttribute("aria-valuenow","0");
  const fill = el("span");
  progress.append(fill);
  const time = el("span","","tiny muted daily-prayer-topic-time");
  const status = el("p","","tiny muted");
  status.setAttribute("aria-live","polite");
  const read = el("details",null,"daily-prayer-topic-text");
  const summary = el("summary","Read this prayer");
  const text = el("p");
  const closing = el("p","","tiny muted");
  read.append(summary,text,closing);
  detail.append(title,row,progress,time,status,read);

  let selected = null;
  const buttons = [];
  const fmt = value => {
    const s = Math.max(0,Math.floor(Number(value)||0));
    return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
  };
  function paint(){
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (selected ? selected.duration : 0);
    const pct = duration ? Math.min(100,audio.currentTime/duration*100) : 0;
    fill.style.width = pct+"%";
    progress.setAttribute("aria-valuenow",String(Math.round(pct)));
    time.textContent = fmt(audio.currentTime)+" / "+fmt(duration);
    play.textContent = !audio.paused ? "Pause prayer" : (audio.currentTime > 0 && !audio.ended ? "Resume prayer" : "Listen to this prayer");
  }
  function halt(){
    audio.pause();
    paint();
  }
  function start(){
    if (!selected) return;
    status.textContent = "";
    try {
      const radio = window.KoralifeRadio;
      if (radio) {
        const st = radio.state();
        if (st && st.active) radio.pause();
      }
    } catch {}
    try { if(window.KoralifeVoice) window.KoralifeVoice.stop(); } catch {}
    stopMusic();
    document.querySelectorAll("audio,video").forEach(media => { if(media!==audio && !media.paused) media.pause(); });
    if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
    if (audio.ended) audio.currentTime = 0;
    const result = audio.play();
    if (result && result.catch) result.catch(err => {
      if (err && err.name === "AbortError") return;
      status.textContent = "This prayer could not play. Please press Listen to this prayer to try again.";
      paint();
    });
  }
  function choose(clip, button){
    const same = selected === clip;
    if (same && !audio.paused) { halt(); return; }
    if (!same) {
      audio.pause();
      selected = clip;
      audio.src = clip.file;
      title.textContent = clip.title;
      const marker = " If you want more prayers like this,";
      const at = clip.text.indexOf(marker);
      text.textContent = at >= 0 ? clip.text.slice(0,at) : clip.text;
      closing.textContent = at >= 0 ? clip.text.slice(at+1) : "";
      read.open = false;
    }
    buttons.forEach(b => {
      const active = b === button;
      b.setAttribute("aria-pressed",String(active));
      b.classList.toggle("is-active",active);
    });
    detail.hidden = false;
    start();
    paint();
    scrollToPrayerArea(detail);
  }

  const groups = el("div",null,"daily-prayer-topic-groups");
  topicalGroups.forEach(([category,items]) => {
    const available = items.filter(([key]) => clips["prayer-hardship-"+key]);
    if (!available.length) return;
    const group = el("div",null,"daily-prayer-topic-group");
    group.append(el("h4",category));
    const list = el("div",null,"daily-prayer-topic-list");
    available.forEach(([key,label]) => {
      const clip = clips["prayer-hardship-"+key];
      const b = el("button",label,"secondary companion-period-btn daily-prayer-topic");
      b.type = "button";
      b.dataset.prayerTopic = key;
      b.setAttribute("aria-pressed","false");
      b.setAttribute("aria-controls","daily-prayer-topic-detail");
      b.addEventListener("click",() => choose(clip,b));
      buttons.push(b);
      list.append(b);
    });
    group.append(list);
    groups.append(group);
  });
  detail.id = "daily-prayer-topic-detail";
  section.append(groups,detail,audio);
  play.addEventListener("click",() => { if(audio.paused) start(); else halt(); });
  ["play","playing","pause","timeupdate","loadedmetadata","ended"].forEach(type => audio.addEventListener(type,paint));
  audio.addEventListener("error",() => {
    status.textContent = "This prayer could not load. Please check your connection and choose the topic again.";
    selected = null;
    paint();
  });

  document.addEventListener("play",e => {
    if (e.target !== audio && (e.target instanceof HTMLMediaElement) && !audio.paused) halt();
  },true);
  document.addEventListener("click",e => {
    const b = e.target.closest && e.target.closest("button,a");
    if (!b || section.contains(b)) return;
    if (b.matches(".prayer-listen-btn,[data-live-guide],#radio-play,.prayer-music-toggle")) { halt(); return; }
    if (b.matches("[data-view]") && b.dataset.view !== "companion") halt();
    else setTimeout(checkVisibility,0);
  });
  function checkVisibility(){
    const root = document.getElementById("daily-prayer-companion");
    if (root && root.hidden && !audio.paused) halt();
  }
  window.addEventListener("pagehide",halt);
  window.addEventListener("hashchange",() => setTimeout(checkVisibility,50));
  document.addEventListener("koralife:view",checkVisibility);
  const root = document.getElementById("daily-prayer-companion");
  if (root) new MutationObserver(checkVisibility).observe(root,{attributes:true,attributeFilter:["hidden"]});
  topicalSection = section;
  return section;
}

// Prayers for our children, family, friends and parents
const lovedData = window.KoralifeDailyPrayerLoved || null;
const LOVED_GROUPS = ["children","family","friends","parents"];
const LOVED_UI = {
  en:{title:"For our children, family, friends and parents",intro:"Choose a prayer for the people you love.",jump:"Prayers for our children, family, friends and parents"},
  es:{title:"Por nuestros hijos, familia, amigos y padres",intro:"Elige una oración por las personas que amas.",jump:"Oraciones por nuestros hijos, familia, amigos y padres"},
  fr:{title:"Pour nos enfants, notre famille, nos amis et nos parents",intro:"Choisissez une prière pour ceux que vous aimez.",jump:"Prières pour nos enfants, notre famille, nos amis et nos parents"},
  pt:{title:"Pelos nossos filhos, família, amigos e pais",intro:"Escolha uma oração pelas pessoas que ama.",jump:"Orações pelos nossos filhos, família, amigos e pais"},
  ar:{title:"من أجل أبنائنا وعائلتنا وأصدقائنا ووالدينا",intro:"اختر صلاة من أجل الأشخاص الذين تحبهم.",jump:"صلوات من أجل أبنائنا وعائلتنا وأصدقائنا ووالدينا"},
  yo:{title:"Fún àwọn ọmọ wa, ìdílé, àwọn ọ̀rẹ́ àti àwọn òbí wa",intro:"Yan àdúrà kan fún àwọn ènìyàn tí o nífẹ̀ẹ́.",jump:"Àdúrà fún àwọn ọmọ wa, ìdílé, àwọn ọ̀rẹ́ àti àwọn òbí wa"},
  ig:{title:"Maka ụmụ anyị, ezinaụlọ, ndị enyi na ndị mụrụ anyị",intro:"Họrọ ekpere maka ndị ị hụrụ n'anya.",jump:"Ekpere maka ụmụ anyị, ezinaụlọ, ndị enyi na ndị mụrụ anyị"},
  ha:{title:"Domin yaranmu, iyali, abokai da iyayenmu",intro:"Zaɓi addu'a domin mutanen da kake ƙauna.",jump:"Addu'o'i domin yaranmu, iyali, abokai da iyayenmu"}
};
function lovedText(o, lang){ return o ? (o[lang] || o.en || "") : ""; }

function buildLovedPrayer(opts){
  if (!lovedData) return null;
  const lang = LANGS.includes(opts.lang) ? opts.lang : "en";
  const faith = FAITHS.some(f => f[0] === opts.faith) ? opts.faith : "christian";
  const period = opts.period === "night" ? "night" : "morning";
  const group = lovedData[opts.group];
  if (!group) return null;
  const index = Math.min(group.items.length - 1, Math.max(0, opts.index|0));
  const src = group.items[index];
  const title = lovedText(src.title, lang);
  return {
    loved: opts.group, index, day: index + 1, period, faith, lang,
    title,
    scripture: lovedText(src.scripture[faith], lang),
    ref: src.ref[faith],
    prayer: composePrayer(faith, lang, period, lovedText(src.ask, lang), title),
    badge: lovedText(group.label, lang)
  };
}

function scrollLovedIntoView(target){
  if (!target) return;
  const nav = document.querySelector(".main-nav");
  let top = 59;
  if (nav) {
    const style = getComputedStyle(nav);
    if (style.position === "sticky" || style.position === "fixed") top = Math.max(top, (parseFloat(style.top) || 0) + nav.getBoundingClientRect().height);
  }
  window.scrollTo({top: Math.max(0, window.scrollY + target.getBoundingClientRect().top - top - 12), behavior: "instant"});
}

function buildLovedSection(lang, faith){
  const t = UI[lang];
  const lt = LOVED_UI[lang] || LOVED_UI.en;
  const section = document.createElement("section");
  section.id = "daily-prayer-loved";
  section.className = "daily-prayer-topics daily-prayer-loved";
  section.setAttribute("aria-labelledby", "daily-prayer-loved-title");
  const h = document.createElement("h3");
  h.id = "daily-prayer-loved-title";
  h.tabIndex = -1;
  h.textContent = lt.title;
  const intro = document.createElement("p");
  intro.className = "muted";
  intro.textContent = lt.intro;
  section.append(h, intro);
  const groups = document.createElement("div");
  groups.className = "companion-period daily-prayer-loved-groups";
  const lists = document.createElement("div");
  LOVED_GROUPS.forEach(id => {
    const g = lovedData[id];
    if (!g) return;
    const gb = document.createElement("button");
    gb.type = "button";
    gb.className = "secondary companion-period-btn" + (state.lovedGroup === id ? " is-active" : "");
    gb.dataset.lovedGroup = id;
    gb.textContent = lovedText(g.label, lang);
    gb.setAttribute("aria-pressed", String(state.lovedGroup === id));
    gb.setAttribute("aria-controls", "daily-prayer-loved-list");
    gb.onclick = () => {
      state.lovedGroup = state.lovedGroup === id ? null : id;
      state.lovedIndex = null;
      renderCompanion();
      const again = document.querySelector('[data-loved-group="' + id + '"]');
      if (again) again.focus({preventScroll:true});
    };
    groups.append(gb);
    if (state.lovedGroup === id) {
      const list = document.createElement("div");
      list.className = "companion-period";
      list.id = "daily-prayer-loved-list";
      g.items.forEach((item, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "secondary companion-period-btn" + (state.lovedIndex === i ? " is-active" : "");
        b.dataset.lovedItem = String(i);
        b.textContent = lovedText(item.title, lang);
        b.setAttribute("aria-pressed", String(state.lovedIndex === i));
        b.onclick = () => {
          state.lovedIndex = i;
          state.lovedScroll = true;
          renderCompanion();
        };
        list.append(b);
      });
      lists.append(list);
    }
  });
  section.append(groups, lists);
  if (state.lovedGroup && Number.isInteger(state.lovedIndex)) {
    const prayer = buildLovedPrayer({group: state.lovedGroup, index: state.lovedIndex, period: state.period, faith, lang});
    if (prayer) {
      const card = document.createElement("article");
      card.className = "daily-prayer-card";
      card.id = "daily-prayer-loved-card";
      const badge = document.createElement("p");
      badge.className = "special-day-badge";
      badge.textContent = prayer.badge + " · " + t[state.period];
      const title = document.createElement("h3");
      title.textContent = prayer.title;
      title.tabIndex = -1;
      const passage = document.createElement("p");
      passage.className = "prayer-scripture";
      passage.textContent = "“" + prayer.scripture + "” — " + prayer.ref;
      const body = document.createElement("p");
      body.textContent = prayer.prayer;
      card.append(badge, title, passage, body);
      listenRow(card, lang, faith, prayer, "companion-loved-listen");
      prayButtons(card, lang, () => ({faith, lang, period: state.period, title: prayer.title, scripture: prayer.scripture, ref: prayer.ref, prayer: prayer.prayer, feel: t.feel}));
      section.append(card);
    }
  }
  return section;
}

function renderCompanion(){
  const root = document.getElementById("daily-prayer-companion");
  if (!root) return;
  const now = new Date();
  const lang = state.lang || uiLang();
  const faith = state.faith || selectedFaith();
  if (!state.period) state.period = periodForHour(now.getHours());
  if (!state.day) state.day = now.getDate();
  const t = UI[lang];
  const active=window.KoralifeVoice&&window.KoralifeVoice.active();
  if(active&&active.button&&root.contains(active.button))window.KoralifeVoice.stop();
  root.dir = lang === "ar" ? "rtl" : "ltr";
  root.replaceChildren();
  const eyebrow = document.createElement("span");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = t.title.toUpperCase();
  const h = document.createElement("h2");
  h.textContent = t.title;
  const opt = document.createElement("p");
  opt.className = "muted";
  opt.textContent = t.optional;
  root.append(eyebrow, h, opt);

  const clipsAvailable=window.KoralifeLiveHostClips&&window.KoralifeLiveHostClips["prayer-hardship-rent"];
  if(clipsAvailable){
    const jump=document.createElement("button");
    jump.type="button";
    jump.id="daily-prayer-topics-jump";
    jump.className="secondary daily-prayer-topics-jump";
    jump.textContent="Prayers for what you're facing";
    jump.addEventListener("click",()=>{
      const target=document.getElementById("daily-prayer-topics");
      if(target){scrollToPrayerArea(target);document.getElementById("daily-prayer-topics-title").focus({preventScroll:true});}
    });
    root.append(jump);
  }

  const controls = document.createElement("div");
  controls.className = "prayer-controls companion-controls";
  const faithLabel = document.createElement("label");
  faithLabel.textContent = "Faith / Tradition";
  const faithSel = document.createElement("select");
  faithSel.id = "companion-faith";
  FAITHS.forEach(([id, name]) => { const o = document.createElement("option"); o.value = id; o.textContent = name; faithSel.append(o); });
  faithSel.value = faith;
  faithLabel.append(faithSel);
  const langLabel = document.createElement("label");
  langLabel.textContent = "Language";
  const langSel = document.createElement("select");
  langSel.id = "companion-language";
  [["en","English"],["es","Spanish"],["fr","French"],["pt","Portuguese"],["ar","Arabic"],["yo","Yoruba"],["ig","Igbo"]].forEach(([id, name]) => { const o = document.createElement("option"); o.value = id; o.textContent = name; langSel.append(o); });
  langSel.value = lang;
  langLabel.append(langSel);
  const dayLabel = document.createElement("label");
  dayLabel.textContent = t.day;
  const daySel = document.createElement("select");
  daySel.id = "companion-day";
  for (let d = 1; d <= 31; d++) { const o = document.createElement("option"); o.value = String(d); o.textContent = t.day + " " + d; daySel.append(o); }
  daySel.value = String(state.day);
  dayLabel.append(daySel);
  controls.append(faithLabel, langLabel, dayLabel);
  root.append(controls);

  const periodRow = document.createElement("div");
  periodRow.className = "companion-period";
  ["morning","night"].forEach(p => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "secondary companion-period-btn" + (state.period === p ? " is-active" : "");
    b.textContent = t[p];
    b.setAttribute("aria-pressed", String(state.period === p));
    b.onclick = () => { state.period = p; renderCompanion(); };
    periodRow.append(b);
  });
  root.append(periodRow);

  const special = (!state.browsed && state.useSpecial) ? specialId(now) : null;
  const prayer = buildPrayer({date: now, day: state.day, month: now.getMonth()+1, period: state.period, faith, lang, special});
  const card = document.createElement("article");
  card.className = "daily-prayer-card";
  card.id = "daily-prayer-card";
  if (special) {
    const badge = document.createElement("p");
    badge.className = "special-day-badge";
    badge.id = "special-day-badge";
    badge.textContent = t.special + " · " + prayer.badge;
    card.append(badge);
  }
  const title = document.createElement("h3");
  title.textContent = prayer.title;
  const passage = document.createElement("p");
  passage.className = "prayer-scripture";
  passage.textContent = "“" + prayer.scripture + "” — " + prayer.ref;
  const body = document.createElement("p");
  body.textContent = prayer.prayer;
  const meta = document.createElement("p");
  meta.className = "tiny muted";
  meta.textContent = t.month + " · " + t.day + " " + state.day;
  card.append(title, passage, body, meta);
  listenRow(card, lang, faith, prayer, "companion-listen");
  prayButtons(card, lang, currentPayload);
  checkin(card, lang);
  root.append(card);
  if (lovedData) {
    const jump = document.createElement("button");
    jump.type = "button";
    jump.id = "daily-prayer-loved-jump";
    jump.className = "secondary daily-prayer-topics-jump";
    jump.textContent = (LOVED_UI[lang] || LOVED_UI.en).jump;
    jump.addEventListener("click", () => {
      const target = document.getElementById("daily-prayer-loved");
      if (target) { scrollLovedIntoView(target); document.getElementById("daily-prayer-loved-title").focus({preventScroll:true}); }
    });
    root.append(jump);
  }
  if(clipsAvailable)root.append(buildTopicalPrayers());

  if (lovedData) {
    root.append(buildLovedSection(lang, faith));
    if (state.lovedScroll) {
      state.lovedScroll = false;
      const c = document.getElementById("daily-prayer-loved-card");
      if (c) { scrollLovedIntoView(c); const hh = c.querySelector("h3"); if (hh) hh.focus({preventScroll:true}); }
    }
  }
  faithSel.onchange = () => { state.faith = faithSel.value; musicPref = null; stopMusic(); renderCompanion(); };
  langSel.onchange = () => { state.lang = langSel.value; renderCompanion(); };
  daySel.onchange = () => { state.day = Number(daySel.value); state.browsed = true; renderCompanion(); };
}

function openCompanion(){
  document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== "companion");
  document.querySelectorAll("[data-view]").forEach(x => {
    if (x.dataset.view === "companion") x.setAttribute("aria-current", "page");
    else x.removeAttribute("aria-current");
  });
  state.lang = uiLang();
  if (!state.faith) state.faith = selectedFaith();
  renderCompanion();
  window.scrollTo({top:0, behavior:"instant"});
}

function mount(){
  const nav = document.querySelector(".main-nav");
  if (nav && !document.querySelector('[data-view="companion"]')) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.view = "companion";
    b.textContent = "Daily Prayer";
    b.setAttribute("aria-label","Daily Prayer Companion");
    b.title="Daily Prayer Companion";
    const plus = nav.querySelector('[data-view="plus"]');
    nav.insertBefore(b, plus || null);
    b.addEventListener("click", openCompanion);
  }
  const main = document.getElementById("home");
  if (main && !document.getElementById("daily-prayer-companion")) {
    const section = document.createElement("section");
    section.className = "section view-panel";
    section.id = "daily-prayer-companion";
    section.dataset.panel = "companion";
    section.hidden = true;
    main.append(section);
  }
  const doors = document.querySelector(".door-grid");
  if (doors && !document.getElementById("companion-home")) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "door";
    b.id = "companion-home";
    b.innerHTML = '<span class="door-mark">✧</span><span><b>Daily Prayer Companion</b><small>Optional morning and night prayer, for all faiths. Stay with you through hard times.</small></span>';
    doors.append(b);
    b.addEventListener("click", openCompanion);
  }
  renderCompanion();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();

function dailyPrayerDeepLink(){
  const params=new URLSearchParams(location.search);
  const hash=location.hash.replace(/^#/,"");
  const view=params.get("view");
  if(["daily-prayer","companion","daily-prayer-topics"].includes(hash)||view==="daily-prayer"){
    openCompanion();
    if(hash==="daily-prayer-topics"){
      const target=document.getElementById("daily-prayer-topics");
      if(target)scrollToPrayerArea(target);
    }
  }
}
window.addEventListener("load",dailyPrayerDeepLink);
window.addEventListener("hashchange",dailyPrayerDeepLink);

window.KoralifeDailyPrayer = {
  buildPrayer, buildLovedPrayer, loved: lovedData, monthIndex, periodForHour, specialId, musicDefault, composePrayer, CLOSE, SPECIAL, data
};
})();
