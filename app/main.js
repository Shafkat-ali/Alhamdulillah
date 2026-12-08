import { letters, regions } from './letters.js';
import { basmala } from './quran-text.js';
import { lessons, units } from './curriculum.js';
import { audioLabel, playAudio, stopAudio, recordings, reciter, verseStarts } from './audio.js';
import { drawProfile } from './diagram.js';
import { readProgress, updateProgress, completed, passScore, storageKey } from './progress.js';

const content = document.querySelector('main');
const storageMessage = 'This browser could not save changes. Progress will last only until you leave or reload.';
let letterId = letters[0].id;
let letterForm = 'Isolated';
let regionId = regions[0].id;
let step = 0;
let readerSize = 1;
let readerGuided = true;
let quiz;
let storageWarning = '';
let previousHash = '';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const arabic = value => '<bdi class="arabic" lang="ar" dir="rtl">' + escape(value) + '</bdi>';
const speaker = '<span aria-hidden="true" class="speaker">▶</span>';
const audioStatus = () => '<p class="audio-status" role="status" aria-live="polite"></p>';
const button = (label, action, value = '', style = '') =>
  '<button type="button" class="' + style + '" data-action="' + action + '" data-value="' + escape(value) + '">' + label + '</button>';
const link = (label, target, style = '') =>
  '<a class="' + style + '" href="#' + target + '">' + label + '</a>';
const status = () => '<p class="status" role="status" aria-live="polite">' + escape(storageWarning) + '</p>';

