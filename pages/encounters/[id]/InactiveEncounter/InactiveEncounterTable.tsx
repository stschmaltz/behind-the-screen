import React, { useEffect, useRef, useState } from 'react';
import posthog from 'posthog-js';
import InactiveEncounterCharacterRow from './InactiveEncounterCharacterRow';
import { useLocalStorage } from '../../../../hooks/use-local-storage.hook';
import { needsRoll, rollFor } from '../../../../lib/initiative';
import NewEnemyModal from '../enemy/NewEnemyModal';
import AddPlayersModal from '../AddPlayersModal';
import { useEncounterDraft } from '../../../../hooks/encounter/use-draft-encounter';
import { Button } from '../../../../components/ui/Button';
import { useUnsavedChangesWarning } from '../../../../hooks/use-unsaved-changes-warning';
import {
  Encounter,
  EncounterCharacter,
  InitiativeOrderCharacter,
} from '../../../../types/encounters';
import type { Player } from '../../../../generated/graphql';
import { showDaisyToast } from '../../../../lib/daisy-toast';
import { useEncounterContext } from '../../../../context/EncounterContext';
import { logger } from '../../../../lib/logger';
import { CondensedDifficultyCalculator } from '../../../../components/encounter-difficulty/CondensedDifficultyCalculator';
import InitiativeRoller from '../../../../components/encounter/InitiativeRoller';
import { generateMongoId } from '../../../../lib/mongo';

interface Props {
  encounter: Encounter;
  players: Player[];
}

