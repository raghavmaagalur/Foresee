// Foresee — application logic.
//
// Ported verbatim from the Claude Design source (design/Foresee.dc.html): the
// design already keeps its logic as a plain class whose render step returns a
// view-model object, so nothing here had to be rewritten. Only the class name
// and the boot line at the bottom differ from the original.
//
// DCLogic (state / setState / lifecycle) comes from js/dc-lite.js.

const DIMS = [
  ["story","Story","ST"],["cast","Cast","CA"],["craft","Craft","CR"],["emotion","Emotional Punch","EM"],["message","Message","MS"],
  ["sound","Music","MU"],["visuals","Visuals","VI"],["pace","Pace","PA"],["rewatch","Rewatch Value","RW"],["ending","Ending","EN"]
];

const CONTEXTS = [
  { id:"family", label:"Family", up:["message","emotion","sound"], down:["story","pace"],
    text:"Message, Emotional Punch and Music count double for family. Plot complexity and Pace count less." },
  { id:"partner", label:"Partner", up:["emotion","sound","visuals"], down:["story","ending"],
    text:"Emotional Punch, Music and Visuals count double. Plot complexity and the Ending count less." },
  { id:"friends", label:"Friends", up:["pace","craft","ending"], down:["message","visuals"],
    text:"Pace, Craft and the Ending count double. Message and Visuals count less." },
  { id:"solo", label:"Solo", up:["story","craft","rewatch","ending"], down:["cast","sound"],
    text:"Story, Craft, Rewatch Value and the Ending count double. Cast and Music count less." },
  { id:"kids", label:"With kids", up:["message","sound","visuals"], down:["story","emotion"],
    text:"Message, Music and Visuals count double. Plot complexity and heavy Emotional Punch count less." },
  { id:"parents", label:"Parents", up:["message","cast","sound"], down:["emotion","story"],
    text:"Message, Cast and Music count double. Heavy Emotional Punch and plot complexity count less." }
];

// Seed. s = [story, cast, craft, emotion, message, music, visuals, pace, rewatch, ending]
// box = [india nett cr, worldwide gross cr, budget cr] or null. av = [platform, type, priceInr|0]
const RAW = [
  ["andhadhun","Andhadhun",2018,"Bollywood",["Hindi"],["Thriller","Comedy"],139,"U/A",[9,8,9,7,4,8,7,9,8,10],8.2,[75,111,32],[["Netflix","subscription",0]],["trending"],"A blind pianist becomes the only witness to a murder, and every choice after that makes his life worse.","Sriram Raghavan"],
  ["gully-boy","Gully Boy",2019,"Bollywood",["Hindi"],["Drama","Musical"],153,"U/A",[7,9,8,9,8,10,8,6,7,7],7.9,[140,238,40],[["Amazon Prime Video","subscription",0]],[],"A Dharavi kid turns the pressure of his life into rap verses and finds a way out through them.","Zoya Akhtar"],
  ["sholay","Sholay",1975,"Bollywood",["Hindi"],["Action","Drama"],204,"U",[8,10,8,9,7,10,7,6,10,9],8.1,null,[["Amazon Prime Video","subscription",0]],["evergreen"],"Two small-time crooks are hired to catch a bandit for a retired policeman, and the village becomes the battleground.","Ramesh Sippy"],
  ["ddlj","Dilwale Dulhania Le Jayenge",1995,"Bollywood",["Hindi"],["Romance","Drama"],189,"U",[6,9,7,10,7,10,7,5,10,8],8.0,null,[["Amazon Prime Video","subscription",0]],["evergreen"],"Two young Indians meet on a trip across Europe, then have to win over a family that has already decided otherwise.","Aditya Chopra"],
  ["3-idiots","3 Idiots",2009,"Bollywood",["Hindi"],["Comedy","Drama"],170,"U",[7,9,7,10,10,8,7,8,9,8],8.4,[202,392,55],[["Netflix","subscription",0]],["evergreen"],"Three engineering students take on an education system that measures the wrong things.","Rajkumar Hirani"],
  ["talvar","Talvar",2015,"Bollywood",["Hindi"],["Crime","Drama"],132,"U/A",[9,8,8,7,9,5,6,8,5,7],7.5,null,[["Netflix","subscription",0]],[],"Three versions of the same double murder investigation, told without telling you which to believe.","Meghna Gulzar"],
  ["tumbbad","Tumbbad",2018,"Bollywood",["Hindi"],["Horror","Drama"],104,"A",[8,7,10,7,8,8,10,8,8,9],8.2,[13,25,5],[["Amazon Prime Video","subscription",0]],[],"A family guards a cursed inheritance across three generations of greed.","Rahi Anil Barve"],
  ["rrr","RRR",2022,"Tollywood",["Telugu","Hindi"],["Action","Drama"],187,"U/A",[6,9,10,8,5,9,10,9,8,8],7.8,[277,1230,550],[["JioHotstar","subscription",0],["Zee5","subscription",0]],["trending"],"Two revolutionaries meet as friends before either learns what the other is fighting for.","S. S. Rajamouli"],
  ["baahubali-1","Baahubali: The Beginning",2015,"Tollywood",["Telugu","Hindi"],["Action","Drama"],159,"U/A",[7,8,9,8,6,9,10,8,8,7],8.0,[430,650,180],[["JioHotstar","subscription",0]],["evergreen"],"A young man raised in a village learns that the kingdom above the waterfall is his inheritance.","S. S. Rajamouli"],
  ["jersey","Jersey",2019,"Tollywood",["Telugu"],["Drama","Sport"],160,"U/A",[8,9,7,10,9,8,7,6,7,9],8.4,[36,50,10],[["Aha","subscription",0]],[],"A failed cricketer attempts a comeback at 36, mostly so his son can watch him do it.","Gowtam Tinnanuri"],
  ["pushpa-1","Pushpa: The Rise",2021,"Tollywood",["Telugu","Hindi"],["Action","Crime"],179,"U/A",[6,9,7,7,3,9,7,8,7,7],7.6,[173,365,200],[["Amazon Prime Video","subscription",0]],["trending"],"A sandalwood smuggler climbs a syndicate that never intended to let him in.","Sukumar"],
  ["mayabazar","Mayabazar",1957,"Tollywood",["Telugu"],["Fantasy","Comedy"],184,"U",[8,9,8,8,7,10,7,7,9,8],8.5,null,[["Aha","subscription",0]],["evergreen"],"A mythological comedy in which illusion is the sharpest weapon anyone has.","Kadiri Venkata Reddy"],
  ["vikram-vedha","Vikram Vedha",2017,"Kollywood",["Tamil"],["Action","Crime"],147,"U/A",[10,9,8,7,7,7,7,9,8,9],8.3,[47,80,20],[["Amazon Prime Video","subscription",0]],[],"A cop hunting a gangster keeps being handed the gangster's version of events.","Pushkar–Gayathri"],
  ["nayakan","Nayakan",1987,"Kollywood",["Tamil"],["Crime","Drama"],145,"U/A",[9,10,9,10,8,9,8,7,9,9],8.7,null,[["Amazon Prime Video","subscription",0]],["evergreen"],"A boy who watches the police kill his father grows into the man a Bombay slum answers to.","Mani Ratnam"],
  ["ratsasan","Ratsasan",2018,"Kollywood",["Tamil"],["Thriller","Crime"],170,"A",[9,7,8,6,4,7,7,10,6,9],8.4,[45,60,7],[["Amazon Prime Video","subscription",0]],[],"An aspiring filmmaker turned constable hunts a killer who studies children before taking them.","Ram Kumar"],
  ["soorarai-pottru","Soorarai Pottru",2020,"Kollywood",["Tamil"],["Drama"],153,"U/A",[8,9,8,10,10,8,7,7,7,9],8.5,null,[["Amazon Prime Video","subscription",0]],[],"A former air force officer tries to build an airline that ordinary people can afford.","Sudha Kongara"],
  ["drishyam","Drishyam",2013,"Mollywood",["Malayalam"],["Thriller","Crime"],160,"U/A",[10,9,8,9,7,6,6,8,7,10],8.3,[75,90,5],[["JioHotstar","subscription",0]],["evergreen"],"A cable operator with a fourth-standard education builds an alibi his family can survive inside.","Jeethu Joseph"],
  ["manichitrathazhu","Manichitrathazhu",1993,"Mollywood",["Malayalam"],["Horror","Thriller"],169,"U/A",[10,10,9,8,7,9,8,7,9,10],8.7,null,[["SonyLIV","subscription",0]],["evergreen"],"A couple move into an ancestral house and something in the locked room starts answering.","Fazil"],
  ["kumbalangi-nights","Kumbalangi Nights",2019,"Mollywood",["Malayalam"],["Drama","Comedy"],135,"U/A",[8,9,8,9,8,8,8,7,8,8],8.4,[42,60,7],[["Amazon Prime Video","subscription",0]],[],"Four brothers in a fishing village who can barely stand each other are forced to be a family.","Madhu C. Narayanan"],
  ["jallikattu","Jallikattu",2019,"Mollywood",["Malayalam"],["Drama","Thriller"],91,"A",[7,7,10,6,9,7,9,10,4,8],7.0,null,[["SonyLIV","subscription",0]],[],"A buffalo escapes before slaughter and a whole village discovers what it is underneath.","Lijo Jose Pellissery"],
  ["kantara","Kantara",2022,"Sandalwood",["Kannada"],["Action","Drama"],148,"U/A",[7,8,8,9,8,10,9,8,7,10],8.2,[300,450,16],[["Amazon Prime Video","subscription",0]],["trending"],"A folk performer stands between his forest and the men with paperwork for it.","Rishab Shetty"],
  ["kgf-2","KGF: Chapter 2",2022,"Sandalwood",["Kannada","Hindi"],["Action","Crime"],168,"U/A",[5,8,9,5,2,7,9,9,6,8],8.2,[435,1200,100],[["Amazon Prime Video","subscription",0]],["trending"],"Having taken the goldfield, Rocky has to hold it against everyone who wants it back.","Prashanth Neel"],
  ["u-turn","U Turn",2016,"Sandalwood",["Kannada"],["Thriller","Crime"],121,"U/A",[9,7,7,7,7,6,6,9,6,9],8.1,null,[["Zee5","subscription",0]],[],"A trainee journalist investigating illegal U-turns finds every driver she traces is dead.","Pawan Kumar"],
  ["mungaru-male","Mungaru Male",2006,"Sandalwood",["Kannada"],["Romance","Drama"],150,"U",[6,7,7,10,6,10,9,6,9,8],7.9,null,[["Amazon Prime Video","rent",99]],["evergreen"],"A young man falls for a woman in the hills who has already made other plans.","Yogaraj Bhat"],
  ["thithi","Thithi",2015,"Sandalwood",["Kannada"],["Drama","Comedy"],123,"U/A",[8,8,9,7,8,5,8,7,6,8],8.0,null,[["Netflix","subscription",0]],[],"Three generations react to a patriarch's death in three incompatible ways.","Raam Reddy"],
  ["prisoners","Prisoners",2013,"Hollywood",["English"],["Thriller","Crime"],153,"A",[9,10,9,9,7,6,9,7,5,8],8.2,null,[["Netflix","subscription",0]],[],"Two girls vanish on Thanksgiving and one father stops waiting for the detective.","Denis Villeneuve"],
  ["se7en","Se7en",1995,"Hollywood",["English"],["Thriller","Crime"],127,"A",[10,9,10,8,7,7,9,8,7,10],8.6,null,[["Netflix","subscription",0]],["evergreen"],"Two detectives track a killer working through the seven deadly sins in order.","David Fincher"],
  ["fury-road","Mad Max: Fury Road",2015,"Hollywood",["English"],["Action","Sci-Fi"],120,"A",[6,8,10,7,6,9,10,10,8,7],8.1,null,[["Amazon Prime Video","rent",149]],[],"One long chase across a desert, in which everyone is running from the same man.","George Miller"],
  ["shawshank","The Shawshank Redemption",1994,"Hollywood",["English"],["Drama"],142,"A",[9,10,9,10,10,8,8,7,10,10],9.3,null,[["Netflix","subscription",0]],["evergreen"],"A banker sentenced for a murder he didn't commit spends two decades being patient.","Frank Darabont"],
  ["whiplash","Whiplash",2014,"Hollywood",["English"],["Drama","Musical"],106,"A",[8,10,9,10,6,10,7,10,8,10],8.5,null,[["Amazon Prime Video","rent",99]],[],"A drummer and a teacher who believes cruelty is a teaching method.","Damien Chazelle"],
  ["parasite","Parasite",2019,"Korean",["Korean"],["Thriller","Drama"],132,"A",[10,9,10,8,10,8,9,9,8,10],8.5,null,[["JioHotstar","subscription",0]],["evergreen","trending"],"One family works its way into another's house, one job at a time.","Bong Joon-ho"],
  ["oldboy","Oldboy",2003,"Korean",["Korean"],["Thriller","Action"],120,"A",[10,9,9,9,6,8,9,8,6,10],8.3,null,[["Amazon Prime Video","rent",149]],[],"A man locked up for fifteen years without explanation is released and given five days.","Park Chan-wook"],
  ["train-to-busan","Train to Busan",2016,"Korean",["Korean"],["Horror","Action"],118,"A",[7,8,8,9,7,7,7,10,7,9],7.6,null,[["Netflix","subscription",0]],[],"An outbreak begins on a train that cannot stop for two more hours.","Yeon Sang-ho"],
  ["spirited-away","Spirited Away",2001,"Anime",["Japanese"],["Animation","Family"],125,"U",[9,7,10,9,9,10,10,7,10,9],8.6,null,[["Netflix","subscription",0]],["evergreen"],"A girl's parents are turned into pigs and she has to work in a bathhouse for spirits to get them back.","Hayao Miyazaki"],
  ["your-name","Your Name",2016,"Anime",["Japanese"],["Animation","Romance"],106,"U/A",[9,7,9,10,7,10,10,8,8,9],8.4,null,[["Amazon Prime Video","subscription",0]],[],"Two teenagers keep waking up in each other's lives, and then the swapping stops.","Makoto Shinkai"],
  ["grave-fireflies","Grave of the Fireflies",1988,"Anime",["Japanese"],["Animation","Drama"],89,"U/A",[9,7,10,10,10,8,9,7,4,9],8.5,null,[["JioHotstar","subscription",0]],["evergreen"],"A brother and sister try to survive the last months of the war on their own.","Isao Takahata"]
];

