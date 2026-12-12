// What the voice reads, keyed by transliteration.
// The phone's voices speak standard Arabic: without vowel marks they read كيفك as
// "kayfaka". These spellings add vowel marks and spell sounds the Lebanese way
// (ق → أ glottal stop, ث → ت, -e endings as ـِه), so the voice gets closer to Lebanese.
// They are only used for audio: the screen still shows the normal spelling.

const SAY_LIST = [
  // Hello & goodbye
  ["marhaba", "مَرْحَبا"],
  ["ahla", "أَهْلا"],
  ["ahlein", "أَهْلَيْن"],
  ["ahla w sahla", "أَهْلا وْ سَهْلا"],
  ["saba7 el kheir", "صَباح الخَيْر"],
  ["saba7 el nour", "صَباح النُّور"],
  ["masa el kheir", "مَسا الخَيْر"],
  ["masa el nour", "مَسا النُّور"],
  ["bye", "باي"],
  ["ma3 el salame", "مَعِ السَّلامِه"],
  ["bshoufak ba3dein", "بْشُوفَكْ بَعْدَيْن"],
  ["tesba7 3a kheir", "تِصْبَحْ عَ خَيْر"],
  ["ahlein! saba7 el kheir", "أَهْلَيْن! صَباح الخَيْر"],
  ["yalla, bye!", "يَلّا، باي!"],

  // How are you?
  ["kifak?", "كِيفَكْ؟"],
  ["kifik?", "كِيفِكْ؟"],
  ["kif el 7al?", "كِيف الحال؟"],
  ["shu l akhbar?", "شُو الأَخْبار؟"],
  ["mne7", "مْنِيحْ"],
  ["mne7a", "مْنِيحَه"],
  ["tamam", "تَمام"],
  ["el 7amdella", "الحَمْدِلّا"],
  ["mesh battal", "مِشْ بَطّال"],
  ["w enta?", "وْ إِنْتَ؟"],
  ["marhaba, kifak?", "مَرْحَبا، كِيفَكْ؟"],
  ["mne7, el 7amdella. w enta?", "مْنِيحْ، الحَمْدِلّا. وْ إِنْتَ؟"],
  ["tamam! shu l akhbar?", "تَمام! شُو الأَخْبار؟"],

  // Introduce yourself
  ["shu esmak?", "شُو إِسْمَكْ؟"],
  ["esmi ...", "إِسْمِي"],
  ["ana ...", "أَنا"],
  ["tsharrafna", "تْشَرَّفْنا"],
  ["men wein enta?", "مِنْ وَيْن إِنْتَ؟"],
  ["ana men ...", "أَنا مِنْ"],
  ["saken b ...", "ساكِنْ بِ"],
  ["2addeish 3omrak?", "أَدَّيْش عُمْرَكْ؟"],
  ["3omri ... sene", "عُمْرِي سِنِه"],
  ["3am bet3allam 3arabe", "عَمْ بِتْعَلَّمْ عَرَبِي"],
  ["b7ke shway 3arabe", "بِحْكِي شْوَيّ عَرَبِي"],
  ["ahla! shu esmak?", "أَهْلا! شُو إِسْمَكْ؟"],
  ["esmi Karim. w enta?", "إِسْمِي كَرِيم. وْ إِنْتَ؟"],
  ["esmi Rami. tsharrafna!", "إِسْمِي رامِي. تْشَرَّفْنا!"],
  ["ana men Fransa. 3am bet3allam 3arabe", "أَنا مِنْ فْرَنْسا. عَمْ بِتْعَلَّمْ عَرَبِي"],

  // Please, thanks, yes, no
  ["shukran", "شُكْراً"],
  ["merci", "مِرْسِي"],
  ["yeslamo", "يِسْلَمُو"],
  ["3afwan", "عَفْواً"],
  ["walaw", "وَلَوْ"],
  ["law sama7t", "لَوْ سَمَحْتْ"],
  ["2asef", "آسِفْ"],
  ["ma3leish", "مَعْلَيْشْ"],
  ["ee", "إِي"],
  ["la2", "لَأْ"],
  ["akid", "أَكِيدْ"],
  ["meshe", "ماشِي"],

  // When you're lost
  ["ma fhemet", "ما فْهِمِتْ"],
  ["ma ba3ref", "ما بَعْرِفْ"],
  ["fik t3id?", "فِيكْ تْعِيدْ؟"],
  ["shway shway", "شْوَيّ شْوَيّ"],
  ["shu ya3ne ...?", "شُو يَعْنِي؟"],
  ["kif bt2oul ... bel 3arabe?", "كِيف بْتْأُولْ بِالعَرَبِي؟"],
  ["bte7ke inglize?", "بْتِحْكِي إِنْكْلِيزِي؟"],
  ["bte7ke frensewe?", "بْتِحْكِي فْرَنْساوِي؟"],
  ["wein el 7emmem?", "وَيْن الحَمّام؟"],

  // Question words
  ["shu?", "شُو؟"],
  ["wein?", "وَيْن؟"],
  ["min?", "مِين؟"],
  ["leish?", "لَيْش؟"],
  ["emta?", "إِيمْتَى؟"],
  ["kif?", "كِيفْ؟"],
  ["2addeish?", "أَدَّيْش؟"],
  ["fi?", "فِي؟"],

  // Numbers 1–10
  ["wa7ad", "واحَدْ"],
  ["tnein", "تْنَيْن"],
  ["tlete", "تْلاتِه"],
  ["arb3a", "أَرْبْعَه"],
  ["khamse", "خَمْسِه"],
  ["sette", "سِتِّه"],
  ["sab3a", "سَبْعَه"],
  ["tmene", "تْمانِه"],
  ["tes3a", "تِسْعَه"],
  ["3ashra", "عَشْرَه"],

  // At the café
  ["badde ...", "بَدِّي"],
  ["badde 2ahwe", "بَدِّي أَهْوِه"],
  ["mayy", "مَيّ"],
  ["2addeish 7a22o?", "أَدَّيْش حَأُّو؟"],
  ["el 7sab law sama7t", "الحْساب لَوْ سَمَحْتْ"],
  ["zeke", "زاكِي"],
  ["sa7tein", "صَحْتَيْن"],
  ["kesak", "كاسَكْ"],

  // Everyday words
  ["yalla", "يَلّا"],
  ["khalas", "خَلَصْ"],
  ["ya3ne", "يَعْنِي"],
  ["3anjad?", "عَنْجَدّ؟"],
  ["inshalla", "إِنْشالله"],
  ["7abibi", "حَبِيبِي"],
  ["ktir", "كْتِيرْ"],
  ["shway", "شْوَيّ"],
  ["halla2", "هَلَّأْ"],
  ["bukra", "بُكْرا"],
  ["mbere7", "مْبارِحْ"],
  ["el yom", "اليَوْم"],

  // Pronouns
  ["ana", "أَنا"],
  ["enta", "إِنْتَ"],
  ["ente", "إِنْتِ"],
  ["huwwe", "هُوِّي"],
  ["hiyye", "هِيِّي"],
  ["ne7na", "نِحْنا"],
  ["entu", "إِنْتُو"],
  ["henne", "هِنِّي"],
  ["ana lebnene", "أَنا لِبْنانِي"],
  ["hiyye men beirut", "هِيِّي مِنْ بَيْرُوت"],

  // My, your, his
  ["beit", "بَيْت"],
  ["beite", "بَيْتِي"],
  ["beitak", "بَيْتَكْ"],
  ["beitik", "بَيْتِكْ"],
  ["beito", "بَيْتُو"],
  ["beita", "بَيْتا"],
  ["beitna", "بَيْتْنا"],
  ["beitkon", "بَيْتْكُنْ"],
  ["beiton", "بَيْتُنْ"],
  ["telefone", "تِلِفُونِي"],
  ["wein mefta7e?", "وَيْن مِفْتاحِي؟"],

  // I have, I want
  ["3ande", "عِنْدِي"],
  ["ma 3ande", "ما عِنْدِي"],
  ["3andak?", "عِنْدَكْ؟"],
  ["3ando", "عِنْدُو"],
  ["3anna", "عِنّا"],
  ["3ande su2al", "عِنْدِي سُؤال"],
  ["3andak wa2t?", "عِنْدَكْ وَأْتْ؟"],
  ["ma badde", "ما بَدِّي"],
  ["shu baddak?", "شُو بَدَّكْ؟"],
  ["badde rou7", "بَدِّي رُوحْ"],
  ["badda tnem", "بَدّا تْنامْ"],
  ["3ande · badde", "عِنْدِي، بَدِّي"],
  ["3andak · baddak", "عِنْدَكْ، بَدَّكْ"],
  ["3andik · baddik", "عِنْدِكْ، بَدِّكْ"],
  ["3ando · baddo", "عِنْدُو، بَدُّو"],
  ["3anda · badda", "عِنْدا، بَدّا"],
  ["3anna · baddna", "عِنّا، بَدْنا"],
  ["3andkon · baddkon", "عِنْدْكُنْ، بَدْكُنْ"],
  ["3andon · baddon", "عِنْدُنْ، بَدُّنْ"],

  // Eat & drink
  ["ana bekol", "أَنا باكُلْ"],
  ["enta btekol", "إِنْتَ بْتاكُلْ"],
  ["ente btekle", "إِنْتِ بْتاكْلِي"],
  ["huwwe byekol", "هُوِّي بْياكُلْ"],
  ["hiyye btekol", "هِيِّي بْتاكُلْ"],
  ["ne7na mnekol", "نِحْنا مْناكُلْ"],
  ["entu bteklo", "إِنْتُو بْتاكْلُو"],
  ["henne byeklo", "هِنِّي بْياكْلُو"],
  ["bekol", "باكُلْ"],
  ["btekol", "بْتاكُلْ"],
  ["btekle", "بْتاكْلِي"],
  ["byekol", "بْياكُلْ"],
  ["mnekol", "مْناكُلْ"],
  ["byeklo", "بْياكْلُو"],
  ["beshrab", "بِشْرَبْ"],
  ["bteshrab", "بْتِشْرَبْ"],
  ["mneshrab", "مْنِشْرَبْ"],
  ["shu bteshrab?", "شُو بْتِشْرَبْ؟"],
  ["beshrab 2ahwe kell yom", "بِشْرَبْ أَهْوِه كِلّ يَوْم"],

  // Everyday verbs
  ["b7ebb", "بْحِبّ"],
  ["bt7ebb?", "بْتْحِبّ؟"],
  ["ba3ref", "بَعْرِفْ"],
  ["befham", "بِفْهَمْ"],
  ["b7ke", "بِحْكِي"],
  ["brou7", "بْرُوحْ"],
  ["beshouf", "بْشُوفْ"],
  ["ba3mel", "بَعْمِلْ"],
  ["bnem", "بْنامْ"],
  ["be2ra", "بِأْرا"],
  ["beshteghel", "بِشْتِغِلْ"],
  ["beskon", "بِسْكُنْ"],
  ["b7ebb lebnen", "بْحِبّ لِبْنان"],

  // Now, later, not
  ["3am bekol", "عَمْ باكُلْ"],
  ["ra7 ekol", "رَحْ آكُلْ"],
  ["ma bekol", "ما باكُلْ"],
  ["ma ra7 ekol", "ما رَحْ آكُلْ"],
  ["shu 3am ta3mel?", "شُو عَمْ تَعْمِلْ؟"],
  ["3am b7ke 3al telefon", "عَمْ بِحْكِي عَالتِّلِفُون"],
  ["ra7 rou7 bukra", "رَحْ رُوحْ بُكْرا"],
  ["ra7 shoufak bukra", "رَحْ شُوفَكْ بُكْرا"],
  ["ma b7ebb", "ما بْحِبّ"],
  ["ma beshrab 2ahwe", "ما بِشْرَبْ أَهْوِه"],
  ["ma ra7 rou7", "ما رَحْ رُوحْ"],
  ["mesh halla2", "مِشْ هَلَّأْ"],
  ["ana mesh ta3ban", "أَنا مِشْ تَعْبانْ"],

  // Past
  ["akalt", "أَكَلْتْ"],
  ["akalte", "أَكَلْتِي"],
  ["akal", "أَكَلْ"],
  ["akalet", "أَكَلِتْ"],
  ["akalna", "أَكَلْنا"],
  ["akaltu", "أَكَلْتُو"],
  ["akalo", "أَكَلُو"],
  ["shrebt", "شْرِبْتْ"],
  ["re7t", "رِحْتْ"],
  ["shefet", "شِفِتْ"],
  ["3melt", "عْمِلْتْ"],
  ["nemt", "نِمْتْ"],
  ["ejit", "إِجِيتْ"],
  ["shu 3melt mbere7?", "شُو عْمِلْتْ مْبارِحْ؟"],
  ["mbere7 re7t 3al ba7er", "مْبارِحْ رِحْتْ عَالبَحِرْ"],

  // Family
  ["el 3ayle", "العَيْلِه"],
  ["emme", "إِمِّي"],
  ["bayye", "بَيِّي"],
  ["khayye", "خَيِّي"],
  ["ekhte", "إِخْتِي"],
  ["jeddo", "جِدُّو"],
  ["teta", "تِيتا"],
  ["ebne", "إِبْنِي"],
  ["bente", "بِنْتِي"],
  ["sa7be", "صاحْبِي"],
  ["sa7bte", "صاحِبْتِي"],
  ["3andak ekhwe?", "عِنْدَكْ إِخْوِه؟"],
  ["3ande khay w ekht", "عِنْدِي خَيّ وْ إِخْتْ"],

  // Describing things
  ["kbir", "كْبِيرْ"],
  ["zghir", "زْغِيرْ"],
  ["7elo", "حِلُو"],
  ["7elwe", "حِلْوِه"],
  ["jdid", "جْدِيدْ"],
  ["2adim", "أَدِيمْ"],
  ["sekhen", "سِخِنْ"],
  ["bared", "بارِدْ"],
  ["ghele", "غالِي"],
  ["rkhis", "رْخِيصْ"],
  ["ktir 7elo", "كْتِيرْ حِلُو"],
  ["beit kbir", "بَيْتْ كْبِيرْ"],

  // How you feel
  ["mabsout", "مَبْسُوطْ"],
  ["za3lan", "زَعْلانْ"],
  ["ta3ban", "تَعْبانْ"],
  ["jou3an", "جُوعانْ"],
  ["3atshan", "عَطْشانْ"],
  ["bardan", "بَرْدانْ"],
  ["shoban", "شُوبانْ"],
  ["dajran", "ضَجْرانْ"],
  ["mrid", "مْرِيضْ"],
  ["shu bak?", "شُو بَكْ؟"],
  ["ana ktir mabsout", "أَنا كْتِيرْ مَبْسُوطْ"],

  // This, here, there is
  ["hayda", "هَيْدا"],
  ["hayde", "هَيْدِي"],
  ["hawde", "هَوْدِي"],
  ["shu hayda?", "شُو هَيْدا؟"],
  ["hon", "هُونْ"],
  ["honik", "هُونِيكْ"],
  ["fi", "فِي"],
  ["ma fi", "ما فِي"],
  ["ma fi meshkle", "ما فِي مِشْكْلِه"],
  ["kell shi", "كِلّ شِي"],
  ["shi", "شِي"],

  // Numbers 11–1000
  ["7da3sh", "حْداعْشْ"],
  ["tna3sh", "تْناعْشْ"],
  ["khamsta3sh", "خَمِسْطاعْشْ"],
  ["3eshrin", "عِشْرِينْ"],
  ["tletin", "تْلاتِينْ"],
  ["khamsin", "خَمْسِينْ"],
  ["miyye", "مِيِّه"],
  ["alf", "أَلْفْ"],
  ["khamse w 3eshrin", "خَمْسِه وْ عِشْرِينْ"],
  ["3eshrin dollar", "عِشْرِينْ دُولارْ"],

  // Time & days
  ["2addeish el se3a?", "أَدَّيْش السّاعَه؟"],
  ["el se3a tlete", "السّاعَه تْلاتِه"],
  ["tlete w nos", "تْلاتِه وْ نُصّ"],
  ["tlete w rebe3", "تْلاتِه وْ رِبِعْ"],
  ["el sob7", "الصُّبْحْ"],
  ["bel leil", "بِاللَّيْلْ"],
  ["el tanein", "التْنَيْنْ"],
  ["el talata", "التَّلاتا"],
  ["el arb3a", "الأَرْبْعا"],
  ["el khamis", "الخَمِيسْ"],
  ["el jem3a", "الجِمْعَه"],
  ["el sabt", "السَّبْتْ"],
  ["el a7ad", "الأَحَدْ"],
  ["el jem3a el jeye", "الجِمْعَه الجايِه"],

  // Food
  ["khebez", "خِبِزْ"],
  ["shay", "شايْ"],
  ["7alib", "حَلِيبْ"],
  ["la7me", "لَحْمِه"],
  ["djej", "جاجْ"],
  ["samak", "سَمَكْ"],
  ["rezz", "رِزّ"],
  ["jebne", "جِبْنِه"],
  ["khodra", "خُضْرا"],
  ["fweke", "فْواكِه"],
  ["man2oushe za3tar", "مَنْأُوشِة زَعْتَرْ"],
  ["ana nabete", "أَنا نَباتِي"],
  ["bala basal", "بَلا بَصَلْ"],

  // Getting around
  ["badde rou7 3a ...", "بَدِّي رُوحْ عَ"],
  ["doghre", "دُغْرِي"],
  ["3al yamin", "عَاليَمِينْ"],
  ["3al shmel", "عَالشْمالْ"],
  ["2arib", "أَرِيبْ"],
  ["b3id", "بْعِيدْ"],
  ["wa22ef hon", "وَأِّفْ هُونْ"],
  ["2addeish la ...?", "أَدَّيْش لَ؟"],
  ["servees", "سِرْفِيسْ"],
  ["2abel", "أَبِلْ"],
  ["ba3d", "بَعْدْ"],
  ["da3t", "ضِعْتْ"],
];

