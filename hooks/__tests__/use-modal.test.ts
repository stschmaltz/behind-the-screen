import { renderHook } from '@testing-library/react';
import { showDialog, useModal } from '../use-modal';

afterEach(() => document.body.replaceChildren());

it('leaves missing or non-dialog targets alone', () => {
  const modal = renderHook(() => useModal('target')).result.current;
  expect(modal.showModal).not.toThrow();
  const div = document.createElement('div');
  div.id = 'target';
  document.body.append(div);
  expect(modal.showModal).not.toThrow();
  expect(modal.closeModal).not.toThrow();
});

it('opens only a closed dialog and closes only an open one', () => {
  const dialog = document.createElement('dialog');
  dialog.id = 'target';
  dialog.showModal = jest.fn(() => {
    dialog.open = true;
  });
  dialog.close = jest.fn(() => {
    dialog.open = false;
  });
  document.body.append(dialog);
  const modal = renderHook(() => useModal('target')).result.current;
  modal.showModal();
  modal.showModal();
  expect(dialog.showModal).toHaveBeenCalledTimes(1);
  modal.closeModal();
  modal.closeModal();
  expect(dialog.close).toHaveBeenCalledTimes(1);
});

it('ignores a stale ref to a detached dialog', () => {
  const dialog = document.createElement('dialog');
  dialog.showModal = jest.fn();
  showDialog(dialog);
  expect(dialog.showModal).not.toHaveBeenCalled();
});

it('ignores targets in browsers without native dialog support', () => {
  const dialog = document.createElement('dialog');
  dialog.id = 'target';
  document.body.append(dialog);
  const modal = renderHook(() => useModal('target')).result.current;
  const constructor = window.HTMLDialogElement;
  try {
    Reflect.deleteProperty(window, 'HTMLDialogElement');
    expect(modal.showModal).not.toThrow();
    expect(modal.closeModal).not.toThrow();
  } finally {
    window.HTMLDialogElement = constructor;
  }
});