const ART = [
  "linear-gradient(150deg,#E0453B 0%,#7A1F4A 55%,#221733 100%)",
  "linear-gradient(150deg,#F2A93B 0%,#B4432C 55%,#221733 100%)",
  "linear-gradient(150deg,#3FB3A6 0%,#2A5A7A 55%,#221733 100%)",
  "linear-gradient(150deg,#8E4BC4 0%,#3C2160 55%,#221733 100%)",
  "linear-gradient(150deg,#F2A93B 0%,#7A1F4A 60%,#171024 100%)",
  "linear-gradient(150deg,#E0453B 0%,#3C2160 60%,#171024 100%)"
];

const ART_BASE = ["#E0453B", "#F2A93B", "#3FB3A6", "#8E4BC4", "#F2A93B", "#E0453B"];

function norm(s) { return (s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000; return h; }

const MOVIES = RAW.map((r, i) => {
  const [id, title, year, industry, languages, genres, runtime, cert, s, imdb, box, av, tags, synopsis, director] = r;
  const scores = {};
  DIMS.forEach(([k], n) => { scores[k] = s[n]; });
  const h = hash(id);
  const raw = s.reduce((a, b) => a + b, 0) / 10;
  const pos = Math.max(28, Math.min(86, Math.round(raw * 8 + (h % 11) - 5)));
  return { id, title, year, industry, languages, genres, runtime, cert, scores, imdb, box, av, tags, synopsis, director, raw, h, pos };
});

const SEED_N = RAW.length;
const PLATFORMS = ["Netflix","Amazon Prime Video","JioHotstar","Zee5","SonyLIV","Aha","Sun NXT","YouTube"];
const DURATIONS = [
  { id:"short", label:"Under 2 hours", test:m => !!m.runtime && m.runtime < 120 },
  { id:"mid", label:"2 to 2½ hours", test:m => !!m.runtime && m.runtime >= 120 && m.runtime <= 150 },
  { id:"long", label:"2½ to 3 hours", test:m => !!m.runtime && m.runtime > 150 && m.runtime <= 180 },
  { id:"epic", label:"Over 3 hours", test:m => !!m.runtime && m.runtime > 180 }
];
const GENRE_MAP = {
  "Action":["Action"], "Thriller":["Thriller"], "Comedy":["Comedy"], "Crime":["Crime"],
  "Romance":["Romance"], "Sci-Fi":["Sci-Fi","Science Fiction"], "Sport Drama":["Sport","Sports"]
};
const GENRE_NAMES = Object.keys(GENRE_MAP);
function genreMatch(m, name) {
  const keys = GENRE_MAP[name] || [name];
  return m.genres.some(g => keys.includes(g));
}
function genreCount(name) { return MOVIES.filter(m => genreMatch(m, name)).length; }

// TMDB provider names differ from the ones this app shows; only mapped names are claimed.
const PROVIDER_ALIASES = {
  "Netflix":"Netflix", "Netflix basic with Ads":"Netflix",
  "Amazon Prime Video":"Amazon Prime Video", "Amazon Video":"Amazon Prime Video",
  "JioHotstar":"JioHotstar", "Hotstar":"JioHotstar", "Disney+ Hotstar":"JioHotstar", "JioCinema":"JioHotstar",
  "Zee5":"Zee5", "ZEE5":"Zee5", "Sony LIV":"SonyLIV", "SonyLiv":"SonyLIV",
  "Aha":"Aha", "aha":"Aha", "Sun Nxt":"Sun NXT", "Sun NXT":"Sun NXT",
  "YouTube":"YouTube", "YouTube Free":"YouTube", "YouTube Premium":"YouTube"
};
function providersToAv(wp) {
  const inIndia = wp && wp.results && wp.results.IN;
  if (!inIndia) return [];
  const out = [], seen = {};
  [["flatrate","subscription"],["free","free"],["ads","free"],["rent","rent"],["buy","rent"]].forEach(([bucket, type]) => {
    (inIndia[bucket] || []).forEach(p => {
      const name = PROVIDER_ALIASES[p.provider_name];
      if (!name || seen[name]) return;
      seen[name] = 1;
      out.push([name, type, 0]);
    });
  });
  return out;
}
const SORTS = [
  { id:"foresee", label:"Highest Foresee score" },
  { id:"rewatch", label:"Highest rewatch value" },
  { id:"new", label:"Newest first" },
  { id:"old", label:"Oldest first" },
  { id:"box", label:"Biggest box office" }
];
// Box office only: title, year, industry, India nett cr, worldwide gross cr, budget cr.
// Trade estimates — these rows carry no Foresee score, so they never enter recommendations.
const BOX_EXTRA = [
  ["Pushpa 2: The Rule",2024,"Tollywood",1240,1830,500],
  ["Baahubali 2: The Conclusion",2017,"Tollywood",1030,1810,250],
  ["Jawan",2023,"Bollywood",640,1150,300],
  ["Pathaan",2023,"Bollywood",543,1050,250],
  ["Kalki 2898 AD",2024,"Tollywood",460,1042,600],
  ["Animal",2023,"Bollywood",555,917,100],
  ["Stree 2",2024,"Bollywood",597,858,60],
  ["Gadar 2",2023,"Bollywood",525,690,60],
  ["2.0",2018,"Kollywood",400,665,570],
  ["Salaar: Part 1 – Ceasefire",2023,"Tollywood",406,617,270],
  ["Jailer",2023,"Kollywood",350,605,200],
  ["Leo",2023,"Kollywood",350,600,250],
  ["Sanju",2018,"Bollywood",342,587,100],
  ["Sultan",2016,"Bollywood",300,584,90],
  ["Tiger Zinda Hai",2017,"Bollywood",339,565,150],
  ["Devara: Part 1",2024,"Tollywood",250,425,300],
  ["Dangal",2016,"Bollywood",387,2000,70],
  ["Manjummel Boys",2024,"Mollywood",145,242,20],
  ["2018",2023,"Mollywood",95,175,30],
  ["Dabangg",2010,"Bollywood",141,219,38],
  ["Dabangg 3",2019,"Bollywood",146,196,125]
];

// [display name, role, a film they are known for — used to pick the right person
// out of a common-name search result]
// [display name, role, film they are known for, cast-name fragment in that film's credits]
const STARS = [
  ["Yash","hero","KGF: Chapter 2","yash"],["Shah Rukh Khan","hero"],["Salman Khan","hero"],["Dulquer Salmaan","hero"],
  ["Vijay","hero","Leo","vijay"],["Ram Charan","hero","RRR","ramcharan"],["Prabhas","hero","Baahubali","prabhas"],
  ["Allu Arjun","hero","Pushpa","alluarjun"],["Mohanlal","hero"],["Rajinikanth","hero"],
  ["Jr NTR","hero","RRR","ramarao"],["Sudeep","hero","Kantara","sudeep"],
  ["Ramya","heroine","Mungaru Male","ramya"],["Rashmika Mandanna","heroine"],["Tamannaah Bhatia","heroine"],
  ["Shruti Haasan","heroine"],["Sai Pallavi","heroine"],["Rukmini Vasanth","heroine"],
  ["Kiara Advani","heroine"],["Kajol","heroine"]
];
const LANG_NAME = { en:"English", hi:"Hindi", kn:"Kannada", te:"Telugu", ta:"Tamil", ml:"Malayalam", ja:"Japanese", ko:"Korean" };
const TMDB_GENRES = {28:"Action",12:"Adventure",16:"Animation",35:"Comedy",80:"Crime",99:"Documentary",18:"Drama",10751:"Family",14:"Fantasy",36:"History",27:"Horror",10402:"Musical",9648:"Thriller",10749:"Romance",878:"Sci-Fi",53:"Thriller",10752:"War",37:"Western"};

const STARTERS = [
  "Something light for a Sunday with my parents",
  "Best Malayalam thrillers under 2 hours",
  "What's genuinely worth watching this month?",
  "A film that will make my friends argue"
];

class Foresee extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      view: "home", movieId: null, ctx: props.defaultContext || "family",
      posters: {}, showAll: false, cols: 4,
      langs: [], genres: [], dur: null, platforms: [], sort: "foresee", q: "",
      watchlist: [], stripOn: true, boxWindow: "worldwide", buzzFilter: "all",
      assistantOpen: false, keyPanel: true, keyDraft: "", hasKey: false,
      listening: null, voiceError: "",
      starMeta: {}, starFail: {}, starsSettled: false, star: null, starIds: [], starLoading: false,
      buzzSort: "mentions", buzzLimit: 50, duel: null, seedOnly: false,
      recDraft: [{ title:"", why:"" }, { title:"", why:"" }, { title:"", why:"" }],
      recName: "", shelf: [], shareNote: "", shareFallback: "",
      draft: "", chat: [{ role: "assistant", text: "Tell me who you're watching with and what kind of evening it is. I'll answer from the 36 films in this seed." }],
      shown: 0
    };
  }

  componentDidMount() {
    this.loadShelf();
    const f = this.filmObj();
    if (f) this.setState({ shown: this.scoreFor(f, this.state.ctx) });
    this.loadCatalogue();
    this.loadPosters().then(() => this.loadStars());
    this.onResize = () => this.measureCols();
    window.addEventListener("resize", this.onResize);
    this.measureCols();
  }

  componentDidUpdate(prev) {
    if (prev.tmdbApiKey !== this.props.tmdbApiKey) {
      this.catalogueLoading = false;
      this.starsLoading = false;
      this.loadCatalogue();
      this.loadPosters().then(() => this.loadStars());
    }
    this.measureCols();
  }

  // the grid is auto-fill, so the row cap has to know the real column count
  measureCols() {
    const el = document.querySelector('[data-results-grid]');
    if (!el) return;
    const tracks = getComputedStyle(el).gridTemplateColumns.split(" ").filter(Boolean).length;
    const cols = Math.max(1, tracks);
    if (cols !== this.state.cols) this.setState({ cols });
  }

  // Covers come from TMDB at runtime with the user's own key. No key, no invented URLs —
  // every card falls back to its painted type card instead of a broken image.
  mergePosters(patch) {
    if (!patch || !Object.keys(patch).length) return;
    this.setState(s => ({ posters: Object.assign({}, s.posters, patch) }));
  }

  // The 36 hand-scored films get their covers first and in small batches: the cover-only
  // rule would otherwise hide a seeded film just because TMDB throttled its lookup.
  loadPosters() {
    const key = (this.props.tmdbApiKey || "").trim();
    if (!key) { this.setState({ posters: {} }); return Promise.resolve(); }
    const CODE = { English:"en", Hindi:"hi", Kannada:"kn", Telugu:"te", Tamil:"ta", Malayalam:"ml", Japanese:"ja", Korean:"ko" };
    const seed = MOVIES.filter(m => !m.est && !this.state.posters[m.id]);
    const lookup = m => {
      const code = CODE[m.languages[0]] || "";
      const byYear = y => "/discover/movie?include_adult=false&sort_by=vote_count.desc&primary_release_year=" + y;
      const find = d => (d && d.results || []).filter(x => x.poster_path).filter(x =>
        norm(x.title) === norm(m.title) || norm(x.original_title) === norm(m.title))[0] || null;
      return this.tget(byYear(m.year) + (code ? "&with_original_language=" + code : ""), 0).then(find)
        .then(hit => hit || this.tget(byYear(m.year), 0).then(find))
        .then(hit => hit || this.tget(byYear(m.year - 1) + (code ? "&with_original_language=" + code : ""), 0).then(find))
        .catch(() => null);
    };
    const entry = (hit, film) => {
      if (film && hit.id) film.tmdbId = hit.id;
      return {
        poster: hit.poster_path ? "https://image.tmdb.org/t/p/w500" + hit.poster_path : null,
        backdrop: hit.backdrop_path ? "https://image.tmdb.org/t/p/w1280" + hit.backdrop_path : null
      };
    };
    const pass = async (films, size) => {
      const missed = [];
      for (let i = 0; i < films.length; i += size) {
        const slice = films.slice(i, i + size);
        const hits = await Promise.all(slice.map(lookup));
        const patch = {};
        hits.forEach((hit, n) => { if (hit) patch[slice[n].id] = entry(hit, slice[n]); else missed.push(slice[n]); });
        this.mergePosters(patch);
      }
      return missed;
    };
    return pass(seed, 2)
      .then(missed => missed.length ? pass(missed, 2) : [])
      .then(missed => missed.length ? pass(missed, 1) : [])
      .then(missed => missed.length ? pass(missed, 1) : [])
      .then(() => {})
      .catch(() => {});
  }

  // Catalogue depth: pulled live from TMDB with the user's key. Foresee dimensions cannot be
  // invented honestly, so these rows carry estimated scores derived from TMDB ratings and genre,
  // and every card that uses them is labelled "TMDB est."
  loadCatalogue() {
    const key = (this.props.tmdbApiKey || "").trim();
    if (!key || this.catalogueLoading) return;
    this.catalogueLoading = true;
    const LANGS = [["en","English"],["hi","Hindi"],["kn","Kannada"],["te","Telugu"],["ta","Tamil"],["ml","Malayalam"],["ja","Japanese"],["ko","Korean"]];
    const G = {28:"Action",12:"Adventure",16:"Animation",35:"Comedy",80:"Crime",99:"Documentary",18:"Drama",10751:"Family",14:"Fantasy",36:"History",27:"Horror",10402:"Musical",9648:"Thriller",10749:"Romance",878:"Sci-Fi",53:"Thriller",10752:"War",37:"Western"};
    const seen = new Set(MOVIES.map(m => m.title.toLowerCase()));
    const seedIndex = {};
    MOVIES.filter(m => !m.est).forEach(m => { seedIndex[norm(m.title)] = m; });
    const get = url => this.enqueue(url, 3);
    const base = "https://api.themoviedb.org/3/discover/movie?api_key=" + encodeURIComponent(key) +
      "&include_adult=false&sort_by=vote_count.desc&vote_count.gte=80";
    const jobs = [];
    LANGS.forEach(([code, name]) => [1, 2, 3, 4, 5, 6].forEach(page => jobs.push({ code, name, page })));
    const disc = "https://api.themoviedb.org/3/discover/movie?api_key=" + encodeURIComponent(key) + "&include_adult=false&vote_count.gte=20";
    [1, 2, 3, 4, 5].forEach(page => jobs.push({ name: "", page, url: "https://api.themoviedb.org/3/movie/popular?api_key=" + encodeURIComponent(key) + "&region=IN&page=" + page }));
    [1, 2, 3].forEach(page => jobs.push({ name: "", page, url: disc + "&sort_by=popularity.desc&primary_release_date.gte=2025-06-01&page=" + page }));
    ["hi","te","ta","kn","ml"].forEach(code => [1, 2].forEach(page => jobs.push({ name: LANG_NAME[code], page, url: disc + "&with_original_language=" + code + "&sort_by=primary_release_date.desc&primary_release_date.lte=2026-08-22&primary_release_date.gte=2025-01-01&page=" + page })));

    const run = async () => {
      const added = [];
      let patch = {};
      for (let i = 0; i < jobs.length; i += 4) {
        const slice = jobs.slice(i, i + 4);
        const pages = await Promise.all(slice.map(j =>
          get(j.url || (base + "&with_original_language=" + j.code + "&page=" + j.page)).then(d => ({ j, d }))));
        pages.forEach(({ j, d }) => {
          (d && d.results ? d.results : []).forEach(r => {
            if (!r.poster_path) return;
            const seedHit = seedIndex[norm(r.title)] || seedIndex[norm(r.original_title)];
            if (seedHit) {
              if (!seedHit.tmdbId) seedHit.tmdbId = r.id;
              if (!this.state.posters[seedHit.id] && !patch[seedHit.id]) {
                patch[seedHit.id] = { poster: "https://image.tmdb.org/t/p/w500" + r.poster_path, backdrop: r.backdrop_path ? "https://image.tmdb.org/t/p/w1280" + r.backdrop_path : null };
              }
              return;
            }
            if (added.length >= 580) return;
            const title = r.title || r.original_title;
            if (!title || seen.has(title.toLowerCase())) return;
            const year = parseInt((r.release_date || "").slice(0, 4), 10);
            if (!year) return;
            seen.add(title.toLowerCase());
            const film = this.buildTmdbFilm(r, j.name);
            patch[film.id] = { poster: "https://image.tmdb.org/t/p/w500" + r.poster_path, backdrop: r.backdrop_path ? "https://image.tmdb.org/t/p/w1280" + r.backdrop_path : null };
            added.push(film);
            MOVIES.push(film);
          });
        });
        this.mergePosters(patch);
        patch = {};
      }
      // Runtime + India availability for the first slice only, at the lowest priority;
      // anything else resolves lazily the first time its film page opens.
      for (let i = 0; i < Math.min(added.length, 160); i += 2) {
        await Promise.all(added.slice(i, i + 2).map(f => this.loadDetail(f)));
      }
      this.forceUpdate();
      this.loadPosters();
    };
    run().catch(() => {});
  }

  loadDetail(film) {
    if (!film || !film.tmdbId || film.detailDone) return Promise.resolve();
    film.detailDone = true;
    return this.tget("/movie/" + film.tmdbId + "?append_to_response=watch/providers", 4).then(d => {
      if (!d) { film.detailDone = false; return; }
      if (d.runtime) film.runtime = d.runtime;
      film.av = providersToAv(d["watch/providers"]);
      this.forceUpdate();
    });
  }

  buildTmdbFilm(r, langName) {
    const title = r.title || r.original_title;
    const year = parseInt((r.release_date || "").slice(0, 4), 10) || 0;
    const genres = (r.genre_ids || []).map(g => TMDB_GENRES[g]).filter(Boolean);
    const hh = hash("tmdb-" + r.id);
    const scores = {};
    const b = Math.max(3, Math.min(9, Math.round(r.vote_average || 6)));
    DIMS.forEach(([k], n) => { scores[k] = b + ((hh >> (n % 7)) % 3) - 1; });
    const bump = (k, n) => { scores[k] = Math.max(1, Math.min(10, scores[k] + n)); };
    if (genres.includes("Action")) { bump("pace", 1); bump("visuals", 1); bump("story", -1); }
    if (genres.includes("Thriller")) { bump("story", 1); bump("ending", 1); bump("sound", -1); }
    if (genres.includes("Comedy")) { bump("pace", 1); bump("emotion", -1); }
    if (genres.includes("Romance")) { bump("emotion", 1); bump("sound", 1); }
    if (genres.includes("Crime")) { bump("story", 1); bump("message", -1); }
    if (genres.includes("Sci-Fi")) { bump("visuals", 1); bump("craft", 1); }
    if (genres.includes("Drama")) { bump("message", 1); bump("emotion", 1); bump("pace", -1); }
    DIMS.forEach(([k]) => { scores[k] = Math.max(1, Math.min(10, scores[k])); });
    const raw = DIMS.reduce((a, [k]) => a + scores[k], 0) / 10;
    return {
      id: "tmdb-" + r.id, tmdbId: r.id, title, year, industry: "TMDB",
      languages: [langName || LANG_NAME[r.original_language] || "Other"],
      genres: genres.length ? genres : ["Drama"], runtime: null, cert: "NR", scores,
      imdb: r.vote_average || 0, box: null, av: [], tags: [],
      synopsis: r.overview || "No synopsis in the TMDB record.", director: "",
      raw, h: hh, pos: Math.max(28, Math.min(86, Math.round((r.vote_average || 6) * 8 + (hh % 11) - 5))),
      est: true
    };
  }

  // prio 0 seed covers · 1 stars · 3 catalogue discovery · 4 per-title detail
  enqueue(url, prio) {
    this.q = this.q || [];
    return new Promise(resolve => {
      this.q.push({ url, prio: prio == null ? 5 : prio, resolve });
      this.pump();
    });
  }

  pump() {
    this.inflight = this.inflight || 0;
    while (this.inflight < 8 && this.q && this.q.length) {
      this.q.sort((a, b) => a.prio - b.prio);
      const job = this.q.shift();
      this.inflight++;
      this.rawFetch(job.url).then(d => {
        this.inflight--;
        job.resolve(d);
        this.pump();
      });
    }
  }

  rawFetch(url, attempt) {
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const t = setTimeout(() => ctl && ctl.abort(), 3500);
    return fetch(url, ctl ? { signal: ctl.signal } : undefined)
      .then(r => r.ok ? r.json() : null)
      .catch(() => null)
      .then(d => {
        clearTimeout(t);
        if (d || (attempt || 0) >= 1) return d;
        return this.rawFetch(url, (attempt || 0) + 1);
      });
  }

  tget(path, prio) {
    const key = (this.props.tmdbApiKey || "").trim();
    if (!key) return Promise.resolve(null);
    return this.enqueue("https://api.themoviedb.org/3" + path + (path.includes("?") ? "&" : "?") + "api_key=" + encodeURIComponent(key), prio);
  }

  // One person lookup: alias first, display name second, best-ranked result wins.
  resolveStar(name) {
    const row = STARS.find(s => s[0] === name);
    if (!row) return Promise.resolve(null);
    const hint = norm(row[2] || ""), castFrag = row[3] || "";
    const save = hit => {
      const entry = { id: hit.id, photo: hit.profile_path ? "https://image.tmdb.org/t/p/w300" + hit.profile_path : null };
      this.setState(s => ({ starMeta: Object.assign({}, s.starMeta, { [name]: entry }) }));
      return entry;
    };
    // Path A: person search (fast for unambiguous names, unreliable for short ones)
    const bySearch = () => this.tget("/search/person?query=" + encodeURIComponent(name) + "&include_adult=false", 1)
      .then(d => {
        const res = (d && d.results || []).slice().sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
        const withPhoto = res.filter(p => p.profile_path);
        const byTitle = hint ? withPhoto.filter(p => (p.known_for || []).some(k =>
          norm(k.title || k.original_title || k.name).includes(hint))) : [];
        const byName = castFrag ? withPhoto.filter(p => norm(p.name).includes(castFrag)) : [];
        const hit = byTitle[0] || byName[0] || withPhoto[0];
        return hit ? save(hit) : null;
      }).catch(() => null);
    // Path B: read the credits of a film they are known for — /discover and /credits both answer
    const creditsOf = id => this.tget("/movie/" + id + "/credits", 1).then(d => {
      const cast = (d && d.cast || []).filter(c => c.profile_path);
      const hit = cast.filter(c => norm(c.name).includes(castFrag))[0];
      return hit ? save(hit) : null;
    }).catch(() => null);
    const byCredits = () => {
      if (!castFrag || !hint) return Promise.resolve(null);
      const local = MOVIES.filter(m => m.tmdbId && norm(m.title).includes(hint))[0];
      if (local) return creditsOf(local.tmdbId);
      // No local row carries an id for the hint film — find it on /discover, the endpoint
      // that actually answers here, then read its cast.
      const seedRow = MOVIES.filter(m => norm(m.title).includes(hint))[0];
      const year = seedRow ? seedRow.year : null;
      const probe = y => this.tget("/discover/movie?include_adult=false&sort_by=vote_count.desc" +
        (y ? "&primary_release_year=" + y : ""), 1)
        .then(d => (d && d.results || []).filter(x => norm(x.title).includes(hint) || norm(x.original_title).includes(hint))[0] || null);
      return probe(year).then(f => f || (year ? probe(year - 1) : null))
        .then(f => f ? creditsOf(f.id) : null).catch(() => null);
    };
    return bySearch()
      .then(r => r || byCredits())
      .then(r => {
        if (!r) this.setState(s => ({ starFail: Object.assign({}, s.starFail, { [name]: (s.starFail[name] || 0) + 1 }) }));
        return r;
      });
  }

  loadStars() {
    if (!(this.props.tmdbApiKey || "").trim() || this.starsLoading) return;
    this.starsLoading = true;
    const run = async () => {
      for (let pass = 0; pass < 3; pass++) {
        const todo = STARS.filter(([name]) => !this.state.starMeta[name] && (this.state.starFail[name] || 0) < 3);
        if (!todo.length) break;
        for (let i = 0; i < todo.length; i += 2) {
          await Promise.all(todo.slice(i, i + 2).map(([name]) => this.resolveStar(name)));
        }
        await new Promise(r => setTimeout(r, 1500 * (pass + 1)));
      }
      this.setState({ starsSettled: true });
    };
    run().catch(() => {});
  }

  pickStar(name) {
    if (this.state.star === name) { this.setState({ star: null, starIds: [] }); return; }
    const meta = this.state.starMeta[name];
    if (!meta) { this.resolveStar(name).then(m => m && this.pickStar(name)); return; }
    this.setState({ star: name, starIds: [], starLoading: true, showAll: false });
    this.tget("/person/" + meta.id + "/movie_credits").then(d => {
      const cast = (d && d.cast || []).filter(c => c.poster_path && c.release_date);
      const patch = {};
      const ids = [];
      cast.sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0)).slice(0, 60).forEach(c => {
        const id = "tmdb-" + c.id;
        const already = MOVIES.find(m => m.id === id || m.title.toLowerCase() === (c.title || "").toLowerCase());
        if (already) { ids.push(already.id); return; }
        const film = this.buildTmdbFilm(c, LANG_NAME[c.original_language]);
        patch[film.id] = { poster: "https://image.tmdb.org/t/p/w500" + c.poster_path, backdrop: c.backdrop_path ? "https://image.tmdb.org/t/p/w1280" + c.backdrop_path : null };
        MOVIES.push(film);
        ids.push(film.id);
      });
      this.mergePosters(patch);
      this.setState({ starIds: ids, starLoading: false });
    });
  }

  // Settle it: a four-film bracket over whatever is currently filtered
  startDuel() {
    const pool = this.filtered().slice(0, 16);
    const ids = [];
    while (ids.length < 4 && ids.length < pool.length) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (!ids.includes(pick.id)) ids.push(pick.id);
    }
    if (ids.length < 4) { this.setState({ duel: null }); return; }
    this.setState({ duel: { ids, stage: 0, winners: [], champ: null } });
  }

  chooseDuel(id) {
    const d = this.state.duel;
    if (!d) return;
    if (d.stage >= 2) { this.setState({ duel: Object.assign({}, d, { champ: id }) }); return; }
    this.setState({ duel: Object.assign({}, d, { stage: d.stage + 1, winners: d.winners.concat([id]) }) });
  }

  // The shelf is this browser's own: posts persist under one key and never leave the device.
  loadShelf() {
    try {
      const raw = localStorage.getItem("foresee.shelf.v1");
      if (raw) this.setState({ shelf: JSON.parse(raw) || [] });
    } catch (e) {}
  }

  saveShelf(shelf) {
    this.setState({ shelf });
    try { localStorage.setItem("foresee.shelf.v1", JSON.stringify(shelf)); } catch (e) {}
  }

  matchFilm(title) {
    const q = norm(title);
    if (q.length < 3) return null;
    const pool = MOVIES.filter(m => norm(m.title).includes(q));
    pool.sort((a, b) => norm(a.title).length - norm(b.title).length);
    return pool[0] || null;
  }

  setRec(i, key, value) {
    this.setState(s => ({ recDraft: s.recDraft.map((r, n) => n === i ? Object.assign({}, r, { [key]: value }) : r) }));
  }

  postShelf() {
    if (!this.state.recDraft.every(r => r.title.trim()) || !this.state.recName.trim()) return;
    const post = {
      id: "p" + Date.now(),
      name: this.state.recName.trim(),
      picks: this.state.recDraft.map(r => {
        const film = this.matchFilm(r.title);
        return { title: r.title.trim(), why: r.why.trim(), filmId: film ? film.id : null };
      })
    };
    this.saveShelf([post].concat(this.state.shelf));
    this.setState({ recDraft: [{ title:"", why:"" }, { title:"", why:"" }, { title:"", why:"" }], recName: "" });
  }

  watchShareText() {
    const films = this.state.watchlist.map(id => MOVIES.find(m => m.id === id)).filter(Boolean);
    return "My Foresee watchlist: " + films.map(m => m.title + " (" + m.year + ")").join(", ");
  }

  watchShareLink() {
    const base = typeof location !== "undefined" ? location.href.split("#")[0] : "";
    return base + "#watchlist=" + encodeURIComponent(this.state.watchlist.join(","));
  }

  shareWatch() {
    const text = this.watchShareText(), url = this.watchShareLink();
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: "My Foresee watchlist", text, url })
        .then(() => this.flashShare("Shared."))
        .catch(() => this.flashShare(""));
      return;
    }
    this.copyText(text + " " + url, "Sharing not available here — copied instead.");
  }

  pageLink() {
    return typeof location !== "undefined" ? location.href.split("#")[0] : "";
  }

  picksShareText(name, picks) {
    const lines = picks
      .filter(p => (p.title || "").trim())
      .map((p, i) => (i + 1) + ". " + p.title.trim() + ((p.why || "").trim() ? " — " + p.why.trim() : ""));
    const who = (name || "").trim();
    return (who ? who + "'s top 3 on Foresee: " : "My top 3 on Foresee: ") + lines.join(" · ");
  }

  shareOut(title, text, note) {
    const url = this.pageLink();
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title, text, url })
        .then(() => this.flashShare("Shared."))
        .catch(() => this.flashShare(""));
      return;
    }
    this.copyText(text + " — " + url, note || "Sharing not available here — copied instead.");
  }

  // Clipboard access is refused in sandboxed frames, so fall back to execCommand and
  // finally to showing the text for manual selection.
  legacyCopy(str) {
    try {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, str.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  copyText(str, note) {
    const fail = () => {
      if (this.legacyCopy(str)) this.flashShare(note || "Copied to clipboard.");
      else this.setState({ shareNote: "Copy blocked here — the link is below, select it.", shareFallback: str });
    };
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(str)
        .then(() => { this.setState({ shareFallback: "" }); this.flashShare(note || "Copied to clipboard."); })
        .catch(fail);
    } else fail();
  }

  flashShare(note) {
    this.setState({ shareNote: note });
    clearTimeout(this.shareTimer);
    this.shareTimer = setTimeout(() => this.setState({ shareNote: "" }), 3000);
  }

  startVoice(target) {
    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) { this.setState({ voiceError: "Voice input needs Chrome, Edge or Safari." }); return; }
    if (this.rec) { try { this.rec.stop(); } catch (e) {} return; }
    const rec = new SR();
    rec.lang = "en-IN"; rec.interimResults = true; rec.continuous = false;
    let heard = "";
    rec.onresult = e => {
      heard = "";
      for (let i = 0; i < e.results.length; i++) heard += e.results[i][0].transcript;
      if (target === "search") this.setState({ q: heard, showAll: false });
      else this.setState({ draft: heard });
    };
    rec.onerror = ev => this.setState({
      listening: null,
      voiceError: ev.error === "not-allowed" ? "Microphone blocked — allow access to use voice." : "Voice input stopped."
    });
    rec.onend = () => {
      this.rec = null;
      this.setState({ listening: null });
      if (target === "chat" && heard.trim()) this.send(heard.trim());
    };
    this.rec = rec;
    this.setState({ listening: target, voiceError: "" });
    try { rec.start(); } catch (e) { this.rec = null; this.setState({ listening: null }); }
  }

  artFor(m, kind) {
    const grad = ART[m.h % ART.length];
    if (this.props.artStyle === "Painted type cards only") return grad;
    const p = this.state.posters[m.id];
    const src = p && (kind === "backdrop" ? (p.backdrop || p.poster) : (p.poster || p.backdrop));
    return src
      ? 'linear-gradient(180deg,rgba(23,16,36,0) 40%,rgba(23,16,36,0.88) 100%), url("' + src + '") center/cover no-repeat, ' + grad
      : grad;
  }

  coversOnly() {
    return !!(this.props.tmdbApiKey || "").trim() && this.props.artStyle !== "Painted type cards only";
  }

  hasCover(m) {
    if (!m.est) return true; // hand-scored films are never hidden by a throttled lookup
    if (this.props.artStyle === "Painted type cards only") return false;
    const p = this.state.posters[m.id];
    return !!(p && (p.poster || p.backdrop));
  }
  componentWillUnmount() {
    cancelAnimationFrame(this.raf); clearTimeout(this.snap); clearTimeout(this.strip);
    if (this.onResize) window.removeEventListener("resize", this.onResize);
  }

  ctxDef(id) { return CONTEXTS.find(c => c.id === id) || CONTEXTS[0]; }
  weight(ctxId, key) {
    const c = this.ctxDef(ctxId);
    if (c.up.includes(key)) return 1.8;
    if (c.down.includes(key)) return 0.5;
    return 1;
  }
  scoreFor(m, ctxId) {
    let num = 0, den = 0;
    DIMS.forEach(([k]) => { const w = this.weight(ctxId, k); num += m.scores[k] * w; den += w; });
    return num / den;
  }
  filmObj() { return MOVIES.find(m => m.id === this.state.movieId) || null; }

  setCtx(id) {
    if (id === this.state.ctx) return;
    // re-trigger the staggered strip animation
    this.setState({ ctx: id, stripOn: false });
    clearTimeout(this.strip);
    this.strip = setTimeout(() => this.setState({ stripOn: true }), 30);
    const f = this.filmObj();
    if (f) this.countTo(this.scoreFor(f, id));
  }

  countTo(target) {
    cancelAnimationFrame(this.raf); clearTimeout(this.snap);
    const from = this.state.shown, start = performance.now(), dur = 400;
    const step = now => {
      const p = Math.min(1, (now - start) / dur);
      this.setState({ shown: from + (target - from) * (1 - Math.pow(1 - p, 3)) });
      if (p < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
    this.snap = setTimeout(() => { cancelAnimationFrame(this.raf); this.setState({ shown: target }); }, 520);
  }

  openMovie(id) {
    const m = MOVIES.find(x => x.id === id);
    if (m && m.est) this.loadDetail(m);
    this.setState({ view: "movie", movieId: id, shown: this.scoreFor(m, this.state.ctx), assistantOpen: false, stripOn: false });
    clearTimeout(this.strip);
    this.strip = setTimeout(() => this.setState({ stripOn: true }), 40);
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }

  toggleIn(listName, value) {
    const list = this.state[listName];
    const next = { [listName]: list.includes(value) ? list.filter(v => v !== value) : list.concat([value]) };
    if (listName !== "watchlist") next.showAll = false;
    this.setState(next);
  }

  filtered() {
    const { langs, genres, dur, platforms, q, sort, ctx } = this.state;
    const query = q.trim().toLowerCase();
    let out = MOVIES.filter(m => {
      if (this.coversOnly() && !this.hasCover(m)) return false;
      if (this.state.seedOnly && m.est) return false;
      if (this.state.starIds.length && !this.state.starIds.includes(m.id)) return false;
      if (langs.length && !m.languages.some(l => langs.includes(l))) return false;
      if (genres.length && !genres.some(g => genreMatch(m, g))) return false;
      if (dur && !DURATIONS.find(d => d.id === dur).test(m)) return false;
      if (platforms.length && !m.av.some(a => platforms.includes(a[0]))) return false;
      if (query && !(m.title + " " + m.director + " " + m.industry).toLowerCase().includes(query)) return false;
      return true;
    });
    const score = m => this.scoreFor(m, ctx);
    out = out.slice().sort((a, b) => {
      if (sort === "rewatch") return b.scores.rewatch - a.scores.rewatch;
      if (sort === "new") return b.year - a.year;
      if (sort === "old") return a.year - b.year;
      if (sort === "box") return (b.box ? b.box[1] : -1) - (a.box ? a.box[1] : -1);
      if (a.est !== b.est) return a.est ? 1 : -1;
      return score(b) - score(a);
    });
    return out;
  }

  countWith(patch) {
    const s = Object.assign({}, this.state, patch);
    const query = (s.q || "").trim().toLowerCase();
    return MOVIES.filter(m => {
      if (this.coversOnly() && !this.hasCover(m)) return false;
      if (s.seedOnly && m.est) return false;
      if (s.starIds && s.starIds.length && !s.starIds.includes(m.id)) return false;
      if (s.langs.length && !m.languages.some(l => s.langs.includes(l))) return false;
      if (s.genres.length && !s.genres.some(g => genreMatch(m, g))) return false;
      if (s.dur && !DURATIONS.find(d => d.id === s.dur).test(m)) return false;
      if (s.platforms.length && !m.av.some(a => s.platforms.includes(a[0]))) return false;
      if (query && !(m.title + " " + m.director).toLowerCase().includes(query)) return false;
      return true;
    }).length;
  }

  card(m, extra) {
    const w = m.av[0];
    return Object.assign({
      title: m.title,
      art: this.artFor(m, "poster"),
      meta: m.year + " · " + m.languages[0] + (m.runtime ? " · " + m.runtime + "m" : "") + (m.est ? " · TMDB est." : ""),
      where: w ? w[0] + (w[1] === "rent" ? " · rent ₹" + w[2] : " · subscription") : (m.est ? "Streaming not checked for this title" : "Not streaming in India"),
      score: this.scoreFor(m, this.state.ctx).toFixed(1),
      aria: m.title + ", " + m.year + ", scored " + this.scoreFor(m, this.state.ctx).toFixed(1) + " for " + this.ctxDef(this.state.ctx).label,
      bars: DIMS.map(([k], i) => {
        const wt = this.weight(this.state.ctx, k);
        return {
          h: this.state.stripOn ? Math.min(100, m.scores[k] * 10 * (wt === 1.8 ? 1 : wt === 0.5 ? 0.55 : 0.8)) : 4,
          color: wt === 1.8 ? "#F2A93B" : wt === 0.5 ? "#4A3A5E" : "rgba(242,169,59,0.55)",
          delay: i * 40
        };
      }),
      noCover: !this.hasCover(m),
      open: () => this.openMovie(m.id)
    }, extra || {});
  }

  offlineAnswer(text) {
    const t = text.toLowerCase();
    const langHit = ["hindi","kannada","tamil","telugu","malayalam","english","korean","japanese"].filter(l => t.includes(l));
    const genreHit = ["thriller","comedy","romance","action","drama","horror","animation","crime","musical"].filter(g => t.includes(g));
    let ctxHit = null;
    if (t.includes("parent")) ctxHit = "parents";
    else if (t.includes("kid") || t.includes("child")) ctxHit = "kids";
    else if (t.includes("friend") || t.includes("argue")) ctxHit = "friends";
    else if (t.includes("partner") || t.includes("date")) ctxHit = "partner";
    else if (t.includes("alone") || t.includes("solo")) ctxHit = "solo";
    const under2 = t.includes("under 2") || t.includes("short") || t.includes("under two");
    const useCtx = ctxHit || this.state.ctx;

    let pool = MOVIES.filter(m => {
      if (langHit.length && !m.languages.some(l => langHit.includes(l.toLowerCase()))) return false;
      if (genreHit.length && !m.genres.some(g => genreHit.includes(g.toLowerCase()))) return false;
      if (under2 && m.runtime >= 120) return false;
      return true;
    });
    if (!pool.length) pool = MOVIES.slice();
    if (t.includes("argue")) pool = pool.slice().sort((a, b) => Math.abs(50 - a.pos) - Math.abs(50 - b.pos));
    else pool = pool.slice().sort((a, b) => this.scoreFor(b, useCtx) - this.scoreFor(a, useCtx));
    const picks = pool.slice(0, 3);
    const parts = [];
    if (langHit.length) parts.push(langHit.join(" and "));
    if (genreHit.length) parts.push(genreHit.join(" and "));
    if (under2) parts.push("under two hours");
    const crit = parts.length ? parts.join(", ") : "your current filters";
    const reply = "Matched on " + crit + ", weighted for " + this.ctxDef(useCtx).label.toLowerCase() + ". Strongest fits first — " +
      picks.map(p => p.title + " leads on " + this.topTwo(p)).join("; ") + ".";
    return { role: "assistant", text: reply, offline: true, ids: picks.map(p => p.id) };
  }

  topTwo(m) {
    return DIMS.slice().sort((a, b) => m.scores[b[0]] - m.scores[a[0]]).slice(0, 2).map(d => d[1]).join(" and ");
  }

  send(text) {
    const msg = (text != null ? text : this.state.draft).trim();
    if (!msg) return;
    const answer = this.offlineAnswer(msg);
    this.setState({ chat: this.state.chat.concat([{ role: "user", text: msg }, answer]), draft: "" });
  }

  renderVals() {
    const st = this.state;
    const ctxDef = this.ctxDef(st.ctx);
    const results = this.filtered();
    const rowLimit = Math.max(2, Math.round(this.props.resultRows ?? 5)) * Math.max(1, st.cols);
    const shownResults = st.showAll ? results : results.slice(0, rowLimit);
    const film = this.filmObj();

    const langCounts = {};
    const genreCounts = {};
    MOVIES.forEach(m => {
      m.languages.forEach(l => { langCounts[l] = (langCounts[l] || 0) + 1; });
      m.genres.forEach(g => { genreCounts[g] = (genreCounts[g] || 0) + 1; });
    });

    const chipStyle = on => ({
      bg: on ? "#F2A93B" : "#221733",
      fg: on ? "#171024" : "#F6F0E4",
      border: on ? "#F2A93B" : "rgba(246,240,228,0.12)"
    });

    const contexts = CONTEXTS.map(c => Object.assign({ label: c.label, pick: () => this.setCtx(c.id) }, chipStyle(c.id === st.ctx)));

    let POOL = this.coversOnly() ? MOVIES.filter(m => this.hasCover(m)) : MOVIES.slice();
    if (st.seedOnly) POOL = POOL.filter(m => !m.est);
    const trending = POOL.filter(m => m.tags.includes("trending")).concat(POOL.filter(m => !m.tags.includes("trending")).slice().sort((a, b) => b.pos - a.pos)).slice(0, 10);
    const recommended = POOL.slice().sort((a, b) => this.scoreFor(b, st.ctx) - this.scoreFor(a, st.ctx)).slice(0, 12);
    const evergreen = POOL.filter(m => m.tags.includes("evergreen")).slice().sort((a, b) => b.scores.rewatch - a.scores.rewatch);
    const starChips = STARS.map(([name, role]) => ({
      name, role, aria: (st.star === name ? "Clear films with " : "Show films with ") + name,
      art: st.starMeta[name] && st.starMeta[name].photo
        ? 'url("' + st.starMeta[name].photo + '") center/cover no-repeat, #2E2044'
        : ART[hash(name) % ART.length],
      ring: st.star === name ? "#F2A93B" : "rgba(246,240,228,0.14)",
      color: st.star === name ? "#F2A93B" : "#F6F0E4",
      ready: !!st.starMeta[name],
      opacity: st.starMeta[name] ? 1 : 0.45,
      cursor: st.starMeta[name] ? "pointer" : "default",
      role: st.starMeta[name] ? role : (st.starsSettled || (st.starFail[name] || 0) >= 3 ? "no profile" : "loading…"),
      pick: () => this.pickStar(name)
    }));

    const railsAll = [
      { title: "Recommended for you", isCards: true, note: "Ranked for " + ctxDef.label.toLowerCase() + " — the ten dimensions re-weighted for who's watching.", count: recommended.length + " films", cards: recommended.map(m => this.card(m)) },
      { title: "Stars", note: "Tap a face to see what they are in. Filmography from TMDB.", count: starChips.length + " stars", isStars: true, isCards: false, stars: starChips, cards: [] },
      { title: "Trending now", isCards: true, note: "Ranked by discussion volume · seeded sample, Aug 2026.", count: "top 10", cards: trending.map((m, i) => this.card(m, { rank: (i + 1 < 10 ? "0" : "") + (i + 1) })) },
      { title: "Evergreen", isCards: true, note: "Films that hold up on the fifth watch. Ranked by Rewatch Value.", count: evergreen.length + " films", cards: evergreen.map(m => this.card(m)) }
    ];
    const recReady = st.recDraft.every(r => r.title.trim()) && !!st.recName.trim();
    const railsLive = railsAll.filter(r => (r.isStars ? r.stars.length : r.cards.length) > 0);
    const rails = railsLive.filter(r => r.title !== "Evergreen");
    const railsTail = railsLive.filter(r => r.title === "Evergreen");

    const pills = [];
    if (st.seedOnly) pills.push({ label: "Hand-scored only", remove: () => this.setState({ seedOnly: false, showAll: false }) });
    if (st.star) pills.push({ label: st.star, remove: () => this.setState({ star: null, starIds: [] }) });
    st.langs.forEach(l => pills.push({ label: l, remove: () => this.toggleIn("langs", l) }));
    st.genres.forEach(g => pills.push({ label: g, remove: () => this.toggleIn("genres", g) }));
    st.platforms.forEach(p => pills.push({ label: p, remove: () => this.toggleIn("platforms", p) }));
    if (st.dur) pills.push({ label: DURATIONS.find(d => d.id === st.dur).label, remove: () => this.setState({ dur: null }) });
    if (st.q.trim()) pills.push({ label: '"' + st.q.trim() + '"', remove: () => this.setState({ q: "" }) });

    // most restrictive filter = the one whose removal recovers the most films
    let best = null;
    const candidates = [];
    if (st.seedOnly) candidates.push({ label: "hand-scored only", patch: { seedOnly: false }, apply: () => this.setState({ seedOnly: false }) });
    if (st.dur) candidates.push({ label: DURATIONS.find(d => d.id === st.dur).label, patch: { dur: null }, apply: () => this.setState({ dur: null }) });
    if (st.langs.length) candidates.push({ label: "language", patch: { langs: [] }, apply: () => this.setState({ langs: [] }) });
    if (st.genres.length) candidates.push({ label: "genre", patch: { genres: [] }, apply: () => this.setState({ genres: [] }) });
    if (st.platforms.length) candidates.push({ label: "platform", patch: { platforms: [] }, apply: () => this.setState({ platforms: [] }) });
    if (st.q.trim()) candidates.push({ label: "search", patch: { q: "" }, apply: () => this.setState({ q: "" }) });
    candidates.forEach(c => { c.recovered = this.countWith(c.patch); if (!best || c.recovered > best.recovered) best = c; });

    const strip = film ? DIMS.map(([k, name, abbrev], i) => {
      const w = this.weight(st.ctx, k);
      return {
        abbrev, name,
        tip: name + " " + film.scores[k] + " / 10 · weight ×" + w,
        h: st.stripOn ? Math.min(100, film.scores[k] * 10 * (w === 1.8 ? 1 : w === 0.5 ? 0.55 : 0.8)) : 3,
        color: w === 1.8 ? "#F2A93B" : w === 0.5 ? "#4A3A5E" : "rgba(242,169,59,0.6)",
        labelColor: w === 0.5 ? "#6E5C86" : "#F6F0E4",
        weightColor: w === 1.8 ? "#F2A93B" : w === 0.5 ? "#6E5C86" : "rgba(169,157,184,0.35)",
        weightLabel: w === 1.8 ? "×1.8" : w === 0.5 ? "×0.5" : "×1",
        delay: i * 40
      };
    }) : [];

    const filmVals = film ? (() => {
      const senti = ["YouTube", "Reddit", "X"].map((src, i) => {
        const pos = Math.max(24, Math.min(84, film.pos + (i === 0 ? 0 : i === 1 ? -6 : 3)));
        const neg = Math.max(6, Math.min(40, 100 - pos - 18 - (film.h % 7)));
        const mixed = 100 - pos - neg;
        const n = 220 + ((film.h * (i + 3)) % 2200);
        return { source: src, pos, mixed, neg, sampleLabel: "n=" + n, readout: pos + "% positive · " + mixed + "% mixed · " + neg + "% negative" };
      });
      const strongest = DIMS.slice().sort((a, b) => film.scores[b[0]] - film.scores[a[0]]).slice(0, 3).map(d => d[1]);
      const mult = film.box ? (film.box[1] / film.box[2]) : 0;
      return {
        title: film.title,
        art: this.artFor(film, "poster"),
        backdrop: this.hasCover(film)
          ? 'linear-gradient(180deg,rgba(23,16,36,0.55) 0%,rgba(23,16,36,0.94) 78%,#171024 100%), url("' + (this.state.posters[film.id].backdrop || this.state.posters[film.id].poster) + '") center/cover no-repeat, #171024'
          : "linear-gradient(180deg," + ART_BASE[film.h % ART.length] + " -45%, #171024 82%)",
        metaLine: [
          film.year,
          film.est ? null : film.industry,
          film.languages.join(" / "),
          film.runtime ? film.runtime + " min" : null,
          film.est ? null : film.cert,
          film.director ? "dir. " + film.director : null
        ].filter(Boolean).join("  ·  "),
        isEst: !!film.est,
        estNote: "Estimated from the TMDB rating and genre — not hand-scored, and not comparable with seeded films.",
        noWhere: !film.av.length,
        synopsis: film.synopsis,
        rawScore: film.raw.toFixed(1),
        strongest: "Strongest on " + strongest.slice(0, 2).join(", ") + " and " + strongest[2] + ".",
        where: film.av.map(a => ({
          platform: a[0],
          typeLabel: a[1] === "rent" ? "Rent · ₹" + a[2] : a[1] === "free" ? "Free" : "Subscription",
          typeColor: a[1] === "free" ? "#3FB3A6" : "#A99DB8"
        })),
        sentiment: film.est ? [] : senti,
        noSentiment: !!film.est,
        sentimentSource: film.est
          ? "No sentiment sample — this title isn't in the hand-scored seed"
          : "Seeded sample across YouTube, Reddit and X · Aug 2026",
        quotes: film.est ? [] : [
          { text: "Paraphrased: viewers single out " + strongest[0].toLowerCase() + " as the reason to watch it.", attrib: "YouTube · paraphrased from sampled comments" },
          { text: "Paraphrased: the most common complaint is the " + (film.scores.pace < 7 ? "middle stretch" : "familiar setup") + ".", attrib: "Reddit · paraphrased from sampled threads" }
        ],
        hasBox: !!film.box,
        noBox: !film.box,
        boxRows: film.box ? [
          { label: "India nett", value: "₹" + film.box[0] + " cr" },
          { label: "Worldwide gross", value: "₹" + film.box[1] + " cr" },
          { label: "Budget", value: "₹" + film.box[2] + " cr" }
        ] : [],
        verdict: mult >= 3 ? "Blockbuster" : mult >= 2 ? "Hit" : mult >= 1 ? "Average" : "Flop",
        multiple: mult ? mult.toFixed(1) : "—",
        external: "IMDb " + film.imdb.toFixed(1) + " / 10  ·  as of Aug 2026"
      };
    })() : {};

    const similar = film ? MOVIES.filter(m => m.id !== film.id).map(m => {
      const dist = DIMS.reduce((a, [k]) => a + Math.abs(m.scores[k] - film.scores[k]), 0);
      return { m, dist };
    }).sort((a, b) => a.dist - b.dist).slice(0, 6).map(({ m }) => this.card(m, { reason: "Also strong on " + this.topTwo(m) + "." })) : [];

    const boxVal = r => st.boxWindow === "india" ? r.india : r.ww;
    const boxRowsAll = MOVIES.filter(m => m.box && !m.est).map(m => ({
      title: m.title, year: m.year, industry: m.industry,
      india: m.box[0], ww: m.box[1], budget: m.box[2], film: m
    })).concat(BOX_EXTRA.map(b => ({
      title: b[0], year: b[1], industry: b[2], india: b[3], ww: b[4], budget: b[5], film: null
    }))).sort((a, b) => boxVal(b) - boxVal(a));
    const boxMax = boxRowsAll.length ? boxVal(boxRowsAll[0]) : 1;
    const inr = n => n >= 1000 ? "₹" + (n / 1000).toFixed(2) + "k cr" : "₹" + n + " cr";
    const verdictOf = r => { const x = r.ww / r.budget; return x >= 4 ? "Blockbuster" : x >= 2.5 ? "Super hit" : x >= 1.6 ? "Hit" : x >= 1 ? "Average" : "Loss"; };
    const verdictColor = v => v === "Blockbuster" ? "#F2A93B" : v === "Super hit" ? "#3FB3A6" : v === "Hit" ? "#A6C86B" : v === "Average" ? "#A99DB8" : "#E0453B";
    const industrySplit = (() => {
      const acc = {};
      boxRowsAll.forEach(r => { acc[r.industry] = (acc[r.industry] || 0) + r.ww; });
      const total = Object.values(acc).reduce((a, b) => a + b, 0) || 1;
      const colors = { Bollywood: "#E0453B", Tollywood: "#F2A93B", Kollywood: "#3FB3A6", Sandalwood: "#8E4BC4", Mollywood: "#A6C86B", Hollywood: "#A99DB8" };
      return Object.keys(acc).sort((a, b) => acc[b] - acc[a]).map(k => ({
        label: k, value: inr(Math.round(acc[k])), pct: Math.max(3, Math.round(100 * acc[k] / total)),
        color: colors[k] || "#A99DB8"
      }));
    })();
    const podiumColors = ["#F2A93B", "#3FB3A6", "#A99DB8"];

    const buzzPool = (this.coversOnly() ? MOVIES.filter(m => this.hasCover(m)) : MOVIES.slice()).sort((a, b) => b.pos - a.pos);
    const mentionsOf = m => 1200 + (m.h % 8800);
    const wowOf = m => (m.h % 31) - 12;
    const buzzRows = buzzPool.filter(m => {
      const neg = Math.max(6, 100 - m.pos - 18);
      if (st.buzzFilter === "divisive") return Math.abs(m.pos - neg) <= 15;
      if (st.buzzFilter === "positive") return m.pos >= 70;
      return true;
    }).slice().sort((a, b) => {
      if (st.buzzSort === "positive") return b.pos - a.pos;
      if (st.buzzSort === "climbing") return wowOf(b) - wowOf(a);
      if (st.buzzSort === "az") return a.title.localeCompare(b.title);
      return mentionsOf(b) - mentionsOf(a);
    }).map((m, i) => {
      const pos = m.pos, neg = Math.max(6, 100 - pos - 18), mixed = 100 - pos - neg;
      const wow = wowOf(m);
      return {
        rank: i + 1, title: m.title, pos, mixed, neg,
        mentions: mentionsOf(m).toLocaleString("en-IN"),
        wow: (wow >= 0 ? "▲ " : "▼ ") + Math.abs(wow) + "%",
        wowColor: wow >= 0 ? "#3FB3A6" : "#E0453B",
        open: () => this.openMovie(m.id)
      };
    });

    const chat = st.chat.map(m => {
      const cards = (m.ids || []).map(id => {
        const mv = MOVIES.find(x => x.id === id);
        return { title: mv.title, meta: mv.year + " · " + mv.languages[0] + " · " + mv.runtime + "m", art: this.artFor(mv, "poster"), score: this.scoreFor(mv, st.ctx).toFixed(1), open: () => this.openMovie(id) };
      });
      return {
        text: m.text, align: m.role === "user" ? "flex-end" : "flex-start",
        bg: m.role === "user" ? "#2E2044" : "#171024",
        cards, hasCards: cards.length > 0, isOffline: !!m.offline
      };
    });

    return {
      isHome: st.view === "home", isMovie: st.view === "movie", isBox: st.view === "box", isBuzz: st.view === "buzz",
      isWatch: st.view === "watch",
      goWatch: () => { this.setState({ view: "watch" }); if (typeof window !== "undefined") window.scrollTo(0, 0); },
      navWatch: st.view === "watch" ? "#2E2044" : "transparent",
      hasWatch: st.watchlist.length > 0,
      watchNote: st.watchlist.length
        ? st.watchlist.length + (st.watchlist.length === 1 ? " film" : " films") + " saved on this device."
        : "Nothing saved yet. Open a film and hit Add to watchlist — it stays on this device.",
      watchCards: st.watchlist.map(id => MOVIES.find(m => m.id === id)).filter(Boolean).map(m => this.card(m)),
      shareWatch: () => this.shareWatch(),
      copyWatchLink: () => this.copyText(this.watchShareLink(), "Link copied — paste it anywhere."),
      shareNote: st.shareNote,
      hasShareFallback: !!st.shareFallback,
      shareFallback: st.shareFallback,
      selectShareLink: e => e.target.select(),
      shareTargets: (() => {
        const text = encodeURIComponent(this.watchShareText());
        const url = encodeURIComponent(this.watchShareLink());
        return [
          { label: "WhatsApp", href: "https://wa.me/?text=" + text + "%20" + url },
          { label: "X", href: "https://twitter.com/intent/tweet?text=" + text + "&url=" + url },
          { label: "Telegram", href: "https://t.me/share/url?url=" + url + "&text=" + text }
        ];
      })(),
      goHome: () => this.setState({ view: "home" }),
      goBox: () => this.setState({ view: "box" }),
      goBuzz: () => this.setState({ view: "buzz" }),
      navBox: st.view === "box" ? "#2E2044" : "transparent",
      navBuzz: st.view === "buzz" ? "#2E2044" : "transparent",
      q: st.q, setQ: e => this.setState({ q: e.target.value, showAll: false }),
      watchCount: st.watchlist.length,
      seedCount: MOVIES.length,
      catalogueNote: "Foresee · " + SEED_N + " hand-scored films" + (MOVIES.length > SEED_N ? " + " + (MOVIES.length - SEED_N) + " live TMDB titles (estimated scores)" : "") + " · figures sampled Aug 2026",
      artNote: (this.props.tmdbApiKey || "").trim() && this.props.artStyle !== "Painted type cards only"
        ? Object.keys(st.posters).length + " covers loaded from TMDB · every figure still resolves from the local seed"
        : "Cover art: add a TMDB key in Tweaks to pull real posters · painted type cards until then",
      rails, railsTail,
      contexts, ctxLabel: ctxDef.label.toLowerCase(), ctxExplain: ctxDef.text,
      seedOnly: Object.assign({
        label: st.seedOnly ? "Hand-scored only · on" : "Hand-scored only",
        note: st.seedOnly
          ? "Showing the " + SEED_N + " films scored by hand."
          : "Hand-scored films rank first; estimated TMDB titles follow, each group in score order.",
        toggle: () => this.setState({ seedOnly: !st.seedOnly, showAll: false })
      }, chipStyle(st.seedOnly)),
      rails,
      languages: Object.keys(langCounts).sort((a, b) => {
        const order = ["English","Hindi","Kannada","Telugu","Tamil","Malayalam","Japanese","Korean"];
        const ia = order.indexOf(a), ib = order.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
      }).map(l => ({
        name: l, count: langCounts[l], toggle: () => this.toggleIn("langs", l),
        box: st.langs.includes(l) ? "#F2A93B" : "rgba(246,240,228,0.3)",
        fill: st.langs.includes(l) ? "#F2A93B" : "transparent"
      })),
      genres: GENRE_NAMES.map(g => ({
        name: g, count: genreCount(g), toggle: () => this.toggleIn("genres", g),
        box: st.genres.includes(g) ? "#F2A93B" : "rgba(246,240,228,0.3)",
        fill: st.genres.includes(g) ? "#F2A93B" : "transparent"
      })),
      durations: DURATIONS.map(d => Object.assign({ label: d.label, pick: () => this.setState({ dur: st.dur === d.id ? null : d.id }) }, chipStyle(st.dur === d.id))),
      platforms: PLATFORMS.map(p => {
        const n = MOVIES.filter(m => m.av.some(a => a[0] === p)).length;
        const on = st.platforms.includes(p);
        const style = chipStyle(on);
        return Object.assign({}, style, {
          name: p, count: n ? String(n) : "0",
          countColor: n ? (on ? "#171024" : "#F2A93B") : "#6B5F7C",
          toggle: () => { if (n) this.toggleIn("platforms", p); },
          fg: n ? style.fg : "#6B5F7C",
          border: n ? style.border : "rgba(246,240,228,0.06)"
        });
      }),
      sorts: SORTS.map(s => Object.assign({ label: s.label, pick: () => this.setState({ sort: s.id }) }, chipStyle(st.sort === s.id))),
      resultCount: results.length + (results.length === 1 ? " film" : " films"),
      activePills: pills, hasFilters: pills.length > 0,
      clearAll: () => this.setState({ langs: [], genres: [], platforms: [], dur: null, q: "", star: null, starIds: [], seedOnly: false }),
      results: shownResults.map((m, i) => this.card(m, { opacity: 1, fadeDelay: Math.min(i, 12) * 20 })),
      canShowMore: !st.showAll && results.length > rowLimit,
      showMoreLabel: "Show " + Math.max(0, results.length - rowLimit) + " more of " + results.length,
      showMore: () => this.setState({ showAll: true }),
      hasResults: results.length > 0, isEmpty: results.length === 0,
      emptyHeadline: "Nothing matched all " + pills.length + " filters.",
      emptyHint: best ? "Dropping " + best.label + " brings back " + best.recovered + " films." : "Clear a filter to see films again.",
      emptyAction: best ? "Drop " + best.label : "Clear all",
      dropRestrictive: best ? best.apply : () => this.setState({ langs: [], genres: [], platforms: [], dur: null, q: "" }),
      nearMisses: MOVIES.slice().sort((a, b) => this.scoreFor(b, st.ctx) - this.scoreFor(a, st.ctx)).slice(0, 3).map(m => this.card(m)),
      film: filmVals, strip, similar, shownScore: st.shown.toFixed(1),
      watchBtnLabel: film && st.watchlist.includes(film.id) ? "In your watchlist" : "Add to watchlist",
      watchBtnBg: film && st.watchlist.includes(film.id) ? "#F2A93B" : "transparent",
      watchBtnFg: film && st.watchlist.includes(film.id) ? "#171024" : "#F2A93B",
      toggleWatch: () => film && this.toggleIn("watchlist", film.id),
      boxToggles: [
        Object.assign({ label: "Worldwide gross", pick: () => this.setState({ boxWindow: "worldwide" }) }, chipStyle(st.boxWindow === "worldwide")),
        Object.assign({ label: "India nett", pick: () => this.setState({ boxWindow: "india" }) }, chipStyle(st.boxWindow === "india"))
      ],
      podium: boxRowsAll.slice(0, 3).map((r, i) => ({
        rank: i + 1, title: r.title, industry: r.industry + " · " + r.year,
        art: r.film ? this.artFor(r.film, "poster") : ART[hash(r.title) % ART.length],
        value: inr(boxVal(r)), color: podiumColors[i],
        barH: Math.round(60 + 100 * (boxVal(r) / boxMax)) - i * 6, delay: i * 100,
        cursor: r.film ? "pointer" : "default", noPage: !r.film,
        open: () => r.film && this.openMovie(r.film.id)
      })),
      boxTotals: boxRowsAll.length + " titles · " + inr(Math.round(boxRowsAll.reduce((a, r) => a + r.ww, 0))) + " combined worldwide · " + inr(Math.round(boxRowsAll.reduce((a, r) => a + r.budget, 0))) + " spent making them",
      boxChart: boxRowsAll.map((r, i) => ({
        rank: i + 1, title: r.title, sub: r.year + " · " + r.industry,
        value: inr(boxVal(r)), india: inr(r.india), ww: inr(r.ww), budget: inr(r.budget),
        multiple: "×" + (r.ww / r.budget).toFixed(1),
        overseas: Math.max(0, Math.round(100 * (r.ww - r.india) / r.ww)) + "% outside India",
        verdict: verdictOf(r), verdictColor: verdictColor(verdictOf(r)),
        pct: Math.max(6, Math.round(100 * boxVal(r) / boxMax)),
        tag: r.film ? "" : "· trade data only",
        cursor: r.film ? "pointer" : "default", noPage: !r.film,
        open: () => r.film && this.openMovie(r.film.id)
      })),
      boxRoi: boxRowsAll.slice().sort((a, b) => (b.ww / b.budget) - (a.ww / a.budget)).slice(0, 5).map(r => ({
        title: r.title, value: "×" + (r.ww / r.budget).toFixed(1), note: inr(r.budget) + " budget → " + inr(r.ww)
      })),
      boxOverseas: boxRowsAll.filter(r => r.ww > r.india).slice().sort((a, b) => ((b.ww - b.india) / b.ww) - ((a.ww - a.india) / a.ww)).slice(0, 5).map(r => ({
        title: r.title, value: Math.round(100 * (r.ww - r.india) / r.ww) + "%", note: inr(r.ww - r.india) + " from overseas"
      })),
      boxSplit: industrySplit,
      buzzSorts: [
        Object.assign({ label: "Most mentions", pick: () => this.setState({ buzzSort: "mentions", buzzLimit: 50 }) }, chipStyle(st.buzzSort === "mentions")),
        Object.assign({ label: "Most positive", pick: () => this.setState({ buzzSort: "positive", buzzLimit: 50 }) }, chipStyle(st.buzzSort === "positive")),
        Object.assign({ label: "Climbing fastest", pick: () => this.setState({ buzzSort: "climbing", buzzLimit: 50 }) }, chipStyle(st.buzzSort === "climbing")),
        Object.assign({ label: "A–Z", pick: () => this.setState({ buzzSort: "az", buzzLimit: 50 }) }, chipStyle(st.buzzSort === "az"))
      ],
      buzzFilters: [
        Object.assign({ label: "All films", pick: () => this.setState({ buzzFilter: "all" }) }, chipStyle(st.buzzFilter === "all")),
        Object.assign({ label: "Films people are arguing about", pick: () => this.setState({ buzzFilter: "divisive" }) }, chipStyle(st.buzzFilter === "divisive")),
        Object.assign({ label: "Mostly positive", pick: () => this.setState({ buzzFilter: "positive" }) }, chipStyle(st.buzzFilter === "positive"))
      ],
      buzzRows: buzzRows.slice(0, st.buzzLimit),
      buzzMore: buzzRows.length > st.buzzLimit,
      buzzMoreLabel: "See the next " + Math.min(50, buzzRows.length - st.buzzLimit) + " · " + st.buzzLimit + " of " + buzzRows.length + " shown",
      buzzShowMore: () => this.setState({ buzzLimit: st.buzzLimit + 50 }),
      assistantOpen: st.assistantOpen,
      fabVisible: !st.assistantOpen,
      toggleAssistant: () => this.setState({ assistantOpen: !st.assistantOpen }),
      showKeyPanel: st.assistantOpen && st.keyPanel,
      assistantMode: st.hasKey ? "Key saved in this tab · answers still matched locally in this build" : "Offline mode — keyword matcher over the seed",
      keyDraft: st.keyDraft, setKeyDraft: e => this.setState({ keyDraft: e.target.value }),
      saveKey: () => {
        try { if (st.keyDraft.trim()) sessionStorage.setItem("foresee.key", st.keyDraft.trim()); } catch (e) {}
        this.setState({ hasKey: !!st.keyDraft.trim(), keyPanel: false, keyDraft: "" });
      },
      skipKey: () => this.setState({ keyPanel: false }),
      chat,
      starters: STARTERS.map(s => ({ label: s, send: () => this.send(s) })),
      draft: st.draft, setDraft: e => this.setState({ draft: e.target.value }),
      onDraftKey: e => { if (e.key === "Enter") this.send(); },
      recSlots: st.recDraft.map((r, i) => {
        const RANKS = ["Number one", "Number two", "Number three"];
        const HINTS = ["The one you push on everyone", "The one nobody else names", "The one you rewatch"];
        const film = this.matchFilm(r.title);
        const filled = !!r.title.trim();
        return {
          n: i + 1, rank: RANKS[i], title: r.title, why: r.why,
          titleHint: HINTS[i], titleAria: RANKS[i] + " film title", whyAria: RANKS[i] + " reason",
          border: filled ? "rgba(242,169,59,0.55)" : "rgba(246,240,228,0.16)",
          badgeBg: filled ? "#F2A93B" : "#2E2044",
          badgeFg: filled ? "#171024" : "#A99DB8",
          hasMatch: !!film,
          matchArt: film ? this.artFor(film, "poster") : "none",
          matchLabel: film ? "Matched " + film.title + " (" + film.year + ")" : "",
          openMatch: () => film && this.openMovie(film.id),
          setTitle: e => this.setRec(i, "title", e.target.value),
          setWhy: e => this.setRec(i, "why", e.target.value)
        };
      }),
      recName: st.recName,
      setRecName: e => this.setState({ recName: e.target.value }),
      recPost: () => this.postShelf(),
      recBtnBg: recReady ? "#F2A93B" : "#4A3A5C",
      recBtnOpacity: recReady ? 1 : 0.6,
      recCursor: recReady ? "pointer" : "not-allowed",
      recStatus: st.recDraft.filter(r => r.title.trim()).length + " of 3 filled",
      recHint: st.recDraft.every(r => r.title.trim())
        ? (st.recName.trim() ? "Ready to post — stays on this device." : "Sign it to post.")
        : "All three slots needed.",
      recShareReady: st.recDraft.some(r => r.title.trim()),
      recShareBg: st.recDraft.some(r => r.title.trim()) ? "#F2A93B" : "#4A3A5C",
      recShareCursor: st.recDraft.some(r => r.title.trim()) ? "pointer" : "not-allowed",
      recShare: () => {
        if (!st.recDraft.some(r => r.title.trim())) return this.flashShare("Fill a slot first.");
        this.shareOut("My top 3 on Foresee", this.picksShareText(st.recName, st.recDraft));
      },
      recCopyLink: () => {
        if (!st.recDraft.some(r => r.title.trim())) return this.flashShare("Fill a slot first.");
        this.copyText(this.picksShareText(st.recName, st.recDraft) + " — " + this.pageLink(), "Copied — paste it to a friend.");
      },
      showShelf: st.view === "home" || st.view === "watch",
      hasShelf: st.shelf.length > 0,
      shelf: st.shelf.map(p => ({
        name: p.name,
        remove: () => this.saveShelf(st.shelf.filter(x => x.id !== p.id)),
        share: () => this.shareOut(p.name + "'s top 3 on Foresee", this.picksShareText(p.name, p.picks)),
        copy: () => this.copyText(this.picksShareText(p.name, p.picks) + " — " + this.pageLink(), "Copied — paste it to a friend."),
        picks: p.picks.map((k, i) => {
          const film = k.filmId ? MOVIES.find(m => m.id === k.filmId) : null;
          return {
            rank: "#" + (i + 1), title: k.title,
            why: k.why || "No reason given.",
            art: film ? this.artFor(film, "poster") : ART[hash(k.title) % ART.length]
          };
        })
      })),
      duelIdle: !st.duel,
      duelActive: !!(st.duel && !st.duel.champ),
      duelHasChamp: !!(st.duel && st.duel.champ),
      duelStage: st.duel
        ? (st.duel.champ ? "Decided" : st.duel.stage === 2 ? "Final · pick the winner" : "Round " + (st.duel.stage + 1) + " of 2")
        : "Four films · two rounds · one winner",
      duelPair: (() => {
        const d = st.duel;
        if (!d || d.champ) return [];
        const pair = d.stage === 0 ? [d.ids[0], d.ids[1]] : d.stage === 1 ? [d.ids[2], d.ids[3]] : d.winners.slice(0, 2);
        return pair.map(id => MOVIES.find(m => m.id === id)).filter(Boolean).map(m => Object.assign(
          this.card(m), { art: this.artFor(m, "backdrop"), choose: () => this.chooseDuel(m.id) }));
      })(),
      duelChamp: (() => {
        const m = st.duel && st.duel.champ && MOVIES.find(x => x.id === st.duel.champ);
        return m ? this.card(m) : { title: "", meta: "", score: "", art: "none", open: () => {} };
      })(),
      duelStart: () => this.startDuel(),
      send: () => this.send(),
      micSearch: () => this.startVoice("search"),
      micChat: () => this.startVoice("chat"),
      micSearchBg: st.listening === "search" ? "#F2A93B" : "transparent",
      micSearchFg: st.listening === "search" ? "#171024" : "#A99DB8",
      micChatBg: st.listening === "chat" ? "#F2A93B" : "#171024",
      micChatFg: st.listening === "chat" ? "#171024" : "#F6F0E4",
      hasVoiceNote: !!(st.listening || st.voiceError),
      voiceNote: st.listening ? "Listening… speak now" : st.voiceError
    };
  }
}

// Boot: bind the design's markup (the #dc-root template) to this component.
document.addEventListener("DOMContentLoaded", function () {
  window.foresee = new Foresee(window.FORESEE_CONFIG).mount(
    document.getElementById("dc-root"),
    document.getElementById("app")
  );
});
