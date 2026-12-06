// FocusFlow – kleine, barrierefreie Helfer (keine externen Bibliotheken)
document.addEventListener('DOMContentLoaded', () => {

  // 1) Timer-Animation pausierbar (WCAG 2.2.2) und reduzierte Bewegung respektieren
  const demo = document.querySelector('[data-timer-demo]');
  if (demo) {
    const btn = demo.querySelector('button');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const setPaused = (paused) => {
      demo.classList.toggle('paused', paused);
      btn.textContent = paused ? 'Animation abspielen' : 'Animation pausieren';
    };
    setPaused(reduce);
    btn.addEventListener('click', () => setPaused(!demo.classList.contains('paused')));
  }

  // 2) Gemockter Download der Free-Version
  document.querySelectorAll('[data-mock-download]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const status = document.getElementById(btn.dataset.mockDownload);
      status.textContent = 'Demonstration: An dieser Stelle würde der Download von FocusFlow Free starten. Es wird keine Datei übertragen.';
    });
  });

  // 3) Thema im Kontaktformular über URL vorauswählen (z. B. kontakt.html?thema=barriere)
  const topic = new URLSearchParams(location.search).get('thema');
  const topicSelect = document.getElementById('thema');
  if (topic && topicSelect && topicSelect.querySelector(`option[value="${CSS.escape(topic)}"]`)) {
    topicSelect.value = topic;
  }

  // 4) Formularprüfung mit Fehlerzusammenfassung, die automatisch fokussiert wird
  document.querySelectorAll('form[data-validate]').forEach((form) => {
    form.setAttribute('novalidate', '');
    const summary = form.querySelector('.error-summary');
    const status = form.querySelector('.status');

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      status.textContent = '';
      const errors = [];

      form.querySelectorAll('[data-error]').forEach((field) => {
        const msg = document.getElementById(field.id + '-error');
        let text = '';
        if (field.type === 'checkbox') {
          if (!field.checked) text = field.dataset.error;
        } else if (field.value.trim() === '') {
          text = field.dataset.error;
        } else if (!field.checkValidity()) {
          text = field.dataset.errorFormat || field.dataset.error;
        }
        msg.textContent = text;
        if (text) {
          field.setAttribute('aria-invalid', 'true');
          errors.push({ field, text });
        } else {
          field.removeAttribute('aria-invalid');
        }
      });

      if (errors.length) {
        const count = errors.length === 1 ? '1 Fehler' : `${errors.length} Fehler`;
        summary.innerHTML = `<h3 id="${form.id}-fehler">Bitte korrigieren Sie ${count}:</h3><ul></ul>`;
        const list = summary.querySelector('ul');
        errors.forEach(({ field, text }) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = '#' + field.id;
          a.textContent = text;
          a.addEventListener('click', (e) => { e.preventDefault(); field.focus(); });
          li.appendChild(a);
          list.appendChild(li);
        });
        summary.hidden = false;
        summary.focus();
        return;
      }

      summary.hidden = true;
      summary.innerHTML = '';
      status.textContent = form.dataset.success;
      form.reset();
    });
  });
});
