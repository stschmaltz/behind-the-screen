const isNumberInput = (element?: HTMLElement): boolean =>
  element?.tagName === 'INPUT' &&
  (element as HTMLInputElement).type === 'number';

export const maskReplayInput = (text: string, element?: HTMLElement): string =>
  isNumberInput(element) ? text : '*'.repeat(text.length);
