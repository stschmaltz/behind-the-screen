function isDialog(element: HTMLElement | null): element is HTMLDialogElement {
  return (
    typeof HTMLDialogElement !== 'undefined' &&
    element instanceof HTMLDialogElement
  );
}

export function showDialog(dialog: HTMLElement | null) {
  if (isDialog(dialog) && dialog.isConnected && !dialog.open) {
    dialog.showModal?.();
  }
}

export function closeDialog(dialog: HTMLElement | null) {
  if (isDialog(dialog) && dialog.open) {
    dialog.close?.();
  }
}

export const useModal = (modalId: string) => {
  return {
    showModal: () => showDialog(document.getElementById(modalId)),
    closeModal: () => closeDialog(document.getElementById(modalId)),
  };
};
