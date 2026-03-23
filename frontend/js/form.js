// form.js — Multi-step form logic with localStorage persistence

(function () {
  const STORAGE_KEY = 'shram_form_v2';
  const TOTAL_STEPS = 8;
  let currentStep = 1;

  const SUBCATEGORIES = {
    work:     ['प्लंबिंग', 'इलेक्ट्रिकल', 'निर्माण कार्य', 'सफाई', 'लोडिंग/अनलोडिंग', 'पेंटिंग', 'वेल्डिंग', 'अन्य'],
    payment:  ['वेतन नहीं मिला', 'PF/ESI समस्या', 'काम के पैसे नहीं मिले', 'ठेकेदार ने धोखा दिया', 'बोनस नहीं मिला', 'अन्य'],
    safety:   ['चोट लगी', 'उपकरण नहीं दिए', 'असुरक्षित काम', 'धमकी मिली', 'काम की जगह खराब है', 'अन्य'],
    document: ['श्रम कार्ड', 'ठेका पत्र नहीं दिया', 'पहचान पत्र', 'आय प्रमाण', 'अनुभव प्रमाण पत्र', 'अन्य'],
    contract: ['ठेका नहीं दिया', 'शर्तें बदल दीं', 'काम अचानक बंद कर दिया', 'नौकरी से निकाला', 'अन्य'],
    location: ['दूसरे शहर जाना है', 'साइट पर रहने की जगह', 'यात्रा खर्च', 'शहर में मकान चाहिए', 'अन्य'],
    legal:    ['कानूनी सलाह', 'पुलिस शिकायत', 'श्रम विभाग शिकायत', 'न्यायालय सहायता', 'अन्य'],
    other:    ['कुछ और', 'जानकारी चाहिए', 'मदद चाहिए', 'अन्य']
  };

  // ─── Data collection ────────────────────────────────────────
  function collectFormData() {
    const data = {};
    document.querySelectorAll('[data-field]').forEach(el => {
      const key = el.dataset.field;
      if (el.type === 'radio' || el.type === 'checkbox') {
        if (el.checked) data[key] = el.value;
      } else {
        data[key] = el.value;
      }
    });
    return data;
  }

  function restoreFormData(data) {
    if (!data) return;
    Object.entries(data).forEach(([key, val]) => {
      document.querySelectorAll(`[data-field="${key}"]`).forEach(el => {
        if (el.type === 'radio' || el.type === 'checkbox') {
          el.checked = el.value === val;
        } else {
          el.value = val;
        }
      });
    });
    if (data.category) renderSubcategories(data.category);
  }

  function saveToLocal() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collectFormData()));
    localStorage.setItem(STORAGE_KEY + '_step', currentStep);
  }

  function loadFromLocal() {
    const saved = localStorage.getItem(STORAGE_KEY);
    const savedStep = parseInt(localStorage.getItem(STORAGE_KEY + '_step')) || 1;
    if (saved) {
      try {
        restoreFormData(JSON.parse(saved));
        return savedStep;
      } catch (e) {}
    }
    return 1;
  }

  // ─── Navigation ─────────────────────────────────────────────
  function goToStep(n) {
    n = Math.max(1, Math.min(TOTAL_STEPS, n));
    document.querySelectorAll('.form-step').forEach(el => { el.hidden = true; });
    const stepEl = document.getElementById(`step-${n}`);
    if (stepEl) { stepEl.hidden = false; }
    currentStep = n;
    saveToLocal();
    updateProgress(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateProgress(step) {
    const pct = Math.round((step / TOTAL_STEPS) * 100);
    const fill = document.getElementById('progress-fill');
    const label = document.getElementById('progress-step-label');
    if (fill) fill.style.width = pct + '%';
    if (label) label.textContent = `${step} / ${TOTAL_STEPS}`;
  }

  // ─── Dynamic subcategories ───────────────────────────────────
  function renderSubcategories(category) {
    const container = document.getElementById('subcategory-grid');
    if (!container) return;
    container.innerHTML = '';
    const options = SUBCATEGORIES[category] || SUBCATEGORIES.other;
    options.forEach(sub => {
      container.insertAdjacentHTML('beforeend', `
        <label class="radio-card">
          <input type="radio" name="subcategory" data-field="subcategory" value="${sub}">
          <div class="radio-card-body">
            <span class="card-label">${sub}</span>
          </div>
        </label>
      `);
    });
    // Re-attach save listeners
    container.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('change', saveToLocal);
    });
    // Restore saved value
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.subcategory) {
          container.querySelectorAll(`input[value="${data.subcategory}"]`).forEach(el => el.checked = true);
        }
      } catch (e) {}
    }
  }

  // ─── Validation ─────────────────────────────────────────────
  function validateStep(step) {
    if (step === 1) {
      return !!document.querySelector('[data-field="issue_type"]:checked');
    }
    if (step === 2) {
      return !!document.querySelector('[data-field="category"]:checked');
    }
    if (step === 4) {
      return !!document.querySelector('[data-field="urgency"]:checked');
    }
    if (step === 6) {
      const name = document.querySelector('[data-field="name"]')?.value?.trim();
      const mobile = document.querySelector('[data-field="mobile"]')?.value?.trim();
      if (!name) { showError('name-error', 'नाम लिखना जरूरी है।'); return false; }
      if (!mobile || mobile.replace(/\D/g,'').length < 10) {
        showError('mobile-error', 'सही मोबाइल नंबर लिखें।'); return false;
      }
      return true;
    }
    if (step === 8) {
      const consent1 = document.getElementById('consent1');
      const consent2 = document.getElementById('consent2');
      if (!consent1?.checked || !consent2?.checked) {
        showStepError('सबमिट करने से पहले दोनों सहमतियों पर ✓ करें।');
        return false;
      }
      return true;
    }
    return true;
  }

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; el.classList.add('visible'); }
  }
  function clearErrors() {
    document.querySelectorAll('.form-error').forEach(el => el.classList.remove('visible'));
  }
  function showStepError(msg) {
    const el = document.getElementById('step-error');
    if (el) { el.textContent = msg; el.classList.add('visible'); setTimeout(() => el.classList.remove('visible'), 4000); }
  }

  // ─── Submit ─────────────────────────────────────────────────
  async function submitForm() {
    const data = collectFormData();
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.getElementById('submit-btn-text');
    const spinner = document.getElementById('submit-spinner');

    submitBtn.disabled = true;
    if (btnText) btnText.textContent = 'जमा हो रहा है...';
    if (spinner) spinner.hidden = false;

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json();

      if (json.success) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY + '_step');
        window.location.href = `/thankyou.html?ticket=${json.ticket_id}&name=${encodeURIComponent(data.name || '')}`;
      } else {
        showStepError(json.error || 'कुछ गड़बड़ हुई। दोबारा कोशिश करें।');
        submitBtn.disabled = false;
        if (btnText) btnText.textContent = 'जमा करें';
        if (spinner) spinner.hidden = true;
      }
    } catch (err) {
      showStepError('इंटरनेट कनेक्शन जांचें। दोबारा कोशिश करें।');
      submitBtn.disabled = false;
      if (btnText) btnText.textContent = 'जमा करें';
      if (spinner) spinner.hidden = true;
    }
  }

  // ─── Init ────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    // Restore saved step
    const savedStep = loadFromLocal();

    // Init all steps hidden except first
    document.querySelectorAll('.form-step').forEach(el => { el.hidden = true; });
    goToStep(savedStep);

    // Save on any change
    document.querySelectorAll('[data-field]').forEach(el => {
      el.addEventListener('change', saveToLocal);
      el.addEventListener('input', saveToLocal);
    });

    // Category selection → render subcategories
    document.querySelectorAll('[data-field="category"]').forEach(el => {
      el.addEventListener('change', (e) => {
        renderSubcategories(e.target.value);
        saveToLocal();
      });
    });

    // Next buttons
    document.querySelectorAll('[data-next]').forEach(btn => {
      btn.addEventListener('click', () => {
        clearErrors();
        const from = parseInt(btn.dataset.next) - 1;
        if (validateStep(from)) {
          goToStep(parseInt(btn.dataset.next));
        } else if (from === 1 || from === 2 || from === 4) {
          showStepError('कृपया एक विकल्प चुनें।');
        }
      });
    });

    // Back buttons
    document.querySelectorAll('[data-back]').forEach(btn => {
      btn.addEventListener('click', () => {
        goToStep(parseInt(btn.dataset.back));
      });
    });

    // Submit
    document.getElementById('submit-btn')?.addEventListener('click', () => {
      clearErrors();
      if (validateStep(8)) submitForm();
    });

    // Restore subcategories if category was saved
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.category) renderSubcategories(data.category);
      } catch (e) {}
    }
  });
})();