function route() {
  const [, section = 'learn', id] = location.hash.match(/^#([^/]+)(?:\/([^/]+))?$/) ?? [];
  const lesson = section === 'lesson' ? lessons.find(item => item.id === id) : undefined;
  return { section: lesson ? 'lesson' : ['learn', 'alphabet', 'articulation', 'progress'].includes(section) ? section : 'learn', lesson };
}

function header(title, description) {
  return '<div class="page-heading"><h1>' + title + '</h1><p>' + description + '</p></div>';
}

function meter(value, total, label) {
  return '<progress max="' + total + '" value="' + value + '" aria-label="' + label + '"></progress>';
}

function learning(progress) {
  const total = lessons.filter(lesson => completed(progress, lesson.id)).length;
  const next = lessons.find(lesson => !completed(progress, lesson.id));
  const roadmap = units.map((unit, index) => {
    const cards = lessons.filter(lesson => lesson.unit === index).map(lesson => {
      const done = completed(progress, lesson.id);
      const state = done ? 'Completed' : lesson.id === next?.id ? 'Up next' : '';
      return '<li><a class="lesson-link" href="#lesson/' + lesson.id + '"><span class="lesson-icon">' + arabic(lesson.icon) +
        '</span><span class="lesson-info"><strong>' + lesson.title + '</strong><span>' + lesson.description + '</span></span>' +
        (state ? '<span class="lesson-state">' + state + '</span>' : '') + '</a></li>';
    }).join('');
    return '<section class="unit"><div class="unit-heading"><span class="unit-index">Unit ' + (index + 1) +
      '</span><h2>' + unit.title + '</h2><p>' + unit.description + '</p></div><ul>' + cards + '</ul></section>';
  }).join('');
  return '<section class="hero"><div class="hero-copy"><h1>Learn to read<br>Quranic Arabic.</h1>' +
    '<p>Start with your first letter. Build up to reading words and verses at your own pace.</p>' +
    link(next ? total || Object.keys(progress.scores).length ? 'Continue learning' : 'Start learning' : 'Review the alphabet',
      'lesson/' + (next?.id ?? 'letters'), 'primary hero-cta') +
    link('Explore the alphabet', 'alphabet', 'hero-link') +
    '</div><div class="hero-art" aria-hidden="true"><div class="hero-inscription">' + arabic('الحمد لله') +
    '<span>Alhamdulillah</span></div></div></section>' +
    '<div class="course-head"><div><h2>Learning path</h2><p>Follow the lessons in order or review any topic.</p></div>' +
    '<div class="course-meter"><span>' + total + ' of ' + lessons.length + ' lessons complete</span>' +
    meter(total, lessons.length, 'Course progress') + '</div></div>' + roadmap;
}

function audioControl(id, preview) {
  const label = audioLabel(id, preview);
  if (!label) return '';
  const note = recordings[id] ? '' :
    '<small>Synthetic audio (unverified). Browser speech cannot teach Quranic pronunciation.</small>';
  return '<div class="audio">' + button(speaker + ' ' + label, 'audio', id, 'secondary') + note + '</div>';
}

function letterForms(letter) {
  const beginning = letter.glyph + (letter.joinsNext ? 'ـ' : '');
  return { Isolated: letter.glyph, Beginning: beginning, Middle: 'ـ' + beginning, Final: 'ـ' + letter.glyph };
}

function letterDetail(letter, progress) {
  const learned = progress.letters.includes(letter.id);
  const position = letters.indexOf(letter);
  const shapes = (className, rows) => '<dl class="forms ' + className + '">' + rows.map(([label, glyph]) =>
    '<div><dt>' + label + '</dt><dd>' + arabic(glyph) + '</dd></div>').join('') + '</dl>';
  const vowels = letter.id === 'alif' ? ['أَ', 'إِ', 'أُ', 'أْ'] :
    ['َ', 'ِ', 'ُ', 'ْ'].map(mark => letter.glyph + mark);
  return '<section class="panel letter-detail" aria-label="Letter details"><div class="letter-focus">' +
    '<button type="button" class="letter-feature" data-action="audio" data-value="letter-' +
    letter.id + '" aria-label="Play the sound for ' + letter.name + '">' + arabic(letter.glyph) + speaker +
    '</button><div class="letter-copy"><h2>' + letter.name + '</h2><div class="letter-listen">' +
    button(speaker + ' Hear sound', 'audio', 'letter-' + letter.id, 'primary') +
    button(speaker + ' Hear name', 'audio', 'name-' + letter.id, 'secondary') +
    '</div></div></div><p>' + letter.cue + '</p>' +
    '<h3>Letter shapes</h3>' + shapes('joining-forms', Object.entries(letterForms(letter))) +
    '<h3>' + (letter.id === 'alif' ? 'Hamzah on Alif' : 'With reading marks') + '</h3>' +
    shapes('vowel-forms', ['Fathah', 'Kasrah', 'Dammah', 'Sukoon'].map((name, index) => [name, vowels[index]])) +
    (letter.joinsNext ? '' : '<p class="small">Notice the break after this letter, even in the middle of a word.</p>') +
    '<div class="letter-controls">' +
    (position > 0 ? button('Previous', 'letter-step', letters[position - 1].id, 'secondary') : '<button type="button" class="secondary" disabled>Previous</button>') +
    button(learned ? '✓ Practiced · Undo' : 'Mark as practiced', 'practice', letter.id, learned ? 'secondary' : 'primary') +
    (position < letters.length - 1 ? button('Next letter', 'letter-step', letters[position + 1].id, 'secondary') :
      '<button type="button" class="secondary" disabled>Next letter</button>') +
    '</div>' + status() + '</section>';
}

function alphabet(progress) {
  const selected = letters.find(letter => letter.id === letterId);
  const grid = letters.map(letter => '<button type="button" class="letter-key" data-action="letter" data-value="' +
    letter.id + '" aria-pressed="' + (letter === selected) + '" aria-label="Play ' + letter.name +
    (progress.letters.includes(letter.id) ? ', practiced' : '') + '"><small>' + letter.name + '</small>' +
    arabic(letterForms(letter)[letterForm]) +
    (progress.letters.includes(letter.id) ? '<span class="practice-check" aria-hidden="true">✓</span>' : '') + '</button>').join('');
  const practiced = letters.filter(letter => progress.letters.includes(letter.id)).length;
  return header('Arabic alphabet', 'Start at the top right. Tap any square to highlight it and hear the letter.') +
    '<div class="alphabet-workspace"><section class="panel letter-chart" aria-labelledby="chart-title">' +
    '<div class="chart-heading"><h2 id="chart-title">Listen to the letters</h2><span>' + practiced + ' of 28 practiced</span></div>' +
    '<div class="form-picker" role="group" aria-label="Letter position">' +
    Object.keys(letterForms(selected)).map(form => '<button type="button" class="reader-toggle" data-action="letter-form" ' +
      'data-value="' + form + '" aria-pressed="' + (letterForm === form) + '">' + form + '</button>').join('') + '</div>' +
    '<section class="letter-grid" dir="rtl" aria-label="28 Arabic letters">' + grid + '</section>' +
    audioStatus() + '</section>' + letterDetail(selected, progress) + '</div>' +
    '<p class="small audio-credit">Letter recordings by Ruaa GHAREEB, via <a href="https://amalkit.com/arabic-alphabet">AmalKit</a> ' +
    'and <a href="https://commons.wikimedia.org/wiki/Special:ListFiles/Ruaa_GHAREEB">Wikimedia Commons</a>. ' +
    '<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Use a teacher for Quranic pronunciation.</p>';
}

function articulation() {
  const region = regions.find(item => item.id === regionId);
  const keys = (variant) => regions.map((item, index) =>
    '<button class="' + variant + '" type="button" data-action="region" data-value="' + item.id + '" aria-pressed="' +
    (item === region) + '"' + (variant === 'hotspot' ? ' style="--x:' + item.x + '%;--y:' + item.y +
      '%" aria-label="' + item.title + '"' : '') + '><span aria-hidden="true">' + (index + 1) + '</span>' +
    (variant === 'hotspot' ? '' : ' ' + item.title) + '</button>').join('');
  const targets = letters.filter(letter => region.ids ? region.ids.includes(letter.id) : letter.region === regionId);
  return header('Articulation map', 'Explore the mouth, tongue, nose, and throat to see where Arabic sounds begin.') +
    '<section class="panel map"><div><div class="diagram"><canvas width="720" height="480" role="img" aria-label="Schematic side profile of the speech organs"></canvas>' +
    keys('hotspot') + '</div><p class="small diagram-note">Schematic guide to broad articulation regions</p></div><div class="map-copy">' +
    '<div class="region-list" aria-label="Articulation regions">' + keys('region-key') + '</div><div aria-live="polite">' +
    '<h2>' + region.title + '</h2><p>' + region.description + '</p></div><div class="region-letters">' +
    targets.map(letter => button(arabic(letter.glyph) + '<span>' + letter.name + '</span>', 'open-letter', letter.id, 'secondary')).join('') +
    '</div></div></section>';
}

function results(progress) {
  const total = lessons.filter(lesson => completed(progress, lesson.id)).length;
  const practiced = letters.filter(letter => progress.letters.includes(letter.id)).length;
  const achievement = (title, description, earned) => '<li><span class="badge" aria-hidden="true">' +
    (earned ? '✦' : '◇') + '</span><div><strong>' + title + '</strong><p>' + description +
    '</p></div><span class="lesson-state">' + (earned ? 'Earned' : 'In progress') + '</span></li>';
  return header('Your progress', 'Keep track of your best quiz scores and the letters you have practiced.') +
    '<div class="stats"><div class="panel"><strong>' + total + ' / ' + lessons.length + '</strong><p>Lessons completed</p>' +
    meter(total, lessons.length, 'Lessons completed') + '</div><div class="panel"><strong>' + practiced + ' / 28' +
    '</strong><p>Letters practiced</p>' + meter(practiced, 28, 'Letters practiced') + '</div></div>' +
    '<section class="panel summary"><h2>Achievements</h2><ul>' +
    achievement('First steps', 'Complete your first lesson quiz.', total > 0) +
    achievement('Alphabet explorer', 'Mark all 28 letters as practiced.', practiced === 28) +
    achievement('Steady reader', 'Complete every lesson quiz.', total === lessons.length) +
    '</ul></section><section class="panel summary"><h2>Best quiz scores</h2><ul>' +
    lessons.map(lesson => '<li>' + link(lesson.title, 'lesson/' + lesson.id) + '<span class="lesson-state">' +
      (Object.hasOwn(progress.scores, lesson.id) ? progress.scores[lesson.id] + '%' : 'No attempts') + '</span></li>').join('') +
    '</ul></section>' + status();
}

function lessonAudio(lesson, card) {
  return audioControl(lesson.id + '-' + (step + 1), card.speech);
}

function lessonView(lesson) {
  if (lesson.id === 'reading') return readerView(lesson);
  const card = lesson.cards[step];
  const last = step === lesson.cards.length - 1;
  const audioId = lesson.id + '-' + (step + 1);
  const glyphs = card.letters?.map(letter => button(arabic(letter.glyph) + '<span>' + letter.name + '</span>' + speaker,
    'audio', 'letter-' + letter.id, 'secondary')).join('');
  const glyph = audioLabel(audioId, card.speech) ?
    button(arabic(card.arabic) + speaker, 'audio', audioId, 'study-glyph playable-glyph') :
    '<div class="study-glyph">' + arabic(card.arabic) + '</div>';
  return '<div class="lesson-nav">' + link('Learning path', 'learn', 'back-link') +
    '<span>Unit ' + (lesson.unit + 1) + ' · ' + units[lesson.unit].title + '</span></div>' +
    '<div class="page-heading"><h1>' + lesson.title + '</h1><p>' + lesson.description + '</p></div>' +
    '<section class="panel study"><div class="study-meta"><span>Card ' + (step + 1) + ' of ' + lesson.cards.length +
    '</span>' + meter(step + 1, lesson.cards.length, 'Lesson cards') + '</div>' +
    (glyphs ? '<div class="study-letters" dir="rtl">' + glyphs + '</div>' : glyph) +
    '<h2 id="card-heading" tabindex="-1">' + card.heading + '</h2><p>' + card.body + '</p>' +
    lessonAudio(lesson, card) + audioStatus() +
    (glyphs ? link('Open the full alphabet', 'alphabet', 'back-link') : '') +
    (lesson.id === 'makharij' ? link('Open articulation map', 'articulation', 'back-link') : '') +
    '<div class="actions">' + (step ? button('Previous card', 'previous', '', 'secondary') : '') +
    button(last ? 'Take the quiz' : 'Next card', last ? 'start-quiz' : 'next', '', 'primary') + '</div></section>';
}

function readerView(lesson) {
  const last = step === lesson.cards.length - 1;
  const card = lesson.cards[step];
  const passage = lesson.cards.map((verse, index) => {
    const active = readerGuided && index === step;
    return '<li class="verse' + (active ? ' verse-current' : '') + '" data-verse="' + index + '">' +
      '<button type="button" class="verse-play" data-action="play-verse" data-value="' + index +
      '" aria-label="Play verse ' + (index + 1) + '">' +
      '<span class="verse-number" aria-hidden="true">' + speaker + ' 112:' + (index + 1) + '</span>' +
      '<span class="verse-text" lang="ar" dir="rtl">' + escape(verse.arabic) + '</span></button>' +
      (active ? '<p class="inline-cue">' + escape(verse.body) + '</p>' : '') + '</li>';
  }).join('');
  const viewButton = (label, value, active) =>
    '<button type="button" class="reader-toggle" data-action="reader-mode" data-value="' + value +
    '" aria-pressed="' + active + '">' + label + '</button>';
  return '<div class="lesson-nav">' + link('Learning path', 'learn', 'back-link') +
    '<span>Quran reading practice</span></div><header class="reader-heading"><div><h1>' + lesson.title + '</h1><p>Surah 112 · 4 verses</p></div>' +
    '<span class="reader-title-ar">' + arabic('سُورَةُ الإِخْلَاصِ') + '</span></header>' +
    '<div class="reader-tools"><div class="reader-switch" aria-label="Reading mode" role="group">' +
    viewButton('Guided practice', 'guided', readerGuided) + viewButton('Read only', 'read', !readerGuided) +
    '</div><div class="reader-sizes" aria-label="Arabic text size" role="group">' +
    ['Compact', 'Standard', 'Large'].map((name, index) => '<button type="button" class="reader-toggle size-option" ' +
      'aria-label="' + name + ' text" aria-pressed="' + (index === readerSize) +
      '" data-action="reader-size" data-value="' + index + '">A</button>').join('') +
    '</div><div class="reader-listen">' +
    button(speaker + ' Play Al-Ikhlas', 'audio', 'reading-full', 'primary') +
    '<button type="button" class="secondary" data-action="stop-recitation" disabled>Stop</button></div></div>' + audioStatus() +
    '<div class="reader-layout' + (readerGuided ? '' : ' reader-only') + '">' +
    '<section class="panel passage passage-size-' + readerSize + '" aria-label="Surat Al-Ikhlas verses">' +
    '<p class="basmala">' + arabic(basmala) + '</p><ol>' +
    passage + '</ol><p class="small source-note">Text from <a href="https://tanzil.net/">Tanzil</a>. ' +
    'Hafs listening sample by ' + reciter + ' (<a href="https://commons.wikimedia.org/wiki/File:Chapter_112,_Al-Ikhlas_(Murattal)_-_Recitation_of_the_Holy_Qur%27an.mp3">CC0 recording</a>). ' +
    'Teacher review for this lesson is pending.</p></section>' +
    (readerGuided ? '<aside class="panel reading-guide"><span class="guide-step">Verse ' + (step + 1) + ' of ' + lesson.cards.length +
      '</span><h2 id="card-heading" tabindex="-1">' + card.heading + '</h2><p>' + card.body + '</p>' +
      '<div class="actions">' + (step ? button('Previous card', 'previous', '', 'secondary') : '') +
      button(last ? 'Take the quiz' : 'Next card', last ? 'start-quiz' : 'next', '', 'primary') + '</div></aside>' : '') +
    '</div>';
}

function choices(question) {
  const options = [question.correct, ...question.distractors];
  for (let index = options.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [options[index], options[swap]] = [options[swap], options[index]];
  }
  return options;
}

function quizView(lesson) {
  const { index, selected, score, options } = quiz;
  const base = '<div class="lesson-nav">' + button('Back to lesson', 'study', '', 'secondary') +
    '<span>Practice quiz</span></div><div class="page-heading"><h1>' + lesson.title + '</h1></div>';
  if (score !== undefined) {
    const passed = score >= passScore;
    const next = lessons[lessons.indexOf(lesson) + 1];
    return base + '<section class="panel study quiz-result"><h2 id="card-heading" tabindex="-1">' +
      (passed ? 'Lesson complete' : 'Keep practicing') + '</h2><div class="score">' + score + '%</div><p>' +
      quiz.correct + ' of ' + lesson.questions.length + ' correct. Complete this lesson with ' + passScore + '% or higher.</p>' +
      status() + '<div class="actions">' + button('Retry quiz', 'start-quiz', '', 'secondary') +
      (passed && next ? link('Next lesson', 'lesson/' + next.id, 'primary') : link('View progress', 'progress', 'primary')) +
      '</div></section>';
  }
  const question = lesson.questions[index];
  const answered = selected !== undefined;
  const correctIndex = options.indexOf(question.correct);
  const optionButtons = options.map((option, optionIndex) => {
    const className = 'option' + (answered && optionIndex === correctIndex ? ' correct' :
      answered && optionIndex === selected ? ' incorrect' : '');
    return '<button type="button" class="' + className + '" data-action="answer" data-value="' +
      optionIndex + '"' + (answered ? ' disabled' : '') + '>' + (question.arabicOptions ? arabic(option) : escape(option)) + '</button>';
  }).join('');
  return base + '<section class="panel study quiz"><div class="study-meta"><span>Question ' + (index + 1) + ' of ' +
    lesson.questions.length + '</span>' + meter(index + 1, lesson.questions.length, 'Quiz questions') + '</div>' +
    (question.arabic ? '<div class="study-glyph">' + arabic(question.arabic) + '</div>' : '') +
    '<h2 id="card-heading" tabindex="-1">' + question.prompt + '</h2><div class="options">' + optionButtons + '</div>' +
    (answered ? '<p class="feedback" id="quiz-feedback" tabindex="-1"><strong>' +
      (selected === correctIndex ? 'Correct.' : 'Try this pattern again after the quiz.') + '</strong> ' +
      escape(question.explanation) + '</p><div class="actions">' +
      button(index + 1 === lesson.questions.length ? 'See results' : 'Next question', 'advance', '', 'primary') + '</div>' : '') +
    '</section>';
}

function render(focus) {
  stopAudio();
  const { section, lesson } = route();
  const progress = readProgress();
  const views = { learn: learning, alphabet, articulation, progress: results };
  content.innerHTML = lesson ? quiz ? quizView(lesson) : lessonView(lesson) : views[section](progress);
  for (const item of document.querySelectorAll('nav a')) {
    if (item.hash === '#' + (lesson?.id === 'reading' ? 'lesson/reading' : lesson ? 'learn' : section)) item.setAttribute('aria-current', 'page');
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
    previousHash = location.hash;
    quiz = undefined;
    step = 0;
    render();
    window.scrollTo(0, 0);
    content.focus({ preventScroll: true });
  }
}

function record(change) {
  if (!updateProgress(change)) storageWarning = storageMessage;
}

function playPreview(id, lesson) {
  const preview = id.startsWith('letter-') ?
    letters.find(letter => letter.id === id.slice(7))?.speech : lesson?.cards[step].speech;
  const label = content.querySelector('.audio-status');
  if (!label) return;
  label.textContent = 'Loading audio…';
  const stop = content.querySelector('[data-action="stop-recitation"]');
  if (!stop) {
    playAudio(id, preview, message => { label.textContent = message; });
    return;
  }
  stop.disabled = false;
  const highlight = index => {
    for (const row of content.querySelectorAll('[data-verse]')) {
      row.toggleAttribute('data-listening', Number(row.dataset.verse) === index);
    }
  };
  const wholeChapter = id === 'reading-full';
  highlight(wholeChapter ? -1 : Number(id.slice('reading-'.length)) - 1);
  playAudio(id, preview, message => {
    label.textContent = message;
    if (message === 'Recording finished.' || message === 'This recording could not be played.') {
      stop.disabled = true;
      highlight(-1);
    }
  }, wholeChapter ? time => highlight(verseStarts.findLastIndex(start => start <= time)) : undefined);
}

content.addEventListener('click', event => {
  const target = event.target.closest('button[data-action]');
  if (!target) return;
  const { action, value } = target.dataset;
  const { lesson } = route();
  switch (action) {
    case 'letter':
      letterId = value;
      if (target.getAttribute('aria-pressed') !== 'true') {
        render('[data-action="letter"][data-value="' + value + '"]');
      }
      playPreview('letter-' + value);
      break;
    case 'letter-step': {
      letterId = value;
      const direction = target.textContent === 'Previous' ? -1 : 1;
      const nextLetter = letters[letters.findIndex(letter => letter.id === value) + direction];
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
      playPreview(value, lesson);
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
      step = Number(value);
      render('[data-action="play-verse"][data-value="' + value + '"]');
      playPreview('reading-' + (step + 1), lesson);
      break;
    case 'stop-recitation':
      stopAudio();
      content.querySelector('[data-listening]')?.removeAttribute('data-listening');
      content.querySelector('.audio-status').textContent = 'Playback stopped.';
      target.disabled = true;
      content.querySelector('[data-value="reading-full"]').focus();
      break;
    case 'previous':
    case 'next':
      step += action === 'next' ? 1 : -1;
      render('#card-heading');
      break;
    case 'study':
      quiz = undefined;
      render('#card-heading');
      break;
    case 'start-quiz':
      quiz = { index: 0, correct: 0, options: choices(lesson.questions[0]) };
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
document.querySelector('.main-nav a[href="#lesson/reading"]').addEventListener('click', () => {
  if (route().lesson?.id === 'reading' && quiz) {
    quiz = undefined;
    render();
    content.focus();
    window.scrollTo(0, 0);
  }
});
window.addEventListener('hashchange', navigate);
window.addEventListener('storage', event => {
  if ((event.key === storageKey || event.key === null) && ['learn', 'progress'].includes(route().section)) render();
});
render();
previousHash = location.hash;
