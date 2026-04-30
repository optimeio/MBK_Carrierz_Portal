import { courses } from '../data/aboutContent';
import styles from '../pages/AboutPage.module.css';
import CourseCard from './CourseCard';
import SectionHeader from './SectionHeader';

export default function CoursesSection() {
  return (
    <section id="courses" className={`${styles.section} ${styles.coursesSection}`} aria-labelledby="courses-title">
      <SectionHeader
        id="courses-title"
        eyebrow="Explore Programs"
        title="Courses"
        align="center"
      >
        Explore premium MBK programs built for practical learning, career readiness, and real-world technical execution.
      </SectionHeader>

      <div className={styles.courseGrid}>
        {courses.map((course) => (
          <CourseCard key={course.title} course={course} />
        ))}
      </div>
    </section>
  );
}
