import React, { useEffect, useRef } from 'react';
import { EncounterCharacter } from '../../../types/encounters';
import CloseButton from '../../../components/ui/CloseButton';
import MonsterStatBlock from '../../../components/encounter/MonsterStatBlock';
import { closeDialog, showDialog } from '../../../hooks/use-modal';

interface Props {
  monster?: EncounterCharacter;
  isOpen: boolean;
  onClose: () => void;
}

const MonsterDetailModal: React.FC<Props> = ({ monster, isOpen, onClose }) => {
  const modalRef = useRef<HTMLDialogElement>(null);
  const shouldOpen = isOpen && !!monster;

  useEffect(() => {
    if (shouldOpen) {
      showDialog(modalRef.current);
    } else {
      closeDialog(modalRef.current);
    }
  }, [shouldOpen]);

  if (!monster) return null;

  return (
    <dialog
      className="modal"
      ref={modalRef}
      onClose={isOpen ? onClose : undefined}
    >
      <div className="modal-box max-w-4xl">
        <CloseButton onClick={onClose} />
        {isOpen && <MonsterStatBlock monster={monster} />}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
};

export default MonsterDetailModal;
