import React, { useEffect, useRef, useState } from 'react';
import ActiveEncounterCharacterRow from './ActiveEncounterCharacterRow';
import DeadCharacterRow from './DeadCharacterRow';
import { useLocalStorage } from '../../../../hooks/use-local-storage.hook';
import { Button } from '../../../../components/ui/Button';
import type { Player } from '../../../../generated/graphql';
import { useEncounterContext } from '../../../../context/EncounterContext';
import { showDaisyToast } from '../../../../lib/daisy-toast';
import { useEncounterTurnManagement } from '../../../../hooks/encounter/use-encounter-turn-management';
import { Encounter, EncounterCharacter } from '../../../../types/encounters';
import { getCurrentCharacter } from '../../../../lib/encounterUtils';
import NewEnemyModal from '../enemy/NewEnemyModal';
import AddPlayersModal from '../AddPlayersModal';
import MonsterStatBlock from '../../../../components/encounter/MonsterStatBlock';
import { useMediaQuery } from '../../../../hooks/use-media-query';

const TURN_TOAST_ID = 'turn-change';
const TURN_TOAST_DURATION = 2000;

interface ActiveEncounterTableContentProps {
  players: Player[];
}

const ActiveEncounterTableContent: React.FC<
  ActiveEncounterTableContentProps
