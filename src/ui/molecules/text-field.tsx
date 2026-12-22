interface Props {
  label: string;
  value: string;
  placeholder: string;
  maxLength: number;
  onChange: (value: string) => void;
}

export const TextField = ({ label, value, placeholder, maxLength, onChange }: Props) => (
  <label className="line-field">
    {label}
    <input
      className="field"
      value={value}
      placeholder={placeholder}
      maxLength={maxLength}
      autoComplete="off"
      enterKeyHint="done"
      onChange={(event) => onChange(event.target.value)}
    />
  </label>
);
