import { useState } from 'react';

import { CHEMICAL_RANGE, WATER_RANGE, type Dilution } from '@/domain/profile';
import { useNumberField } from '@/hooks/use-number-field';
import { FieldHint } from '@/ui/atoms/field-hint';
import { Input } from '@/ui/atoms/input';
import { InfoTip } from '@/ui/molecules/info-tip';
import { LineFieldGroup } from '@/ui/molecules/line-field';

interface Props {
  value: Dilution;
  onChange: (value: Dilution) => void;
}

/** Parts of chemical and parts of water, as on the bottle. */
export function DilutionField({ value, onChange }: Props) {
  const [row, setRow] = useState<HTMLDivElement | null>(null);
  const chemical = useNumberField(value.chemical, CHEMICAL_RANGE, (parts) => onChange({ ...value, chemical: parts }));
  const water = useNumberField(value.water, WATER_RANGE, (parts) => onChange({ ...value, water: parts }));
  const hint = chemical.hint || water.hint;

  return (
    <LineFieldGroup ref={setRow} aria-label="Dilution">
      <div className="flex items-center">
        Dilution
        <InfoTip label="About dilution" anchor={row}>
          The first number is parts of chemical, the second is parts of water. 1+50 means 1 part chemical to 50 parts
          water. Some labels write this as 1:50. For undiluted stock, use 1+0.
        </InfoTip>
      </div>
      <div className="flex items-center gap-2">
        <Input {...chemical.input} variant="filled" className="w-18" aria-label="Parts of chemical" placeholder="1" />
        <span className="text-field font-semibold text-foreground" aria-hidden="true">
          +
        </span>
        <Input {...water.input} variant="filled" className="w-18" aria-label="Parts of water" placeholder="50" />
      </div>
      {hint && (
        <FieldHint className="pt-1.5 pb-2.5" id={hint.id}>
          {hint.text}
        </FieldHint>
      )}
    </LineFieldGroup>
  );
}
