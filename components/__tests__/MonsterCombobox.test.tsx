import '@testing-library/jest-dom';
import React, { useState } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MonsterCombobox from '../MonsterCombobox';

const options = [
  { _id: '1', name: 'Dire Wolf' },
  { _id: '2', name: 'Wolf' },
  { _id: '3', name: 'Goblin' },
];

const Harness: React.FC = () => {
  const [value, setValue] = useState('');

  return (
    <MonsterCombobox
      options={options}
      value={value}
      onChange={setValue}
      placeholder="Search monsters"
    />
  );
};

describe('MonsterCombobox', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('keeps showing the picked monster after a typed search', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<Harness />);
    const input = screen.getByPlaceholderText('Search monsters');

    await user.click(input);
    await user.type(input, 'wolf');
    await user.click(screen.getByRole('option', { name: 'Wolf' }));
    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(input).toHaveValue('Wolf');
  });

  it('clears a search that was abandoned without picking a monster', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<Harness />);
    const input = screen.getByPlaceholderText('Search monsters');

    await user.click(input);
    await user.type(input, 'wol');
    await user.tab();
    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(input).toHaveValue('');
  });

  it('keeps a search typed straight after coming back to the box', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<Harness />);
    const input = screen.getByPlaceholderText('Search monsters');

    await user.click(input);
    await user.tab();
    await user.click(input);
    await user.type(input, 'gob');
    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(input).toHaveValue('gob');
  });
});
