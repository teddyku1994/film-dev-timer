import { Input } from '@/ui/atoms/input';
import { LineField } from '@/ui/molecules/line-field';

interface Props {
  label: string;
  value: string;
  placeholder: string;
  maxLength: number;
  onChange: (value: string) => void;
}

export const TextField = ({ label, onChange, ...field }: Props) => (
  <LineField>
    {label}
    <Input {...field} autoComplete="off" enterKeyHint="done" onChange={(event) => onChange(event.target.value)} />
  </LineField>
);
