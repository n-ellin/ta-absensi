export function StudentAvatar({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  return (
    <span className="activity-avatar" aria-hidden="true">
      {(words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")}
    </span>
  );
}
