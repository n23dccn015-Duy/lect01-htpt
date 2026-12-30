'use strict';
const form = document.getElementById('registration');
const errorsEl = document.getElementById('errors');
const statusEl = document.getElementById('status');
const durationEl = document.getElementById('duration');
const sentEl = document.getElementById('sent');
const resultEl = document.getElementById('result');
const historyEl = document.getElementById('history');
const submitEl = document.getElementById('submit');

// Local rules intentionally mirror the server; do not treat them as a security boundary.
function validateLocally(data) {
  const errors = {};
  if (data.name.trim().length < 2 || data.name.trim().length > 80) errors.name = 'Họ tên phải từ 2 đến 80 ký tự.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()) || data.email.trim().length > 254) errors.email = 'Email không hợp lệ.';
  if (!/^\d+$/.test(data.age.trim()) || Number(data.age) < 18 || Number(data.age) > 100) errors.age = 'Tuổi phải là số nguyên từ 18 đến 100.';
  if (data.password.length < 8) errors.password = 'Mật khẩu phải từ 8 ký tự.';
  return errors;
}
function getData() {
  return Object.fromEntries(['name', 'email', 'age', 'password'].map(k => [k, document.getElementById(k).value]));
}
function showErrors(errors) {
  errorsEl.replaceChildren();
  const entries = Object.entries(errors || {});
  if (!entries.length) return;
  const list = document.createElement('ul');
  for (const [, message] of entries) {
    const item = document.createElement('li'); item.textContent = message; list.append(item);
  }
  errorsEl.append(list);
}
function addHistory(mode, input, duration, sent, outcome) {
  const tr = document.createElement('tr');
  for (const cell of [mode, input, `${duration.toFixed(1)} ms`, sent ? 'Có' : 'Không', outcome]) {
    const td = document.createElement('td'); td.textContent = cell; tr.append(td);
  }
  historyEl.prepend(tr);
}
function renderResult({ mode, input, duration, sent, outcome, message, errors = {} }) {
  showErrors(errors);
  statusEl.textContent = message;
  durationEl.textContent = `${duration.toFixed(1)} ms`;
  sentEl.textContent = sent ? 'Có' : 'Không';
  resultEl.textContent = outcome;
  addHistory(mode, input, duration, sent, outcome);
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitEl.disabled) return;
  const start = performance.now();
  const mode = document.querySelector('input[name="mode"]:checked').value;
  const data = getData();
  const clientErrors = mode === 'client' ? validateLocally(data) : {};

  if (Object.keys(clientErrors).length) {
    const duration = performance.now() - start;
    renderResult({ mode: 'Client-first', input: 'Sai', duration, sent: false,
      outcome: 'Từ chối cục bộ', message: 'Đã chặn dữ liệu sai tại trình duyệt. Không gửi HTTP request.', errors: clientErrors });
    return;
  }
  submitEl.disabled = true;
  try {
    const response = await fetch('/api/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    });
    const result = await response.json();
    const duration = performance.now() - start;
    renderResult({ mode: mode === 'server' ? 'Server-only' : 'Client-first',
      input: response.ok ? 'Đúng' : 'Sai', duration, sent: true,
      outcome: response.ok ? 'Thành công' : 'Server từ chối', message: result.message || 'Đã nhận phản hồi.', errors: result.errors });
  } catch (error) {
    const duration = performance.now() - start;
    renderResult({ mode: mode === 'server' ? 'Server-only' : 'Client-first',
      input: 'Chưa xác định', duration, sent: true,
      outcome: 'Lỗi mạng', message: 'Không kết nối được server. Hãy kiểm tra server có đang chạy.', errors: {} });
  } finally { submitEl.disabled = false; }
});
document.getElementById('fillInvalid').addEventListener('click', () => {
  Object.entries({ name: 'A', email: 'sai-email', age: '17', password: '123' })
    .forEach(([key, value]) => document.getElementById(key).value = value);
  showErrors({});
});
document.getElementById('fillValid').addEventListener('click', () => {
  Object.entries({ name: 'Nguyễn Văn A', email: 'test@example.com', age: '20', password: '12345678' })
    .forEach(([key, value]) => document.getElementById(key).value = value);
  showErrors({});
});
