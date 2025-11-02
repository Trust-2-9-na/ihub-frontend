import React, { useState } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import RoleRedirect from '../../../../../guards/RoleRedirect';
import { useStudentSubmissionWindows } from '../../../../../hooks/useStudentSubmissionWindows';
import { SubmissionWindowsList } from '../../../../../components/proposal/windows';
import { Buttons } from '../../../../../components/buttons';
import {
    Calendar,
    Clock,
    CheckCircle,
    XCircle,
    AlertTriangle,
    RefreshCw,
    Plus,
    FileText,
    Users,
    School,
    GraduationCap
} from 'lucide-react';
import Toast from '../../../../../components/common/Toast';

export default function SubmissionWindowsPage() {
    const [selectedWindow, setSelectedWindow] = useState<string | undefined>(undefined);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

    const {
        windows,
        activeWindows,
        upcomingWindows,
        closedWindows,
        loading,
        error,
        refreshWindows,
        isWindowActive,
        getWindowById
    } = useStudentSubmissionWindows();

    const handleSelectWindow = (windowId: string) => {
        setSelectedWindow(windowId);
        const window = getWindowById(windowId);
        if (window) {
            setToast({
                message: `Selected "${window.title}" for proposal submission`,
                type: 'info'
            });
        }
    };

    const handleCreateProposal = () => {
        if (activeWindows.length === 0) {
            setToast({
                message: 'No active submission windows available. Please check back later.',
                type: 'error'
            });
            return;
        }

        if (selectedWindow && isWindowActive(selectedWindow)) {
            // Navigate to proposal creation with selected window
            window.location.href = `/dashboard/student/proposals/submit-form/application?windowId=${selectedWindow}`;
        } else {
            setToast({
                message: 'Please select an active submission window first.',
                type: 'error'
            });
        }
    };

    const getStatusCounts = () => ({
        active: activeWindows.length,
        upcoming: upcomingWindows.length,
        closed: closedWindows.length,
        total: windows.length
    });

    const statusCounts = getStatusCounts();

    if (loading) {
        return (
            <RoleRedirect allowedRoles={["student"]}>
                <DashboardLayout>
                    <div className="flex items-center justify-center min-h-96">
                        <div className="text-center">
                            <RefreshCw size={48} className="mx-auto text-blue-500 mb-4 animate-spin" />
                            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Submission Windows</h2>
                            <p className="text-gray-600">Please wait while we fetch available submission windows...</p>
                        </div>
                    </div>
                </DashboardLayout>
            </RoleRedirect>
        );
    }

    if (error) {
        return (
            <RoleRedirect allowedRoles={["student"]}>
                <DashboardLayout>
                    <div className="flex items-center justify-center min-h-96">
                        <div className="text-center">
                            <XCircle size={48} className="mx-auto text-red-500 mb-4" />
                            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Windows</h2>
                            <p className="text-gray-600 mb-4">{error}</p>
                            <Buttons
                                onClick={refreshWindows}
                                variant="contained"
                                color="primary"
                                size="medium"
                            >
                                Try Again
                            </Buttons>
                        </div>
                    </div>
                </DashboardLayout>
            </RoleRedirect>
        );
    }

    return (
        <RoleRedirect allowedRoles={["student"]}>
            <DashboardLayout>
                <div className="space-y-8 p-6">
                    {/* Header */}
                    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="p-3 bg-blue-100 rounded-lg">
                                        <Calendar className="w-8 h-8 text-blue-600" />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900">Submission Windows</h1>
                                        <p className="text-gray-600 mt-1">Select a window to submit your research proposals</p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <Buttons
                                        onClick={refreshWindows}
                                        variant="contained"
                                        color="primary"
                                        size="medium"
                                    >
                                        <RefreshCw size={16} className="mr-2" />
                                        Refresh
                                    </Buttons>

                                    {selectedWindow && isWindowActive(selectedWindow) && (
                                        <Buttons
                                            onClick={handleCreateProposal}
                                            variant="contained"
                                            color="primary"
                                            size="medium"
                                        >
                                            <Plus size={16} className="mr-2" />
                                            Create Proposal
                                        </Buttons>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Status Overview */}
                        <div className="px-8 py-6">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

                                <div className="text-center">
                                    <div className="flex items-center justify-center space-x-2 text-gray-600 mb-2">
                                        <FileText size={24} />
                                        <span className="text-2xl font-bold">{statusCounts.total}</span>
                                    </div>
                                    <p className="text-sm font-medium text-gray-900">Total</p>
                                    <p className="text-xs text-gray-500">All windows</p>
                                </div>

                                <div className="text-center">
                                    <div className="flex items-center justify-center space-x-2 text-green-600 mb-2">
                                        <CheckCircle size={24} />
                                        <span className="text-2xl font-bold">{statusCounts.active}</span>
                                    </div>
                                    <p className="text-sm font-medium text-gray-900">Active</p>
                                    <p className="text-xs text-gray-500">Ready for submissions</p>
                                </div>

                                <div className="text-center">
                                    <div className="flex items-center justify-center space-x-2 text-blue-600 mb-2">
                                        <Clock size={24} />
                                        <span className="text-2xl font-bold">{statusCounts.upcoming}</span>
                                    </div>
                                    <p className="text-sm font-medium text-gray-900">Upcoming</p>
                                    <p className="text-xs text-gray-500">Starting soon</p>
                                </div>

                                <div className="text-center">
                                    <div className="flex items-center justify-center space-x-2 text-red-600 mb-2">
                                        <XCircle size={24} />
                                        <span className="text-2xl font-bold">{statusCounts.closed}</span>
                                    </div>
                                    <p className="text-sm font-medium text-gray-900">Closed</p>
                                    <p className="text-xs text-gray-500">No longer accepting</p>
                                </div>

                            </div>
                        </div>
                    </div>




                    {/* Selected Window Details */}
                    {selectedWindow && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                            <div className="flex items-start space-x-3">
                                <Calendar className="w-6 h-6 text-blue-600 mt-0.5" />
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-blue-900 mb-2">
                                        Selected Window: {getWindowById(selectedWindow)?.title}
                                    </h3>
                                    <p className="text-blue-800 mb-4">
                                        {getWindowById(selectedWindow)?.description}
                                    </p>

                                    {isWindowActive(selectedWindow) ? (
                                        <div className="flex items-center space-x-4">
                                            <Buttons
                                                onClick={handleCreateProposal}
                                                variant="contained"
                                                color="primary"
                                                size="medium"
                                            >
                                                <Plus size={16} className="mr-2" />
                                                Create Proposal
                                            </Buttons>
                                        </div>
                                    ) : (
                                        <div className="text-sm text-blue-700">
                                            <p>This window is not currently active for submissions.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}



                    {/* Submission Windows List */}
                    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                        <div className="p-8">
                            <SubmissionWindowsList
                                onSelectWindow={handleSelectWindow}
                                showSelectButton={true}
                                selectedWindowId={selectedWindow}
                                filter="all"
                            />
                        </div>
                    </div>

                    

                    {/* Toast Notifications */}
                    {toast && (
                        <Toast
                            message={toast.message}
                            type={toast.type}
                            onClose={() => setToast(null)}
                        />
                    )}
                </div>
            </DashboardLayout>
        </RoleRedirect>
    );
}
