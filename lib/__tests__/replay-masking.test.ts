import { maskReplayInput } from '../replay-masking';

const input = (type: string): HTMLInputElement => {
  const element = document.createElement('input');
  element.type = type;

  return element;
};

describe('maskReplayInput', () => {
  it('keeps the value of a number input', () => {
    expect(maskReplayInput('15', input('number'))).toBe('15');
  });

  it.each(['text', 'email', 'password', 'search'])(
    'hides the value of a %s input',
    (type) => {
      expect(maskReplayInput('Strahd', input(type))).toBe('******');
    },
  );

  it('hides the value of a textarea', () => {
    const textarea = document.createElement('textarea');

    expect(maskReplayInput('secret plan', textarea)).toBe('***********');
  });

  it('hides the value when the element is unknown', () => {
    expect(maskReplayInput('15')).toBe('**');
  });
});
