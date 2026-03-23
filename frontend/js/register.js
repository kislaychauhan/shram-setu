// register.js — Worker/Labor registration form logic

(function () {
  const STORAGE_KEY = 'shram_register_v1';

  function saveToLocal() {
    const data = {};
    document.querySelectorAll('[data-field]').forEach(el => {
      if (el.type === 'checkbox') {
        if (!data[el.dataset.field]) data[el.dataset.field] = [];
        if (el.checked) data[el.dataset.field].push(el.value);
      } else {
        data[el.dataset.field] = el.value;
      }
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function restoreFromLocal() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
      const data = JSON.parse(saved);
      Object.entries(data).forEach(([key, val]) => {
        if (Array.isArray(val)) {
          val.forEach(v => {
            document.querySelectorAll(`[data-field="${key}"][value="${v}"]`).forEach(el => el.checked = true);
          });
        } else {
          document.querySelectorAll(`[data-field="${key}"]`).forEach(el => {
            if (el.type !== 'checkbox') el.value = val;
          });
        }
      });
    } catch (e) {}
  }

  function validate() {
    let valid = true;
    const name = document.querySelector('[data-field="name"]')?.value?.trim();
    const mobile = document.querySelector('[data-field="mobile"]')?.value?.trim();
    const services = document.querySelectorAll('[data-field="service_type"]:checked');

    clearErrors();
    if (!name) { showError('name-error', 'नाम भरना जरूरी है।'); valid = false; }
    if (!mobile || mobile.replace(/\D/g,'').length < 10) { showError('mobile-error', 'सही मोबाइल नंबर लिखें।'); valid = false; }
    if (services.length === 0) { showError('service-error', 'कम से कम एक काम चुनें।'); valid = false; }
    return valid;
  }

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; el.classList.add('visible'); }
  }
  function clearErrors() {
    document.querySelectorAll('.form-error').forEach(el => el.classList.remove('visible'));
  }

  async function submitRegister(e) {
    e.preventDefault();
    if (!validate()) return;

    const btn = document.getElementById('register-btn');
    const btnText = document.getElementById('register-btn-text');
    const spinner = document.getElementById('register-spinner');

    btn.disabled = true;
    if (btnText) btnText.textContent = 'दर्ज हो रहा है...';
    if (spinner) spinner.hidden = false;

    const formData = new FormData();

    document.querySelectorAll('[data-field]').forEach(el => {
      if (el.type === 'checkbox' && el.checked) {
        formData.append('service_type', el.value);
      } else if (el.type !== 'checkbox') {
        formData.append(el.dataset.field, el.value);
      }
    });

    // Files
    const idProof = document.getElementById('id_proof');
    const photo = document.getElementById('photo_upload');
    if (idProof?.files[0]) formData.append('id_proof', idProof.files[0]);
    if (photo?.files[0]) formData.append('photo', photo.files[0]);

    try {
      const res = await fetch('/api/register', { method: 'POST', body: formData });
      const json = await res.json();

      if (json.success) {
        localStorage.removeItem(STORAGE_KEY);
        const name = document.querySelector('[data-field="name"]')?.value || '';
        window.location.href = `/thankyou.html?type=worker&name=${encodeURIComponent(name)}&id=${json.worker_id}`;
      } else {
        document.getElementById('submit-error').textContent = json.error || 'कुछ गड़बड़ हुई। दोबारा कोशिश करें।';
        document.getElementById('submit-error').classList.add('visible');
        btn.disabled = false;
        if (btnText) btnText.textContent = 'रजिस्ट्रेशन करें';
        if (spinner) spinner.hidden = true;
      }
    } catch (err) {
      document.getElementById('submit-error').textContent = 'इंटरनेट कनेक्शन जांचें।';
      document.getElementById('submit-error').classList.add('visible');
      btn.disabled = false;
      if (btnText) btnText.textContent = 'रजिस्ट्रेशन करें';
      if (spinner) spinner.hidden = true;
    }
  }

  // File label update
  function setupFileLabel(inputId, labelId) {
    const input = document.getElementById(inputId);
    const label = document.getElementById(labelId);
    if (!input || !label) return;
    input.addEventListener('change', () => {
      if (input.files[0]) {
        label.textContent = `✅ ${input.files[0].name}`;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    restoreFromLocal();

    document.querySelectorAll('[data-field]').forEach(el => {
      el.addEventListener('change', saveToLocal);
      el.addEventListener('input', saveToLocal);
    });

    document.getElementById('register-form')?.addEventListener('submit', submitRegister);
    setupFileLabel('id_proof', 'id-proof-label');
    setupFileLabel('photo_upload', 'photo-label');
  });
})();
