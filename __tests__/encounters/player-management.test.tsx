import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CampaignsPage from '../../pages/campaigns';
import { asyncFetch } from '../../data/graphql/graphql-fetcher';
import { createPlayerMutation } from '../../data/graphql/snippets/player';

const mockCampaigns = [
  { _id: 'a', name: 'Alder', status: 'active' },
  { _id: 'b', name: 'Beacon', status: 'active' },
];
const mockPlayers = [
  { _id: '1', campaignId: 'a', name: 'Tessa', level: 3 },
  { _id: '2', campaignId: 'b', name: 'Wim', level: 5 },
];

jest.mock('../../hooks/campaign/get-all-campaigns', () => ({
  getAllCampaigns: () => ({ campaigns: mockCampaigns, loading: false }),
}));
jest.mock('../../hooks/get-all-players.hook', () => ({
  getAllPlayers: () => ({ players: mockPlayers, loading: false }),
}));

jest.mock('../../context/ActiveCampaignContext', () => ({
  useActiveCampaign: () => ({
    campaignsLoading: false,
    campaigns: mockCampaigns,
  }),
}));

jest.mock('../../data/graphql/graphql-fetcher', () => ({
  asyncFetch: jest.fn(),
}));
jest.mock('../../lib/logger', () => ({
  logger: { error: jest.fn(), info: jest.fn() },
}));

it('shares roster edits across campaign buttons and reopens the selected row', async () => {
  const user = userEvent.setup();
  const { container } = render(<CampaignsPage />);
  const dialogs = container.querySelectorAll('dialog');
  dialogs.forEach((dialog) => {
    dialog.showModal = () => {
      dialog.open = true;
    };
    dialog.close = () => {
      dialog.open = false;
    };
  });

  const [firstButton, secondButton] = screen.getAllByRole('button', {
    name: 'Manage Players',
  });
  await user.click(secondButton);
  const roster = within(screen.getByRole('dialog'));
  expect(roster.getByRole('combobox', { name: 'Campaign' })).toHaveValue('b');
  expect(roster.getByText('Wim')).toBeVisible();
  expect(roster.queryByText('Tessa')).not.toBeInTheDocument();

  (asyncFetch as jest.Mock).mockResolvedValueOnce({
    createPlayer: { _id: '3', campaignId: 'b', name: 'Pip', level: 1 },
  });
  await user.type(roster.getByLabelText('Player Name'), 'Pip');
  await user.click(roster.getByRole('button', { name: 'Add Player' }));
  expect(asyncFetch).toHaveBeenCalledWith(createPlayerMutation, {
    input: expect.objectContaining({ campaignId: 'b', name: 'Pip' }),
  });
  expect(await roster.findByText('Pip')).toBeVisible();
  await user.click(roster.getByRole('button', { name: 'Close' }));

  await user.click(firstButton);
  const reopened = within(screen.getByRole('dialog'));
  const campaign = reopened.getByRole('combobox', { name: 'Campaign' });
  expect(campaign).toHaveValue('a');
  expect(reopened.getByText('Tessa')).toBeVisible();
  await user.selectOptions(campaign, 'b');
  expect(reopened.getByText('Pip')).toBeVisible();

  await user.selectOptions(campaign, 'a');
  await user.click(reopened.getByRole('button', { name: 'Close' }));
  await user.click(secondButton);
  expect(screen.getByRole('combobox', { name: 'Campaign' })).toHaveValue('b');
  expect(screen.getByText('Pip')).toBeVisible();
  expect(dialogs).toHaveLength(1);
});
