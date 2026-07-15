const root = document.documentElement;
const readingBar = document.getElementById('reading-progress');
const updateReadingProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  readingBar.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + '%';
};
window.addEventListener('scroll', updateReadingProgress, { passive: true });
updateReadingProgress();

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('is-visible'); });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach((item) => revealObserver.observe(item));

document.querySelectorAll('[data-visual]').forEach((visual) => {
  const buttons = [...visual.querySelectorAll('.visual-step')];
  const nodes = [...visual.querySelectorAll('.pipeline-node')];
  const statusLabel = visual.querySelector('.visual-status span');
  const statusText = visual.querySelector('.visual-status p');
  buttons.forEach((button) => button.addEventListener('click', () => {
    const index = Number(button.dataset.step);
    buttons.forEach((item, i) => item.classList.toggle('is-active', i === index));
    nodes.forEach((item, i) => item.classList.toggle('is-active', i === Math.min(index, nodes.length - 1)));
    statusLabel.textContent = 'Step ' + (index + 1);
    statusText.textContent = button.textContent.replace(/^\d+/, '').trim();
  }));
});

const storageKey = 'paper-progress:' + window.PAPER_META.slug;
const sectionButtons = [...document.querySelectorAll('[data-complete]')];
let completed = new Set();
try { completed = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); } catch (_) {}
const updateCompletion = () => {
  sectionButtons.forEach((button) => {
    const done = completed.has(button.dataset.complete);
    button.classList.toggle('is-complete', done);
    button.textContent = done ? '✓ Section complete' : (button.dataset.complete === 'quiz' ? 'Mark lesson complete' : 'Mark section complete');
  });
  const percent = Math.round((completed.size / sectionButtons.length) * 100);
  document.getElementById('completion-label').textContent = percent + '%';
  document.getElementById('completion-bar').style.width = percent + '%';
  localStorage.setItem(storageKey, JSON.stringify([...completed]));
};
sectionButtons.forEach((button) => button.addEventListener('click', () => {
  const section = button.dataset.complete;
  completed.has(section) ? completed.delete(section) : completed.add(section);
  updateCompletion();
}));
updateCompletion();

const graded = new Map();
document.querySelectorAll('.quiz-card').forEach((card, index) => {
  card.querySelector('.check-answer').addEventListener('click', () => {
    const selected = card.querySelector('input:checked');
    const feedback = card.querySelector('.quiz-feedback');
    if (!selected) {
      feedback.textContent = 'Choose an answer first.';
      feedback.className = 'quiz-feedback is-wrong';
      return;
    }
    const correct = Number(selected.value) === Number(card.dataset.correct);
    graded.set(index, correct);
    feedback.textContent = (correct ? 'Correct. ' : 'Not quite. ') + card.dataset.explanation;
    feedback.className = 'quiz-feedback ' + (correct ? 'is-correct' : 'is-wrong');
    const score = [...graded.values()].filter(Boolean).length;
    document.getElementById('quiz-score').textContent = score + ' / ' + document.querySelectorAll('.quiz-card').length;
  });
});

document.getElementById('download-notes').addEventListener('click', () => {
  const text = window.PAPER_META.shortTitle + ' — memory notes\n\n' + window.PAPER_META.memoryHooks.map((item, i) => (i + 1) + '. ' + item).join('\n');
  const blob = new Blob([text], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = window.PAPER_META.slug + '-memory-notes.txt';
  link.click();
  URL.revokeObjectURL(link.href);
});
