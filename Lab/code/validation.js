'use strict';

// Server-side validation is authoritative. Client-side checks are only a UX optimization.
function validateRegistration(input) {
  const errors = {};
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  const email = typeof input?.email === 'string' ? input.email.trim() : '';
  const ageText = typeof input?.age === 'string' || typeof input?.age === 'number'
    ? String(input.age).trim() : '';
  const password = typeof input?.password === 'string' ? input.password : '';

  if (name.length < 2 || name.length > 80) errors.name = 'Họ tên phải từ 2 đến 80 ký tự.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    errors.email = 'Email không hợp lệ.';
  }
  if (!/^\d+$/.test(ageText) || Number(ageText) < 18 || Number(ageText) > 100) {
    errors.age = 'Tuổi phải là số nguyên từ 18 đến 100.';
  }
  if (password.length < 8) errors.password = 'Mật khẩu phải từ 8 ký tự.';

  return { ok: Object.keys(errors).length === 0, errors, clean: { name, email, age: Number(ageText) } };
}

module.exports = { validateRegistration };
