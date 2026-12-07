import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DescriptionDisplay from '../DescriptionDisplay';

const renderDescription = (onUpdateDescription = jest.fn()) =>
  render(
    <div>
      <DescriptionDisplay
        encounterId="enc-1"
        description="Bandits on the road"
        isEditable
        onUpdateDescription={onUpdateDescription}
      />
      <button type="button">Elsewhere</button>
    </div>,
  );

const openDescription = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'View description' }));

  return screen.findByText('Bandits on the road');
};

describe('DescriptionDisplay', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  });

  it('closes when the DM clicks somewhere else', async () => {
    const user = userEvent.setup();
    renderDescription();
    await openDescription(user);

    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));

    await waitFor(() =>
      expect(screen.queryByText('Bandits on the road')).not.toBeInTheDocument(),
    );
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    renderDescription();
    await openDescription(user);

    await user.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByText('Bandits on the road')).not.toBeInTheDocument(),
    );
  });

  it('keeps a draft open when the DM clicks somewhere else mid-edit', async () => {
    const user = userEvent.setup();
    renderDescription();
    await openDescription(user);
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.type(screen.getByRole('textbox'), ' at dusk');

    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));

    expect(screen.getByRole('textbox')).toHaveValue(
      'Bandits on the road at dusk',
    );
  });

  it('saves an edited description', async () => {
    const user = userEvent.setup();
    const onUpdateDescription = jest.fn().mockResolvedValue(undefined);
    renderDescription(onUpdateDescription);
    await openDescription(user);
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.type(screen.getByRole('textbox'), ' at dusk');

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onUpdateDescription).toHaveBeenCalledWith(
      'Bandits on the road at dusk',
    );
  });
});
