interface ErrorTextProps {
  message?: string;
  id?: string;
}

export function ErrorText({ message, id }: ErrorTextProps) {
  if (!message) return null;

  return (
    <p
      id={id}
      className="ui-field__error"
      role="alert"
    >
      {message}
    </p>
  );
}
