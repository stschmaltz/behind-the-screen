import posthog from 'posthog-js';
import React from 'react';
import { generateMongoId } from '../../../lib/mongo';
import { rollInitiative } from '../../../lib/random';
import { Button } from '../../../components/ui/Button';
import { useModal } from '../../../hooks/use-modal';
import type { Player } from '../../../generated/graphql';
import type { PlayerWithInitiative } from '../../../types/player';

interface Props {
  encounterId?: string;
  players: Player[];
  onAddPlayers: (players: PlayerWithInitiative[]) => void;
  selectedCampaignId: string;
  currentPlayerIds?: string[];
  className?: string;
  buttonVariant?:
    | 'primary'
    | 'secondary'
    | 'accent'
    | 'info'
    | 'success'
    | 'warning'
    | 'error';

  requireInitiative?: boolean;
}

const AddPlayersModal: React.FC<Props> = ({
  encounterId,
  onAddPlayers,
  players,
  selectedCampaignId,
  currentPlayerIds = [],
  className,
  buttonVariant = 'primary',
  requireInitiative = false,
}) => {
  const { closeModal, showModal } = useModal('add-players-modal');
  const [toggledPlayers, setToggledPlayers] = React.useState<
    PlayerWithInitiative[]
  >([]);

  const [name, setName] = React.useState('');
  const [hp, setHp] = React.useState('');
  const [roll, setRoll] = React.useState('');
  const reset = () => {
    setName('');
    setHp('');
    setRoll('');
    setToggledPlayers([]);
  };
  const availablePlayers = players.filter(
    (player) =>
      player.campaignId === selectedCampaignId &&
      !currentPlayerIds.includes(player._id),
  );

  const handleTogglePlayer = (player: Player, checked: boolean) => {
    if (checked) {
      setToggledPlayers([...toggledPlayers, { player, initiative: '' }]);
    } else {
      setToggledPlayers(
        toggledPlayers.filter((p) => p.player._id !== player._id),
      );
    }
  };

  const handleInitiativeChange = (playerId: string, value: string) => {
    setToggledPlayers((prev) =>
      prev.map((p) =>
        p.player._id === playerId
          ? { ...p, initiative: value === '' ? '' : Number(value) }
          : p,
      ),
    );
  };

  const isInitiativeValid = (initiative: number | ''): initiative is number =>
    typeof initiative === 'number' && !isNaN(initiative) && initiative >= 0;

  const hasValidInitiative = () =>
    !requireInitiative ||
    toggledPlayers.every((p) => isInitiativeValid(p.initiative));

  const canSubmit =
    (toggledPlayers.length > 0 || !!name.trim()) && hasValidInitiative();
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    const additions = [...toggledPlayers];
    if (name.trim())
      additions.push({
        encounterOnly: true,
        player: {
          _id: generateMongoId(),
          name: name.trim(),
          maxHP: Number(hp || 10),
          armorClass: null,
        },
        initiative:
          roll !== ''
            ? Number(roll)
            : requireInitiative
              ? rollInitiative()
              : '',
      });
    onAddPlayers(additions);
    if (encounterId)
      posthog.capture('encounter_players_added', {
        encounter_id: encounterId,
        quick_count: Number(!!name.trim()),
        campaign_count: toggledPlayers.length,
        during_combat: requireInitiative,
      });
    reset();
    closeModal();
  };
  const areAllPlayersSelected =
    toggledPlayers.length === availablePlayers.length;

  return (
    <>
      <Button
        variant={buttonVariant}
        label="Add Players"
        onClick={() => {
          showModal();
          if (encounterId)
            posthog.capture('encounter_players_opened', {
              encounter_id: encounterId,
              available_count: availablePlayers.length,
              during_combat: requireInitiative,
            });
        }}
        className={className}
      />
      <dialog
        className="modal [&:not([open])]:hidden"
        id="add-players-modal"
        aria-labelledby="players-title"
        onClose={reset}
      >
        <form className="modal-box p-5" onSubmit={handleSubmit}>
          <h2 id="players-title" className="text-2xl font-bold mb-4">
            Add Players
          </h2>

          <fieldset className="mb-4 rounded-xl border border-base-300 p-3">
            <legend className="px-1 font-semibold">Quick add</legend>
            <p className="text-sm text-base-content/70 mb-3">
              Only for this encounter. HP defaults to 10. Leave initiative blank
              to roll {requireInitiative ? 'now' : 'at the start'}.
            </p>
            <label className="block text-sm font-medium">
              Player name
              <input
                className="input input-bordered mt-1 w-full"
                value={name}
                maxLength={80}
                onChange={(e) => setName(e.target.value)}
                placeholder="Character name"
                required={!!hp || !!roll}
                pattern={'.*\\S.*'}
              />
            </label>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <label className="text-sm font-medium">
                Max HP
                <input
                  type="number"
                  min={1}
                  max={99999}
                  placeholder="10"
                  value={hp}
                  onChange={(e) => setHp(e.target.value)}
                  className="input input-bordered w-full mt-1"
                />
              </label>
              <label className="text-sm font-medium">
                Initiative
                <input
                  type="number"
                  min={0}
                  max={35}
                  placeholder="Auto"
                  value={roll}
                  onChange={(e) => setRoll(e.target.value)}
                  className="input input-bordered w-full mt-1"
                />
              </label>
            </div>
          </fieldset>
          {availablePlayers.length > 0 && (
            <h3 className="font-semibold mb-2">Campaign players</h3>
          )}
          {availablePlayers.map((player, index) => {
            const toggled = toggledPlayers.find(
              (p) => p.player._id === player._id,
            );

            return (
              <div key={player._id} className="mb-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm"
                  id={`player-${index}`}
                  checked={!!toggled}
                  onChange={(e) => handleTogglePlayer(player, e.target.checked)}
                />
                <label
                  className="flex-1 min-w-0 break-words py-2"
                  htmlFor={`player-${index}`}
                >
                  {player.name}
                </label>
                {toggled && (
                  <input
                    type="number"
                    min={0}
                    className="input input-bordered input-sm w-24 ml-2"
                    placeholder="Initiative"
                    aria-label={`Initiative for ${player.name}`}
                    value={toggled.initiative ?? ''}
                    onChange={(e) =>
                      handleInitiativeChange(player._id, e.target.value)
                    }
                    required={requireInitiative}
                  />
                )}
              </div>
            );
          })}
          <div className="flex flex-wrap items-center gap-1 justify-end mt-4">
            {availablePlayers.length > 0 && (
              <Button
                variant="secondary"
                className="btn-ghost btn-sm sm:btn-md max-sm:mr-auto"
                label={areAllPlayersSelected ? 'Deselect All' : 'Select All'}
                onClick={() =>
                  areAllPlayersSelected
                    ? setToggledPlayers([])
                    : setToggledPlayers(
                        availablePlayers.map(
                          (player) =>
                            toggledPlayers.find(
                              (p) => p.player._id === player._id,
                            ) ?? {
                              player,
                              initiative: '',
                            },
                        ),
                      )
                }
              />
            )}
            <Button
              variant="secondary"
              label="Cancel"
              className="btn-ghost px-2"
              onClick={closeModal}
            />
            <Button
              type="submit"
              className="px-2"
              label="Add Players"
              disabled={!canSubmit}
            />
          </div>
        </form>

        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </>
  );
};

export default AddPlayersModal;
