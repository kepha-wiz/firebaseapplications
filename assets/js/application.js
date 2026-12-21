/* =========================================================
   USFC NAMUGONGO ADMISSIONS
   Frontend-to-Google Apps Script Integration
   ========================================================= */

const CONFIG = {
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxr7unO77Nj0nHpUp24ZJMe75iiLjQ64mXNnDJdd8kIIOsfbduHo7XBwdKRSDYXBg1-/exec",
  MAX_FILE_MB: 8,
  MAX_TOTAL_MB: 18,
  SUBMISSION_TIMEOUT: 180000
};

const form = document.getElementById('application-form');

const steps = [
  ...document.querySelectorAll('.form-step')
];

const prev = document.getElementById('prev-btn');
const next = document.getElementById('next-btn');
const submit = document.getElementById('submit-btn');

let current = 0;


/* =========================================================
   PROGRAMME SELECTION
   ========================================================= */

const q = new URLSearchParams(location.search).get('programme');

const pmap = {
  sabbatical: 'Sabbatical Programme',
  formators: 'Formation of Formators',
  theology: 'Theology',
  short: 'Short Course'
};

if (q && pmap[q]) {
  document.getElementById('programme').value = pmap[q];
}


function val(name) {
  return form.elements[name]?.value || '';
}


function setHidden(id, hide) {
  document.getElementById(id)?.classList.toggle('hidden', hide);
}


/* =========================================================
   DYNAMIC PROGRAMME FIELDS
   ========================================================= */

function updateProgramme() {
  const p = val('programme');

  const s = p === 'Sabbatical Programme';
  const f = p === 'Formation of Formators';
  const t = p === 'Theology';
  const c = p === 'Short Course';

  setHidden('duration-wrap', !s);
  setHidden('course-wrap', !c);
  setHidden('formator-education', !f);
  setHidden('education-fields', s);
  setHidden('ministry-questions', c);

  document.getElementById('programme-questions').innerHTML = c
    ? `
      <div class="form-hint">
        Short Course applicants should provide the course name above.
        The ministry and spiritual profile section is not required
        for this programme.
      </div>
    `
    : `
      <div class="field-grid">

        <label class="full">
          Ministry or life experience – describe your ministry,
          work or service in the Church, highlighting three
          experiences that have shaped your vocation or life. *

          <textarea
            name="lifeExperience"
            rows="4"
            ${s || f || t ? 'required' : ''}
          ></textarea>
        </label>

        <label class="full">
          Motivation – what personal, pastoral, spiritual,
          academic or psychological needs have led you to
          seek this programme? *

          <textarea name="motivation" rows="4" required></textarea>
        </label>

        <label>
          Personal goal 1 *
          <textarea name="goal1" rows="2" required></textarea>
        </label>

        <label>
          Personal goal 2 *
          <textarea name="goal2" rows="2" required></textarea>
        </label>

        <label class="full">
          Personal goal 3 *
          <textarea name="goal3" rows="2" required></textarea>
        </label>

        <label class="full">
          Personal gifts – what gifts, talents, skills or
          experiences would you contribute to the Centre community? *

          <textarea name="personalGifts" rows="3" required></textarea>
        </label>

        ${
          s || f
            ? `
              <label class="full">
                Previous formation and accompaniment –
                spiritual direction, counselling, inner healing,
                retreats or psychological accompaniment

                <textarea name="previousFormation" rows="3"></textarea>
              </label>
            `
            : ''
        }

        ${
          s
            ? `
              <fieldset class="full">

                <legend>Areas of interest (select all that apply)</legend>

                <div class="interest-grid">

                  ${
                    [
                      'Art and Music',
                      'Navigating 2nd Half of Life',
                      'Financial Literacy',
                      'Journaling',
                      'Community Service',
                      'Leadership Development',
                      'Laudato Si’ / Gardening',
                      'Computer / Digital Skills',
                      'Physical Wellness',
                      'Centering Prayer',
                      'Catering and Hospitality',
                      'Recreation and Sports',
                      'Prayer with Dreams',
                      'Interior Decoration',
                      'Managing Grief and Loss',
                      'Other'
                    ].map(x => `
                      <label class="check-row">
                        <input
                          type="checkbox"
                          name="interests"
                          value="${x}"
                        >
                        ${x}
                      </label>
                    `).join('')

                  }

                </div>

                <label>
                  Other interest
                  <input name="otherInterest">
                </label>

              </fieldset>
            `
            : ''
        }

      </div>
    `;

  document.getElementById('medical-report-note').textContent =
    s || f || t
      ? 'A medical assessment report completed within the last six months is required for this programme.'
      : 'Short Course applicants do not need a medical assessment report.';

  document.getElementById('upload-list').innerHTML =
    uploadItems(p).map(x => `
      <label class="upload-item">

        ${x.label}${x.required ? ' *' : ''}

        <small>
          ${x.note || 'PDF, JPG or PNG'}
        </small>

        <input
          type="file"
          name="${x.key}"
          accept=".pdf,.jpg,.jpeg,.png"
          ${x.required ? 'required' : ''}
          multiple
        >

      </label>
    `).join('');
}


