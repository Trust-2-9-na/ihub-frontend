// Add delete confirmation modal after MentorFeedbackModal
          {showFeedbackModal && selectedProgressReport && (
            <MentorFeedbackModal
              report={selectedProgressReport}
              onClose={() => {
    setShowFeedbackModal(false);
    setSelectedProgressReport(null);
              }}
              onComplete={handleFeedbackSubmission}
              isTeamReport={!!(selectedProgressReport.team_id || selectedProgressReport.team_info_id || selectedProgressReport.teamName)}
            />
          )}

          {/* Delete Feedback Confirmation Modal */}
          {showDeleteConfirm && feedbackToDelete && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
                <div className="px-6 py-4 border-b border-gray-200">
                                      <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-red-100">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                                        </div>
                                        <div>
                      <h2 className="text-xl font-bold text-gray-900">Delete Feedback</h2>
                      <p className="text-sm text-gray-600">This action cannot be undone</p>
                                        </div>
                                      </div>
                                        </div>
                <div className="px-6 py-4">
                  <p className="text-gray-700 mb-4">
                    Are you sure you want to <strong>permanently delete</strong> this feedback? This action cannot be undone.
                  </p>
                  {feedbackToDelete.studentName && (
                    <p className="text-sm text-gray-600 mb-2">
                      <strong>Student:</strong> {feedbackToDelete.studentName}
                    </p>
                  )}
                  {feedbackToDelete.content && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <p className="text-xs text-gray-500 mb-1">Feedback:</p>
                      <p className="text-sm text-gray-700 line-clamp-2">{feedbackToDelete.content}</p>
                      </div>
                    )}
                  </div>
                <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setFeedbackToDelete(null);
                    }}
                    disabled={deletingFeedback}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => feedbackToDelete && handleDeleteFeedback(feedbackToDelete)}
                    disabled={deletingFeedback}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {deletingFeedback ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 size={16} className="mr-2" />
                        Delete
                                      </>
                                    )}
                  </button>
                                  </div>
                    </div>
                  </div>
          )}
        </DashboardLayout>
