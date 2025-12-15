// Admin layout - no additional sidebar needed
// Navigation is handled by the main sidebar dropdown
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
