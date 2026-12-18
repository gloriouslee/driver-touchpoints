import { CheckCircle2 } from "lucide-react";

export function Choices({ label, options, value, select }) {
  return <fieldset>
    <legend>{label}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map(option => (
        <button key={option} aria-pressed={option === value} onClick={() => select(option)}>{option}</button>
      ))}
    </div>
  </fieldset>;
}

export function Result({ children }) {
  return <div role="status" className="response">
    <CheckCircle2 size={19} className="shrink-0 mt-0.5" />
    <div>{children}</div>
  </div>;
}
