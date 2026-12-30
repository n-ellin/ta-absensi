interface DividerProps {
  text?: string;
}

export function Divider({ text }: DividerProps) {
  return (
    <div className="auth-divider d-flex align-items-center gap-2 my-1">
      <hr className="flex-grow-1 m-0" />
      {text && <span>{text}</span>}
      <hr className="flex-grow-1 m-0" />
    </div>
  );
}
