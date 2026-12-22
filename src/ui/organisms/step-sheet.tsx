import { agitationRanges, describeAgitation, USUAL_AGITATION, type Agitation } from '@/domain/agitation';
import { NO_CHEMISTRY, STEP_RANGE, type Step } from '@/domain/profile';
import { Button } from '@/ui/atoms/button';
import { Note } from '@/ui/atoms/note';
import { DilutionField } from '@/ui/molecules/dilution-field';
import { SettingRow } from '@/ui/molecules/setting-row';
import { Sheet } from '@/ui/molecules/sheet';
import { SwitchField } from '@/ui/molecules/switch-field';
import { TemperatureField } from '@/ui/molecules/temperature-field';
import { TextField } from '@/ui/molecules/text-field';
import { TimeField } from '@/ui/molecules/time-field';

const AGITATION: [keyof Agitation, string][] = [
  ['initialSeconds', 'Agitate first'],
  ['restSeconds', 'Then rest'],
  ['agitateSeconds', 'Then agitate'],
];

interface Props {
  step: Step;
  label: string;
  /** The part of its end that goes to pouring out, when there is no agitation. */
  pourOutSeconds: number;
  /** A new custom step needs its name first. */
  isNew: boolean;
  onChange: (change: Partial<Step>) => void;
  onDelete: () => void;
  onClose: () => void;
}

/** Everything about one step but its times for push and pull. Changes are saved as they are made. */
export function StepSheet({ step, label, pourOutSeconds, isNew, onChange, onDelete, onClose }: Props) {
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

      <SettingRow className="min-h-19 border-b text-muted-foreground">
        <span aria-hidden="true">{step.pushPull ? 'Normal time' : 'Time'}</span>
        <TimeField
          label={`Time for ${label}`}
          size="lg"
          seconds={step.seconds}
          range={STEP_RANGE}
          by={15}
          onChange={(seconds) => onChange({ seconds })}
        />
      </SettingRow>

      <fieldset>
        <legend className="pt-6.5 pb-0.5 text-heading font-heading">Chemistry</legend>
        <TextField
          label="Product"
          value={chemistry.product}
          placeholder="e.g. ID-11"
          maxLength={40}
          onChange={(product) => onChange({ chemistry: { ...chemistry, product } })}
        />
        <DilutionField
          value={chemistry.dilution}
          onChange={(dilution) => onChange({ chemistry: { ...chemistry, dilution } })}
        />
        <TemperatureField
          value={chemistry.temperature}
          onChange={(temperature) => onChange({ chemistry: { ...chemistry, temperature } })}
        />
      </fieldset>

      <fieldset className="mt-4">
        <SwitchField
          label="Agitate"
          checked={agitation !== null}
          onChange={(checked) => onChange({ agitation: checked ? USUAL_AGITATION : null })}
        />
        {agitation && (
          <>
            {AGITATION.map(([key, name]) => (
              <SettingRow key={key}>
                <span aria-hidden="true">{name}</span>
                <TimeField
                  label={name}
                  seconds={agitation[key]}
                  range={agitationRanges(agitation)[key]}
                  by={5}
                  onChange={(seconds) => onChange({ agitation: { ...agitation, [key]: seconds } })}
                />
              </SettingRow>
            ))}
            <Note className="px-0 pt-1.5">
              {describeAgitation({ ...step, seconds: step.seconds - pourOutSeconds }, agitation)}.
            </Note>
          </>
        )}
      </fieldset>

      <Button variant="plain" className="text-primary" onClick={onDelete}>
        Delete step
      </Button>
    </Sheet>
  );
}
