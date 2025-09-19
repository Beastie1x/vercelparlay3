export const ProviderIcon = ({ name }: { name: string }) => {
  const short = name.replace(/[^A-Za-z]/g, '').slice(0,3).toUpperCase();
  return (
    <div className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold">
      {short}
    </div>
  );
};
