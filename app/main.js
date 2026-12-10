import { letters, regions } from './letters.js';
import { basmala, surahs } from './quran-text.js';
import { lessons, units } from './curriculum.js';
import { playAudio, stopAudio, recordings, reciter, streamingReciter, readingRecordingId, verseStarts } from './audio.js';
import { quranSamples } from './quran-samples.js';
import { qaidaPractice } from './qaida-practice.js';
import { drawProfile } from './diagram.js';
import { readProgress, updateProgress, completed, passScore, storageKey } from './progress.js';
import { currentLanguage, setLanguage, t } from './i18n.js';
import { readingMarks } from './reading-marks.js';

const content = document.querySelector('main');
const languageSelect = document.querySelector('#language-select');
const shellText = Array.from(document.querySelectorAll('[data-i18n]'), node => [node, node.textContent]);
const storageMessage = 'This browser could not save changes. Progress will last only until you leave or reload.';
const lettersDueForSound = new Set();
let letterId = letters[0].id;
let letterForm = 'Isolated';
let regionId = regions[0].id;
let readerSize = 1;
let readerGuided = true;
let quiz;
let storageWarning = '';
let previousHash = '';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const tx = (message, values) => escape(t(message, values));
const arabic = value => '<bdi class="arabic" lang="ar" dir="rtl">' + escape(value) + '</bdi>';
const speaker = '<span aria-hidden="true" class="speaker">▶</span>';
const audioStatus = () => '<p class="audio-status" role="status" aria-live="polite"></p>';
const button = (label, action, value = '', style = '') =>
  '<button type="button" class="' + style + '" data-action="' + action + '" data-value="' + escape(value) + '">' + label + '</button>';
const link = (label, target, style = '') =>
  '<a class="' + style + '" href="#' + target + '">' + tx(label) + '</a>';
const status = () => '<p class="status" role="status" aria-live="polite">' + tx(storageWarning) + '</p>';

function renderLanguage() {
  const language = currentLanguage();
  document.documentElement.lang = language === 'ug' ? 'ug-Arab' : 'en';
  document.documentElement.dir = language === 'ug' ? 'rtl' : 'ltr';
  languageSelect.value = language;
  languageSelect.setAttribute('aria-label', t('Language'));
  document.querySelector('.main-nav').setAttribute('aria-label', t('Main navigation'));
  document.title = t('Alhamdulillah · Quranic reading');
  document.querySelector('meta[name="description"]').content =
    t('Learn to read Quranic Arabic from your first letter through short reading practice.');
  for (const [node, message] of shellText) node.textContent = t(message);
}

