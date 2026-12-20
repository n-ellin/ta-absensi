interface ErrorTextProps {
  message?: string;
}

export function ErrorText({ message }: ErrorTextProps) {
  if (!message) return null;

  return (
    <p
      className="text-danger mt-1 mb-0"
      style={{ fontSize: "0.75rem" }}
      role="alert"
    >
      {message}
    </p>
  );
}
