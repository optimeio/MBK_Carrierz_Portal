import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, BookOpen, ChevronRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import scheduleService from '../../services/scheduleService';
import { getTrainerProfile } from '../../services/trainerService';
import MobileTrainerLayout from '../../layouts/MobileTrainerLayout';
import IDCardModal from '../../components/modals/IDCardModal';

const TrainerDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [upcomingSchedules, setUpcomingSchedules] = useState([]);
    const [recentSubmissions, setRecentSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showIDCard, setShowIDCard] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [stats, setStats] = useState({
        upcoming: 0,
        completed: 0,
        pending: 0,
        colleges: 0
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                // 1. Get Trainer Profile to get ID
                const profileRes = await getTrainerProfile();
                const trainerId = profileRes.data?.id;

                // Set profile data for immediate access to verification status
                if (profileRes.data) {
                    setProfileData(profileRes.data);
                }


                if (trainerId) {
                    // 2. Get Schedules for current AND previous month to ensure we don't miss recent/boundary items
                    const date = new Date();
                    const month = date.getMonth() + 1;
                    const year = date.getFullYear();

                    const prevDate = new Date();
                    prevDate.setMonth(prevDate.getMonth() - 1);
                    const prevMonth = prevDate.getMonth() + 1;
                    const prevYear = prevDate.getFullYear();

                    const [currentRes, prevRes] = await Promise.all([
                        scheduleService.getTrainerSchedule(trainerId, { month, year }),
                        scheduleService.getTrainerSchedule(trainerId, { month: prevMonth, year: prevYear })
                    ]);

                    // Merge and deduplicate schedules (just in case)
                    const currentSchedules = currentRes.data || [];
                    const prevSchedules = prevRes.data || [];
                    const allSchedulesMap = new Map();

                    [...prevSchedules, ...currentSchedules].forEach(s => {
                        allSchedulesMap.set(s._id || s.id, s);
                    });

                    const allSchedules = Array.from(allSchedulesMap.values());

                    // 3. Process Data
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);

                    const upcoming = [];
                    const recent = [];
                    let completedCount = 0;
                    let pendingCount = 0;
                    const uniqueColleges = new Set();

                    allSchedules.forEach(schedule => {
                        const scheduleDate = new Date(schedule.scheduledDate);
                        scheduleDate.setHours(0, 0, 0, 0);

                        // Count unique colleges
                        if (schedule.collegeId?.name || schedule.college?.name) {
                            uniqueColleges.add(schedule.collegeId?.id || schedule.college?.id);
                        }

                        // Format schedule object
                        const formattedSchedule = {
                            id: schedule._id || schedule.id,
                            college: schedule.collegeId?.name || schedule.college?.name || 'Unknown College',
                            course: schedule.courseId?.name || schedule.course?.name || 'Unknown Course',
                            date: schedule.scheduledDate ? new Date(schedule.scheduledDate).toLocaleDateString() : 'Unscheduled',
                            dayNumber: schedule.dayNumber,
                            status: schedule.attendanceStatus || schedule.status,
                            rawDate: schedule.scheduledDate
                        };

                        if (scheduleDate >= today) {
                            upcoming.push(formattedSchedule);
                        } else {
                            // It's in the past
                            // Include it in recent if it has attendance OR if it's pending (so they can see they missed it)
                            recent.push(formattedSchedule);
                        }

                        if (schedule.status === 'Completed' || schedule.attendanceStatus === 'approved') {
                            completedCount++;
                        } else if (schedule.attendanceStatus === 'pending' || (!schedule.attendanceStatus && scheduleDate < today)) {
                            // Count as pending if explicitly pending OR if it's in the past and no status (missed/pending action)
                            pendingCount++;
                        }
                    });

                    // Sort upcoming by date ascending
                    upcoming.sort((a, b) => new Date(a.rawDate) - new Date(b.rawDate));

                    // Sort recent by date descending
                    recent.sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate));

                    setUpcomingSchedules(upcoming);
                    setRecentSubmissions(recent);
                    setStats({
                        upcoming: upcoming.length,
                        completed: completedCount,
                        pending: pendingCount,
                        colleges: uniqueColleges.size
                    });
                }
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
                // FALLBACK FOR OFFLINE/BYPASS MODE
                setStats({
                    upcoming: 0,
                    completed: 0,
                    pending: 0,
                    colleges: 0
                });
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <MobileTrainerLayout>
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                </div>
            </MobileTrainerLayout>
        );
    }

    return (
        <MobileTrainerLayout>
            {/* Mobile-Optimized Header */}
            <div className="mb-6 flex justify-between items-start">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Welcome!</h1>
                    <p className="mt-1 text-base sm:text-lg font-medium text-indigo-600">{user?.name}</p>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                </div>
                {(profileData?.verificationStatus === 'Verified' || profileData?.verificationStatus === 'verified') && (
                    <button
                        onClick={() => setShowIDCard(true)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-indigo-100 text-indigo-600 rounded-lg shadow-sm text-sm font-medium hover:bg-indigo-50 transition-colors"
                    >
                        <span className="hidden sm:inline">View ID Card</span>
                        <span className="sm:hidden">ID Card</span>
                    </button>
                )}
            </div>

            <IDCardModal
                isOpen={showIDCard}
                onClose={() => setShowIDCard(false)}
                user={profileData || user}
            />



            {/* Mobile-Friendly Stats Grid - 2 columns on mobile */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md p-4 sm:p-5 text-white">
                    <Calendar className="h-7 w-7 sm:h-8 sm:w-8 mb-2 opacity-90" />
                    <div className="text-2xl sm:text-3xl font-bold">{stats.upcoming}</div>
                    <div className="text-xs sm:text-sm mt-1 opacity-90">Upcoming</div>
                </div>

                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-md p-4 sm:p-5 text-white">
                    <Clock className="h-7 w-7 sm:h-8 sm:w-8 mb-2 opacity-90" />
                    <div className="text-2xl sm:text-3xl font-bold">{stats.completed}</div>
                    <div className="text-xs sm:text-sm mt-1 opacity-90">Completed</div>
                </div>

                <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl shadow-md p-4 sm:p-5 text-white">
                    <MapPin className="h-7 w-7 sm:h-8 sm:w-8 mb-2 opacity-90" />
                    <div className="text-2xl sm:text-3xl font-bold">{stats.pending}</div>
                    <div className="text-xs sm:text-sm mt-1 opacity-90">Pending</div>
                </div>

                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-md p-4 sm:p-5 text-white">
                    <BookOpen className="h-7 w-7 sm:h-8 sm:w-8 mb-2 opacity-90" />
                    <div className="text-2xl sm:text-3xl font-bold">{stats.colleges}</div>
                    <div className="text-xs sm:text-sm mt-1 opacity-90">Colleges</div>
                </div>
            </div>

            {/* Mobile-Optimized Upcoming Sessions */}
            <div className="bg-white rounded-xl shadow-sm mb-6">
                <div className="px-4 py-3 border-b border-gray-200">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900">Upcoming Sessions</h3>
                </div>
                <div className="p-3">
                    {upcomingSchedules.length > 0 ? (
                        <div className="space-y-3">
                            {upcomingSchedules.map((schedule) => (
                                <div
                                    key={schedule.id}
                                    onClick={() => navigate(`/trainer/schedule?date=${schedule.rawDate}`)}
                                    className="bg-blue-50 rounded-lg p-4 border border-blue-100 active:bg-blue-100 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <p className="text-sm sm:text-base font-semibold text-gray-900">{schedule.college}</p>
                                            <p className="text-xs sm:text-sm text-gray-600 mt-1">{schedule.course}</p>
                                            <div className="flex items-center mt-2 space-x-2">
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    Day {schedule.dayNumber}
                                                </span>
                                                <span className="text-xs sm:text-sm text-gray-500">{schedule.date}</span>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0 ml-2" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 py-4 text-center">No upcoming sessions</p>
                    )}
                </div>
            </div>

            {/* Mobile-Optimized Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm">
                <div className="px-4 py-3 border-b border-gray-200">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900">Recent Activity</h3>
                </div>
                <div className="p-3">
                    {recentSubmissions.length > 0 ? (
                        <div className="space-y-3">
                            {recentSubmissions.map((submission) => (
                                <div
                                    key={submission.id}
                                    onClick={() => navigate(`/trainer/schedule?date=${submission.rawDate}`)}
                                    className={`rounded-lg p-4 border transition-colors cursor-pointer ${submission.status === 'pending' || submission.status === 'inprogress'
                                        ? 'bg-yellow-50 border-yellow-200'
                                        : 'bg-gray-50 border-gray-200'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <p className="text-sm sm:text-base font-medium text-gray-900">{submission.college}</p>
                                            <p className="text-xs sm:text-sm text-gray-500 mt-1">{submission.date}</p>
                                        </div>
                                        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold ${submission.status === 'approved'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {submission.status ? (submission.status.charAt(0).toUpperCase() + submission.status.slice(1)) : 'Pending'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 py-4 text-center">No recent submissions</p>
                    )}
                </div>
            </div>
        </MobileTrainerLayout>
    );
};

export default TrainerDashboard;