function route() {
  const [, section = 'learn', id, chapter] = location.hash.match(/^#([^/]+)(?:\/([^/]+))?(?:\/(\d+))?$/) ?? [];
  const lesson = ['lesson', 'test'].includes(section) ?
    lessons.find(item => item.id === id && (section === 'lesson' || item.questions?.length)) : undefined;
  const surah = section === 'lesson' && lesson?.id === 'reading' ? surahs.find(item => item.number === Number(chapter ?? 112)) ??
    surahs.find(item => item.number === 112) : undefined;
  return { section: lesson || ['learn', 'alphabet', 'articulation', 'test'].includes(section) ? section : 'learn', lesson, surah };
}

function header(title, description) {
  return '<div class="page-heading"><h1>' + tx(title) + '</h1><p>' + tx(description) + '</p></div>';
}

function meter(value, total, label) {
  return '<progress max="' + total + '" value="' + value + '" aria-label="' + tx(label) + '"></progress>';
}

function learning(progress) {
  const total = lessons.filter(lesson => completed(progress, lesson.id)).length;
  const next = lessons.find(lesson => !completed(progress, lesson.id));
  const roadmap = units.map((unit, index) => {
    const cards = lessons.filter(lesson => lesson.unit === index).map(lesson => {
      const done = completed(progress, lesson.id);
      const state = done ? 'Completed' : lesson.id === next?.id ? 'Up next' : '';
      return '<li><a class="lesson-link" href="#lesson/' + lesson.id + '"><span class="lesson-icon">' + arabic(lesson.icon) +
        '</span><span class="lesson-info"><strong>' + (lessons.indexOf(lesson) + 1) + '. ' + tx(lesson.title) +
        '</strong><span>' + tx(lesson.description) + '</span></span>' +
        (state ? '<span class="lesson-state">' + tx(state) + '</span>' : '') + '</a></li>';
    }).join('');
    return '<section class="unit"><div class="unit-heading"><span class="unit-index">' + tx('Unit {number}', { number: index + 1 }) +
      '</span><h2>' + tx(unit.title) + '</h2><p>' + tx(unit.description) + '</p></div><ul>' + cards + '</ul></section>';
  }).join('');
  return '<section class="hero"><div class="hero-copy"><h1>' + tx('Learn to read Quranic Arabic.') + '</h1>' +
    '<p>' + tx('Start with your first letter. Build up to reading words and verses at your own pace.') + '</p>' +
    link(next ? total ? 'Continue learning' : 'Start learning' : 'Review the alphabet',
      'lesson/' + (next?.id ?? 'letters'), 'primary hero-cta') +
    link('Explore the alphabet', 'alphabet', 'hero-link') +
    '</div><div class="hero-art" aria-hidden="true"><div class="hero-inscription">' + arabic('الحمد لله') +
    '<span>' + tx('Alhamdulillah') + '</span></div></div></section>' +
    '<div class="course-head"><div><h2>' + tx('Learning path') + '</h2><p>' + tx('Follow the lessons in order or review any topic.') + '</p></div>' +
    '<div class="course-meter"><span>' + tx('{total} of {count} lessons complete', { total, count: lessons.length }) + '</span>' +
    meter(total, lessons.length, 'Course progress') + '</div></div>' + roadmap;
}

function sampleControls(samples) {
  if (!samples?.length) return '';
  return '<div class="audio-samples"><p class="small">' + tx('Listen in a Quran word') + '</p>' +
    '<div class="sample-grid" dir="rtl">' + samples.map(id => {
      const example = quranSamples[id];
      return button(arabic(example.arabic) + '<span dir="ltr">' + speaker + ' ' + example.reference + '</span>',
        'audio', id, 'secondary sample-tile');
    }).join('') + '</div></div>';
}

function letterForms(letter) {
  const beginning = letter.glyph + (letter.joinsNext ? 'ـ' : '');
  return { Isolated: letter.glyph, Beginning: beginning, Middle: 'ـ' + beginning, Final: 'ـ' + letter.glyph };
}

function letterDetail(letter, progress) {
  const learned = progress.letters.includes(letter.id);
  const position = letters.indexOf(letter);
  const shapes = (className, rows) => '<dl class="forms ' + className + '">' + rows.map(([label, glyph]) =>
    '<div><dt>' + tx(label) + '</dt><dd>' + arabic(glyph) + '</dd></div>').join('') + '</dl>';
  const markTiles = readingMarks(letter).map(mark => button(
    '<span>' + speaker + ' ' + tx(mark.label) + '</span>' +
    arabic(mark.glyph) + (mark.spoken === mark.glyph ? '' : '<span class="mark-example">' + arabic(mark.spoken) + '</span>'),
    'audio', mark.recording, 'mark-key',
  )).join('');
  return '<section class="panel letter-detail" aria-label="' + tx('Letter details') + '"><div class="letter-focus">' +
    '<button type="button" class="letter-feature" data-action="letter-feature" data-value="' +
    letter.id + '" aria-label="' + tx('Play recording for {name}', { name: t(letter.name) }) + '">' + arabic(letter.glyph) + speaker +
    '</button><div class="letter-copy"><h2>' + tx(letter.name) + '</h2><div class="letter-listen">' +
    button(speaker + ' ' + tx('Hear sound'), 'audio', 'letter-' + letter.id, 'primary') +
    button(speaker + ' ' + tx('Hear name'), 'audio', 'name-' + letter.id, 'secondary') +
    '</div></div></div><p>' + tx(letter.cue) + '</p>' +
    '<h3>' + tx('Letter shapes') + '</h3>' + shapes('joining-forms', Object.entries(letterForms(letter))) +
    '<h3>' + tx(letter.id === 'alif' ? 'Hamzah on Alif' : 'With reading marks') + '</h3>' +
    '<p class="small mark-note">' + tx('Tap to hear the short syllable. Sukoon ends the syllable without adding a vowel.') +
    '</p><div class="forms vowel-forms" role="group" aria-label="' + tx('Reading mark examples') + '">' +
    markTiles + '</div>' + audioStatus() +
    '<p class="small audio-credit">' + t('Practice recordings from {source} and {jim}. Teacher review is pending.', {
      source: '<a href="https://en.arabicspeechcorpus.com/">' + tx('Arabic Speech Corpus') + '</a>',
      jim: '<a href="https://human.libretexts.org/Bookshelves/Languages/Arabic/Arabic_Level_One/05:_Chapter_Five-_Where_Are_You_From/5.01:_The_Letter_Jeem-">' + tx('Hana Kassas’s Jīm lesson') + '</a>',
    }) + '</p>' +
    (letter.joinsNext ? '' : '<p class="small">' + tx('Notice the break after this letter, even in the middle of a word.') + '</p>') +
    '<div class="letter-controls">' +
    (position > 0 ? button(tx('Previous'), 'letter-step', letters[position - 1].id, 'secondary') :
      '<button type="button" class="secondary" disabled>' + tx('Previous') + '</button>') +
    button(tx(learned ? '✓ Practiced · Undo' : 'Mark as practiced'), 'practice', letter.id, learned ? 'secondary' : 'primary') +
    (position < letters.length - 1 ? button(tx('Next letter'), 'letter-step', letters[position + 1].id, 'secondary') :
      '<button type="button" class="secondary" disabled>' + tx('Next letter') + '</button>') +
    '</div>' + status() + '</section>';
}

function alphabet(progress) {
  const selected = letters.find(letter => letter.id === letterId);
  const grid = letters.map(letter => '<button type="button" class="letter-key" data-action="letter" data-value="' +
    letter.id + '" aria-pressed="' + (letter === selected) + '" aria-label="' +
    tx(progress.letters.includes(letter.id) ? 'Play {name}, practiced' : 'Play {name}', { name: t(letter.name) }) +
    '"><small>' + tx(letter.name) + '</small>' +
    arabic(letterForms(letter)[letterForm]) +
    (progress.letters.includes(letter.id) ? '<span class="practice-check" aria-hidden="true">✓</span>' : '') + '</button>').join('');
  const practiced = letters.filter(letter => progress.letters.includes(letter.id)).length;
  return header('Arabic alphabet', 'Start at the top right. Tap a letter to hear its name. Tap it again to hear its short sound.') +
    '<div class="alphabet-workspace"><section class="panel letter-chart" aria-labelledby="chart-title">' +
    '<div class="chart-heading"><h2 id="chart-title">' + tx('Listen to the letters') +
    '</h2><span>' + tx('{number} of 28 practiced', { number: practiced }) + '</span></div>' +
    '<div class="form-picker" role="group" aria-label="' + tx('Letter position') + '">' +
    Object.keys(letterForms(selected)).map(form => '<button type="button" class="reader-toggle" data-action="letter-form" ' +
      'data-value="' + form + '" aria-pressed="' + (letterForm === form) + '">' + tx(form) + '</button>').join('') + '</div>' +
    '<section class="letter-grid" dir="rtl" aria-label="' + tx('28 Arabic letters') + '">' + grid + '</section>' +
    '</section>' + letterDetail(selected, progress) + '</div>' +
    '<p class="small audio-credit">' +
    t('Letter recordings by {reader}, via {site} and {source}. {license}. Use a teacher for Quranic pronunciation.', {
      reader: tx('Ruaa GHAREEB'),
      site: '<a href="https://amalkit.com/arabic-alphabet">AmalKit</a>',
      source: '<a href="https://commons.wikimedia.org/wiki/Special:ListFiles/Ruaa_GHAREEB">Wikimedia Commons</a>',
      license: '<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>',
    }) + '</p>';
}

function articulation() {
  const region = regions.find(item => item.id === regionId);
  const keys = (variant) => regions.map((item, index) =>
    '<button class="' + variant + '" type="button" data-action="region" data-value="' + item.id + '" aria-pressed="' +
    (item === region) + '"' + (variant === 'hotspot' ? ' style="--x:' + item.x + '%;--y:' + item.y +
      '%" aria-label="' + tx(item.title) + '"' : '') + '><span aria-hidden="true">' + (index + 1) + '</span>' +
    (variant === 'hotspot' ? '' : ' ' + tx(item.title)) + '</button>').join('');
  const targets = letters.filter(letter => region.ids ? region.ids.includes(letter.id) : letter.region === regionId);
  return header('Articulation map', 'Explore the mouth, tongue, nose, and throat to see where Arabic sounds begin.') +
    '<section class="panel map"><div><div class="diagram"><canvas width="720" height="480" role="img" aria-label="' +
    tx('Schematic side profile of the speech organs') + '"></canvas>' + keys('hotspot') +
    '</div><p class="small diagram-note">' + tx('Schematic guide to broad articulation regions') + '</p></div><div class="map-copy">' +
    '<div class="region-list" aria-label="' + tx('Articulation regions') + '">' + keys('region-key') + '</div><div aria-live="polite">' +
    '<h2>' + tx(region.title) + '</h2><p>' + tx(region.description) + '</p></div><div class="region-letters">' +
    targets.map(letter => button(arabic(letter.glyph) + '<span>' + tx(letter.name) + '</span>', 'open-letter', letter.id, 'secondary')).join('') +
    '</div></div></section>';
}

function lessonAdvance(lesson) {
  const next = lessons[lessons.indexOf(lesson) + 1];
  const label = !next ? tx('Finish course') : next.unit === lesson.unit ? tx('Next lesson') :
    tx('Start Unit {number} · {title}', { number: next.unit + 1, title: t(units[next.unit].title) });
  return button(label, 'finish-lesson', '', 'primary');
}

function practiceTile(card, audioId) {
  const reference = quranSamples[audioId]?.reference;
  const caption = reference ? reference : audioId.startsWith('joining-') ? 'Letter names' : 'Letter name';
  const lettersInRegion = card.letters?.map(letter => button(arabic(letter.glyph) + '<span>' + tx(letter.name) + '</span>' +
    speaker, 'audio', 'letter-' + letter.id, 'secondary sample-tile')).join('');
  const glyph = recordings[audioId] ? button(arabic(card.arabic) + '<small>' + speaker + ' ' + tx(caption) + '</small>',
    'audio', audioId, 'practice-glyph') : card.arabic && '<div class="practice-glyph">' + arabic(card.arabic) + '</div>';
  const instructions = card.steps ? '<details><summary>' + tx('How to read') + '</summary><ol class="practice-steps">' +
    card.steps.map(instruction => '<li>' + tx(instruction) + '</li>').join('') + '</ol></details>' :
    '<p class="practice-note">' + tx(card.body) + '</p>';
  return '<li class="practice-tile" dir="' + document.documentElement.dir + '"><h2>' + tx(card.heading) + '</h2>' + glyph +
    (lettersInRegion ? '<div class="sample-grid" dir="rtl">' + lettersInRegion + '</div>' : '') +
    sampleControls(card.samples) + instructions + '</li>';
}

function qaidaGrid({ title, arabic: heading, instruction, tiles }) {
  return '<section class="qaida-drill" aria-label="' + tx(title) + '"><header class="qaida-heading">' +
    '<h2>' + tx(title) + '</h2>' + arabic(heading) + '</header><p>' + tx(instruction) + '</p>' +
    '<div class="qaida-grid" dir="rtl">' + tiles.map(tile => {
      const id = tile.verse ? readingRecordingId(...tile.verse) : tile.audio;
      const glyphs = '<span class="qaida-glyphs">' + tile.parts.map(arabic).join(' ') + '</span>';
      const caption = [tile.label ? tx(tile.label) : '', tile.reference ? '<bdi dir="ltr">' + escape(tile.reference) + '</bdi>' : '']
        .filter(Boolean).join(' · ');
      const names = tile.letterIds ? '<span class="qaida-letter-names" dir="rtl" aria-hidden="true">' +
        tile.letterIds.map(id => '<bdi>' + tx(letters.find(letter => letter.id === id).name) + '</bdi>').join(' · ') +
        '</span>' : '';
      return button(glyphs + names + '<small dir="' + document.documentElement.dir + '">' + speaker + ' ' + caption + '</small>',
        'audio', id, tile.parts.length > 1 ? 'qaida-key qaida-phrase' : 'qaida-key');
    }).join('') + '</div></section>';
}

function lessonView(lesson) {
  const isAlphabet = lesson.id === 'letters';
  const drills = qaidaPractice[lesson.id] ?? [];
  const exercises = lesson.cards.map((card, index) => {
    const audioId = card.audioKey ?? lesson.id + '-' + (index + 1);
    return { card, audioId };
  });
  const hasQuranAudio = (drills.length && !['joining', 'makharij'].includes(lesson.id)) ||
    exercises.some(({ card, audioId }) => quranSamples[audioId] || card.samples?.length);
  const grid = isAlphabet ? '<p class="practice-intro">' +
    tx('Start on the right and notice each letter’s shape and dots. Tap a letter for its name, then tap again for its short sound.') + '</p>' +
    '<div class="letter-grid" dir="rtl" role="group" aria-label="' + tx('28 Arabic letters') + '">' + lesson.cards[0].letters.map(letter =>
      button('<small>' + tx(letter.name) + '</small>' + arabic(letter.glyph), 'lesson-letter', letter.id, 'letter-key')).join('') + '</div>' :
    exercises.length ? '<ul class="practice-grid" dir="rtl" aria-label="' + tx('Practice examples') + '">' +
      exercises.map(({ card, audioId }) => practiceTile(card, audioId)).join('') + '</ul>' : '';
  const firstInUnit = lessons.find(item => item.unit === lesson.unit);
  const transition = lesson === firstInUnit ? units[lesson.unit].transition : '';
  return '<div class="lesson-nav">' + link('Learning path', 'learn', 'back-link') +
    '<span>' + tx('Lesson {number} · {title}', { number: lessons.indexOf(lesson) + 1, title: t(units[lesson.unit].title) }) + '</span></div>' +
    header(lesson.title, lesson.description) +
    (transition ? '<p class="unit-transition">' + tx(transition) + '</p>' : '') +
    '<section class="panel lesson-sheet" aria-label="' + tx('Lesson grid') + '"><div class="lesson-audio">' + audioStatus() +
    '<button type="button" class="secondary" data-action="stop-practice" disabled>' + tx('Stop audio') + '</button></div>' +
    drills.map(qaidaGrid).join('') + grid +
    (isAlphabet ? link('Open the full alphabet', 'alphabet', 'back-link') : '') +
    (hasQuranAudio ? '<p class="small audio-credit">' +
      t('Quran text from {text}. Audio examples from {audio}. Lesson guidance awaits teacher review.', {
        text: '<a href="https://tanzil.net/">Tanzil</a>',
        audio: '<a href="https://quran.foundation/">' + tx('Quran Foundation') + '</a>',
      }) + '</p>' : '') +
    (lesson.id === 'makharij' ? link('Open articulation map', 'articulation', 'back-link') : '') +
    '<div class="actions">' + lessonAdvance(lesson) + '</div></section>';
}

function readerView(lesson, surah) {
  const isIkhlas = surah.number === 112;
  const title = t(surah.name);
  const passage = surah.verses.map((verse, index) => {
    const cue = readerGuided && isIkhlas ? lesson.cards[index].body : '';
    return '<li class="verse" data-verse="' + index + '">' +
      '<button type="button" class="verse-play" data-action="play-verse" data-value="' + index +
      '" aria-label="' + tx('Play verse {number}', { number: index + 1 }) + '">' +
      '<span class="verse-number" dir="ltr" aria-hidden="true">' + speaker + ' ' + surah.number + ':' + (index + 1) + '</span>' +
      '<span class="verse-text" lang="ar" dir="rtl">' + escape(verse) + '</span></button>' +
      (cue ? '<p class="inline-cue">' + tx(cue) + '</p>' : '') + '</li>';
  }).join('');
  const viewButton = (label, value, active) =>
    '<button type="button" class="reader-toggle" data-action="reader-mode" data-value="' + value +
    '" aria-pressed="' + active + '">' + tx(label) + '</button>';
  const selector = '<label for="surah-select">' + tx('Choose a surah') + '</label><select id="surah-select">' +
    surahs.map(item => '<option value="' + item.number + '"' + (item === surah ? ' selected' : '') + '>' +
      item.number + '. ' + tx(item.name) + '</option>').join('') + '</select>';
  return '<div class="lesson-nav">' + link('Learning path', 'learn', 'back-link') +
    '<span>' + tx('Al-Fatihah and Juz Amma') + '</span></div><header class="reader-heading"><div><h1>' + tx(lesson.title) + '</h1>' +
    '<p>' + tx('{name} · Surah {number} · {count} verses', { name: title, number: surah.number, count: surah.verses.length }) + '</p></div>' +
    '<span class="reader-title-ar">' + arabic(surah.arabic) + '</span></header>' +
    '<div class="surah-picker">' + selector + '</div>' +
    '<div class="reader-tools"><div class="reader-switch" aria-label="' + tx('Reading mode') + '" role="group">' +
    viewButton('Guided practice', 'guided', readerGuided) + viewButton('Read only', 'read', !readerGuided) +
    '</div><div class="reader-sizes" aria-label="' + tx('Arabic text size') + '" role="group">' +
    ['Compact text', 'Standard text', 'Large text'].map((name, index) => '<button type="button" class="reader-toggle size-option" ' +
      'aria-label="' + tx(name) + '" aria-pressed="' + (index === readerSize) +
      '" data-action="reader-size" data-value="' + index + '">' + (currentLanguage() === 'ug' ? 'ئا' : 'A') + '</button>').join('') +
    '</div><div class="reader-listen">' +
    button(speaker + ' ' + tx('Play {name}', { name: title }), 'audio', readingRecordingId(surah.number), 'primary') +
    '<button type="button" class="secondary" data-action="stop-recitation" disabled>' + tx('Stop') + '</button></div></div>' + audioStatus() +
    (readerGuided ? '<p class="reader-tip">' + tx('Read each verse from right to left. Tap a verse to listen, then repeat it aloud.') + '</p>' : '') +
    '<section class="panel passage passage-size-' + readerSize + '" aria-label="' + tx('Surat {name} verses', { name: title }) + '">' +
    (surah.number === 1 ? '' : '<p class="basmala">' + arabic(basmala) + '</p>') + '<ol>' +
    passage + '</ol><p class="small source-note">' + t('Text from {source}. ', { source: '<a href="https://tanzil.net/">Tanzil</a>' }) +
    (isIkhlas ? t('Hafs listening sample by {reader} ({license}).', {
      reader: tx(reciter),
      license: '<a href="https://commons.wikimedia.org/wiki/File:Chapter_112,_Al-Ikhlas_(Murattal)_-_Recitation_of_the_Holy_Qur%27an.mp3">' +
        tx('CC0 recording') + '</a>',
    }) : t('Hafs listening samples by {reader}, streamed from {source}.', {
      reader: tx(streamingReciter), source: '<a href="https://quran.foundation/">' + tx('Quran Foundation') + '</a>',
    })) +
    tx(' Teacher review for this lesson is pending.') + '</p></section>' +
    (readerGuided ? '<div class="actions">' + lessonAdvance(lesson) + '</div>' : '');
}

function choices(question) {
  const options = [question.correct, ...question.distractors];
  for (let index = options.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [options[index], options[swap]] = [options[swap], options[index]];
  }
  return options;
}

function testCatalog(progress) {
  const groups = units.map((unit, index) => '<section class="unit"><div class="unit-heading">' +
    '<span class="unit-index">' + tx('Unit {number}', { number: index + 1 }) + '</span><h2>' + tx(unit.title) + '</h2></div><ul>' +
    lessons.filter(lesson => lesson.unit === index && lesson.questions?.length).map(lesson => {
      const score = progress.scores[lesson.id];
      return '<li><a class="lesson-link" href="#test/' + lesson.id + '"><span class="lesson-info"><strong>' + tx(lesson.title) +
        '</strong></span><span class="lesson-state">' + (score === undefined ? tx('Start test') : tx('Best {score}%', { score })) + '</span></a></li>';
    }).join('') + '</ul></section>').join('');
  return header('Test', 'Choose a topic to test what you know. Tests are optional.') + groups;
}

function newQuiz(lesson) {
  return { index: 0, correct: 0, options: choices(lesson.questions[0]) };
}

function quizView(lesson) {
  const { index, selected, score, options } = quiz;
  const base = '<div class="lesson-nav">' + link('All tests', 'test', 'back-link') +
    link('Review lesson', 'lesson/' + lesson.id, 'back-link') + '</div><div class="page-heading"><h1>' + tx(lesson.title) + '</h1></div>';
  if (score !== undefined) {
    const passed = score >= passScore;
    return base + '<section class="panel study quiz-result"><h2 id="card-heading" tabindex="-1">' +
      tx(passed ? 'Test passed' : 'Keep practicing') + '</h2><div class="score">' + score + '%</div><p>' +
      tx('{correct} of {total} correct. The passing score is {score}%.', {
        correct: quiz.correct, total: lesson.questions.length, score: passScore,
      }) + '</p>' +
      status() + '<div class="actions">' + button(tx('Retry quiz'), 'start-quiz', '', 'secondary') +
      link('Choose another test', 'test', 'primary') +
      '</div></section>';
  }
  const question = lesson.questions[index];
  const answered = selected !== undefined;
  const correctIndex = options.indexOf(question.correct);
  const optionButtons = options.map((option, optionIndex) => {
    const className = 'option' + (answered && optionIndex === correctIndex ? ' correct' :
      answered && optionIndex === selected ? ' incorrect' : '');
    return '<button type="button" class="' + className + '" data-action="answer" data-value="' +
      optionIndex + '"' + (answered ? ' disabled' : '') + '>' + (question.arabicOptions ? arabic(option) : tx(option)) + '</button>';
  }).join('');
  return base + '<section class="panel study quiz"><div class="study-meta"><span>' +
    tx('Question {number} of {count}', { number: index + 1, count: lesson.questions.length }) +
    '</span>' + meter(index + 1, lesson.questions.length, 'Quiz questions') + '</div>' +
    (question.arabic ? '<div class="study-glyph">' + arabic(question.arabic) + '</div>' : '') +
    '<h2 id="card-heading" tabindex="-1">' + tx(question.prompt) + '</h2><div class="options">' + optionButtons + '</div>' +
    (answered ? '<p class="feedback" id="quiz-feedback" tabindex="-1"><strong>' +
      tx(selected === correctIndex ? 'Correct.' : 'Try this pattern again after the quiz.') + '</strong> ' +
      tx(question.explanation) + '</p><div class="actions">' +
      button(tx(index + 1 === lesson.questions.length ? 'See results' : 'Next question'), 'advance', '', 'primary') + '</div>' : '') +
    '</section>';
}

function render(focus) {
  stopAudio();
  const { section, lesson, surah } = route();
  const progress = readProgress();
  const views = {
    learn: learning,
    alphabet,
    articulation,
    lesson: () => surah ? readerView(lesson, surah) : lessonView(lesson),
    test: () => lesson ? quizView(lesson) : testCatalog(progress),
  };
  if (section === 'test' && lesson) quiz ??= newQuiz(lesson);
  content.innerHTML = views[section](progress);
  const activeTab = section === 'lesson' ? (lesson.id === 'reading' ? 'lesson/reading' : 'learn') : section;
  for (const item of document.querySelectorAll('nav a')) {
    if (item.hash === '#' + activeTab) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  const canvas = content.querySelector('canvas');
  if (canvas) drawProfile(canvas);
  if (focus) {
    const target = content.querySelector(focus);
    target?.focus({ preventScroll: true });
    if (target && (target.getBoundingClientRect().top < 0 || target.getBoundingClientRect().bottom > innerHeight)) {
      target.scrollIntoView({ block: 'nearest' });
    }
  }
}

function navigate() {
  if (location.hash !== previousHash) {
    const preserveSurahFocus = document.activeElement?.id === 'surah-select' && route().surah;
    previousHash = location.hash;
    quiz = undefined;
    render();
    window.scrollTo(0, 0);
    (preserveSurahFocus ? content.querySelector('#surah-select') : content).focus({ preventScroll: true });
  }
}

function record(change) {
  if (!updateProgress(change)) storageWarning = storageMessage;
}

function playPreview(id, control, verse = -1) {
  const label = content.querySelector('.audio-status');
  if (!label) return;
  label.textContent = t('Loading audio…');
  const stop = content.querySelector('[data-action="stop-recitation"]');
  if (!stop) {
    content.querySelector('.lesson-sheet [data-listening], .vowel-forms [data-listening]')?.removeAttribute('data-listening');
    const stopPractice = content.querySelector('[data-action="stop-practice"]');
    if (stopPractice) stopPractice.disabled = false;
    const tile = control?.closest('.lesson-sheet, .vowel-forms') ? control : undefined;
    tile?.setAttribute('data-listening', '');
    playAudio(id, (message, finished) => {
      label.textContent = message;
      if (finished) {
        tile?.removeAttribute('data-listening');
        if (stopPractice) stopPractice.disabled = true;
      }
    });
    return;
  }
  stop.disabled = false;
  const highlight = index => {
    for (const row of content.querySelectorAll('[data-verse]')) {
      row.toggleAttribute('data-listening', Number(row.dataset.verse) === index);
    }
  };
  highlight(verse);
  playAudio(id, (message, finished) => {
    label.textContent = message;
    if (finished) {
      stop.disabled = true;
      highlight(-1);
    }
  }, id === 'reading-full' ? time => highlight(verseStarts.findLastIndex(start => start <= time)) : undefined);
}

function playLetter(id, control) {
  const playSound = lettersDueForSound.delete(id);
  if (!playSound) lettersDueForSound.add(id);
  playPreview((playSound ? 'letter-' : 'name-') + id, control);
}

content.addEventListener('change', event => {
  if (event.target.id !== 'surah-select') return;
  const number = Number(event.target.value);
  location.hash = number === 112 ? 'lesson/reading' : 'lesson/reading/' + number;
});

content.addEventListener('click', event => {
  const target = event.target.closest('button[data-action]');
  if (!target) return;
  const { action, value } = target.dataset;
  const { lesson, surah } = route();
  switch (action) {
    case 'letter':
    case 'letter-feature': {
      if (letterId !== value) {
        letterId = value;
        render('[data-action="letter"][data-value="' + value + '"]');
      }
      playLetter(value);
      break;
    }
    case 'lesson-letter':
      playLetter(value, target);
      break;
    case 'letter-step': {
      const position = letters.findIndex(letter => letter.id === value);
      const direction = position < letters.findIndex(letter => letter.id === letterId) ? -1 : 1;
      letterId = value;
      const nextLetter = letters[position + direction];
      render(nextLetter ? '[data-action="letter-step"][data-value="' + nextLetter.id + '"]' : '.letter-feature');
      playPreview('letter-' + value);
      break;
    }
    case 'letter-form':
      letterForm = value;
      render('[data-action="letter-form"][data-value="' + value + '"]');
      break;
    case 'open-letter':
      letterId = value;
      location.hash = 'alphabet';
      break;
    case 'region':
      regionId = value;
      render('.' + target.className + '[data-value="' + value + '"]');
      break;
    case 'practice':
      record(progress => ({
        ...progress,
        letters: progress.letters.includes(value) ? progress.letters.filter(id => id !== value) : [...progress.letters, value],
      }));
      render('[data-action="practice"]');
      break;
    case 'audio':
      playPreview(value, target);
      break;
    case 'reader-mode':
      readerGuided = value === 'guided';
      render('[data-action="reader-mode"][data-value="' + value + '"]');
      break;
    case 'reader-size':
      readerSize = Number(value);
      render('[data-action="reader-size"][data-value="' + value + '"]');
      break;
    case 'play-verse':
      playPreview(readingRecordingId(surah.number, Number(value) + 1), target, Number(value));
      break;
    case 'stop-recitation':
    case 'stop-practice': {
      const playing = content.querySelector('[data-listening]');
      stopAudio();
      playing?.removeAttribute('data-listening');
      content.querySelector('.audio-status').textContent = t('Playback stopped.');
      target.disabled = true;
      (action === 'stop-practice' ? playing : content.querySelector('.reader-listen [data-action="audio"]'))?.focus();
      break;
    }
    case 'finish-lesson': {
      record(progress => completed(progress, lesson.id) ? progress : ({
        ...progress, studied: [...progress.studied, lesson.id],
      }));
      const next = lessons[lessons.indexOf(lesson) + 1];
      location.hash = next ? 'lesson/' + next.id : 'learn';
      break;
    }
    case 'start-quiz':
      quiz = newQuiz(lesson);
      render('#card-heading');
      break;
    case 'answer':
      if (quiz.selected !== undefined) break;
      quiz.selected = Number(value);
      if (quiz.options[quiz.selected] === lesson.questions[quiz.index].correct) quiz.correct++;
      render('#quiz-feedback');
      break;
    case 'advance':
      if (quiz.index + 1 === lesson.questions.length) {
        quiz.score = Math.round(100 * quiz.correct / lesson.questions.length);
        record(progress => ({
          ...progress, scores: { ...progress.scores, [lesson.id]: Math.max(quiz.score, progress.scores[lesson.id] ?? 0) },
        }));
      } else {
        quiz.index++;
        quiz.selected = undefined;
        quiz.options = choices(lesson.questions[quiz.index]);
      }
      render('#card-heading');
      break;
  }
});

document.querySelector('#skip').addEventListener('click', event => {
  event.preventDefault();
  content.focus();
});
window.addEventListener('hashchange', navigate);
window.addEventListener('storage', event => {
  if ((event.key === storageKey || event.key === null) && route().section === 'learn') render();
});
languageSelect.addEventListener('change', () => {
  setLanguage(languageSelect.value);
  renderLanguage();
  render();
});
renderLanguage();
render();
previousHash = location.hash;
