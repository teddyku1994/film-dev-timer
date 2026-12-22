import {
  agitationRanges,
  describeAgitation,
  USUAL_AGITATION,
  type Agitation,
} from '../domain/agitation';
import { NO_CHEMISTRY, STEP_RANGE, type Chemistry, type Step } from '../domain/profile';
import { Sheet } from './Sheet';
import { TextField } from './TextField';
import { TimeField } from './TimeField';

const CHEMISTRY: [keyof Chemistry, string, string][] = [
  ['product', 'Product', 'e.g. ID-11'],
  ['dilution', 'Dilution', 'e.g. 1+1'],
  ['temperature', 'Temperature', 'e.g. 20°C'],
];

const AGITATION: [keyof Agitation, string][] = [
  ['initialSeconds', 'Agitate first'],
  ['restSeconds', 'Then rest'],
  ['agitateSeconds', 'Then agitate'],
];

interface Props {
  step: Step;
  label: string;
  /** A new custom step needs its name first. */
  isNew: boolean;
  onChange: (change: Partial<Step>) => void;
  onDelete: () => void;
  onClose: () => void;
}

/** Everything about one step. Changes are saved as they are made. */
export function StepSheet({ step, label, isNew, onChange, onDelete, onClose }: Props) {
  const { agitation, chemistry = NO_CHEMISTRY } = step;

  return (
    <Sheet title={label} startTyping={isNew} onClose={onClose}>
      <TextField
        label="Name"
        value={step.name}
        placeholder={label}
        maxLength={40}
        onChange={(name) => onChange({ name })}
      />

      <div className="time-row time-row-main">
        <span aria-hidden="true">Time</span>
        <TimeField
          label={`Time for ${label}`}
          seconds={step.seconds}
          range={STEP_RANGE}
          by={15}
          onChange={(seconds) => onChange({ seconds })}
        />
      </div>

      <fieldset className="chemistry">
        <legend>Chemistry</legend>
        {CHEMISTRY.map(([key, name, example]) => (
          <TextField
            key={key}
            label={name}
            value={chemistry[key]}
            placeholder={example}
            maxLength={40}
            onChange={(value) => onChange({ chemistry: { ...chemistry, [key]: value } })}
          />
        ))}
      </fieldset>

      <fieldset className="agitation">
        <label className="switch">
          <span>Agitate</span>
          <input
            type="checkbox"
            role="switch"
            checked={agitation !== null}
            onChange={(event) => onChange({ agitation: event.target.checked ? USUAL_AGITATION : null })}
          />
        </label>
        {agitation && (
          <>
            {AGITATION.map(([key, name]) => (
              <div className="time-row" key={key}>
                <span aria-hidden="true">{name}</span>
                <TimeField
                  label={name}
                  seconds={agitation[key]}
                  range={agitationRanges(agitation)[key]}
                  by={5}
                  onChange={(seconds) => onChange({ agitation: { ...agitation, [key]: seconds } })}
                />
              </div>
            ))}
            <p className="note">{describeAgitation(step, agitation)}.</p>
          </>
        )}
      </fieldset>

      <button className="button button-delete" onClick={onDelete}>
        Delete step
      </button>
    </Sheet>
  );
}