// Lookup ignores case, punctuation and "...": "Kifak?" and "kifak" match.
const sayKey = tr => String(tr).toLowerCase().replace(/\.\.\.|…/g, " ").replace(/[?!.,·]/g, " ").replace(/\s+/g, " ").trim();
const SAY = Object.fromEntries(SAY_LIST.map(([tr, ar]) => [sayKey(tr), ar]));
const sayFor = (tr, ar) => SAY[sayKey(tr)] || ar;

// ---------- Phonetic mode ----------
// Turns the Arabizi transliteration into a spelling that a Spanish or French
// voice reads close to Lebanese. Example: "2ahwe" → Spanish "ajue", French "ahoué".
// Arabic throat sounds have no exact match, so they are approximated:
//   Spanish: 7 / h / kh → j (Latin American j is a soft h)   gh → g   3, 2 → dropped
//   French:  kh / gh → r (the French r is close to غ)        7, 3, 2 → dropped
function phonetic(tr, lang) {
  let s = String(tr).toLowerCase()
    .replace(/\.\.\.|…/g, ",").replace(/·/g, ",")
    .replace(/\s*,\s*(,\s*)*/g, ", ").replace(/^[\s,]+|[\s,]+$/g, "")
    .replace(/ee/g, "i")
    .replace(/ww/g, "w");
  if (lang === "es") {
    s = s.replace(/kh/g, "J").replace(/sh/g, "S").replace(/gh/g, "G")
      .replace(/j/g, "y")                       // Lebanese j (like French "je") → Spanish y
      .replace(/[7hJ]/g, "j")                   // breathy sounds → Spanish j
      .replace(/G([ei])/g, "gu$1").replace(/G/g, "g")
      .replace(/g([ei])/g, "gu$1")
      .replace(/S/g, "sh")
      .replace(/[23]/g, "")
      .replace(/ou/g, "u")
      .replace(/\bw\b/g, "u").replace(/w(?=[aeiou])/g, "u")
      .replace(/([bdfklmnpstwyz])\1/g, "$1")   // Spanish has no double letters (but keep rr)
      .replace(/z/g, "s");
  } else if (lang === "fr") {
    s = s.replace(/kh|gh/g, "R")
      .replace(/sh/g, "C")
      .replace(/[237]/g, "")
      .replace(/ou/g, "U").replace(/u/g, "U").replace(/w/g, "U")
      .replace(/ei/g, "Y").replace(/ay/g, "aï")
      .replace(/g([eiY])/g, "gu$1")
      .replace(/e/g, "é")                       // Lebanese e is like French é/è
      .replace(/([aéiUY])s(?=[aéiUY])/g, "$1ss") // s between vowels would sound like z
      .replace(/([aéiUY])([nm])(?=[^aéiUYn]|$)/g, "$1$2$2") // stop nasal vowels: "enta" ≠ "anta"
      .replace(/([^ ,?!.]*)([tdszpnm])(?=[ ,?!.]|$)/g, "$1$2e") // say final consonants: "beit" → "bèyte"
      .replace(/C/g, "ch").replace(/U/g, "ou").replace(/Y/g, "èy").replace(/R/g, "r");
  }
  return s;
}
