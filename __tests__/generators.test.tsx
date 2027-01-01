import { useState } from 'react';
import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox } from '../components/ui/Combobox';
import { generateFreeNpc } from '../lib/generate-free-npc';
import { generateFreeLoot } from '../lib/generate-free-loot';
import {
  formatLootSummary,
  useLootHistory,
} from '../hooks/use-loot-history.hook';

afterEach(() => localStorage.clear());

test('free NPCs respect custom fields and optional details', () => {
  expect(
    generateFreeNpc(' Moon elf ', 'Cartographer', true, true, 'Female'),
  ).toMatchObject({
    race: 'Moon elf',
    occupation: 'Cartographer',
    gender: 'Female',
    name: expect.any(String),
    age: expect.any(String),
    secret: expect.any(String),
    background: expect.any(String),
  });
  expect(
    generateFreeNpc('constructor', ' ', false, false, 'toString'),
  ).toMatchObject({
    name: expect.any(String),
    age: expect.any(String),
    occupation: expect.stringMatching(/\S/),
  });
});

test('free loot summaries exclude coins and do not claim AI use', () => {
  const loot = generateFreeLoot(3, 1);
  expect(loot.map((item) => item.source)).toEqual(['free', 'free']);
  expect(
    formatLootSummary({
      timestamp: 1,
      partyLevel: 3,
      srdItemCount: 1,
      randomItemCount: 0,
      context: '',
      loot,
    }),
  ).toBe('Level 3 • 1 item');
});

test('history survives remount and multiple changes in one render', () => {
  const saved = {
    timestamp: 1,
    partyLevel: 4,
    srdItemCount: 0,
    randomItemCount: 0,
    context: '',
    loot: generateFreeLoot(4, 0),
  };
  localStorage.setItem('lootHistory', JSON.stringify([saved]));
  const { result, unmount } = renderHook(useLootHistory);
  expect(result.current.history).toEqual([saved]);
  act(() => {
    result.current.clearHistory();
    result.current.addEntry({ ...saved, context: 'Cave' });
  });
  unmount();
  const restored = renderHook(useLootHistory);
  expect(restored.result.current.history).toHaveLength(1);
  expect(restored.result.current.history[0].context).toBe('Cave');
});

test('arrow keys select an option without submitting the form', async () => {
  const user = userEvent.setup();
  const submit = jest.fn();
  function Form() {
    const [value, setValue] = useState('');

    return (
      <form onSubmit={submit}>
        <Combobox
          label="Race"
          value={value}
          onChange={setValue}
          options={['Human', 'Elf'].map((label) => ({ label, value: label }))}
        />
      </form>
    );
  }
  render(<Form />);
  const field = screen.getByRole('combobox', { name: 'Race' });
  await user.click(field);
  await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
  expect(field).toHaveValue('Elf');
  expect(field).toHaveAttribute('aria-expanded', 'false');
  expect(submit).not.toHaveBeenCalled();
});