/* =========================================================
   DOCUMENT REQUIREMENTS
   ========================================================= */

function uploadItems(p) {

  return [

    {
      key: 'photo',
      label: 'Recent passport-size photograph',
      required: true
    },

    {
      key: 'identity',
      label: 'National ID or Passport bio-data page',
      required: true
    },

    {
      key: 'recommendation',
      label: 'Recommendation (Bishop, Major Superior or Referee)',
      required: true
    },

    {
      key: 'sponsorshipLetter',
      label: 'Financial sponsorship commitment letter',
      required: false,
      note: 'Required if not self-sponsored'
    },

    {
      key: 'academic',
      label: 'Academic certificates and transcripts',
      required: p === 'Formation of Formators' || p === 'Theology'
    },

    {
      key: 'medicalReport',
      label: 'Medical assessment report',
      required: p !== 'Short Course',
      note: 'Required for Sabbatical, Formation of Formators and Theology'
    },

    {
      key: 'insurance',
      label: 'Health insurance card or policy',
      required: false,
      note: 'Required except non-resident Short Course applicants'
    },

    {
      key: 'internationalDocs',
      label: 'International applicant attachments',
      required: false
    }

  ];

}


/* =========================================================
   CONDITIONAL FIELD EVENTS
   ========================================================= */

document.getElementById('programme')
  .addEventListener('change', updateProgramme);


document.getElementById('stateOfLife')
  .addEventListener('change', e => {

    const lay = e.target.value.startsWith('Lay');

    [
      'marital-wrap',
      'lay-parish-wrap',
      'occupation-wrap',
      'lay-role-wrap'
    ].forEach(id => setHidden(id, !lay));

    [
      'congregation-wrap',
      'ordination-wrap',
      'ministry-wrap'
    ].forEach(id => setHidden(id, lay || !e.target.value));

  });


document.getElementById('sponsorType')
  .addEventListener('change', e => {

    document.querySelectorAll('.sponsor-fields')
      .forEach(x => {

        x.classList.toggle(
          'hidden',
          e.target.value === 'Self-sponsored' || !e.target.value
        );

      });

  });


document.getElementById('englishHelp')
  .addEventListener('change', e => {

    setHidden('englishAreas', e.target.value !== 'Yes');

  });


document.getElementById('ugandanCitizen')
  .addEventListener('change', e => {

    setHidden('international-fields', e.target.value !== 'No');

  });


document.getElementById('inUganda')
  .addEventListener('change', e => {

    if (form.elements.visaType) {
      form.elements.visaType.disabled = e.target.value !== 'Yes';
    }

  });


/* =========================================================
   FORM NAVIGATION
   ========================================================= */

function visibleSteps() {

  return steps.filter(
    s => s.dataset.step !== '1' || val('programme') !== ''
  );

}


function render() {

  const active = visibleSteps();

  steps.forEach(s => s.classList.remove('active'));

  active[current]?.classList.add('active');

  const n = current + 1;
  const total = active.length;

  document.getElementById('step-label').textContent =
    `Section ${n} of ${total}`;

  document.getElementById('progress-percent').textContent =
    Math.round(n / total * 100) + '%';

  document.getElementById('progress-fill').style.width =
    n / total * 100 + '%';

  prev.disabled = current === 0;

  next.classList.toggle(
    'hidden',
    current === total - 1
  );

  submit.classList.toggle(
    'hidden',
    current !== total - 1
  );

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });

}


/* =========================================================
   STEP VALIDATION
   ========================================================= */

function validateStep() {

  const active = visibleSteps()[current];

  if (!active) return true;

  for (const el of active.querySelectorAll(
    'input, select, textarea'
  )) {

    if (el.disabled) continue;

    if (el.type === 'checkbox' && !el.required) continue;

    if (!el.checkValidity()) {

      el.reportValidity();

      return false;

    }

  }

  return true;

}


next.addEventListener('click', () => {

  if (!validateStep()) return;

  current = Math.min(
    current + 1,
    visibleSteps().length - 1
  );

  render();

});


prev.addEventListener('click', () => {

  current = Math.max(current - 1, 0);

  render();

});


