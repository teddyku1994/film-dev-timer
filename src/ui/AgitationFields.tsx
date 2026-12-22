import { useId, useState, type ReactNode } from 'react';
import {
  agitationBrief,
  agitationRanges,
  describeAgitation,
  USUAL_AGITATION,
  type Agitation,
} from '../domain/agitation';
import type { Step } from '../domain/profile';
import { DurationInput } from './DurationInput';

const FIELDS: [keyof Agitation, string][] = [
  ['initialSeconds', 'Agitate first'],
  ['restSeconds', 'then rest'],
  ['agitateSeconds', 'then agitate'],
];

interface Props {
  step: Step;
  label: string;
  onChange: (agitation: Agitation | null) => void;
  /** Shares the closed line, so a row stays two lines high. */
  children: ReactNode;
}

/** One line per step. Turning agitation on, or tapping the pattern, opens its three times. */
export function AgitationFields({ step, label, onChange, children }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const { agitation } = step;

  return (
    <>
      <div className="agitation-line">
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            aria-label={`Agitate during ${label}`}
            checked={agitation !== null}
            onChange={(event) => {
              setIsOpen(event.target.checked);
              onChange(event.target.checked ? USUAL_AGITATION : null);
            }}
          />
          {!agitation && 'Agitate'}
        </label>
        {agitation && (
          <button
            className="button button-quiet agitation-brief numerals"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? 'Close' : agitationBrief(step, agitation)}
          </button>
        )}
        {children}
      </div>
      {agitation && isOpen && (
        <div className="agitation-panel" id={panelId}>
          {FIELDS.map(([key, name]) => (
            <div className="agitation-field" key={key}>
              <span aria-hidden="true">{name}</span>
              <DurationInput
                label={`${name}, ${label}`}
                seconds={agitation[key]}
                range={agitationRanges(agitation)[key]}
                onChange={(seconds) => onChange({ ...agitation, [key]: seconds })}
              />
            </div>
          ))}
          <p className="note numerals">{describeAgitation(step, agitation)}.</p>
        </div>
      )}
    </>
  );
}
