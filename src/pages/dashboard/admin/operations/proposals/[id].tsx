import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons/index';
import { operationsAdminProposalApi } from '../../../../../lib/api/proposals';
import { ProposalSubmission } from '../../../../../types/proposal';
import { fetchCohorts as fetchCohortsAPI, transformCohortAPI, assignStudentsToCohort } from '../../../../../lib/api/cohorts';
import { tokenStorage } from '../../../../../lib/utils/tokenStorage';
import {
    ArrowLeft,
    Download,
    Eye,
    FileText,
    Clock,
    User,
    CheckCircle,
    XCircle,
    Calendar,
    Tag,
    DollarSign,
    CalendarDays,
    File,
    ExternalLink,
    Loader2
} from 'lucide-react';


export default function ProposalDetailsPage() {
    const router = useRouter();
    const { id } = router.query;
    const { user } = useAuth();

    const [proposal, setProposal] = useState<any>(null);
    const [apiProposal, setApiProposal] = useState<ProposalSubmission | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    const [showPdfViewer, setShowPdfViewer] = useState(false);
    const [selectedFile, setSelectedFile] = useState<any>(null);
    const [blobUrl, setBlobUrl] = useState<string | null>(null);
    const [loadingPdf, setLoadingPdf] = useState(false);
    const [pdfError, setPdfError] = useState<string | null>(null);

    // Comment and cohort assignment states
    const [reviewComment, setReviewComment] = useState('');
    const [showCohortModal, setShowCohortModal] = useState(false);
    const [selectedCohort, setSelectedCohort] = useState('');
    const [cohorts, setCohorts] = useState<any[]>([]);
    const [loadingCohorts, setLoadingCohorts] = useState(false);




    // Fetch proposal details
    const fetchProposal = async () => {

        
        if (!id || typeof id !== 'string') {
            setError('Invalid proposal ID');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            console.log('🔍 Fetching proposal with ID:', id);
            
            // Since the backend doesn't have a specific endpoint for single proposals,
            // we'll get all proposals and filter by ID
            const response = await operationsAdminProposalApi.getProposals(1, 100); // Get up to 100 proposals
            console.log('📥 All proposals API response:', response);
            console.log('📊 Response success:', response.success);
            console.log('📊 Response data:', response.data);
            console.log('📊 Response message:', response.message);
            
            if (response.success && response.data) {
                // Find the specific proposal by ID
                const foundProposal = response.data.find((proposal: any) => 
                    proposal.id === id || proposal.proposal_id?.toString() === id
                );
                
                if (foundProposal) {
                    console.log('✅ Found specific proposal:', foundProposal);
                    console.log('📋 Proposal title:', foundProposal.title);
                    console.log('📋 Proposal status:', foundProposal.status);
                    setProposal(foundProposal);
                    setApiProposal(foundProposal);
                } else {
                    console.error('❌ Proposal not found in list');
                    setError('Proposal not found');
                    setToast({
                        message: 'Proposal not found',
                        type: 'error'
                    });
                }
            } else {
                console.error('❌ API returned error:', response.message);
                console.error('❌ Response structure:', response);
                setError(response.message || 'Failed to fetch proposals');
                setToast({
                    message: `Error: ${response.message || 'Failed to fetch proposals'}`,
                    type: 'error'
                });
            }
        } catch (err) {
            console.error('❌ Error fetching proposals:', err);
            console.error('❌ Error details:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch proposals';  
            setError(errorMessage);
            setToast({
                message: `Error: ${errorMessage}`,
                type: 'error'
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProposal();
    }, [id]);



    // Fetch cohorts for assignment
    const fetchCohorts = async () => {
        try {
            setLoadingCohorts(true);
            console.log('🔍 Fetching cohorts for assignment...');
            console.log('🔍 API Base URL:', process.env.NEXT_PUBLIC_API_BASE_URL);

            // Fetch cohorts from the actual API
            const response = await fetchCohortsAPI(1, 50); // Get up to 50 cohorts
            console.log('📥 Cohorts API response:', response);

            if (response.data && response.data.cohorts) {
                console.log('📊 Raw cohorts data:', response.data.cohorts);
                
                // Transform API cohorts to the format expected by the modal
                const transformedCohorts = response.data.cohorts.map(apiCohort => {
                    const transformed = transformCohortAPI(apiCohort);
                    return {
                        id: transformed.id,
                        title: transformed.name,
                        status: transformed.status,
                        description: transformed.description,
                        startDate: transformed.startDate,
                        endDate: transformed.endDate
                    };
                });

                console.log('✅ Successfully fetched cohorts:', transformedCohorts);
                setCohorts(transformedCohorts);
            } else {
                console.warn('No cohorts data received from API');
                console.warn('Response structure:', response);
                setCohorts([]);
            }
        } catch (error) {
            console.error('❌ Error fetching cohorts:', error);
            console.error('❌ Error details:', error instanceof Error ? error.message : 'Unknown error');
            console.error('❌ Error stack:', error instanceof Error ? error.stack : 'No stack trace');
            setToast({
                message: `Failed to fetch cohorts: ${error instanceof Error ? error.message : 'Unknown error'}`,
                type: 'error'
            });
            // Set empty array on error to prevent UI issues
            setCohorts([]);
        } finally {
            setLoadingCohorts(false);
        }
    };

    const handleApproveProposal = async () => {
        if (!id || typeof id !== 'string') return;

        // Show cohort assignment modal
        setShowCohortModal(true);
        await fetchCohorts();
    };

    const handleConfirmApproval = async () => {
        if (!id || typeof id !== 'string') return;

        try {
            setLoading(true);
            console.log(`🔍 Approving proposal ${id} with comment: ${reviewComment}`);

            // Get cohort name for the API request
            const cohortName = selectedCohort ? cohorts.find(c => c.id === selectedCohort)?.title : (proposal?.windowTitle || 'NET');

            // First, approve the proposal using the new API
            const response = await operationsAdminProposalApi.approveProposal(id, {
                comments: reviewComment || 'Proposal approved by Operations Admin',
                decision: 'Approved',
                cohort_name: cohortName
            });

            if (response.success) {
                // If a cohort is selected, assign the student to that cohort
                if (selectedCohort && proposal?.studentId) {
                    try {
                        console.log(`🔗 Assigning student ${proposal.studentId} to cohort ${selectedCohort}`);
                        await assignStudentsToCohort(selectedCohort, [proposal.studentId]);
                        console.log('✅ Student assigned to cohort successfully');
                    } catch (assignmentError) {
                        console.warn('⚠️ Failed to assign student to cohort:', assignmentError);
                        // Don't fail the entire approval process if cohort assignment fails
                    }
                }

                setToast({
                    message: `Proposal approved successfully${cohortName ? ` and student assigned to ${cohortName}` : ''}`,
                    type: 'success'
                });

                // Close modal and reset states
                setShowCohortModal(false);
                setReviewComment('');
                setSelectedCohort('');

                // Refresh proposal data
                await fetchProposal();
            } else {
                throw new Error(response.message || 'Failed to approve proposal');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to approve proposal';
            console.error('❌ Error approving proposal:', errorMessage);
            setToast({ message: `Error: ${errorMessage}`, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleRejectProposal = async () => {
        if (!id || typeof id !== 'string') return;

        try {
            setLoading(true);
            console.log(`🔍 Rejecting proposal ${id} with comment: ${reviewComment}`);

            // Get cohort name for the API request
            const cohortName = proposal?.windowTitle || 'NET';

            const response = await operationsAdminProposalApi.declineProposal(id, {
                comments: reviewComment || 'Proposal rejected by Operations Admin',
                decision: 'Rejected',
                cohort_name: cohortName
            });

            if (response.success) {
                setToast({ message: 'Proposal rejected successfully', type: 'success' });
                // Reset comment field
                setReviewComment('');
                // Refresh proposal data
                await fetchProposal();
            } else {
                throw new Error(response.message || 'Failed to reject proposal');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to reject proposal';
            console.error('❌ Error rejecting proposal:', errorMessage);
            setToast({ message: `Error: ${errorMessage}`, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadFile = async (file: any) => {
        try {
            const proposalId = id || proposal?.id || proposal?.proposal_id;
            const documentUrl = file?.url || file?.document_url || proposal?.document_url;
            
            console.log('🔍 Download attempt - Proposal ID:', proposalId);
            console.log('🔍 Download attempt - File:', file);
            console.log('🔍 Download attempt - Document URL:', documentUrl);
            console.log('🔍 Download attempt - Proposal object:', proposal);
            
            // Check if document_url is a blob URL
            if (documentUrl && typeof documentUrl === 'string' && documentUrl.startsWith('blob:')) {
                console.log('📦 Document URL is a blob URL, attempting direct download...');
                
                try {
                    // Try to fetch the blob URL directly (only works if blob still exists in memory)
                    const response = await fetch(documentUrl);
                    
                    if (response.ok) {
                        const blob = await response.blob();
                        const url = window.URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        
                        // Extract filename from blob URL or use default
                        const filenameMatch = documentUrl.match(/([^/]+\.pdf)$/);
                        const filename = filenameMatch ? filenameMatch[1] : `proposal_${proposalId}.pdf`;
                        
                        link.href = url;
                        link.download = filename;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        window.URL.revokeObjectURL(url);
                        
                        setToast({ message: `Downloaded ${filename}`, type: 'success' });
                        console.log('✅ Downloaded directly from blob URL');
                        return;
                    }
                } catch (blobError) {
                    console.warn('⚠️ Failed to download from blob URL (blob may no longer exist):', blobError);
                    // Fall through to backend download
                }
            }
            
            if (!proposalId) {
                console.error('❌ Proposal ID is missing!');
                alert('Proposal ID not found');
                return;
            }
            
            console.log('📤 Calling downloadProposal with ID:', proposalId);
            
            // Use the API function - backend should handle blob URLs by extracting UUID
            await operationsAdminProposalApi.downloadProposal(proposalId);
            setToast({ message: `Downloading ${file?.name || 'document'}`, type: 'success' });
        } catch (error) {
            console.error('❌ Failed to download proposal:', error);
            console.error('❌ Error details:', {
                error,
                message: error instanceof Error ? error.message : 'Unknown error',
                stack: error instanceof Error ? error.stack : undefined
            });
            
            const errorMessage = error instanceof Error ? error.message : 'Failed to download proposal. Please try again.';
            
            // Show more detailed error to user if available
            setToast({ 
                message: errorMessage, 
                type: 'error' 
            });
        }
    };

    const handleViewPdf = (file: any) => {
        setSelectedFile(file);
        setShowPdfViewer(true);
    };

    const handleClosePdfViewer = () => {
        // Clean up blob URL when closing
        if (blobUrl) {
            window.URL.revokeObjectURL(blobUrl);
            setBlobUrl(null);
        }
        setShowPdfViewer(false);
        setSelectedFile(null);
        setPdfError(null);
        setLoadingPdf(false);
    };

    // Load PDF file when viewer opens
    useEffect(() => {
        if (!showPdfViewer || !selectedFile) {
            // Clean up blob URL when viewer is closed
            if (blobUrl) {
                window.URL.revokeObjectURL(blobUrl);
                setBlobUrl(null);
            }
            return;
        }

        let currentBlobUrl: string | null = null;

        const loadPdf = async () => {
            try {
                setLoadingPdf(true);
                setPdfError(null);

                // Clean up previous blob URL if exists
                if (blobUrl) {
                    window.URL.revokeObjectURL(blobUrl);
                    setBlobUrl(null);
                }

                const tokenData = tokenStorage.getTokenData();
                const token = tokenData?.token;

                // Use proposal ID from the router to construct the download URL
                const proposalId = id || proposal?.id || proposal?.proposal_id;
                
                if (!proposalId) {
                    throw new Error('Proposal ID is required to download the document');
                }

                // Use direct backend URL with CORS (backend already configured with CORS headers)
                // This avoids proxy issues with binary file responses
                const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
                const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;
                const downloadUrl = `${normalizedBackend}/api/admin/download/proposal/${proposalId}`;

                console.log('📖 Loading PDF from download API (direct with CORS):', downloadUrl);
                console.log('📖 Proposal ID:', proposalId);
                console.log('📖 Using direct backend call with CORS');

                // Fetch the PDF with authentication - CORS is handled by backend
                let response;
                try {
                    response = await fetch(downloadUrl, {
                        method: 'GET',
                        headers: {
                            'Authorization': token ? `Bearer ${token}` : '',
                        },
                        credentials: 'include',
                    });

                    // No fallback needed - this is the correct endpoint

                    // If we get an error (including 500), try to read the error message
                    if (!response.ok) {
                        try {
                            const clonedResponse = response.clone();
                            const errorText = await clonedResponse.text();
                            console.error(`❌ Error response from ${downloadUrl}:`, response.status, errorText);
                            
                            // Try to parse as JSON
                            try {
                                const errorJson = JSON.parse(errorText);
                                console.error('❌ Error details:', errorJson);
                            } catch {
                                // Not JSON, that's okay
                            }
                        } catch (readError) {
                            console.error('❌ Could not read error response');
                        }
                    }
                } catch (fetchError: any) {
                    console.error('❌ Fetch error with download endpoint:', fetchError);
                    throw new Error(`Network error: Unable to fetch PDF. Error: ${fetchError?.message || 'Unknown error'}`);
                }

                if (!response || !response.ok) {
                    let errorMessage = `Failed to load PDF: ${response ? `${response.status} ${response.statusText}` : 'No response'}`;
                    
                    // Try to get error message from response
                    if (response) {
                        try {
                            const clonedResponse = response.clone();
                            const errorText = await clonedResponse.text();
                            try {
                                const errorJson = JSON.parse(errorText);
                                errorMessage = errorJson.message || errorJson.error || errorMessage;
                            } catch {
                                // Not JSON
                                if (errorText) {
                                    errorMessage = `${errorMessage} - ${errorText.substring(0, 200)}`;
                                }
                            }
                        } catch {}
                    }
                    
                    throw new Error(errorMessage);
                }

                // Get the file as array buffer
                const arrayBuffer = await response.arrayBuffer();

                if (arrayBuffer.byteLength === 0) {
                    throw new Error('Received empty file from server');
                }

                // Verify it's a PDF by checking magic bytes
                const uint8Array = new Uint8Array(arrayBuffer.slice(0, 4));
                const pdfMagic = String.fromCharCode(...uint8Array);
                console.log('🔍 First 4 bytes:', pdfMagic);
                
                if (!pdfMagic.startsWith('%PDF')) {
                    console.warn('⚠️ File may not be a valid PDF, but continuing...');
                }

                // Create blob with PDF type
                const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
                console.log('📦 Blob created, size:', blob.size);

                // Create blob URL
                const url = window.URL.createObjectURL(blob);
                currentBlobUrl = url;
                setBlobUrl(url);
                console.log('✅ Blob URL created:', url);
            } catch (error) {
                console.error('❌ Failed to load PDF:', error);
                setPdfError(error instanceof Error ? error.message : 'Failed to load PDF');
            } finally {
                setLoadingPdf(false);
            }
        };

        loadPdf();

        // Cleanup: revoke blob URL when component unmounts or dependencies change
        return () => {
            if (currentBlobUrl) {
                window.URL.revokeObjectURL(currentBlobUrl);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showPdfViewer, selectedFile?.url]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved': return 'bg-green-100 text-green-800';
            case 'rejected': return 'bg-red-100 text-red-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'draft': return 'bg-blue-100 text-blue-800';
            case 'disabled': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'approved': return <CheckCircle size={16} />;
            case 'rejected': return <XCircle size={16} />;
            case 'pending': return <Clock size={16} />;
            case 'draft': return <FileText size={16} />;
            default: return <Clock size={16} />;
        }
    };

    const goBack = () => {
        router.back();
    };

    if (loading) {
        return (
            <ProtectedRoute allowedRoles={["admin"]}>
                <PrivilegeGuard
                    privilegeId="proposal_read"
                    requireOpsAdmin={true}
                    fallback={
                        <div className="min-h-screen flex items-center justify-center bg-gray-50">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                <p className="text-gray-600">Loading proposal details...</p>
                            </div>
                        </div>
                    }
                >
                    <DashboardLayout>
                        <div className="min-h-screen flex items-center justify-center bg-gray-50">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                <p className="text-gray-600">Loading proposal details...</p>
                            </div>
                        </div>
                    </DashboardLayout>
                </PrivilegeGuard>
            </ProtectedRoute>
        );
    }

    // Debug logging
    console.log('🔍 Render state check:');
    console.log('📊 Loading:', loading);
    console.log('📊 Error:', error);
    console.log('📊 Proposal:', proposal);
    console.log('📊 Proposal exists:', !!proposal);
    console.log('📊 Proposal title:', proposal?.title);

    if (error || !proposal) {
        console.log('❌ Showing error/not found state');
        return (
            <ProtectedRoute allowedRoles={["admin"]}>
                <PrivilegeGuard
                    privilegeId="proposal_read"
                    requireOpsAdmin={true}
                    fallback={
                        <div className="min-h-screen flex items-center justify-center bg-gray-50">
                            <div className="text-center">
                                <XCircle size={64} className="mx-auto text-red-400 mb-4" />
                                <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
                                <p className="text-gray-600 mb-4">
                                    You need Operations Admin privileges to view proposal details.
                                </p>
                            </div>
                        </div>
                    }
                >
                    <DashboardLayout>
                        <div className="min-h-screen flex items-center justify-center bg-gray-50">
                            <div className="text-center">
                                <XCircle size={64} className="mx-auto text-red-400 mb-4" />
                                <h1 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Proposal</h1>
                                <p className="text-gray-600 mb-4">{error || 'Proposal not found'}</p>
                                <div className="space-x-4">
                                    <Buttons
                                        onClick={goBack}
                                        className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                    >
                                        <ArrowLeft size={16} className="mr-2" />
                                        Go Back
                                    </Buttons>
                                    <Buttons
                                        onClick={fetchProposal}
                                        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                                    >
                                        Try Again
                                    </Buttons>
                                </div>
                            </div>
                        </div>
                    </DashboardLayout>
                </PrivilegeGuard>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute allowedRoles={["admin"]}>
            <PrivilegeGuard
                privilegeId="proposal_read"
                requireOpsAdmin={true}
                fallback={
                    <div className="min-h-screen flex items-center justify-center bg-gray-50">
                        <div className="text-center">
                            <XCircle size={64} className="mx-auto text-red-400 mb-4" />
                            <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
                            <p className="text-gray-600 mb-4">
                                You need Operations Admin privileges to view proposal details.
                            </p>
                        </div>
                    </div>
                }
            >
                <DashboardLayout>
                    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
                        <div className="max-w-6xl mx-auto space-y-8 p-6">
                            {/* Header */}
                            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                                <div className="flex items-center space-x-4">
                                    <Buttons
                                        onClick={goBack}
                                        className="p-3 border border-gray-200 rounded-lg shadow-sm text-gray-600 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
                                    >
                                        <ArrowLeft size={20} />
                                    </Buttons>
                                    <div className="flex-1">
                                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                            {proposal.title || 'Untitled Proposal'}
                                        </h1>
                                        <div className="flex items-center space-x-6 text-sm text-gray-600">
                                            <div className="flex items-center">
                                                <User size={16} className="mr-2" />
                                                <span>Submitted by: {proposal.submitted_by || proposal.student?.name || 'Unknown Student'}</span>
                                            </div>
                                            <div className="flex items-center">
                                                <Calendar size={16} className="mr-2" />
                                                <span>{proposal.submittedAt ? new Date(proposal.submittedAt).toLocaleDateString() : 'Unknown date'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center">
                                        <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(proposal.status)} shadow-sm`}>
                                            {getStatusIcon(proposal.status)}
                                            <span className="ml-2 capitalize">{proposal.status || 'unknown'}</span>
                                        </span>
                                    </div>
                                </div>
                            </div>



                            {/* Proposal Details */}
                            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
                                <div className="space-y-8">
                                    {/* Category and Subfield */}
                                    <div className="flex flex-wrap gap-6">
                                        <div className="flex items-center bg-blue-50 px-4 py-3 rounded-lg border border-blue-200">
                                            <Tag size={18} className="text-blue-600 mr-3" />
                                            <div>
                                                <span className="text-sm text-blue-600 font-medium">Category</span>
                                                <p className="text-lg font-semibold text-blue-900">{proposal.category}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-green-50 px-4 py-3 rounded-lg border border-green-200">
                                            <Tag size={18} className="text-green-600 mr-3" />
                                            <div>
                                                <span className="text-sm text-green-600 font-medium">Subfield</span>
                                                <p className="text-lg font-semibold text-green-900">{proposal.subfield}</p>
                                            </div>
                                        </div>
                                    </div>



                                    {/* Abstract */}
                                    <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 border border-gray-200">
                                        <div className="flex items-center mb-4">
                                            <FileText size={20} className="text-gray-600 mr-3" />
                                            <h3 className="text-xl font-semibold text-gray-900">Abstract</h3>
                                        </div>
                                        <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm">
                                            <p className="text-gray-700 leading-relaxed">
                                                {proposal.abstract || 'No description available'}
                                            </p>
                                        </div>
                                    </div>



                                {/* Proposal Overview 
                                <div className="bg-white shadow rounded-lg p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h2 className="text-xl font-semibold text-gray-900">
                                                {proposal.title || 'Untitled Proposal'}
                                            </h2>
                                            <p className="text-gray-600 mt-2">
                                                {proposal.abstract || 'No description available'}
                                            </p>
                                        </div>
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(proposal.status)}`}>
                                            {getStatusIcon(proposal.status)}
                                            <span className="ml-2 capitalize">{proposal.status || 'unknown'}</span>
                                        </span>
                                    </div>
                                </div>
                                */}





                                    {/* Documents Section */}
                                    {proposal.files && proposal.files.length > 0 && (
                                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
                                            <div className="flex items-center mb-6">
                                                <File size={20} className="text-purple-600 mr-3" />
                                                <h3 className="text-xl font-semibold text-gray-900">Documents</h3>
                                            </div>
                                            <div className="space-y-4">
                                                {proposal.files.map((file: any, index: number) => (
                                                    <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center">
                                                                <div className="bg-purple-100 p-2 rounded-lg mr-4">
                                                                    <File size={20} className="text-purple-600" />
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-semibold text-gray-900">{file.name}</p>
                                                                    <p className="text-xs text-gray-500">
                                                                        {file.size ? `${(file.size / 1024).toFixed(1)} KB` : 'Unknown size'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="flex space-x-2 items-center">
                                                                {file && typeof file === 'object' && (file.url || file.document_url || proposal?.document_url) && (
                                                                    <>
                                                                        <Buttons 
                                                                            variant="outlined" 
                                                                            size="small" 
                                                                            onClick={() => handleViewPdf(file)}
                                                                            title="Open Document"
                                                                            className="text-blue-600 hover:text-blue-700 border-blue-300 hover:border-blue-400"
                                                                        >
                                                                            <ExternalLink size={14} />
                                                                        </Buttons>
                                                                        <Buttons 
                                                                            variant="outlined" 
                                                                            size="small" 
                                                                            onClick={() => handleDownloadFile(file)}
                                                                            title="Download Document"
                                                                            className="text-green-600 hover:text-green-700 border-green-300 hover:border-green-400"
                                                                        >
                                                                            <Download size={14} />
                                                                        </Buttons>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                {/* Requirements */}
                                {proposal.requirements && proposal.requirements.length > 0 && (
                                    <div className="bg-white shadow rounded-lg p-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Requirements</h3>
                                        <ul className="list-disc list-inside text-sm text-gray-900 space-y-2">
                                            {proposal.requirements.map((req: string, index: number) => (
                                                <li key={index}>{req}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}







                                    {/* Review Information */}
                                    {(proposal.reviewedAt || proposal.reviewedBy || proposal.feedback) && (
                                        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
                                            <div className="flex items-center mb-6">
                                                <CheckCircle size={20} className="text-yellow-600 mr-3" />
                                                <h3 className="text-xl font-semibold text-gray-900">Review Information</h3>
                                            </div>
                                            <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm space-y-4">
                                                {proposal.reviewedAt && (
                                                    <div className="flex items-center">
                                                        <Calendar size={16} className="text-gray-400 mr-3" />
                                                        <div>
                                                            <span className="text-sm text-gray-600 font-medium">Reviewed on:</span>
                                                            <p className="text-sm font-semibold text-gray-900">
                                                                {new Date(proposal.reviewedAt).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                                {proposal.reviewedBy && (
                                                    <div className="flex items-center">
                                                        <User size={16} className="text-gray-400 mr-3" />
                                                        <div>
                                                            <span className="text-sm text-gray-600 font-medium">Reviewed by:</span>
                                                            <p className="text-sm font-semibold text-gray-900">{proposal.reviewedBy}</p>
                                                        </div>
                                                    </div>
                                                )}
                                                {proposal.feedback && (
                                                    <div>
                                                        <span className="text-sm text-gray-600 font-medium">Feedback:</span>
                                                        <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                            <p className="text-sm text-gray-900 leading-relaxed">
                                                                {proposal.feedback}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Timeline Information */}
                                    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-6 border border-indigo-200">
                                        <div className="flex items-center mb-6">
                                            <CalendarDays size={20} className="text-indigo-600 mr-3" />
                                            <h3 className="text-xl font-semibold text-gray-900">Timeline</h3>
                                        </div>
                                        <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm space-y-4">
                                            <div className="flex items-center">
                                                <CalendarDays size={16} className="text-gray-400 mr-3" />
                                                <div>
                                                    <span className="text-sm text-gray-600 font-medium">Submission Window:</span>
                                                    <p className="text-sm font-semibold text-gray-900">{proposal.windowTitle || 'No deadline set'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center">
                                                <Calendar size={16} className="text-gray-400 mr-3" />
                                                <div>
                                                    <span className="text-sm text-gray-600 font-medium">Submitted:</span>
                                                    <p className="text-sm font-semibold text-gray-900">
                                                        {proposal.submittedAt ? new Date(proposal.submittedAt).toLocaleDateString() : 'Unknown'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            {/* Review Comment */}
                            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
                                <div className="flex items-center mb-6">
                                    <FileText size={20} className="text-gray-600 mr-3" />
                                    <h3 className="text-xl font-semibold text-gray-900">Review Comment</h3>
                                </div>
                                <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-4 border border-gray-200">
                                    <textarea
                                        value={reviewComment}
                                        onChange={(e) => setReviewComment(e.target.value)}
                                        placeholder="Add your review comment here..."
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none bg-white"
                                        rows={4}
                                    />
                                    <p className="text-sm text-gray-500 mt-3 flex items-center">
                                        <Clock size={14} className="mr-2" />
                                        This comment will be included in the approval/rejection notification.
                                    </p>
                                </div>
                            </div>


                            {/* Action Buttons */}
                            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
                                <div className="flex items-center justify-center space-x-6">
                                    {proposal.status === 'pending' && (
                                        <>
                                            <Buttons
                                                onClick={handleApproveProposal}
                                                disabled={loading}
                                                className="px-8 py-4 border border-transparent rounded-xl shadow-lg text-lg font-semibold text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 flex items-center"
                                            >
                                                <CheckCircle size={20} className="mr-3" />
                                                Approve Proposal
                                            </Buttons>
                                            <Buttons
                                                onClick={handleRejectProposal}
                                                disabled={loading}
                                                className="px-8 py-4 border border-transparent rounded-xl shadow-lg text-lg font-semibold text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 flex items-center"
                                            >
                                                <XCircle size={20} className="mr-3" />
                                                Reject Proposal
                                            </Buttons>
                                        </>
                                    )}
                                    {proposal.status !== 'pending' && (
                                        <div className="text-center">
                                            <div className={`inline-flex items-center px-6 py-3 rounded-xl text-lg font-semibold ${getStatusColor(proposal.status)} shadow-lg`}>
                                                {getStatusIcon(proposal.status)}
                                                <span className="ml-3 capitalize">Proposal {proposal.status}</span>
                                            </div>
                                            <p className="text-gray-500 mt-2">This proposal has already been reviewed</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>







                    {/* PDF Viewer Modal */}
                    {showPdfViewer && selectedFile && (
                        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50 backdrop-blur-sm">
                            <div className="relative top-4 mx-auto p-4 w-11/12 h-5/6">
                                <div className="bg-white rounded-2xl shadow-2xl h-full flex flex-col border border-gray-200">
                                    <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50 rounded-t-2xl">
                                        <div className="flex items-center">
                                            <div className="bg-blue-100 p-2 rounded-lg mr-4">
                                                <File size={20} className="text-blue-600" />
                                            </div>
                                            <h3 className="text-xl font-semibold text-gray-900">{selectedFile.name}</h3>
                                        </div>
                                        <div className="flex space-x-3">
                                            <Buttons
                                                onClick={() => handleDownloadFile(selectedFile)}
                                                className="p-3 text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200"
                                                title="Download"
                                            >
                                                <Download size={18} />
                                            </Buttons>
                                            <Buttons
                                                onClick={handleClosePdfViewer}
                                                className="p-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors duration-200"
                                            >
                                                <XCircle size={18} />
                                            </Buttons>
                                        </div>
                                    </div>
                                    <div className="flex-1 p-6 overflow-hidden">
                                        {loadingPdf && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                                                <div className="text-center">
                                                    <Loader2 size={48} className="animate-spin text-blue-600 mx-auto mb-4" />
                                                    <p className="text-gray-600">Loading document...</p>
                                                </div>
                                            </div>
                                        )}

                                        {pdfError && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                                                <div className="text-center p-6">
                                                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                        <XCircle size={32} className="text-red-600" />
                                                    </div>
                                                    <h4 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Document</h4>
                                                    <p className="text-sm text-red-600 mb-4">{pdfError}</p>
                                                </div>
                                            </div>
                                        )}

                                        {!loadingPdf && !pdfError && blobUrl && (
                                            <div className="h-full w-full relative bg-white rounded-lg overflow-hidden">
                                                {/* Use embed tag for better PDF support */}
                                                <embed
                                                    key={blobUrl}
                                                    src={`${blobUrl}#toolbar=1&navpanes=1&scrollbar=1`}
                                                    type="application/pdf"
                                                    className="w-full h-full absolute inset-0"
                                                    style={{ 
                                                        width: '100%',
                                                        height: '100%',
                                                        border: 'none'
                                                    }}
                                                />
                                                {/* Fallback iframe */}
                                                <iframe
                                                    key={`iframe-${blobUrl}`}
                                                    src={blobUrl}
                                                    className="w-full h-full border-0 absolute inset-0"
                                                    title={selectedFile.name}
                                                    style={{ 
                                                        width: '100%',
                                                        height: '100%',
                                                        display: 'none' // Hidden by default, show if embed doesn't work
                                                    }}
                                                    allow="fullscreen"
                                                    onLoad={() => {
                                                        console.log('✅ PDF iframe loaded successfully');
                                                    }}
                                                    onError={(e) => {
                                                        console.error('❌ PDF iframe error:', e);
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Cohort Assignment Modal */}
                    {showCohortModal && (
                        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50 backdrop-blur-sm">
                            <div className="relative top-20 mx-auto p-4 w-full max-w-2xl">
                                <div className="bg-white rounded-2xl shadow-2xl border border-gray-200">
                                    <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-green-50 to-blue-50 rounded-t-2xl">
                                        <div className="flex items-center">
                                            <div className="bg-green-100 p-2 rounded-lg mr-4">
                                                <CheckCircle size={20} className="text-green-600" />
                                            </div>
                                            <h3 className="text-xl font-semibold text-gray-900">
                                                Assign Student to Cohort
                                            </h3>
                                        </div>
                                        <Buttons variant="outlined" color="default" onClick={() => setShowCohortModal(false)}
                                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                                        >
                                            <XCircle size={24} />
                                        </Buttons>
                                    </div>

                                    <div className="p-8 space-y-6">
                                        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                                            <div className="flex items-center">
                                                <User size={18} className="text-blue-600 mr-3" />
                                                <div>
                                                    <span className="text-sm text-blue-600 font-medium">Student</span>
                                                    <p className="text-lg font-semibold text-blue-900">
                                                        {proposal?.studentName || proposal?.submitted_by || 'Unknown'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-lg font-semibold text-gray-900 mb-4">
                                                Select Cohort
                                            </label>
                                            {loadingCohorts ? (
                                                <div className="flex items-center justify-center py-8 bg-gray-50 rounded-xl">
                                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                                    <span className="ml-3 text-gray-600 font-medium">Loading cohorts...</span>
                                                </div>
                                            ) : cohorts.length === 0 ? (
                                                <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
                                                    <div className="bg-gray-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                                        <Calendar size={24} className="text-gray-400" />
                                                    </div>
                                                    <p className="text-gray-600 font-medium">No active cohorts available</p>
                                                    <p className="text-sm text-gray-500 mt-2">Create a cohort first to assign students</p>
                                                </div>
                                            ) : (
                                                <>
                                                    <select
                                                        value={selectedCohort}
                                                        onChange={(e) => setSelectedCohort(e.target.value)}
                                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                                                    >
                                                        <option value="">Select a cohort (optional)</option>
                                                        {cohorts.map((cohort) => (
                                                            <option key={cohort.id} value={cohort.id}>
                                                                {cohort.title} - {cohort.status} ({cohort.startDate} to {cohort.endDate})
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {selectedCohort && (
                                                        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                                                            <div className="flex items-center">
                                                                <CheckCircle size={18} className="text-green-600 mr-3" />
                                                                <div>
                                                                    <p className="text-sm text-green-800 font-semibold">
                                                                        <strong>Selected:</strong> {cohorts.find(c => c.id === selectedCohort)?.title}
                                                                    </p>
                                                                    <p className="text-xs text-green-600 mt-1">
                                                                        {cohorts.find(c => c.id === selectedCohort)?.description}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-lg font-semibold text-gray-900 mb-4">
                                                Review Comment
                                            </label>
                                            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-4 border border-gray-200">
                                                <textarea
                                                    value={reviewComment}
                                                    onChange={(e) => setReviewComment(e.target.value)}
                                                    placeholder="Add your approval comment..."
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none bg-white"
                                                    rows={4}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-end space-x-4 p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
                                        <Buttons
                                            onClick={() => setShowCohortModal(false)}
                                            className="px-6 py-3 border border-gray-300 rounded-xl shadow-sm text-lg font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                                        >
                                            Cancel
                                        </Buttons>
                                        <Buttons
                                            onClick={handleConfirmApproval}
                                            disabled={loading}
                                            className="px-8 py-3 border border-transparent rounded-xl shadow-lg text-lg font-semibold text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 flex items-center"
                                        >
                                            {loading ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                                                    Approving...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle size={20} className="mr-3" />
                                                    Approve & Assign
                                                </>
                                            )}
                                        </Buttons>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Toast */}
                    {toast && (
                        <Toast
                            message={toast.message}
                            type={toast.type}
                            onClose={() => setToast(null)}
                        />
                    )}
                </DashboardLayout>
            </PrivilegeGuard>
        </ProtectedRoute>
    );
}