const InactiveEncounterTable: React.FC<Props> = ({ players }) => {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const { encounter, setEncounter, handleSave, isSaving } =
    useEncounterContext();
  const {
    draftEncounter,
    handleAddCharacter,
    handleAddPlayers,
    handleUpdateCharacter,
    handleDeleteCharacter,
  } = useEncounterDraft(encounter, players, setHasUnsavedChanges);

  const [hideGuide, setHideGuide] = useLocalStorage('hide-setup-guide', false);
  const viewed = useRef<string | null>(null);
  const missing = draftEncounter.initiativeOrder.filter(needsRoll).length;
  const ready =
    draftEncounter.initiativeOrder.length > 0 &&
    draftEncounter.enemies.length > 0;
  useEffect(() => {
    if (!ready || viewed.current === encounter._id) return;
    viewed.current = encounter._id;
    posthog.capture('encounter_setup_viewed', {
      encounter_id: encounter._id,
      missing_count: missing,
    });
  }, [ready, encounter._id, missing]);

  const onSave = async () => {
    const { success, errors } = await handleSave(draftEncounter, {
      immediate: true,
    });
    if (success) {
      setEncounter(draftEncounter);
      setHasUnsavedChanges(false);
      showDaisyToast('success', 'Encounter saved');
    } else {
      showDaisyToast('error', errors?.join('; ') || 'Failed to save encounter');
    }
  };

  useUnsavedChangesWarning(hasUnsavedChanges);

  const handleUpdateInitiativeOrder = (
    newOrder: InitiativeOrderCharacter[],
  ) => {
    posthog.capture('encounter_initiative_rolled', {
      encounter_id: encounter._id,
      missing_before: missing,
      missing_after: newOrder.filter(needsRoll).length,
    });
    newOrder.forEach((character) => {
      const existingCharacter = draftEncounter.initiativeOrder.find(
        (c) => c._id === character._id,
      );

      if (
        existingCharacter &&
        character.initiative !== existingCharacter.initiative
      ) {
        handleUpdateCharacter(character);
      }
    });
  };

  const startEncounter = async () => {
    if (isSaving || !ready) return;
    const attempt = { encounter_id: encounter._id, missing_count: missing };
    posthog.capture('encounter_start_attempted', attempt);
    const updatedEncounter = {
      ...draftEncounter,
      initiativeOrder: draftEncounter.initiativeOrder.map((c) =>
        needsRoll(c) ? rollFor(c, getMonsterData(c._id)?.stats?.DEX) : c,
      ),
      status: 'active' as const,
    };

    const { success, errors } = await handleSave(updatedEncounter, {
      immediate: true,
    });
    if (success) {
      setHasUnsavedChanges(false);
      posthog.capture('encounter_started', {
        encounter_id: encounter._id,
        auto_rolled_count: missing,
        enemy_count: updatedEncounter.initiativeOrder.filter(
          (c) => c.type === 'enemy',
        ).length,
        player_count: updatedEncounter.initiativeOrder.filter(
          (c) => c.type === 'player',
        ).length,
        npc_count: updatedEncounter.initiativeOrder.filter(
          (c) => c.type === 'npc',
        ).length,
      });
      showDaisyToast('success', 'Encounter started');
      setEncounter(updatedEncounter);
    } else {
      posthog.capture('encounter_start_failed', attempt);
      showDaisyToast(
        'error',
        errors?.join('; ') || 'Failed to start encounter',
      );
    }
  };

  const getMonsterData = (
    characterId: string,
  ): EncounterCharacter | undefined => {
    return (
      draftEncounter.enemies.find((enemy) => enemy._id === characterId) ||
      draftEncounter.npcs?.find((npc) => npc._id === characterId)
    );
  };

  const handleDuplicateCharacter = (
    characterToDuplicate: InitiativeOrderCharacter,
  ) => {
    const fullCharacterData = getMonsterData(characterToDuplicate._id);
    if (!fullCharacterData) {
      logger.error(
        'Could not find full data for character:',
        characterToDuplicate.name,
      );
      showDaisyToast('error', 'Could not duplicate character: data not found.');

      return;
    }
    const duplicatedCharacter = {
      ...fullCharacterData,
      _id: generateMongoId(),
      name: `${fullCharacterData.name}`,
    };
    handleAddCharacter(
      duplicatedCharacter,
      characterToDuplicate.type === 'npc' ? 'npc' : 'enemy',
    );
    showDaisyToast('success', `Duplicated ${characterToDuplicate.name}`);
  };

  const isAllInitiativeSet = missing === 0;

  const totalEnemies = draftEncounter.initiativeOrder.filter(
    (character) => character.type === 'enemy',
  ).length;

  const totalNpcs = draftEncounter.initiativeOrder.filter(
    (character) => character.type === 'npc',
  ).length;

  return (
    <div>
      <section className="mb-4 rounded-xl border border-base-300 bg-base-100 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex-1 min-w-[12rem]">
            <h3 className="font-semibold">Prepare your encounter</h3>
            <p className="text-sm text-base-content/70" aria-live="polite">
              {!ready ? (
                'Add an enemy to start.'
              ) : missing ? (
                <>
                  Initiative set for{' '}
                  {draftEncounter.initiativeOrder.length - missing} of{' '}
                  {draftEncounter.initiativeOrder.length}
                </>
              ) : (
                'All initiatives set'
              )}
            </p>
          </div>
          <Button
            variant="primary"
            label={missing ? 'Roll missing & start combat' : 'Start Encounter'}
            disabled={isSaving || !ready}
            className="w-full sm:w-auto"
            onClick={startEncounter}
          />
        </div>
        {!hideGuide && (
          <div className="mt-3 flex items-center gap-3 border-t border-base-300 pt-2 text-sm">
            <p className="flex-1">
              Players are optional. Starting combat rolls only missing
              initiatives.
            </p>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => setHideGuide(true)}
            >
              Got it
            </button>
          </div>
        )}
        <div className="mt-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <NewEnemyModal
              onAddCharacter={(character, _, type) => {
                handleAddCharacter(character, type);
              }}
              className="w-full btn-outline px-1"
              allowedCharacterTypes={['enemy', 'npc']}
            />
            <AddPlayersModal
              encounterId={encounter._id}
              onAddPlayers={handleAddPlayers}
              players={players}
              selectedCampaignId={encounter.campaignId.toString()}
              currentPlayerIds={draftEncounter.players.map(
                (player) => player._id,
              )}
              className="w-full btn-outline px-1"
            />
            <Button
              variant="secondary"
              label="Save"
              onClick={onSave}
              disabled={isSaving || !hasUnsavedChanges}
              loading={isSaving}
              className="w-full col-span-2 sm:col-span-1"
            />
          </div>
        </div>
      </section>
      <div>
        <div className="flex flex-wrap items-center gap-2 justify-between mb-2">
          <h3 className="text-lg font-semibold">Initiative Order</h3>
          <div className="flex gap-2">
            <span className="badge badge-outline whitespace-nowrap">
              Players:{' '}
              {
                draftEncounter.initiativeOrder.filter(
                  (c) => c.type === 'player',
                ).length
              }
            </span>
            {totalNpcs > 0 && (
              <span className="badge badge-outline whitespace-nowrap">
                NPCs: {totalNpcs}
              </span>
            )}
            <span className="badge badge-outline whitespace-nowrap">
              Enemies: {totalEnemies}
            </span>
          </div>
        </div>

        <div className="bg-base-100 p-2 rounded-md mb-3">
          <CondensedDifficultyCalculator
            enemies={draftEncounter.enemies}
            encounterPlayers={draftEncounter.initiativeOrder.filter(
              (c) => c.type === 'player',
            )}
            players={players}
            className="w-full"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Initiative</th>
                <th>HP</th>
                <th>AC</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {draftEncounter.initiativeOrder.map((character) => (
                <InactiveEncounterCharacterRow
                  key={character._id}
                  character={character}
                  onDelete={() => handleDeleteCharacter(character._id)}
                  onUpdate={handleUpdateCharacter}
                  onDuplicate={
                    character.type === 'player'
                      ? undefined
                      : () => handleDuplicateCharacter(character)
                  }
                  monsterData={getMonsterData(character._id)}
                />
              ))}
            </tbody>
          </table>
        </div>
        {!isAllInitiativeSet && (
          <div className="mt-2 flex flex-col items-end">
            <div className="flex flex-wrap justify-end gap-1">
              <InitiativeRoller
                characters={draftEncounter.initiativeOrder}
                type="player"
                players={players}
                onUpdateInitiative={handleUpdateInitiativeOrder}
                disabled={
                  draftEncounter.initiativeOrder.filter(
                    (c) => c.type === 'player',
                  ).length === 0
                }
              />
              <InitiativeRoller
                characters={draftEncounter.initiativeOrder}
                type="enemy"
                onUpdateInitiative={handleUpdateInitiativeOrder}
                getStatsForCharacter={(id) => {
                  const data = getMonsterData(id);

                  return data && data.stats ? data.stats : undefined;
                }}
                disabled={totalEnemies === 0}
              />
            </div>
          </div>
        )}

        {isAllInitiativeSet && totalEnemies > 0 && (
          <div className="mt-2 flex justify-end">
            <InitiativeRoller
              characters={draftEncounter.initiativeOrder}
              type="enemy"
              onUpdateInitiative={handleUpdateInitiativeOrder}
              getStatsForCharacter={(id) => {
                const data = getMonsterData(id);

                return data && data.stats ? data.stats : undefined;
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default InactiveEncounterTable;
