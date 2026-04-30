import LegacyPortalShell from '@/features/legacyPortal/LegacyPortalShell';
import LegacyCourseDetailsPage from '@/features/legacyPortal/LegacyCourseDetailsPage';

export const metadata = {
  title: 'Course Details | MBK Technology',
  description: 'Detailed course information from MBK Technology training programs.',
};

export default function CourseDetailsRoutePage() {
  return (
    <LegacyPortalShell>
      <LegacyCourseDetailsPage />
    </LegacyPortalShell>
  );
}
