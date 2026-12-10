import { useState } from 'react';
import { Modal } from '../components/Modal';

/** The user's own alt text for a photo, strip or sticker. */
export function DescribeDialog({ value, onSave, onClose }: { value: string; onSave: (text: string) => void; onClose: () => void }) {
  const [text, setText] = useState(value);
  return (
    <Modal title="Describe this memory" onClose={onClose}>
      <form
        className="new-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(text.trim());
        }}
      >
        <label className="field">
          <span>What does it show?</span>
          <textarea data-autofocus rows={3} maxLength={240} value={text} onChange={(e) => setText(e.target.value)} placeholder="Three of us at the game, scoreboard behind" aria-describedby="describe-help" />
        </label>
        <p className="modal-copy modal-help" id="describe-help">Screen readers read this aloud. It doesn’t show on the board.</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save</button>
        </div>
      </form>
    </Modal>
  );
}
