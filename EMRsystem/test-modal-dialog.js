const { test } = require('node:test');
const assert = require('node:assert/strict');

const { getDialogDefaults, inferDialogVariant } = require('./modal-dialog');

test('infers danger variant for destructive confirmation text', () => {
  assert.equal(
    inferDialogVariant('Permanently delete this user and all related records?', 'confirm'),
    'danger'
  );
});

test('infers error variant for failure messages', () => {
  assert.equal(inferDialogVariant('Failed to update user: network error', 'alert'), 'error');
});

test('uses prompt defaults for prompt dialogs', () => {
  const defaults = getDialogDefaults('prompt', 'Update email:', { defaultValue: 'user@example.com' });
  assert.equal(defaults.title, 'Input Required');
  assert.equal(defaults.confirmText, 'Submit');
  assert.equal(defaults.cancelText, 'Cancel');
  assert.equal(defaults.defaultValue, 'user@example.com');
});

test('allows explicit variant and labels to override inferred defaults', () => {
  const defaults = getDialogDefaults('confirm', 'Deactivate account?', {
    variant: 'warning',
    title: 'Deactivate Account',
    confirmText: 'Deactivate',
    cancelText: 'Keep Active',
  });

  assert.equal(defaults.variant, 'warning');
  assert.equal(defaults.title, 'Deactivate Account');
  assert.equal(defaults.confirmText, 'Deactivate');
  assert.equal(defaults.cancelText, 'Keep Active');
});
