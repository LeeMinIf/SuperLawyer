/**
 * Front Desk Dashboard Page
 * Main dashboard for Front Desk users
 */

import FrontDeskDashboard from '@/components/front-desk/FrontDeskDashboard';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { isFrontDesk } from '@/lib/front-desk-rbac';

export default async function FrontDeskPage() {
  const session = await auth();

  // Redirect if not Front Desk
  if (!isFrontDesk(session)) {
    redirect('/dashboard/unauthorized');
  }

  return <FrontDeskDashboard />;
}
