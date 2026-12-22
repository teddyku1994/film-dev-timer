import { CHEMICAL_RANGE, WATER_RANGE, type Dilution } from '@/domain/profile';
import { useNumberField } from '@/hooks/use-number-field';
import { InfoTip } from '@/ui/molecules/info-tip';

interface Props {
  value: Dilution;
  onChange: (value: Dilution) => void;
}

/** Parts of chemical and parts of water, as on the bottle. */
export function DilutionField({ value, onChange }: Props) {
  const chemical = useNumberField(value.chemical, CHEMICAL_RANGE, (parts) => onChange({ ...value, chemical: parts }));
  const water = useNumberField(value.water, WATER_RANGE, (parts) => onChange({ ...value, water: parts }));
  const hint = chemical.hint || water.hint;

  return (
    <div className="line-field" role="group" aria-label="Dilution">
      <span className="with-tip">
        Dilution
        <InfoTip label="About dilution">
          The first number is parts of chemical, the second is parts of water. 1+50 means 1 part chemical to 50 parts
          water. Some labels write this as 1:50. For undiluted stock, use 1+0.
        </InfoTip>
      </span>
      <span className="with-unit">
        <input {...chemical.input} aria-label="Parts of chemical" placeholder="1" />
        <span className="unit" aria-hidden="true">
          +
        </span>
        <input {...water.input} aria-label="Parts of water" placeholder="50" />
      </span>
      {hint && (
        <span className="field-hint" id={hint.id}>
          {hint.text}
        </span>
      )}
    </div>
  );
}
