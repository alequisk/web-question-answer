export const DefaultLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <main className="min-h-screen text-foreground bg-background">
      {children}
    </main>
  );
};