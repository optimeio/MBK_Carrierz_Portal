import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PlusIcon, PencilSquareIcon, TrashIcon, ArrowLeftIcon, ChevronDownIcon, ChevronUpIcon, EyeIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import CollegeModal from '../../components/modals/CollegeModal';
import CourseModal from '../../components/modals/CourseModal';
import PasswordConfirmationModal from '../../components/modals/PasswordConfirmationModal';
import { api } from '../../services/api';

const CompanyDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [company, setCompany] = useState(null);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDetails = async (showLoading = true) => {
        if (showLoading) setLoading(true);
        try {
            const [companyRes, coursesRes] = await Promise.all([
                api.get(`/companies/${id}?_t=${Date.now()}`),
                api.get(`/courses?companyId=${id}&_t=${Date.now()}`)
            ]);
            setCompany(companyRes);

            // For each course, fetch its colleges
            const coursesData = coursesRes || [];
            console.log('Fetched courses:', coursesData);

            const coursesWithColleges = await Promise.all(coursesData.map(async (course) => {
                try {
                    const collegesRes = await api.get(`/colleges?courseId=${course._id}&_t=${Date.now()}`);
                    // Defensive check: ensure we have an array
                    const colleges = Array.isArray(collegesRes) ? collegesRes : (collegesRes.data || []);
                    console.log(`Fetched colleges for course ${course._id}:`, colleges);
                    return { ...course, colleges };
                } catch (err) {
                    console.error(`Error fetching colleges for course ${course._id}:`, err);
                    return { ...course, colleges: [] };
                }
            }));

            setCourses(coursesWithColleges);
        } catch (err) {
            console.error('Error fetching company details:', err);
            if (err.response) {
                console.error('Response data:', err.response.data);
                console.error('Response status:', err.response.status);
            }
            setError('Failed to load company details');
        } finally {
            if (showLoading) setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchDetails();
        }
    }, [id]);

    const [expandedCourse, setExpandedCourse] = useState(null);
    const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);

    const [isCollegeModalOpen, setIsCollegeModalOpen] = useState(false);
    const [editingCollege, setEditingCollege] = useState(null);
    const [selectedCourseId, setSelectedCourseId] = useState(null);

    // Delete Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteItem, setDeleteItem] = useState(null); // { type: 'course'|'college', id, name, parentId }

    // Course Handlers
    const handleAddCourse = () => {
        setEditingCourse(null);
        setIsCourseModalOpen(true);
    };

    const handleEditCourse = (course, e) => {
        e.stopPropagation();
        setEditingCourse(course);
        setIsCourseModalOpen(true);
    };

    const handleDeleteCourse = (courseId, e) => {
        e.stopPropagation();
        const course = courses.find(c => c._id === courseId);
        setDeleteItem({
            type: 'course',
            id: courseId,
            name: course?.title || 'this course',
        });
        setIsDeleteModalOpen(true);
    };

    const handleDeleteCollege = (collegeId, courseId) => {
        // Need to find college name for display
        let collegeName = 'this college';
        const course = courses.find(c => c._id === courseId);
        if (course && course.colleges) {
            const college = course.colleges.find(c => c._id === collegeId);
            if (college) collegeName = college.name;
        }

        setDeleteItem({
            type: 'college',
            id: collegeId,
            name: collegeName,
            parentId: courseId
        });
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async (password) => {
        if (!deleteItem) return;

        try {
            // 1. Verify Password
            const verifyRes = await api.post('/users/verify-password', { password });
            if (!verifyRes.success) {
                throw new Error(verifyRes.message || 'Incorrect password');
            }

            // 2. Proceed with Delete based on type
            if (deleteItem.type === 'course') {
                console.log('Deleting course:', deleteItem.id);
                await api.delete(`/courses/${deleteItem.id}`);
                setCourses(courses.filter(d => d._id !== deleteItem.id));
                alert('Course deleted successfully!');
            } else if (deleteItem.type === 'college') {
                console.log('Deleting college:', deleteItem.id);
                await api.delete(`/colleges/${deleteItem.id}`);
                setCourses(prevCourses => prevCourses.map(course => {
                    if (course._id === deleteItem.parentId) {
                        return {
                            ...course,
                            colleges: (course.colleges || []).filter(c => c._id !== deleteItem.id)
                        };
                    }
                    return course;
                }));
                alert('College deleted successfully!');
            }

            setIsDeleteModalOpen(false);
            setDeleteItem(null);

        } catch (error) {
            console.error('Error deleting item:', error);
            alert(error.response?.data?.message || error.message || 'Failed to delete item');
            if (error.message.includes('password')) {
                throw error;
            }
        }
    };

    const handleSaveCourse = async (data) => {
        try {
            if (editingCourse) {
                await api.put(`/courses/${editingCourse._id}`, data);
            } else {
                await api.post('/courses', { ...data, companyId: id });
            }
            fetchDetails(); // Refresh all data
            setIsCourseModalOpen(false);
        } catch (error) {
            console.error('Error saving course:', error);
            alert('Failed to save course');
        }
    };

    const toggleCourse = (courseId) => {
        if (expandedCourse === courseId) {
            setExpandedCourse(null);
        } else {
            setExpandedCourse(courseId);
        }
    };

    // College Handlers
    const handleAddCollege = (courseId, e) => {
        e.stopPropagation();
        console.log('handleAddCollege called with courseId:', courseId);
        setSelectedCourseId(courseId);
        setEditingCollege(null);
        setIsCollegeModalOpen(true);
        // Auto-expand
        setExpandedCourse(courseId);
    };

    const handleEditCollege = (college, courseId) => {
        setSelectedCourseId(courseId);
        setEditingCollege(college);
        setIsCollegeModalOpen(true);
    };

    const handleSaveCollege = async (data) => {
        try {
            console.log('Saving college data:', data);
            let savedCollege;

            if (editingCollege) {
                savedCollege = await api.put(`/colleges/${editingCollege._id}`, data);
            } else {
                console.log('handleSaveCollege selectedCourseId:', selectedCourseId);
                const payload = { ...data, companyId: id, courseId: selectedCourseId };
                console.log('Creating college with payload:', payload);
                savedCollege = await api.post('/colleges', payload);
            }

            // Refresh data from server to ensure consistency
            await fetchDetails(false);

            setIsCollegeModalOpen(false);

            // Ensure expanded
            if (selectedCourseId && expandedCourse !== selectedCourseId) {
                setExpandedCourse(selectedCourseId);
            }

        } catch (error) {
            console.error('Error saving college:', error);
            const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message;
            alert(`Failed to save college: ${errorMsg}`);
        }
    };

    if (loading && !company) return <div className="p-8 text-center">Loading...</div>;
    if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
    if (!company) return <div className="p-8 text-center">Company not found</div>;

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex justify-between items-center">
                <button
                    onClick={() => navigate('/companies')}
                    className="flex items-center text-gray-600 hover:text-gray-900"
                >
                    <ArrowLeftIcon className="h-5 w-5 mr-2" />
                    Back to Companies
                </button>
                <button
                    onClick={fetchDetails}
                    className="flex items-center text-indigo-600 hover:text-indigo-900"
                >
                    <ArrowPathIcon className="h-5 w-5 mr-2" />
                    Refresh Data
                </button>
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Company Details</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">Details and configuration.</p>
                </div>
                <div className="border-t border-gray-200">
                    <dl>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Company Name</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{company.name}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Admin Name</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{company.adminName}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Admin Email</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{company.email}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Subscription Plan</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{company.plan}</dd>
                        </div>
                    </dl>
                </div>
            </div>

            <div className="sm:flex sm:items-center mb-6">
                <div className="sm:flex-auto">
                    <h2 className="text-xl font-semibold text-gray-900">Courses</h2>
                    <p className="mt-2 text-sm text-gray-700">
                        Manage courses and their colleges.
                    </p>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                        type="button"
                        onClick={handleAddCourse}
                        className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                    >
                        <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                        Add Course
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {courses.map((course) => {
                    const colleges = course.colleges || [];
                    return (
                        <div key={course._id} className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
                            <div className="px-4 py-4 sm:px-6 bg-gray-50 flex flex-col justify-between">
                                <div
                                    className="flex items-center justify-between mb-4 cursor-pointer"
                                    onClick={() => toggleCourse(course._id)}
                                >
                                    {expandedCourse === course._id ? (
                                        <ChevronUpIcon className="h-5 w-5 text-gray-500 mr-3" />
                                    ) : (
                                        <ChevronDownIcon className="h-5 w-5 text-gray-500 mr-3" />
                                    )}
                                    <div>
                                        <h3 className="text-lg font-medium leading-6 text-gray-900">{course.title}</h3>
                                        <p className="text-sm text-gray-500">{course.courseHead ? `Head: ${course.courseHead}` : 'No course head assigned'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <button
                                        onClick={(e) => handleAddCollege(course._id, e)}
                                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                    >
                                        <PlusIcon className="-ml-0.5 mr-2 h-4 w-4" aria-hidden="true" />
                                        Add College
                                    </button>
                                    <button
                                        onClick={(e) => handleEditCourse(course, e)}
                                        className="text-indigo-600 hover:text-indigo-900"
                                    >
                                        <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                    <button
                                        onClick={(e) => handleDeleteCourse(course._id, e)}
                                        className="text-red-600 hover:text-red-900"
                                    >
                                        <TrashIcon className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>

                            {expandedCourse === course._id && (
                                <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                                    {colleges.length > 0 ? (
                                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                            <table className="min-w-full divide-y divide-gray-300">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">College Name</th>
                                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Zone</th>
                                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">City</th>
                                                        <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Actions</span></th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200 bg-white">
                                                    {colleges.map((college) => (
                                                        <tr key={college._id}>
                                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                                <button
                                                                    onClick={() => navigate(`/companies/college/${college._id}`)}
                                                                    className="text-indigo-600 hover:text-indigo-900 hover:underline"
                                                                >
                                                                    {college.name}
                                                                </button>
                                                            </td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                                <span className="inline-flex rounded-full bg-blue-100 px-2 text-xs font-semibold leading-5 text-blue-800">{college.zone}</span>
                                                            </td>
                                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{college.city}</td>
                                                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                                <button
                                                                    onClick={() => navigate(`/companies/college/${college._id}`)}
                                                                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                                                                    title="View Details"
                                                                >
                                                                    <EyeIcon className="h-5 w-5" aria-hidden="true" />
                                                                </button>
                                                                <button onClick={() => handleEditCollege(college, course._id)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                                                                    <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />
                                                                </button>
                                                                <button onClick={() => handleDeleteCollege(college._id, course._id)} className="text-red-600 hover:text-red-900">
                                                                    <TrashIcon className="h-5 w-5" aria-hidden="true" />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 text-center py-4">No colleges added to this course yet.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <CourseModal
                open={isCourseModalOpen}
                onClose={() => setIsCourseModalOpen(false)}
                onSave={handleSaveCourse}
                initialData={editingCourse}
            />

            <CollegeModal
                open={isCollegeModalOpen}
                onClose={() => setIsCollegeModalOpen(false)}
                onSave={handleSaveCollege}
                initialData={editingCollege}
                courses={courses}
                defaultCourseId={selectedCourseId}
            />

            <PasswordConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setDeleteItem(null);
                }}
                onConfirm={handleConfirmDelete}
                title={`Delete ${deleteItem?.type === 'course' ? 'Course' : 'College'}`}
                message={`Are you sure you want to delete ${deleteItem?.type} "${deleteItem?.name}"? This action cannot be undone.`}
            />
        </div>
    );
};

export default CompanyDetails;
