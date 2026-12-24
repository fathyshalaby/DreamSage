/** Finding the same thing in two pieces of writing, in the phone, without sending either of them anywhere. */
const fold = (s: string) => s.toLowerCase().replace(/[’`]/g, "'").normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss');

const STOP = new Set(fold(`
a an the and or but so if then than that this these those there here what which who whom whose when where why how i i'm i'd i've i'll me my mine myself we us our you your he him his she her hers it its they them their
am is are was were be been being do does did doing done have has had having will would could should can can't cannot couldn't didn't don't doesn't wasn't weren't won't not no nor yes of in on at to from by for with without about into over under up down out off through again against between
as just only very really quite too also still even ever never always some any all each every both few more most much many other another such same own one two three four five six seven eight nine ten first last next
get got getting go goes going gone went come came coming make made making take took taking put see saw seen look looked looking say said saying tell told know knew known think thought thinking feel felt feeling want wanted need needed try tried seem seemed keep kept like liked let
something anything nothing everything someone somebody anyone nobody everybody everyone thing things stuff kind sort lot bit way time times day days night nights today yesterday tomorrow morning afternoon evening week weekend hour hours minute minutes
because while until before after during around back away together suddenly maybe probably actually finally later early once almost everywhere somewhere people person man woman guy big small little long short good bad new old great nice huge whole place part dream dreamt dreamed dreaming sleep slept woke wake
der die das ein eine einen einem einer eines und oder aber wenn dann als dass dies diese dieser dieses dort hier was wer wo wann warum wie ich mich mir mein meine meinen meinem meiner du dich dir dein er ihn ihm sein seine sie ihr ihre es wir uns unser euch man
bin ist sind war waren sein gewesen habe hab hat hatte hatten haben werde wird wurde wurden worden kann konnte konnten muss musste mussten soll sollte will wollte nicht kein keine keinen nein ja von in im ins an am auf aus zu zum zur mit ohne uber unter durch gegen vor nach bei beim fur um bis seit
auch noch nur sehr ganz schon immer nie wieder mal alle alles jeder jede jedes viel viele mehr etwas nichts jemand niemand eins zwei drei vier funf plotzlich irgendwie irgendwo weil wahrend dabei danach heute gestern morgen abend nacht tag tage zeit gehen ging gegangen gemacht machen gesagt sagen gesehen sehen kam kommen
`).split(/\s+/));
/** These end like verbs or plurals and aren't. */
const WHOLE = new Set('training meeting evening morning wedding building ceiling painting boss glass class dress bus gas kiss news ring king wing thing spring string sing bed red shed sled'.split(' '));
export const root = (w: string) => {
  if (w.length < 4 || WHOLE.has(w)) return w;
  if (/ies$/.test(w) && w.length > 4) return `${w.slice(0, -3)}y`;
  if (/(ss|us|is)$/.test(w)) return w;
  if (/(ch|sh|x|ss)es$/.test(w)) return w.slice(0, -2);
  if (/s$/.test(w)) return w.slice(0, -1);
  return w;
};

export interface Word { raw: string; root: string; from: number; to: number }
/** Words that could mean something, and where they stand in the text. */
export function wordsOf(text: string): Word[] {
  return [...text.matchAll(/[\p{L}\p{M}]+(?:['’][\p{L}]+)?/gu)].map((m) => {
    const raw = m[0]; const f = fold(raw).replace(/'s$/, ''); return { raw, root: root(f), f, from: m.index, to: m.index + raw.length };
  }).filter((w) => w.f.length > 2 && !STOP.has(w.f)).map(({ raw, root: r, from, to }) => ({ raw, root: r, from, to }));
}

/** Subjects a day and a dream can share without sharing a word. The report is due, the train is late. English and German. */
const RAW: [id: string, label: string, words: string][] = [
  ['work', 'work', 'work office boss manager colleague coworker meeting presentation client customer job interview project report shift salary arbeit buro chef chefin kollege kollegin kollegen besprechung prasentation kunde kunden projekt bericht'],
  ['late', 'being late', 'late deadline due overdue hurry hurrying rush rushing missed miss delayed delay spat fallig verpasst verspatung beeilen frist eile'],
  ['school', 'school', 'school teacher exam test classroom class university college homework student lecture reunion schule lehrer lehrerin prufung klasse uni hausaufgaben matura abitur vorlesung'],
  ['family', 'family', 'mother mum mom father dad sister brother parents parent grandmother grandma grandfather grandpa aunt uncle cousin son daughter mutter mama vater papa schwester bruder eltern oma opa tante onkel cousine sohn tochter'],
  ['love', 'love', 'boyfriend girlfriend husband wife ex wedding marriage kiss kissed freund freundin mann frau hochzeit kuss'],
  ['travel', 'travelling', 'train flight plane airport ticket station suitcase luggage passport trip journey holiday zug flug flughafen flugzeug bahnhof ticket koffer pass reise urlaub'],
  ['home', 'a home', 'flat house apartment landlord rent mortgage kitchen moving removal wohnung haus miete vermieter kuche umzug makler'],
  ['body', 'your health', 'doctor hospital dentist tooth teeth sick ill illness surgery blood arzt arztin krankenhaus spital zahnarzt zahn zahne krank operation blut'],
  ['money', 'money', 'money bank bill bills rent tax taxes debt wallet loan geld rechnung steuer steuern schulden kredit brieftasche'],
  ['water', 'water', 'water sea ocean lake river pool swimming swim beach wave flood boat ship wasser meer fluss schwimmen strand welle boot schiff schwimmbad'],
  ['calls', 'phones and calls', 'phone call called calling text message messages telefon handy anruf anrufen angerufen nachricht nachrichten'],
  ['fight', 'a fight', 'fight argued argument arguing shouted shouting yelled row streit gestritten geschrien diskutiert'],
  ['animals', 'animals', 'dog cat bird horse snake spider wolf bear puppy kitten hund katze vogel pferd schlange spinne'],
  ['screens', 'what you watched', 'film movie series episode game video netflix youtube tiktok instagram serie folge spiel'],
  ['death', 'death', 'died dead death funeral dying grave gestorben tot tod beerdigung begrabnis'],
];
export const SUBJECTS = RAW.map(([id, label, w]) => ({ id, label, roots: new Set(w.split(' ').map(root)) }));
export const subjectsOf = (r: string) => SUBJECTS.filter((s) => s.roots.has(r)).map((s) => s.id);
export const subject = (id: string) => SUBJECTS.find((s) => s.id === id);
export const foldText = fold;
