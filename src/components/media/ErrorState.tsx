export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-punch/40 bg-punch/10 p-5 text-sm text-white light:text-ink">
      {message}
    </div>
  );
}
