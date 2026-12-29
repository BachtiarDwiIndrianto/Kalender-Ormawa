import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAdminToken,
  requireAdmin,
  verifyAdminPassword,
  verifyAdminToken,
} from '../src/auth.js';

test('verifyAdminPassword menolak password kosong atau salah', async () => {
  assert.equal(await verifyAdminPassword(''), false);
  assert.equal(await verifyAdminPassword(null), false);
  assert.equal(await verifyAdminPassword('salah-banget'), false);
  assert.equal(await verifyAdminPassword('admin123'), true);
});

test('createAdminToken dan verifyAdminToken memvalidasi tanda tangan HMAC', () => {
  const token = createAdminToken();
  const payload = verifyAdminToken(token);
  assert.ok(payload);
  assert.equal(payload.role, 'admin');

  const tampered = `${token.slice(0, -1)}X`;
  assert.equal(verifyAdminToken(tampered), null);
  assert.equal(verifyAdminToken('tidak-valid'), null);
});

test('requireAdmin menolak request tanpa Bearer token dan meneruskan token sah', () => {
  let statusCode = null;
  let jsonBody = null;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      jsonBody = body;
      return this;
    },
  };

  let nextCalled = false;
  requireAdmin({ headers: {} }, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(statusCode, 401);
  assert.equal(jsonBody.ok, false);

  const validToken = createAdminToken();
  let nextCalledValid = false;
  const reqValid = { headers: { authorization: `Bearer ${validToken}` } };
  requireAdmin(reqValid, res, () => {
    nextCalledValid = true;
  });
  assert.equal(nextCalledValid, true);
  assert.equal(reqValid.admin.role, 'admin');
});