/* =========================================================
   FILE CONVERSION
   ========================================================= */

function fileToData(file) {

  return new Promise((resolve, reject) => {

    const reader = new FileReader();

    reader.onload = () => {

      resolve({

        name: file.name,

        mimeType: file.type || 'application/octet-stream',

        data: String(reader.result).split(',')[1]

      });

    };

    reader.onerror = reject;

    reader.readAsDataURL(file);

  });

}


/* =========================================================
   APPLICATION SUBMISSION
   ========================================================= */

form.addEventListener('submit', async e => {

  e.preventDefault();

  if (!validateStep()) return;

  if (
    !CONFIG.SCRIPT_URL.startsWith(
      'https://script.google.com/'
    )
  ) {

    alert(
      'Please configure the Apps Script Web App URL in assets/js/application.js before testing submissions.'
    );

    return;

  }

  submit.disabled = true;

  submit.textContent = 'Submitting…';

  const status = document.getElementById('form-status');

  status.textContent =
    'Preparing your application and documents. Please keep this page open.';

  let handler = null;
  let submissionTimeout = null;

  try {

    const data = {};

    // Collect all application fields and uploaded documents.
    for (const [k, v] of new FormData(form).entries()) {

      if (v instanceof File) {

        if (!v.name) continue;

        (data.files || (data.files = [])).push({

          ...await fileToData(v),

          field: k

        });

      } else if (data[k] !== undefined) {

        data[k] = Array.isArray(data[k])
          ? [...data[k], v]
          : [data[k], v];

      } else {

        data[k] = v;

      }

    }


    // Check total upload size.
    const total = (data.files || []).reduce(
      (n, f) => n + f.data.length * 0.75,
      0
    ) / 1024 / 1024;

    if (total > CONFIG.MAX_TOTAL_MB) {

      throw new Error(
        `Your selected files exceed the ${CONFIG.MAX_TOTAL_MB} MB total upload limit.`
      );

    }


    // Check individual upload sizes.
    for (const f of data.files || []) {

      const size =
        f.data.length * 0.75 / 1024 / 1024;

      if (size > CONFIG.MAX_FILE_MB) {

        throw new Error(
          `${f.name} exceeds the ${CONFIG.MAX_FILE_MB} MB per-file limit.`
        );

      }

    }


    // Generate a unique request token.
    const token = crypto.randomUUID();

    data.requestToken = token;


    // Locate the hidden iframe.
    const frame = document.getElementById('submission-frame');

    if (!frame) {

      throw new Error(
        'Submission iframe is missing. Please contact the Admissions Office.'
      );

    }


    // Listen for the backend response.
    handler = ev => {

      // Apps Script replies from a nested Google frame, so we match
      // on the message type and our random request token.
      if (
        ev.data?.type !== 'USFC_SUBMISSION_RESULT' ||
        ev.data.token !== token
      ) return;

      window.removeEventListener('message', handler);

      clearTimeout(submissionTimeout);


      if (ev.data.ok) {

        status.textContent = 'Application submitted successfully. Redirecting…';

        location.href =
          'success.html?ref=' +
          encodeURIComponent(ev.data.reference || '');

        return;

      }


      // Backend returned an application error.
      status.textContent =
        ev.data.message ||
        'Submission could not be completed.';

      submit.disabled = false;

      submit.textContent = 'Submit application ↗';

    };


    window.addEventListener('message', handler);


    // Build the POST request.
    const post = document.createElement('form');

    post.method = 'POST';

    post.action = CONFIG.SCRIPT_URL;

    post.target = 'submission-frame';

    post.style.display = 'none';


    const input = document.createElement('input');

    input.type = 'hidden';

    input.name = 'payload';

    input.value = JSON.stringify(data);

    post.appendChild(input);


    document.body.appendChild(post);

    post.submit();

    post.remove();


    // Handle requests that take too long.
    submissionTimeout = setTimeout(() => {

      window.removeEventListener('message', handler);

      submit.disabled = false;

      submit.textContent = 'Submit application ↗';

      status.textContent =
        'The submission is taking longer than expected. Please check the application status before attempting another submission.';

    }, CONFIG.SUBMISSION_TIMEOUT);


  } catch (err) {

    if (handler) {
      window.removeEventListener('message', handler);
    }

    if (submissionTimeout) {
      clearTimeout(submissionTimeout);
    }

    status.textContent =
      err.message || 'An unexpected error occurred.';

    submit.disabled = false;

    submit.textContent = 'Submit application ↗';

  }

});


/* =========================================================
   INITIALISE APPLICATION FORM
   ========================================================= */

updateProgramme();

render();