> = ({ players: _ }) => {
  const { encounter, setEncounter, handleSave } = useEncounterContext();
  const [showDeadPool, setShowDeadPool] = useState(false);
  const scrollableListRef = useRef<HTMLDivElement>(null);
  const characterRowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const hasStatPanel = useMediaQuery('(min-width: 1024px)');
  const [statPanelCharacterId, setStatPanelCharacterId] = useState<
    string | null
  >(null);

  const onSave = (newEncounter: Encounter) => {
    handleSave(newEncounter).then((result) => {
      if (!result.success && !result.cancelled) {
        showDaisyToast(
          'error',
          result.errors?.join('; ') || 'Failed to save encounter',
        );
      }
    });
    setEncounter(newEncounter);

    const previousCharacter = getCurrentCharacter(
      encounter.initiativeOrder,
      encounter.currentTurn ?? 1,
    );
    const nextCharacter = getCurrentCharacter(
      newEncounter.initiativeOrder,
      newEncounter.currentTurn ?? 1,
    );
    const hasTurnChanged =
      newEncounter.currentTurn !== encounter.currentTurn ||
      newEncounter.currentRound !== encounter.currentRound;

    if (
      nextCharacter &&
      (nextCharacter._id !== previousCharacter?._id ||
        (hasTurnChanged &&
          newEncounter.initiativeOrder === encounter.initiativeOrder))
    ) {
      showDaisyToast('success', `${nextCharacter.name}'s turn`, {
        replaceId: TURN_TOAST_ID,
        duration: TURN_TOAST_DURATION,
      });
    }
  };

  const {
    currentCharacter,
    sortedCharacters,
    deadCharacters,
    handleNextTurn,
    handlePreviousTurn,
    handleUpdateCharacter,
    handleAddCharacterToActive,
    handleAddPlayersToActive,
  } = useEncounterTurnManagement(encounter, onSave);
  const currentTurnNumber = Math.max(
    1,
    sortedCharacters.findIndex((c) => c._id === currentCharacter._id) + 1,
  );

  const [hideHint, setHideHint] = useLocalStorage('hide-turn-hint', false);
  const upcoming = sortedCharacters[currentTurnNumber] ?? sortedCharacters[0];
  const currentCharacterId = currentCharacter?._id;

  useEffect(() => {
    const list = scrollableListRef.current;
    const row = currentCharacterId
      ? characterRowRefs.current[currentCharacterId]
      : null;
    if (!list || !row) return;

    const listRect = list.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const offset =
      rowRect.top - listRect.top - (listRect.height - rowRect.height) / 2;

    list.scrollTo({ top: list.scrollTop + offset, behavior: 'smooth' });
  }, [currentCharacterId, currentTurnNumber]);

  const getMonsterData = (
    characterId: string,
  ): EncounterCharacter | undefined => {
    return (
      encounter.enemies.find((enemy) => enemy._id === characterId) ||
      encounter.npcs?.find((npc) => npc._id === characterId)
    );
  };

  const currentCharacterHasStats =
    currentCharacter?.type !== 'player' &&
    Boolean(currentCharacterId && getMonsterData(currentCharacterId));

  useEffect(() => {
    if (currentCharacterId && currentCharacterHasStats) {
      setStatPanelCharacterId(currentCharacterId);
    }
  }, [currentCharacterId, currentCharacterHasStats]);

  const statPanelMonster = statPanelCharacterId
    ? getMonsterData(statPanelCharacterId)
    : undefined;
  const statPanelCharacter = statPanelCharacterId
    ? encounter.initiativeOrder.find((c) => c._id === statPanelCharacterId)
    : undefined;

  const handleReviveCharacter = (characterId: string) => {
    const characterToRevive = encounter.initiativeOrder.find(
      (char) => char._id === characterId,
    );

    if (characterToRevive) {
      const monsterData = getMonsterData(characterId);
      const maxHP = monsterData?.maxHP || characterToRevive.maxHP || 1;

      handleUpdateCharacter({
        ...characterToRevive,
        currentHP: 1,
        maxHP: maxHP,
      });

      showDaisyToast(
        'success',
        `${characterToRevive.name} has been revived with 1 HP!`,
      );
    }
  };

  return (
    <div className="w-full max-w-full lg:flex lg:items-start lg:gap-4">
      <div className="w-full min-w-0 flex flex-col lg:flex-1">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 mb-2 w-full items-center justify-center rounded-lg p-2 border border-base-300  bg-base-100">
          <div className="flex flex-col items-center gap-2 w-full sm:mt-2 md:mt-0 sm:w-1/2 ">
            <div className="flex flex-wrap gap-2 justify-center items-center mb-2">
              <span className="badge  badge-outline">
                Round {encounter.currentRound ?? 1}
              </span>
              <span className="badge  badge-outline">
                Turn {currentTurnNumber}
              </span>
            </div>
            <div className="flex flex-row gap-2 w-full">
              <Button
                variant="secondary"
                label="Previous"
                className="btn-sm w-full flex-1 disabled:bg-secondary/25"
                onClick={handlePreviousTurn}
                disabled={
                  sortedCharacters.length === 0 ||
                  (currentTurnNumber === 1 &&
                    (encounter.currentRound ?? 1) <= 1)
                }
              />
              <Button
                variant="primary"
                label="Next Turn"
                disabled={!upcoming}
                className="btn-sm w-full flex-1"
                onClick={() => {
                  handleNextTurn();
                  setHideHint(true);
                }}
              />
            </div>
            {upcoming && (
              <p className="text-sm truncate max-w-full">
                Up next <strong>{upcoming.name}</strong>
              </p>
            )}
            {!hideHint &&
              upcoming &&
              currentTurnNumber === 1 &&
              (encounter.currentRound ?? 1) <= 1 && (
                <div className="flex items-center gap-2 text-sm text-base-content/70">
                  Use Next Turn when a combatant finishes.
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setHideHint(true)}
                  >
                    Got it
                  </button>
                </div>
              )}
          </div>
          <div className="flex flex-row sm:flex-col gap-2 w-full sm:w-1/4 sm:ml-4">
            <div className="w-full flex-1">
              <NewEnemyModal
                onAddCharacter={(character, initiative, type) => {
                  if (initiative !== undefined) {
                    handleAddCharacterToActive(character, initiative, type);
                  }
                }}
                requireInitiative={true}
                className="btn-sm w-full"
                buttonVariant="accent"
              />
            </div>
            <div className="w-full flex-1">
              <AddPlayersModal
                encounterId={encounter._id}
                onAddPlayers={(playersWithInitiative) => {
                  handleAddPlayersToActive(playersWithInitiative);
                }}
                players={_}
                selectedCampaignId={encounter.campaignId.toString()}
                currentPlayerIds={encounter.players.map((p) => p._id)}
                className="btn-sm w-full"
                buttonVariant="accent"
                requireInitiative={true}
              />
            </div>
          </div>
        </div>

        <div
          ref={scrollableListRef}
          className="relative h-full max-h-[60vh] sm:max-h-[70vh] mb-4 overflow-y-auto overscroll-auto"
        >
          <div className="space-y-2 w-full bg-base-100 rounded-lg p-2 border border-base-300">
            {sortedCharacters.map((character) => (
              <ActiveEncounterCharacterRow
                key={character._id}
                ref={(el) => {
                  characterRowRefs.current[character._id] = el;
                }}
                character={character}
                isCurrentTurn={character._id === currentCharacter._id}
                onUpdateCharacter={handleUpdateCharacter}
                monsterData={
                  character.type !== 'player'
                    ? getMonsterData(character._id)
                    : undefined
                }
                onViewStats={
                  hasStatPanel
                    ? () => setStatPanelCharacterId(character._id)
                    : undefined
                }
                isStatsShown={
                  hasStatPanel && statPanelCharacterId === character._id
                }
              />
            ))}
          </div>
        </div>

        {deadCharacters.length > 0 && (
          <div className="mt-6 p-4 bg-base-200 rounded-lg border border-base-300">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-semibold flex items-center">
                <span className="mr-2">☠️</span>
                Dead Pool
                <span className="ml-2 badge badge-sm badge-error">
                  {deadCharacters.length}
                </span>
              </h3>
              <button
                className="btn btn-xs btn-ghost"
                onClick={() => setShowDeadPool(!showDeadPool)}
              >
                {showDeadPool ? 'Hide' : 'Show'}
              </button>
            </div>

            {showDeadPool ? (
              <div className="space-y-2 mt-3">
                {deadCharacters.map((character) => (
                  <DeadCharacterRow
                    key={character._id}
                    character={character}
                    monsterData={
                      character.type === 'enemy'
                        ? getMonsterData(character._id)
                        : undefined
                    }
                    onRevive={() => handleReviveCharacter(character._id)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-sm text-base-content/70 italic mt-1">
                {deadCharacters.length} characters are in the dead pool
              </div>
            )}
          </div>
        )}
      </div>

      {hasStatPanel && (
        <aside
          aria-label="Stat block"
          className="w-96 shrink-0 sticky top-16 max-h-[calc(100vh-5rem)] overflow-y-auto rounded-lg border border-base-300 bg-base-100 p-4"
        >
          {statPanelMonster ? (
            <>
              {statPanelCharacterId === currentCharacterId && (
                <span className="badge badge-primary badge-sm mb-2">
                  Current Turn
                </span>
              )}
              <MonsterStatBlock
                monster={statPanelMonster}
                displayName={statPanelCharacter?.name}
                compact
              />
            </>
          ) : (
            <p className="text-sm text-base-content/70">
              A monster&apos;s stat block shows here on its turn. Use View Stats
              on any row to look at another one.
            </p>
          )}
        </aside>
      )}
    </div>
  );
};

export default ActiveEncounterTableContent;
