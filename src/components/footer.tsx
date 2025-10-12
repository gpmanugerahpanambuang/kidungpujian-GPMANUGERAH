export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto py-4 px-4 md:px-6">
        <p className="text-center text-sm">
          &copy; {new Date().getFullYear()} ANUGERAH – Jemaat GPM Panambuang.
        </p>
      </div>
    </footer>
  );
}
