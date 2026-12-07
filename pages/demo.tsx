import { NextPage } from 'next';
import { NextSeo } from 'next-seo';
import { useCallback, useEffect, useMemo, useState } from 'react';
import posthog from 'posthog-js';
import EncounterContent from './encounters/[id]/EncounterContent';
import ErrorBoundary from '../components/ErrorBoundary';
import { EncounterProvider } from '../context/EncounterContext';
import {
  applyMonsterDataToEnemy,
  createEmptyEnemy,
  loadMonsterCatalog,
} from '../hooks/use-monsters.hook';
import {
  buildDemoEncounter,
  buildDemoPlayers,
  createDemoStorage,
  DEMO_MONSTER_NAMES,
  readStoredDemoEncounter,
  writeStoredDemoEncounter,
} from '../lib/demoEncounter';
import { Encounter, EncounterCharacter } from '../types/encounters';

const SIGN_UP_URL = '/api/auth/login?returnTo=%2Fencounters';

const loadFreshEncounter = async (): Promise<Encounter> => {
  const { monsters } = await loadMonsterCatalog();

  const monstersByName: Record<string, EncounterCharacter | undefined> = {};
  DEMO_MONSTER_NAMES.forEach((name) => {
    const monster = monsters.find((m) => m.name === name);
    if (monster) {
      monstersByName[name] = applyMonsterDataToEnemy(
        createEmptyEnemy(),
        monster,
      );
    }
  });

  const encounter = buildDemoEncounter(monstersByName);
  if (!encounter) throw new Error('Demo monsters are missing');

  return encounter;
};

const DemoPage: NextPage = () => {
  const [encounter, setEncounter] = useState<Encounter | null>(null);
  const [version, setVersion] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const players = useMemo(() => buildDemoPlayers(), []);

  const startFresh = useCallback(async () => {
    setHasFailed(false);
    try {
      const fresh = await loadFreshEncounter();
      writeStoredDemoEncounter(null);
      setEncounter(fresh);
      setIsFinished(false);
      setVersion((v) => v + 1);
    } catch {
      setHasFailed(true);
    }
  }, []);

  useEffect(() => {
    const stored = readStoredDemoEncounter();
    if (stored && stored.status !== 'completed') {
      setEncounter(stored);

      return;
    }
    posthog.capture('demo_started');
    startFresh();
  }, [startFresh]);

  const storage = useMemo(
    () => (encounter ? createDemoStorage(encounter) : null),
    [encounter],
  );

  const handleLeave = useCallback(() => {
    posthog.capture('demo_finished');
    writeStoredDemoEncounter(null);
    setIsFinished(true);
  }, []);

  const handleCrash = useCallback((error: Error) => {
    posthog.captureException(error);
    writeStoredDemoEncounter(null);
  }, []);

  const handleReset = () => {
    posthog.capture('demo_reset');
    startFresh();
  };

  return (
    <>
      <NextSeo
        title="Free D&D 5e Initiative Tracker Demo, No Login"
        description="Try the encounter manager without an account. Run a sample D&D 5e combat with initiative order, HP tracking, conditions and full monster stat blocks."
        canonical="https://encountermanager.com/demo/"
        openGraph={{
          url: 'https://encountermanager.com/demo/',
          title: 'Free D&D 5e Initiative Tracker Demo, No Login',
          description:
            'Run a sample D&D 5e combat with initiative order, HP tracking, conditions and full monster stat blocks. No account needed.',
          site_name: 'Encounter Manager',
        }}
      />
      <div className="bg-base-200">
        <div className="px-4 pt-4">
          <div className="rounded-lg border border-primary/40 bg-base-100 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <div className="flex-1 min-w-0">
              <h1 className="text-base sm:text-lg font-bold">
                Demo encounter, no account needed
              </h1>
              <p className="text-sm text-base-content text-opacity-80">
                Run this sample combat as you would at the table. Changes stay
                in this browser.
                <span className="hidden sm:inline">
                  {' '}
                  Sign up free to build and save your own encounters.
                </span>
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={handleReset}
              >
                Reset demo
              </button>
              <a
                href={SIGN_UP_URL}
                className="btn btn-sm btn-primary"
                onClick={() =>
                  posthog.capture('demo_signup_clicked', { from: 'banner' })
                }
              >
                Sign up free
              </a>
            </div>
          </div>
        </div>

        {hasFailed && (
          <div className="p-4">
            <div className="rounded-lg bg-base-100 p-6 text-center">
              <p className="mb-3">The demo encounter could not load.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => startFresh()}
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {!hasFailed && !encounter && (
          <div
            className="flex items-center justify-center min-h-[40vh]"
            role="status"
            aria-label="Loading demo"
          >
            <div className="loading loading-spinner loading-lg text-primary"></div>
          </div>
        )}

        {!hasFailed && isFinished && (
          <div className="p-4">
            <div className="rounded-lg bg-base-100 p-8 text-center flex flex-col items-center gap-3">
              <h2 className="text-2xl font-bold">Encounter finished</h2>
              <p className="max-w-md text-base-content text-opacity-80">
                That is a full combat. With a free account you can build your
                own encounters, save your party and pick up where you left off.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleReset}
                >
                  Run it again
                </button>
                <a
                  href={SIGN_UP_URL}
                  className="btn btn-primary"
                  onClick={() =>
                    posthog.capture('demo_signup_clicked', { from: 'finish' })
                  }
                >
                  Sign up free
                </a>
              </div>
            </div>
          </div>
        )}

        {!hasFailed && encounter && storage && !isFinished && (
          <ErrorBoundary
            key={version}
            onError={handleCrash}
            fallback={
              <div className="p-4">
                <div
                  role="alert"
                  className="rounded-lg bg-base-100 p-6 text-center"
                >
                  <p className="mb-3">
                    The demo ran into a problem. Restart it to carry on.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => startFresh()}
                  >
                    Restart demo
                  </button>
                </div>
              </div>
            }
          >
            <EncounterProvider
              initialEncounter={encounter}
              storage={storage}
              isDemo
              onLeave={handleLeave}
            >
              <EncounterContent players={players} />
            </EncounterProvider>
          </ErrorBoundary>
        )}
      </div>
    </>
  );
};

export default DemoPage;
