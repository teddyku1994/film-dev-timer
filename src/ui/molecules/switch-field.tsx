import { Switch } from '@/ui/atoms/switch';

interface Props {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const SwitchField = ({ label, checked, onChange }: Props) => (
  <label className="flex min-h-14 cursor-pointer items-center justify-between text-heading font-heading">
    {label}
    <Switch checked={checked} onCheckedChange={(next) => onChange(next)} />
  </label>
);
