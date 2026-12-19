import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import CompleteProfileForm from './CompleteProfileForm';

export default async function CompleteProfilePage() {
  const user = await getCurrentUser();

  if (!user) redirect('/login');
  if (user.email) redirect('/dashboard');

  return <CompleteProfileForm />;
}
